'use strict';
/* global Peer, peerjs */
// 공유(host.js)와 원격 화면(viewer.js)이 같이 쓰는 것들.

const NM = (() => {
  const PREFIX = 'hyot-neomeo-';
  const enc = new TextEncoder();

  function b64(buf) {
    let s = '';
    const a = new Uint8Array(buf);
    for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return btoa(s);
  }

  function randomB64(n) {
    const a = new Uint8Array(n);
    crypto.getRandomValues(a);
    return b64(a);
  }

  // 비밀번호를 직접 보내지 않고, 상대가 준 일회용 값에 서명해서 보낸다.
  async function hmac(password, nonce) {
    const key = await crypto.subtle.importKey('raw', enc.encode(String(password)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64(await crypto.subtle.sign('HMAC', key, enc.encode('neomeo/1:' + nonce)));
  }

  function sameText(a, b) {
    a = String(a || ''); b = String(b || '');
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
  }

  function iceServers() {
    const base = (window.peerjs && peerjs.util && peerjs.util.defaultConfig && peerjs.util.defaultConfig.iceServers) || [];
    return [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, ...base.filter((s) => String(s.urls).includes('turn'))];
  }

  function peerOptions() {
    return { debug: 1, config: { iceServers: iceServers(), sdpSemantics: 'unified-plan' } };
  }

  const fmtId = (id) => String(id || '').replace(/\D/g, '').slice(0, 9).replace(/(\d{3})(?=\d)/g, '$1 ');
  const cleanId = (s) => String(s || '').replace(/\D/g, '');
  const peerId = (id) => PREFIX + cleanId(id);

  // 화면 코덱 순서: H.264(대개 그래픽 카드로 인코딩) → VP8 → VP9 → AV1
  function preferCodecs(transceiver) {
    if (!transceiver || !transceiver.setCodecPreferences || !window.RTCRtpSender || !RTCRtpSender.getCapabilities) return;
    const caps = RTCRtpSender.getCapabilities('video');
    if (!caps) return;
    const rank = (c) => {
      const m = c.mimeType.toLowerCase();
      if (m === 'video/h264') return /packetization-mode=1/.test(c.sdpFmtpLine || '') ? 0 : 1;
      if (m === 'video/vp8') return 2;
      if (m === 'video/vp9') return 3;
      if (m === 'video/av1') return 4;
      return 9; // rtx, red, ulpfec 등
    };
    const list = caps.codecs.slice().sort((a, b) => rank(a) - rank(b));
    try { transceiver.setCodecPreferences(list); } catch (e) { console.warn('codec prefs', e); }
  }

  // 상대가 보낸 응답 SDP를 받기 전에 손본다: 처음부터 높은 비트레이트로 시작, 소리는 스테레오 128kbps.
  function tuneAnswer(sdp, maxKbps) {
    const lines = sdp.split('\r\n');
    const out = [];
    let section = '';
    const videoPts = new Map(); // pt → codec
    const opusPts = new Set();
    for (const l of lines) {
      const m = /^a=rtpmap:(\d+) ([\w-]+)\//.exec(l);
      if (m) {
        const name = m[2].toUpperCase();
        if (['H264', 'VP8', 'VP9', 'AV1'].includes(name)) videoPts.set(m[1], name);
        if (name === 'OPUS') opusPts.add(m[1]);
      }
    }
    // 상한은 넉넉히 두고 실제 상한은 setParameters로 (연결 중에 화질을 바꿀 수 있게)
    const start = Math.min(maxKbps, 8000);
    const extra = `x-google-start-bitrate=${start};x-google-min-bitrate=500;x-google-max-bitrate=50000`;
    const fmtpDone = new Set();
    for (let i = 0; i < lines.length; i++) {
      let l = lines[i];
      if (l.startsWith('m=')) section = l.slice(2, 7);
      const f = /^a=fmtp:(\d+) (.*)$/.exec(l);
      if (f) {
        fmtpDone.add(f[1]);
        if (videoPts.has(f[1]) && !/x-google-start-bitrate/.test(l)) l += ';' + extra;
        if (opusPts.has(f[1]) && !/stereo=1/.test(l)) l += ';stereo=1;sprop-stereo=1;maxaveragebitrate=128000';
      }
      out.push(l);
      const r = /^a=rtpmap:(\d+) /.exec(l);
      if (r && section === 'video' && videoPts.has(r[1])) {
        const next = lines[i + 1] || '';
        if (!next.startsWith('a=fmtp:' + r[1] + ' ') && !lines.some((x) => x.startsWith('a=fmtp:' + r[1] + ' '))) {
          out.push(`a=fmtp:${r[1]} ${extra}`);
        }
      }
    }
    return out.join('\r\n');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return { PREFIX, b64, randomB64, hmac, sameText, iceServers, peerOptions, fmtId, cleanId, peerId, preferCodecs, tuneAnswer, escapeHtml };
})();

// 키보드 이벤트 → 상대 PC로 보낼 키 { c, k }. PC판 원격 화면(viewer.js)과 웹(web.js)이 같이 쓴다.
// c = 자리(KeyboardEvent.code), k = 자리만으로 정해지지 않는 키의 이름 (한/영, 숫자판의 숫자 등. 예전 버전은 모르는 이름을 무시함)
const Keys = (() => {
  const NAV = new Set(['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Insert', 'Delete']);
  const ONCE = new Set(['HangulMode', 'HanjaMode']);
  // 자리(code)가 비어 있는 키: 화상 키보드·매크로 키보드·다른 프로그램이 스캔 코드 없이 넣은 것 → 키 번호로 찾는다
  const BY_NUM = {
    8: 'Backspace', 9: 'Tab', 13: 'Enter', 19: 'Pause', 20: 'CapsLock', 27: 'Escape', 32: 'Space', 33: 'PageUp', 34: 'PageDown', 35: 'End', 36: 'Home',
    37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 44: 'PrintScreen', 45: 'Insert', 46: 'Delete', 91: 'MetaLeft', 92: 'MetaRight', 93: 'ContextMenu',
    106: 'NumpadMultiply', 107: 'NumpadAdd', 109: 'NumpadSubtract', 110: 'NumpadDecimal', 111: 'NumpadDivide', 144: 'NumLock', 145: 'ScrollLock',
    166: 'BrowserBack', 167: 'BrowserForward', 168: 'BrowserRefresh', 169: 'BrowserStop', 170: 'BrowserSearch', 171: 'BrowserFavorites', 172: 'BrowserHome',
    173: 'AudioVolumeMute', 174: 'AudioVolumeDown', 175: 'AudioVolumeUp', 176: 'MediaTrackNext', 177: 'MediaTrackPrevious', 178: 'MediaStop', 179: 'MediaPlayPause',
    180: 'LaunchMail', 181: 'MediaSelect', 182: 'LaunchApp1', 183: 'LaunchApp2',
    186: 'Semicolon', 187: 'Equal', 188: 'Comma', 189: 'Minus', 190: 'Period', 191: 'Slash', 192: 'Backquote', 219: 'BracketLeft', 220: 'Backslash', 221: 'BracketRight', 222: 'Quote',
  };

  function codeOf(e) {
    if (e.code && e.code !== 'Unidentified') return e.code;
    const n = e.keyCode | 0;
    const side = e.location === 2 ? 'Right' : 'Left';
    if (n === 16) return 'Shift' + side;
    if (n === 17) return 'Control' + side;
    if (n === 18) return 'Alt' + side;
    if (n >= 65 && n <= 90) return 'Key' + String.fromCharCode(n);
    if (n >= 48 && n <= 57) return 'Digit' + (n - 48);
    if (n >= 96 && n <= 105) return 'Numpad' + (n - 96);
    if (n >= 112 && n <= 135) return 'F' + (n - 111);
    return BY_NUM[n] || '';
  }

  function of(e) {
    const c = codeOf(e), key = String(e.key || ''), n = e.keyCode | 0;
    const ime = key === 'Process' || n === 229; // 입력기가 먼저 받아서 이름이 가려짐
    if (key === 'HangulMode' || key === 'KanaMode' || n === 21 || c === 'Lang1' || (ime && c === 'AltRight')) return { c: c || 'Lang1', k: 'HangulMode' };
    if (key === 'HanjaMode' || key === 'KanjiMode' || n === 25 || c === 'Lang2' || (ime && c === 'ControlRight')) return { c: c || 'Lang2', k: 'HanjaMode' };
    if (key === 'Cancel' || n === 3) return { c: 'Pause', k: 'Cancel' }; // Ctrl+Pause
    // 숫자판: 이 PC에서 숫자였으면 숫자로, 이동 키였으면 이동 키로 (상대 PC의 NumLock과 상관없이)
    if (/^Numpad(\d|Decimal)$/.test(c)) {
      if (NAV.has(key)) return { c: key, k: '' };
      if (key === 'Clear') return { c: 'Numpad5', k: 'Clear' };
      if (/^\d$/.test(key)) return { c, k: c.slice(6) };
      if (key === '.' || key === ',') return { c, k: '.' };
    }
    return { c, k: '' };
  }

  // 누른 키를 기억하면서 보낸다
  function tracker(send) {
    const pressed = new Map(); // 누른 자리 → 보낸 키 { c, k, raw } (뗄 때 같은 키로 보냄)
    const phys = new Set(); // 실제로 누르고 있는 자리 (단축키를 쓰면서 상대 PC에서는 먼저 뗀 키까지)
    const one = { id: '', at: 0, other: false, noUp: false };

    const out = (x, d) => send(x.k ? { t: 'k', c: x.c, k: x.k, d } : { t: 'k', c: x.c, d });
    const tap = (x) => { out(x, 1); out(x, 0); };

    // 한/영·한자는 누를 때 한 번만 보낸다. 길게 누르면 누름이 반복해서 들어오는데, 그대로 보내면 한글과 영문이 계속 바뀐다.
    // 뗐다는 신호가 없는 키보드도 있어서, 그 사이 다른 키를 눌렀으면 새로 누른 것으로 본다
    function first(id) {
      const now = performance.now();
      const same = one.id === id;
      const rep = same && !one.other && now - one.at < (one.noUp ? 120 : 1200);
      if (same && one.other) one.noUp = true;
      Object.assign(one, { id, at: now, other: false });
      return !rep;
    }

    // raw = 몰입 모드로 가로챈 키 (이 창의 Ctrl·Shift 상태에는 나타나지 않음)
    function put(id, x, down, rep, raw) {
      if (!down) {
        if (one.id === id) { one.id = ''; one.noUp = false; }
        const was = pressed.get(id);
        if (!was) return;
        pressed.delete(id);
        out(was, 0);
        return;
      }
      if (ONCE.has(x.k)) { if (first(id)) tap(x); return; }
      if (!x.c) return;
      one.other = true;
      const was = pressed.get(id);
      if (was && (was.c !== x.c || was.k !== x.k)) {
        if (rep) x = was; // 누르고 있는 동안 NumLock 등이 바뀌어도 같은 키로
        else out(was, 0);
      }
      pressed.set(id, { c: x.c, k: x.k, raw: !!raw });
      out(x, 1);
    }

    // 눌린 채 남은 키를 모두 뗀다
    function release() {
      const list = [...pressed.values()];
      const has = (re) => list.some((x) => re.test(x.c));
      // Alt·Win만 눌렀다 뗀 것이 되면 상대 PC에서 메뉴가 열리고, Alt+Shift·Ctrl+Shift면 입력 언어가 바뀌므로 빈 키를 끼운다
      if (has(/^(Alt|Meta)/) || (has(/^Control/) && has(/^Shift/))) tap({ c: 'Mask', k: '' });
      for (const x of list) out(x, 0);
      pressed.clear();
    }

    // 창을 벗어났다 돌아오면 무엇을 누르고 있는지 알 수 없으므로 처음부터
    function reset() {
      release();
      phys.clear();
      one.id = '';
    }

    // 뗐다는 신호를 놓친 Ctrl·Alt·Shift를 상대 PC에서도 뗀다 (양쪽 Shift를 같이 눌렀을 때 등)
    function sync(e, id) {
      if (e.getModifierState && e.getModifierState('AltGraph')) return;
      for (const [on, name] of [[e.ctrlKey, 'Control'], [e.altKey, 'Alt'], [e.shiftKey, 'Shift']]) {
        if (on) continue;
        for (const m of [name + 'Left', name + 'Right']) {
          const x = pressed.get(m);
          if (!x || x.raw || m === id) continue;
          pressed.delete(m);
          phys.delete(m);
          out(x, 0);
        }
      }
    }

    // 실제로 누르고 있는 키를 적어 두고, 누른 채 반복된 것이면 true
    function note(id, down, repeat) {
      const rep = down && !!repeat && phys.has(id);
      if (down) phys.add(id); else phys.delete(id);
      return rep;
    }

    const idOf = (e) => (e.code && e.code !== 'Unidentified' ? e.code : codeOf(e) || `#${e.keyCode}`);

    // 키보드 이벤트 하나를 보낸다
    function event(e, rep) {
      const down = e.type === 'keydown';
      const id = idOf(e);
      sync(e, id);
      const x = of(e);
      if (!down && x.c === 'PrintScreen' && !pressed.has(id)) { tap(x); return; } // Windows가 누름은 알려 주지 않음
      if (rep && !pressed.has(id) && !ONCE.has(x.k)) return; // 단축키를 쓰면서 이미 뗀 키
      put(id, x, down, rep, false);
    }

    const held = (a) => phys.has(a + 'Left') || phys.has(a + 'Right');
    return {
      event, put, note, release, reset, idOf,
      mods: () => ({ ctrl: held('Control'), alt: held('Alt'), shift: held('Shift'), meta: held('Meta') }),
      sent: (id) => pressed.has(id),
      get size() { return pressed.size; },
    };
  }

  // 다른 프로그램이 글자를 그대로 넣은 것 (이모지 창, 화상 키보드 등): 키가 아니라 뒤따르는 keypress의 글자로 보낸다
  const isText = (e) => e.keyCode === 231;

  return { of, codeOf, tracker, isText, ONCE };
})();
