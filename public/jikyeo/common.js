'use strict';
/* global peerjs */
// PC(host.js)와 휴대폰 화면(web/web.js)이 같이 쓰는 것들.
//
// 연결 순서
//   1. 신호 서버(PeerJS)로 PC를 찾아 데이터 채널을 연다.
//   2. PC → hello(일회용 값) → 휴대폰 → auth(일회용 값 + 서명) → PC → ok(서명)
//      서명에는 두 쪽의 암호화 지문(DTLS fingerprint)을 함께 넣는다. 중간에서 누가 이어 주는 척하면 지문이 달라 서로 거절한다.
//      열쇠 자체는 보내지 않는다. 처음 연결할 때만 연결 코드에서 만든 열쇠를 쓰고, 그 뒤로는 기기마다 다른 256비트 열쇠를 쓴다.
//   3. 인증된 채널로 영상용 연결(RTCPeerConnection)의 정보를 주고받는다.

const JK = (() => {
  const PREFIX = 'hyot-jikyeo-';
  const te = new TextEncoder();
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 I·O·0·1 뺌

  function b64(buf) {
    const a = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192));
    return btoa(s);
  }
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  function randomB64(n) { return b64(crypto.getRandomValues(new Uint8Array(n))); }

  function newCode() {
    const r = crypto.getRandomValues(new Uint8Array(8));
    return Array.from(r, (v) => CODE_CHARS[v % CODE_CHARS.length]).join('');
  }
  const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const fmtCode = (s) => cleanCode(s).replace(/^(.{4})(?=.)/, '$1-');

  const cleanId = (s) => String(s || '').replace(/\D/g, '').slice(0, 9);
  const fmtId = (id) => cleanId(id).replace(/(\d{3})(?=\d)/g, '$1 ');
  const peerId = (id) => PREFIX + cleanId(id);

  // 연결 코드 → 열쇠. 코드가 짧으므로 일부러 오래 걸리게 만든다
  async function codeKey(code, id) {
    const k = await crypto.subtle.importKey('raw', te.encode(cleanCode(code)), 'PBKDF2', false, ['deriveBits']);
    return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode(`jikyeo/pair/1:${cleanId(id)}`), iterations: 300_000 }, k, 256));
  }

  async function mac(keyB64, role, parts) {
    const k = await crypto.subtle.importKey('raw', unb64(keyB64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return b64(await crypto.subtle.sign('HMAC', k, te.encode(['jikyeo/1', role, ...parts].join('|'))));
  }

  function same(a, b) {
    a = String(a || ''); b = String(b || '');
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
  }

  const print = (desc) => {
    const m = /a=fingerprint:(\S+)\s+([0-9a-f:]+)/i.exec((desc && desc.sdp) || '');
    return m ? `${m[1].toLowerCase()} ${m[2].toUpperCase()}` : '';
  };
  // { mine, theirs }: 이 연결에서 두 쪽이 실제로 쓰는 암호화 지문
  function prints(pc) {
    const mine = print(pc && pc.localDescription), theirs = print(pc && pc.remoteDescription);
    if (!mine || !theirs) throw new Error('암호화 정보를 읽지 못했습니다');
    return { mine, theirs };
  }
  // 연결이 아주 빨리 되면 상대의 첫 말이 remoteDescription보다 먼저 올 때가 있다 (100번에 한 번쯤). 채워질 때까지 잠깐 기다린다
  async function printsReady(pc) {
    for (let i = 0; i < 100 && !(print(pc && pc.localDescription) && print(pc && pc.remoteDescription)); i++) await new Promise((r) => setTimeout(r, 30));
    return prints(pc);
  }

  function iceServers() {
    return [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  }
  const peerOptions = () => ({ debug: 1, config: { iceServers: iceServers(), sdpSemantics: 'unified-plan' } });

  // 화면 코덱 순서: H.264(휴대폰이 하드웨어로 푼다) → VP8 → 나머지
  function preferCodecs(tr) {
    const caps = window.RTCRtpSender && RTCRtpSender.getCapabilities && RTCRtpSender.getCapabilities('video');
    if (!caps || !tr.setCodecPreferences) return;
    const rank = (c) => {
      const m = c.mimeType.toLowerCase();
      if (m === 'video/h264') return /packetization-mode=1/.test(c.sdpFmtpLine || '') ? 0 : 1;
      return m === 'video/vp8' ? 2 : m === 'video/vp9' ? 3 : m === 'video/av1' ? 4 : 9;
    };
    try { tr.setCodecPreferences(caps.codecs.slice().sort((a, b) => rank(a) - rank(b))); } catch (e) { console.warn('codec', e); }
  }

  return { PREFIX, b64, unb64, randomB64, newCode, cleanCode, fmtCode, cleanId, fmtId, peerId, codeKey, mac, same, prints, printsReady, iceServers, peerOptions, preferCodecs };
})();

if (typeof window !== 'undefined') window.JK = JK;
