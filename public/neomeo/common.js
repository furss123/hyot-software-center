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
