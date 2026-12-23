'use strict';
/* global Peer, NM, Xfer */
// 너머 웹 화면: 휴대폰·태블릿 브라우저에서 너머가 켜진 PC를 조종한다.
// PC용 원격 화면(src/ui/viewer.js)과 같은 방식으로 연결한다: PeerJS로 상대 PC를 찾고, 비밀번호 대신 서명(HMAC)을 보내고,
// 화면은 WebRTC 영상, 마우스 움직임은 순서 없는 빠른 채널('m'), 나머지는 연결 채널로 주고받는다.

const $ = (id) => document.getElementById(id);
const video = $('screen');
const stage = $('stage');
const view = $('view');
const curEl = $('cur');
const kbd = $('kbd');

const RECENT_KEY = 'nm-web-recent';
const PREF_KEY = 'nm-web-prefs';
const QUALITY = {
  low: { fps: 30, mbps: 3, res: 'auto', h: 720 },
  mid: { fps: 30, mbps: 8, res: 'auto', h: 1080 },
  high: { fps: 60, mbps: 16, res: 'auto', h: 1080 },
};

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 사생활 보호 모드 */ } },
};

const saved = store.get(PREF_KEY, {});
const bigScreen = Math.min(screen.width, screen.height) >= 600;
let mode = saved.mode === 'touch' || saved.mode === 'pad' ? saved.mode : bigScreen ? 'touch' : 'pad';
let quality = QUALITY[saved.q] ? saved.q : 'mid';

let args = null; // { id, pw }
let peer = null;
let conn = null;
let pc = null;
let fast = null;
let authed = false;
let ended = true;
let shown = false;
let hostName = '';
let connectTimer = 0;
let dropTimer = 0;
let toastTimer = 0;
let chain = Promise.resolve();
let canTxt = false;
let curCap = false;
let filesCap = false;
let canUnlock = false;
let hostLocked = false;
let inputBlock = null;
let disp = null;
let held = null;
let wakeLock = null;
let txtWarned = false;

const live = () => authed && !ended && shown;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const round = (v) => Math.round(v * 100000) / 100000;

function deviceName() {
  const ua = navigator.userAgent;
  const tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/.test(ua) && !/Mobile/.test(ua));
  const kind = tablet ? '태블릿' : /Mobi|iPhone|Android/i.test(ua) ? '휴대폰' : '브라우저';
  const os = /iPhone|iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1 ? 'iOS' : /Android/.test(ua) ? 'Android' : '';
  return `${kind}${os ? ` (${os})` : ''} · ${window.NeomeoAndroid ? '앱' : '웹'}`;
}

// ───────── 연결 화면 ─────────

function recentList() { return store.get(RECENT_KEY, []).filter((r) => r && /^\d{9}$/.test(r.id)); }

function hasLogin(id) { return !!window.savedPcs && window.savedPcs.has(id); }

function updatePasswordHint() {
  const useSaved = hasLogin(NM.cleanId($('f-id').value));
  $('f-pw').required = !useSaved;
  $('f-pw').placeholder = useSaved ? '저장된 비밀번호로 연결' : '';
}

function renderRecent() {
  const list = recentList();
  $('recent-box').hidden = !list.length;
  $('recent-tip').hidden = !list.some(r => hasLogin(r.id));
  updatePasswordHint();
  const ul = $('recent');
  ul.textContent = '';
  for (const r of list) {
    const li = document.createElement('li');
    const who = document.createElement('div');
    who.className = 'who';
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = r.name || NM.fmtId(r.id);
    const id = document.createElement('div');
    id.className = 'id';
    id.textContent = NM.fmtId(r.id);
    who.append(name, id);
    const x = document.createElement('button');
    x.className = 'x';
    x.type = 'button';
    x.textContent = '×';
    x.setAttribute('aria-label', hasLogin(r.id) ? '연결 기록과 저장된 비밀번호 삭제' : '목록에서 지우기');
    x.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (window.savedPcs && !await window.savedPcs.forget(r.id)) {
        formError('비밀번호를 지우지 못했어요. 다시 시도해 주세요.');
        return;
      }
      store.set(RECENT_KEY, recentList().filter((v) => v.id !== r.id));
      renderRecent();
    });
    li.append(who);
    if (hasLogin(r.id)) {
      const quick = document.createElement('button');
      quick.className = 'quick';
      quick.type = 'button';
      quick.textContent = '바로 연결';
      li.append(quick);
    }
    li.append(x);
    li.addEventListener('click', () => {
      $('f-id').value = NM.fmtId(r.id);
      $('f-pw').value = '';
      updatePasswordHint();
      formError('');
      if (hasLogin(r.id)) start({ id: r.id, saved: true });
      else $('f-pw').focus();
    });
    ul.appendChild(li);
  }
}

function remember(id, name) {
  const list = recentList().filter((r) => r.id !== id);
  list.unshift({ id, name: String(name || '').slice(0, 40), at: Date.now() });
  store.set(RECENT_KEY, list.slice(0, 8));
}

function formError(text) {
  const e = $('f-err');
  e.textContent = text;
  e.hidden = !text;
}

$('f-id').addEventListener('input', () => {
  const el = $('f-id');
  const v = NM.fmtId(el.value);
  if (v !== el.value) el.value = v;
  updatePasswordHint();
});

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = NM.cleanId($('f-id').value);
  const pw = $('f-pw').value;
  if (id.length !== 9) { formError('ID는 숫자 9자리예요'); return; }
  if (!pw && !hasLogin(id)) { formError('비밀번호를 넣으세요'); return; }
  formError('');
  $('f-pw').value = '';
  start({ id, pw, saved: !pw, save: !!window.savedPcs && $('save-pw').checked });
});

function start(a) {
  args = a;
  $('home').hidden = true;
  $('session').hidden = false;
  document.title = `너머 · ${NM.fmtId(a.id)}`;
  zoom = 1; panX = 0; panY = 0;
  applyView();
  open();
}

function goHome() {
  cleanup();
  args = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  $('session').hidden = true;
  $('home').hidden = false;
  document.title = '너머 · 휴대폰으로 PC 조종';
  $('f-pw').value = '';
  renderRecent();
}

// ───────── 상태 표시 ─────────

function overlay(msg, detail = '', opt = {}) {
  $('overlay').classList.remove('hidden');
  $('o-msg').textContent = msg;
  $('o-sub').textContent = detail;
  $('o-spin').hidden = opt.spin === false;
  $('o-btns').hidden = !opt.buttons;
}

function hideOverlay() { $('overlay').classList.add('hidden'); }

function toast(text, ms = 3000) {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}

const UNLOCK_TEXT = {
  stilllocked: '풀리지 않았어요. 비밀번호나 PIN을 확인하세요',
  cad: '상대 PC는 Ctrl+Alt+Del을 눌러야 풀리게 설정되어 있어서 원격으로 풀 수 없어요',
  notlocked: '이미 풀려 있어요',
  busy: '잠시 뒤에 다시 시도하세요',
  toomany: '여러 번 틀려서 5분 동안 막았어요',
  off: "상대 PC에서 '잠금 화면 풀기'가 꺼져 있어요",
};

function renderBanner() {
  const b = $('banner');
  let text = '';
  if (hostLocked) text = '상대 PC가 잠겨 있어요';
  else if (inputBlock && inputBlock.why === 'elevated') text = '상대 PC에서 관리자 권한으로 실행된 창이 맨 앞에 있어서 조종이 막혔어요';
  else if (inputBlock && inputBlock.why === 'secure') text = '상대 PC에 관리자 권한 확인(UAC) 창이 떠 있어요';
  b.textContent = text;
  b.hidden = !text;
  // 잠금 풀기 서비스가 켜진 PC: Windows 비밀번호·PIN을 보내 잠금 화면에 넣게 한다
  if (hostLocked && canUnlock) {
    const f = document.createElement('form');
    f.className = 'unlock';
    const pw = document.createElement('input');
    pw.type = 'password';
    pw.placeholder = 'Windows 비밀번호 또는 PIN';
    pw.autocomplete = 'off';
    pw.maxLength = 256;
    const go = document.createElement('button');
    go.className = 'btn primary';
    go.textContent = '잠금 풀기';
    f.append(pw, go);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!pw.value) return;
      send({ t: 'unlock', pw: pw.value });
      pw.value = '';
      pw.blur();
      toast('잠금을 푸는 중…', 6000);
    });
    b.appendChild(f);
  }
}

// ───────── 연결 ─────────

function send(m) {
  try { if (conn && conn.open) conn.send(m); } catch { /* */ }
}

function merge(a, b) {
  if (a && a.t === 'rm' && b.t === 'rm') return { t: 'rm', dx: a.dx + b.dx, dy: a.dy + b.dy };
  return b;
}

// 마우스 움직임: 순서·재전송 없는 빠른 채널로. 밀려 있으면 마지막 것만 둔다
function sendMove(m) {
  const f = fast;
  if (!f || f.readyState !== 'open') { send(m); return; }
  if (held) { m = merge(held, m); held = null; }
  if (f.bufferedAmount > 32768) { held = m; return; }
  try { f.send(JSON.stringify(m)); } catch { /* */ }
}

function cleanup() {
  // close()가 즉시 close 이벤트를 보내도 이전 연결이 다음 시도를 중단하지 않게 한다.
  const oldConn = conn;
  conn = null;
  ended = true;
  clearTimeout(connectTimer);
  clearTimeout(dropTimer);
  clearTimeout(tapTimer);
  clearTimeout(G.longTimer);
  tapTimer = 0;
  G.maxN = 0;
  G.drag = false;
  G.two = null;
  pullAt = 0;
  closeSheet();
  kbd.blur();
  hwKeys.reset();
  padMoved = false;
  composing = false;
  kbdReset();
  if (fx) { try { fx.close(); } catch { /* */ } fx = null; }
  if (pc) { try { pc.close(); } catch { /* */ } pc = null; }
  if (oldConn) { try { oldConn.close(); } catch { /* */ } }
  if (peer) { try { peer.destroy(); } catch { /* */ } peer = null; }
  fast = null;
  held = null;
  authed = false;
  shown = false;
  disp = null;
  hostLocked = false;
  inputBlock = null;
  filesCap = false;
  curMode = 'video';
  curShapes.clear();
  curId = null;
  curOff = false;
  cx = cy = 0.5;
  video.muted = true;
  video.srcObject = null;
  $('xfer').hidden = true;
  $('toast').hidden = true;
  renderBanner();
  placeCursor();
  releaseWake();
}

function fail(msg, detail = '') {
  if (ended && !args) return;
  cleanup();
  overlay(msg, detail, { spin: false, buttons: true });
}

function errorText(type) {
  switch (type) {
    case 'network': case 'socket-error': case 'socket-closed': case 'server-error':
      return '신호 서버에 연결할 수 없어요. 인터넷 연결을 확인하세요';
    case 'browser-incompatible': return '이 브라우저에서는 WebRTC를 쓸 수 없어요';
    default: return type ? `(${type})` : '';
  }
}

function open() {
  cleanup();
  args.responded = false;
  ended = false;
  if (navigator.onLine === false) { fail('인터넷에 연결되어 있지 않아요', 'Wi-Fi 또는 모바일 데이터를 켜고 다시 연결하세요'); return; }
  chain = Promise.resolve();
  overlay('연결하는 중…', NM.fmtId(args.id));
  let p;
  try { p = new Peer(NM.peerOptions()); } catch { fail('연결하지 못했어요', errorText('browser-incompatible')); return; }
  peer = p;
  connectTimer = setTimeout(() => {
    if (p !== peer || shown) return;
    const transport = conn && conn.peerConnection;
    if (window.NeomeoAndroid && transport && transport.remoteDescription && !authed &&
        transport.localDescription && !transport.localDescription.sdp.includes('a=candidate:')) {
      fail('연결 경로를 찾지 못했어요', 'Android 시스템 WebView를 업데이트하거나 다른 네트워크에서 다시 연결하세요');
    } else {
      fail('응답이 없어요', '상대 PC가 켜져 있고 공유가 켜져 있는지 확인하세요');
    }
  }, 30000);
  p.on('open', () => {
    if (p !== peer) return;
    overlay('상대 PC를 찾는 중…', NM.fmtId(args.id));
    const c = p.connect(NM.peerId(args.id), { reliable: true, serialization: 'json', metadata: { name: deviceName(), v: 1, web: 1 } });
    conn = c;
    c.on('data', (m) => { if (c === conn) chain = chain.then(() => c === conn && onMessage(m)).catch((e) => console.error(e)); });
    c.on('close', () => { if (c === conn) fail('연결이 끊겼어요'); });
    c.on('error', (e) => console.warn('conn', e));
  });
  p.on('error', (err) => {
    if (p !== peer || ended) return;
    const t = err && err.type;
    if (t === 'peer-unavailable') fail('상대 PC를 찾지 못했어요', 'ID가 맞는지, 상대 PC에서 공유가 켜져 있는지 확인하세요');
    else if (!authed) fail('연결하지 못했어요', errorText(t));
  });
}

async function onMessage(m) {
  if (!m || typeof m !== 'object' || ended) return;
  switch (m.t) {
    case 'hello': {
      const source = conn;
      hostName = String(m.name || '').slice(0, 60);
      overlay('비밀번호 확인 중…', hostName);
      if (authed || args.responded) return;
      const nonce = String(m.nonce || '');
      const mac = args.saved ? await window.savedPcs.sign(args.id, nonce) : await NM.hmac(args.pw, nonce);
      if (conn !== source) return;
      if (!mac) { resetSavedLogin('저장한 비밀번호를 사용할 수 없어요. 다시 입력해 주세요.'); return; }
      args.responded = true;
      send({ t: 'auth', mac, prefs: QUALITY[quality] });
      break;
    }
    case 'ok':
      if (!args.responded || authed) return;
      authed = true;
      hostName = String(m.name || hostName).slice(0, 60);
      canUnlock = !!m.unlock;
      curCap = m.cur === 1;
      filesCap = m.files === 1;
      canTxt = m.txt === 1;
      if (curCap) send({ t: 'lc', on: true });
      remember(args.id, hostName);
      if (window.savedPcs && !args.saved) {
        const session = args;
        const action = session.save ? window.savedPcs.save(session.id, session.pw) : window.savedPcs.forget(session.id);
        action.then(ok => {
          if (!ok) {
            if (session === args) toast(session.save ? '비밀번호를 저장하지 못했어요' : '저장한 비밀번호를 지우지 못했어요');
          } else if (session.save) {
            session.pw = '';
            session.saved = true;
          }
        });
      }
      overlay('화면을 받는 중…', hostName);
      break;
    case 'deny':
      if (m.reason === 'password' && args.saved) resetSavedLogin('저장한 비밀번호가 맞지 않아요. 새 비밀번호를 입력해 주세요.');
      else if (m.reason === 'password') fail('비밀번호가 틀렸어요', '상대 PC의 너머 > 이 PC 공유에서 비밀번호를 확인하세요');
      else if (m.reason === 'locked') fail('잠시 막혔어요', `비밀번호가 여러 번 틀렸어요. ${m.wait || 60}초 뒤에 다시 시도하세요`);
      else if (m.reason === 'busy') fail('연결할 수 없어요', '상대 PC에 이미 연결된 PC가 많아요');
      else fail('연결을 거부했어요');
      break;
    case 'sdp':
      if (m.sdp && m.sdp.type === 'offer') await onOffer(m.sdp);
      break;
    case 'ice':
      if (pc && m.c) await pc.addIceCandidate(m.c).catch(() => {});
      break;
    case 'disp':
      disp = { monitors: Array.isArray(m.monitors) ? m.monitors : [], res: m.res || null };
      placeCursor();
      if (!$('sheet').hidden) renderSheet();
      break;
    case 'lock':
      if (m.unlock !== undefined) canUnlock = !!m.unlock;
      hostLocked = !!m.on;
      renderBanner();
      break;
    case 'unlock-res':
      toast(m.ok ? '잠금을 풀었어요' : UNLOCK_TEXT[m.result] || '잠금을 풀지 못했어요', 4000);
      break;
    case 'block':
      inputBlock = m.why ? { why: String(m.why) } : null;
      renderBanner();
      break;
    case 'secure':
      if (m.on) toast('상대 PC의 관리자 권한 확인(UAC) 창이에요. 여기서 바로 누를 수 있어요', 4000);
      break;
    case 'cur':
      onCursor(m);
      break;
    case 'f-cap':
      filesCap = !!m.on;
      if (!$('sheet').hidden) renderSheet();
      break;
    case 'note':
      if (m.text) toast(String(m.text).slice(0, 120));
      break;
    case 'bye':
      fail(m.reason || '연결이 끊겼어요');
      break;
    default:
  }
}

function resetSavedLogin(message) {
  const id = args.id;
  window.savedPcs.forget(id);
  goHome();
  $('f-id').value = NM.fmtId(id);
  updatePasswordHint();
  formError(message);
  $('f-pw').focus();
}

async function onOffer(offer) {
  const p = new RTCPeerConnection({ iceServers: NM.iceServers(), bundlePolicy: 'max-bundle' });
  pc = p;
  const ms = new MediaStream();
  p.ontrack = (e) => {
    if (p !== pc) return;
    try { e.receiver.jitterBufferTarget = 0; } catch { /* */ }
    try { e.receiver.playoutDelayHint = 0; } catch { /* */ }
    ms.addTrack(e.track);
    if (video.srcObject !== ms) video.srcObject = ms;
    video.play().catch(() => {});
  };
  p.ondatachannel = (e) => {
    if (p !== pc) return;
    const ch = e.channel;
    if (ch.label === 'f') {
      const x = Xfer.create(ch, xferIo, {
        // 받기를 부탁했을 때만 받는다 (부탁하지 않은 파일이 저장되지 않게)
        accept: () => {
          if (!live() || p !== pc || !pullAt || Date.now() - pullAt > 30000) return 'reject';
          pullAt = 0;
          return true;
        },
        state: onXfer,
      });
      fx = x;
      return;
    }
    if (ch.label !== 'm') return;
    fast = ch;
    ch.bufferedAmountLowThreshold = 8192;
    ch.onbufferedamountlow = () => { if (held && ch === fast) { const h = held; held = null; sendMove(h); } };
  };
  p.onicecandidate = (e) => { if (e.candidate && p === pc) send({ t: 'ice', c: e.candidate.toJSON() }); };
  p.onconnectionstatechange = () => {
    if (p !== pc) return;
    const st = p.connectionState;
    clearTimeout(dropTimer);
    if (st === 'failed') fail('화면 연결이 끊겼어요', '네트워크 상태를 확인하고 다시 연결하세요');
    if (st === 'disconnected') dropTimer = setTimeout(() => { if (p === pc) fail('화면 연결이 끊겼어요', '네트워크 상태를 확인하고 다시 연결하세요'); }, 5000);
  };
  await p.setRemoteDescription({ type: 'offer', sdp: String(offer.sdp || '') });
  const answer = await p.createAnswer();
  await p.setLocalDescription(answer);
  if (p !== pc) return;
  send({ t: 'sdp', sdp: { type: 'answer', sdp: p.localDescription.sdp } });
}

video.addEventListener('loadeddata', () => {
  if (shown || ended) return;
  shown = true;
  clearTimeout(connectTimer);
  hideOverlay();
  holdWake();
  placeCursor();
  if (!store.get('nm-web-hinted', false)) {
    store.set('nm-web-hinted', true);
    toast('오른쪽 위 단추를 누르면 메뉴가 열려요. 세 손가락으로 톡 누르면 키보드가 열려요', 5000);
  }
});
video.addEventListener('resize', () => placeCursor());

$('o-retry').addEventListener('click', () => { if (args) open(); });
$('o-home').addEventListener('click', goHome);

// 화면이 꺼지지 않게 (연결 중에만)
async function holdWake() {
  try { if (navigator.wakeLock && !wakeLock && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch { /* */ }
}
function releaseWake() {
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && live()) { wakeLock = null; holdWake(); }
});

// ───────── 확대·이동 ─────────

let zoom = 1;
let panX = 0;
let panY = 0;

function clampPan() {
  const W = stage.clientWidth, H = stage.clientHeight;
  panX = Math.min(0, Math.max(W - W * zoom, panX));
  panY = Math.min(0, Math.max(H - H * zoom, panY));
}

function applyView() {
  view.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  placeCursor();
}

// 영상이 실제로 그려진 곳 (stage 기준, 확대 반영)
function contentRect() {
  const vw = video.videoWidth, vh = video.videoHeight;
  if (!vw || !vh) return null;
  const W = stage.clientWidth, H = stage.clientHeight;
  const s = Math.min(W / vw, H / vh);
  const w = vw * s, h = vh * s;
  return { x: panX + ((W - w) / 2) * zoom, y: panY + ((H - h) / 2) * zoom, w: w * zoom, h: h * zoom };
}

function norm(clientX, clientY) {
  const r = contentRect();
  if (!r) return null;
  const sr = stage.getBoundingClientRect();
  return { x: round(clamp((clientX - sr.left - r.x) / r.w)), y: round(clamp((clientY - sr.top - r.y) / r.h)) };
}

window.addEventListener('resize', () => { clampPan(); applyView(); });

// ───────── 커서 ─────────
// 상대 PC가 영상에서 커서를 빼고(local) 모양을 보내 주면 여기서 그린다. 트랙패드 방식에서는 이 커서를 움직인다.

let cx = 0.5;
let cy = 0.5;
let curMode = 'video';
let curId = null;
let curOff = false;
const curShapes = new Map();
const ARROW = { w: 20, h: 28, hx: 1, hy: 1, src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="28" viewBox="0 0 20 28"><path d="M1.5 1.5v21l5-4.6 3.6 8 3.4-1.5-3.5-7.8 6.9-.4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/></svg>') };

function onCursor(m) {
  if (m.mode) curMode = m.mode;
  if (m.shape && m.id != null && typeof m.shape.png === 'string' && m.shape.png.startsWith('data:image/png')) {
    curShapes.set(String(m.id), { w: Number(m.shape.w) || 32, h: Number(m.shape.h) || 32, hx: Number(m.shape.hx) || 0, hy: Number(m.shape.hy) || 0, src: m.shape.png });
  }
  if (m.id !== undefined) { curId = m.id == null ? null : String(m.id); curOff = !!m.off; }
  placeCursor();
}

function placeCursor() {
  const r = live() ? contentRect() : null;
  const show = !!r && curMode === 'local' && !curOff;
  curEl.hidden = !show;
  if (!show) return;
  const sh = (curId && curShapes.get(curId)) || ARROW;
  if (curEl.getAttribute('src') !== sh.src) curEl.src = sh.src;
  const remoteW = (disp && disp.res && disp.res.cur && disp.res.cur.w) || video.videoWidth || 1920;
  const k = Math.min(2, Math.max(0.55, r.w / remoteW)) * (sh === ARROW ? 0.9 : 1);
  curEl.style.width = `${sh.w * k}px`;
  curEl.style.height = `${sh.h * k}px`;
  curEl.style.transform = `translate(${r.x + cx * r.w - sh.hx * k}px, ${r.y + cy * r.h - sh.hy * k}px)`;
}

// 트랙패드 방식: 커서가 화면 밖으로 나가지 않게 확대한 화면을 따라 옮긴다
function followCursor() {
  if (zoom <= 1.01) return;
  const r = contentRect();
  if (!r) return;
  const W = stage.clientWidth, H = stage.clientHeight;
  const m = Math.min(W, H) * 0.12;
  const px = r.x + cx * r.w, py = r.y + cy * r.h;
  if (px < m) panX += m - px; else if (px > W - m) panX -= px - (W - m);
  if (py < m) panY += m - py; else if (py > H - m) panY -= py - (H - m);
  clampPan();
  applyView();
}

// ───────── 터치 ─────────

const BTN_LEFT = 0;
const BTN_RIGHT = 2;
const G = { maxN: 0, t0: 0, x0: 0, y0: 0, lx: 0, ly: 0, moved: false, drag: false, long: false, second: false, longTimer: 0, two: null };
let tapTimer = 0;
let lastTap = { at: 0, x: 0, y: 0 };
let wheelAcc = { x: 0, y: 0 };

// 트랙패드 방식: 움직임은 가끔 빠질 수 있는 빠른 채널로 가므로, 누를 때 커서 자리를 같이 보내 엉뚱한 곳을 누르지 않게 한다
let padMoved = false;
const padPos = () => (mode === 'pad' && padMoved ? { x: round(cx), y: round(cy) } : null);

function click(b, p = padPos()) {
  send({ t: 'mb', b, d: 1, ...(p || {}) });
  send({ t: 'mb', b, d: 0, ...(p || {}) });
}

function wheel(dxPx, dyPx) {
  wheelAcc.y += dyPx * 2.4;
  wheelAcc.x += -dxPx * 2.4;
  const dy = Math.trunc(wheelAcc.y), dx = Math.trunc(wheelAcc.x);
  wheelAcc.y -= dy;
  wheelAcc.x -= dx;
  if (dy || dx) send({ t: 'wh', dy, dx });
}

function padMove(dx, dy) {
  const r = contentRect();
  if (!r) return;
  const v = Math.hypot(dx, dy);
  const k = 1.3 * (1 + Math.min(1.6, v / 14)); // 빨리 밀면 더 멀리
  cx = clamp(cx + (dx * k) / r.w);
  cy = clamp(cy + (dy * k) / r.h);
  padMoved = true;
  sendMove({ t: 'mv', x: round(cx), y: round(cy) });
  placeCursor();
  followCursor();
}

function centroid(ts) {
  let x = 0, y = 0;
  for (const t of ts) { x += t.clientX; y += t.clientY; }
  return { x: x / ts.length, y: y / ts.length };
}

function spread(ts) { return Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY) || 1; }

function endOne() {
  clearTimeout(G.longTimer);
  if (G.drag) {
    const p = mode === 'touch' ? norm(G.lx, G.ly) : padPos();
    send({ t: 'mb', b: BTN_LEFT, d: 0, ...(p || {}) });
  }
  G.drag = false;
}

function onTouchStart(e) {
  e.preventDefault();
  if (!live()) return;
  const ts = e.touches;
  G.maxN = Math.max(G.maxN, ts.length);
  if (ts.length === 1 && G.maxN === 1) {
    const t = ts[0];
    Object.assign(G, { t0: performance.now(), x0: t.clientX, y0: t.clientY, lx: t.clientX, ly: t.clientY, moved: false, drag: false, long: false, second: false });
    if (mode === 'pad') {
      // 톡 누른 뒤 바로 다시 누르면: 끌기(움직이면) 또는 두 번 클릭(떼면)
      if (tapTimer && G.t0 - lastTap.at < 300 && Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 50) {
        clearTimeout(tapTimer);
        tapTimer = 0;
        G.second = true;
      }
    } else {
      const p = norm(t.clientX, t.clientY);
      if (p) { cx = p.x; cy = p.y; sendMove({ t: 'mv', ...p }); placeCursor(); }
      G.longTimer = setTimeout(() => {
        if (G.moved || G.maxN !== 1) return;
        G.long = true;
        click(BTN_RIGHT, norm(G.x0, G.y0));
        if (navigator.vibrate) navigator.vibrate(12);
      }, 520);
    }
  } else if (ts.length === 2) {
    endOne();
    const c = centroid(ts);
    G.two = { t0: performance.now(), d0: spread(ts), c0: c, lc: c, z0: zoom, px0: panX, py0: panY, moved: false, zooming: false };
    wheelAcc = { x: 0, y: 0 };
  }
}

function onTouchMove(e) {
  e.preventDefault();
  if (!live()) return;
  const ts = e.touches;
  if (ts.length === 1 && G.maxN === 1) {
    const t = ts[0];
    const dx = t.clientX - G.lx, dy = t.clientY - G.ly;
    if (!G.moved && Math.hypot(t.clientX - G.x0, t.clientY - G.y0) > 8) {
      G.moved = true;
      clearTimeout(G.longTimer);
      if (G.second || (mode === 'touch' && !G.long)) {
        G.drag = true;
        send({ t: 'mb', b: BTN_LEFT, d: 1, ...((mode === 'touch' ? norm(G.x0, G.y0) : padPos()) || {}) });
      }
    }
    G.lx = t.clientX;
    G.ly = t.clientY;
    if (!G.moved) return;
    if (mode === 'pad') padMove(dx, dy);
    else if (G.drag) {
      const p = norm(t.clientX, t.clientY);
      if (p) { cx = p.x; cy = p.y; sendMove({ t: 'mv', ...p }); placeCursor(); }
    }
  } else if (ts.length === 2 && G.two) {
    const g = G.two;
    const d = spread(ts), c = centroid(ts);
    if (!g.zooming && Math.abs(d / g.d0 - 1) > 0.12) {
      g.zooming = true;
      g.moved = true;
      Object.assign(g, { d0: d, c0: c, z0: zoom, px0: panX, py0: panY });
    }
    if (g.zooming) {
      const sr = stage.getBoundingClientRect();
      const z = clamp((g.z0 * d) / g.d0, 1, 5);
      // 처음에 손가락 가운데 있던 곳이 손가락을 따라오게
      panX = c.x - sr.left - ((g.c0.x - sr.left - g.px0) / g.z0) * z;
      panY = c.y - sr.top - ((g.c0.y - sr.top - g.py0) / g.z0) * z;
      zoom = z;
      clampPan();
      applyView();
    } else {
      if (!g.moved && Math.hypot(c.x - g.c0.x, c.y - g.c0.y) > 8) g.moved = true;
      if (g.moved) {
        const dx = c.x - g.lc.x, dy = c.y - g.lc.y;
        if (mode === 'touch' && zoom > 1.02) { panX += dx; panY += dy; clampPan(); applyView(); } else wheel(dx, dy);
      }
    }
    g.lc = c;
  }
}

function onTouchEnd(e) {
  e.preventDefault();
  if (!live()) { if (!e.touches.length) G.maxN = 0; return; }
  if (e.touches.length) {
    if (e.touches.length === 1 && G.two) G.two.lc = centroid(e.touches);
    return;
  }
  const now = performance.now();
  if (G.maxN === 1) {
    const quick = now - G.t0 < 300;
    if (mode === 'pad') {
      if (G.drag) endOne();
      else if (G.second && !G.moved) { click(BTN_LEFT); click(BTN_LEFT); }
      else if (!G.moved && quick) {
        lastTap = { at: now, x: G.x0, y: G.y0 };
        tapTimer = setTimeout(() => { tapTimer = 0; click(BTN_LEFT); }, 240);
      }
    } else {
      clearTimeout(G.longTimer);
      if (G.drag) endOne();
      else if (!G.long && !G.moved) click(BTN_LEFT, norm(G.x0, G.y0));
    }
  } else if (G.maxN === 2 && G.two && !G.two.moved && now - G.two.t0 < 350) {
    click(BTN_RIGHT, mode === 'touch' ? norm(G.two.c0.x, G.two.c0.y) : padPos());
  } else if (G.maxN === 3 && now - G.t0 < 600) {
    toggleKbd();
  }
  G.maxN = 0;
  G.two = null;
  G.drag = false;
}

stage.addEventListener('touchstart', onTouchStart, { passive: false });
stage.addEventListener('touchmove', onTouchMove, { passive: false });
stage.addEventListener('touchend', onTouchEnd, { passive: false });
stage.addEventListener('touchcancel', () => {
  endOne();
  G.maxN = 0;
  G.two = null;
}, { passive: false });
stage.addEventListener('contextmenu', (e) => e.preventDefault());

// 마우스가 있는 기기 (PC 브라우저·태블릿 마우스)
stage.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !live()) return;
  const p = norm(e.clientX, e.clientY);
  if (!p || (p.x === cx && p.y === cy)) return;
  cx = p.x; cy = p.y;
  sendMove({ t: 'mv', ...p });
  placeCursor();
});
stage.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || !live()) return;
  e.preventDefault();
  try { stage.setPointerCapture(e.pointerId); } catch { /* */ }
  send({ t: 'mb', b: e.button, d: 1, ...(norm(e.clientX, e.clientY) || {}) });
});
stage.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse' || !live()) return;
  send({ t: 'mb', b: e.button, d: 0, ...(norm(e.clientX, e.clientY) || {}) });
});
stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (!live()) return;
  const k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 360 : 1.2;
  wheelAcc.y += -e.deltaY * k;
  wheelAcc.x += e.deltaX * k;
  const dy = Math.trunc(wheelAcc.y), dx = Math.trunc(wheelAcc.x);
  wheelAcc.y -= dy; wheelAcc.x -= dx;
  if (dy || dx) send({ t: 'wh', dy, dx });
}, { passive: false });

// ───────── 키보드 ─────────
// 글자는 숨은 입력 칸에 친 것을 그대로 보낸다 ({t:'txt'}, 한글 포함). 지우기는 칸 앞에 둔 공백이 줄어든 만큼 Backspace.

const SENT = '  ';
const mods = new Set();
let composing = false;

function kbdReset() {
  kbd.value = SENT;
  try { kbd.setSelectionRange(SENT.length, SENT.length); } catch { /* */ }
}

function showKbd() {
  kbdReset();
  kbd.focus({ preventScroll: true });
}

function toggleKbd() {
  if (document.activeElement === kbd) kbd.blur();
  else showKbd();
}

function renderMods() {
  for (const b of document.querySelectorAll('#keys [data-mod]')) b.classList.toggle('on', mods.has(b.dataset.mod));
}

function keyTap(code) {
  if (!live()) return;
  send({ t: 'combo', codes: [...mods, code] });
  if (mods.size) { mods.clear(); renderMods(); }
}

function charCode(ch) {
  if (/^[a-z]$/i.test(ch)) return { code: 'Key' + ch.toUpperCase(), shift: ch !== ch.toLowerCase() };
  if (/^[0-9]$/.test(ch)) return { code: 'Digit' + ch, shift: false };
  if (ch === ' ') return { code: 'Space', shift: false };
  if (ch === '\n') return { code: 'Enter', shift: false };
  return null;
}

function typeText(s) {
  if (!live() || !s) return;
  // Ctrl·Alt·Win을 눌러 둔 채 친 글자는 키로 보낸다 (Ctrl+C 같은 단축키)
  const held = mods.has('ControlLeft') || mods.has('AltLeft') || mods.has('MetaLeft');
  if (held || !canTxt) {
    for (const ch of s) {
      const k = charCode(ch);
      if (k) send({ t: 'combo', codes: [...mods, ...(k.shift && !mods.has('ShiftLeft') ? ['ShiftLeft'] : []), k.code] });
      else if (canTxt) send({ t: 'txt', s: ch });
      else if (!txtWarned) { txtWarned = true; toast('상대 PC의 너머를 1.8.0 이상으로 업데이트하면 한글과 기호도 칠 수 있어요', 4500); }
    }
    if (mods.size) { mods.clear(); renderMods(); }
    return;
  }
  for (let i = 0; i < s.length; i += 200) send({ t: 'txt', s: s.slice(i, i + 200) });
}

function kbdFlush() {
  const v = kbd.value;
  if (v === SENT) return;
  let k = 0;
  while (k < v.length && k < SENT.length && v[k] === SENT[k]) k++;
  for (let i = k; i < SENT.length; i++) keyTap('Backspace');
  const added = v.slice(k);
  if (added) typeText(added);
  kbdReset();
}

kbd.addEventListener('compositionstart', () => { composing = true; });
kbd.addEventListener('compositionend', () => { composing = false; setTimeout(kbdFlush, 0); });
kbd.addEventListener('input', (e) => { if (!composing && !e.isComposing) kbdFlush(); });
kbd.addEventListener('keydown', (e) => {
  // 하드웨어 키보드의 화살표·Esc 같은 키 (글자가 안 생기는 키)
  if (e.isComposing || e.keyCode === 229) return;
  const special = /^(Arrow|Page|Home$|End$|Escape$|Tab$|Delete$|Insert$|F\d{1,2}$)/.test(e.code);
  if (special || ((e.ctrlKey || e.altKey || e.metaKey) && /^(Key|Digit)/.test(e.code))) {
    e.preventDefault();
    const extra = [e.ctrlKey && 'ControlLeft', e.altKey && 'AltLeft', e.shiftKey && 'ShiftLeft', e.metaKey && 'MetaLeft'].filter(Boolean);
    for (const m of extra) mods.add(m);
    keyTap(e.code);
  }
});
kbd.addEventListener('focus', () => {
  $('keys').hidden = false;
  document.body.classList.add('kbd');
  placeKeys();
});
kbd.addEventListener('blur', () => {
  $('keys').hidden = true;
  document.body.classList.remove('kbd');
  if (mods.size) { mods.clear(); renderMods(); }
});

// 키 줄을 눌러도 입력 칸에서 초점이 빠지지 않게
$('keys').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
$('keys').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'keys-close') { kbd.blur(); return; }
  if (b.dataset.mod) {
    if (mods.has(b.dataset.mod)) mods.delete(b.dataset.mod); else mods.add(b.dataset.mod);
    renderMods();
  } else if (b.dataset.k) keyTap(b.dataset.k);
});

// iOS: 키보드가 올라오면 화면 높이가 줄지 않으니 키 줄을 키보드 위로 올린다
function placeKeys() {
  const vv = window.visualViewport;
  if (!vv) return;
  const off = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  $('keys').style.transform = off > 1 ? `translateY(${-off}px)` : '';
}
if (window.visualViewport) {
  visualViewport.addEventListener('resize', placeKeys);
  visualViewport.addEventListener('scroll', placeKeys);
}

// PC 브라우저: 실제 키보드 (입력 칸 밖에서)
const hwKeys = Keys.tracker((m) => send(m));
const inInput = (e) => !!(e.target && e.target.closest && e.target.closest('input,textarea'));
window.addEventListener('keydown', (e) => {
  if (Keys.isText(e)) return; // 글자는 아래 keypress에서
  const rep = hwKeys.note(hwKeys.idOf(e), true, e.repeat);
  if (!live() || !$('sheet').hidden || inInput(e)) return;
  e.preventDefault();
  hwKeys.event(e, rep);
});
window.addEventListener('keyup', (e) => {
  if (Keys.isText(e)) return;
  const id = hwKeys.idOf(e);
  hwKeys.note(id, false);
  if (!live()) return;
  // 누른 뒤에 입력 칸으로 옮겨 갔어도 뗀 것은 보낸다
  if (inInput(e) && !hwKeys.sent(id)) return;
  hwKeys.event(e, false);
  // Mac은 Command를 누르고 있는 동안 다른 키를 뗐다는 신호가 없다
  if (/^Meta/.test(e.code)) hwKeys.release();
});
window.addEventListener('keypress', (e) => {
  if (e.charCode < 32 || !live() || !$('sheet').hidden || inInput(e)) return;
  e.preventDefault();
  if (canTxt) send({ t: 'txt', s: String.fromCharCode(e.charCode) });
});
window.addEventListener('blur', () => hwKeys.reset());
document.addEventListener('visibilitychange', () => { if (document.hidden) hwKeys.reset(); });

// ───────── 메뉴 ─────────

function openSheet() {
  renderSheet();
  $('sheet').hidden = false;
  $('sheet-bg').hidden = false;
  updateQuick();
}

function closeSheet() {
  $('sheet').hidden = true;
  $('sheet-bg').hidden = true;
}

function seg(el, attr, value) {
  for (const b of el.querySelectorAll('button')) b.classList.toggle('on', b.dataset[attr] === value);
}

function renderSheet() {
  $('s-host').textContent = hostName || NM.fmtId(args && args.id);
  seg($('m-mode'), 'mode', mode);
  seg($('m-q'), 'q', quality);
  $('m-sound-l').textContent = video.muted ? '소리 켜기' : '소리 끄기';
  $('m-sound').classList.toggle('on', !video.muted);
  $('m-full').hidden = !window.NeomeoAndroid && !document.documentElement.requestFullscreen;
  $('m-zoom').hidden = zoom <= 1.01;
  const mons = (disp && disp.monitors) || [];
  $('m-mon-l').hidden = $('m-mon').hidden = mons.length < 2;
  const box = $('m-mon');
  box.textContent = '';
  for (const mo of mons) {
    const b = document.createElement('button');
    b.textContent = String(mo.label || '모니터').replace(/\s*\(.*\)$/, '');
    b.classList.toggle('on', !!mo.current);
    b.addEventListener('click', () => { closeSheet(); send({ t: 'set-mon', id: mo.id }); toast(String(mo.label || '모니터'), 2000); });
    box.appendChild(b);
  }
  $('m-files').hidden = !filesCap;
}

async function updateQuick() {
  if (!pc) { $('s-quick').textContent = ''; return; }
  try {
    const st = await pc.getStats();
    let rtt = null;
    st.forEach((r) => { if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded' && r.currentRoundTripTime != null) rtt = r.currentRoundTripTime; });
    $('s-quick').textContent = rtt != null ? `${Math.round(rtt * 1000)}ms` : '';
  } catch { /* */ }
}

$('fab').addEventListener('click', () => { if ($('sheet').hidden) openSheet(); else closeSheet(); });
$('sheet-bg').addEventListener('click', closeSheet);
$('m-kbd').addEventListener('click', () => { closeSheet(); showKbd(); });
$('m-sound').addEventListener('click', () => {
  video.muted = !video.muted;
  video.play().catch(() => {});
  renderSheet();
});
$('m-full').addEventListener('click', () => {
  closeSheet();
  if (window.androidFullscreen) { window.androidFullscreen(); return; }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
});
$('m-zoom').addEventListener('click', () => { closeSheet(); zoom = 1; panX = 0; panY = 0; applyView(); });
$('m-mode').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  mode = b.dataset.mode;
  store.set(PREF_KEY, { ...store.get(PREF_KEY, {}), mode });
  renderSheet();
  toast(mode === 'pad' ? '트랙패드: 끌어서 커서를 움직이고 톡 눌러 클릭해요' : '화면 터치: 누른 곳을 바로 클릭해요', 2500);
});
$('m-q').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  quality = b.dataset.q;
  store.set(PREF_KEY, { ...store.get(PREF_KEY, {}), q: quality });
  send({ t: 'prefs', ...QUALITY[quality] });
  renderSheet();
});
for (const b of document.querySelectorAll('[data-combo]')) {
  b.addEventListener('click', () => {
    closeSheet();
    if (live()) send({ t: 'combo', codes: b.dataset.combo.split(',') });
  });
}
$('m-end').addEventListener('click', () => { send({ t: 'bye' }); goHome(); });

// ───────── 파일 ─────────

let fx = null;
let pullAt = 0;
let xferHide = 0;
const outbox = new Map(); // token → File[]
const inbox = new Map(); // token → { items, parts }
const MAX_IN = 1024 * 1024 * 1024; // 휴대폰 메모리에 모았다가 저장하므로 1GB까지

function saveBlob(name, blob, delay) {
  setTimeout(() => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name || '받은 파일';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }, delay);
}

const xferIo = {
  async read(token, i, off, len) {
    const f = (outbox.get(token) || [])[i];
    if (!f) throw new Error('read');
    return new Uint8Array(await f.slice(off, off + len).arrayBuffer());
  },
  async sendDone(token) { outbox.delete(token); },
  async recvOpen(list, total) {
    if (Number(total) > MAX_IN) return { ok: false, why: 'space' };
    const token = NM.randomB64(9);
    inbox.set(token, { items: list, parts: new Map() });
    return { ok: true, token };
  },
  async recvWrite(token, i, data) {
    const b = inbox.get(token);
    if (!b) throw new Error('write');
    let a = b.parts.get(i);
    if (!a) b.parts.set(i, (a = []));
    a.push(data.slice());
  },
  async recvEnd(token) {
    const b = inbox.get(token);
    inbox.delete(token);
    if (!b) return { ok: false, why: 'no-token' };
    let n = 0;
    b.items.forEach((it, i) => {
      if (it.d) return;
      saveBlob(String(it.p).split('/').pop(), new Blob(b.parts.get(i) || []), n++ * 500);
    });
    return { ok: true, files: n };
  },
  async recvAbort(token) { inbox.delete(token); },
};

function sendFiles(list) {
  const files = [...list].filter((f) => f && f.size >= 0);
  if (!files.length) return;
  if (!fx || !fx.open) { toast('파일 채널이 아직 준비되지 않았어요'); return; }
  if (fx.busy) { toast('다른 파일을 주고받는 중이에요'); return; }
  const token = NM.randomB64(9);
  outbox.set(token, files);
  const items = files.map((f) => ({ p: String(f.name || '파일').replace(/[\\/:*?"<>|]/g, '_').slice(0, 200) || '파일', s: f.size, d: 0 }));
  fx.send({ token, items, total: files.reduce((s, f) => s + f.size, 0) });
}

$('m-send').addEventListener('click', () => { closeSheet(); $('m-file').value = ''; $('m-file').click(); });
$('m-file').addEventListener('change', () => sendFiles($('m-file').files));
$('m-pull').addEventListener('click', () => {
  closeSheet();
  if (!fx || !fx.open) { toast('파일 채널이 아직 준비되지 않았어요'); return; }
  pullAt = Date.now();
  send({ t: 'f-pull' });
});

function onXfer(st) {
  const box = $('xfer');
  clearTimeout(xferHide);
  box.hidden = false;
  const out = st.dir === 'out';
  const name = st.count > 1 ? `${st.name} 외 ${st.count - 1}개` : st.name || '파일';
  const pct = st.total ? Math.floor((st.bytes / st.total) * 100) : 100;
  let title = '', meta = '', btn = '';
  if (st.phase === 'wait') { title = out ? `보낼 준비 중 · ${name}` : `받을 준비 중 · ${name}`; btn = '취소'; }
  else if (st.phase === 'run') {
    title = `${out ? '보내는 중' : '받는 중'} · ${name}`;
    meta = `${Xfer.size(st.bytes)} / ${Xfer.size(st.total)} · ${pct}%${st.rate ? ` · ${Xfer.size(st.rate)}/초` : ''}`;
    btn = '취소';
  } else if (st.phase === 'done') {
    title = out ? `보냈어요 · ${name}` : `받았어요 · ${name}`;
    meta = out ? '상대 PC의 다운로드 폴더에 있어요' : window.NeomeoAndroid ? '다운로드 → 너머 폴더에 저장했어요' : '이 기기의 다운로드에 저장했어요';
  } else if (st.phase === 'cancel') title = '취소했어요';
  else {
    title = '파일을 주고받지 못했어요';
    const limits = { 'too-many': '한 번에 파일 1,000개까지 받을 수 있어요', space: '한 번에 1GB까지 받을 수 있어요' };
    meta = !out && window.NeomeoAndroid && limits[st.why] || Xfer.why(st.why);
  }
  box.innerHTML = '<div class="x-top"><div class="x-title"></div></div><div class="x-meta"></div><div class="x-bar"><i></i></div>';
  box.querySelector('.x-title').textContent = title;
  box.querySelector('.x-meta').textContent = meta;
  box.querySelector('.x-bar i').style.width = `${st.phase === 'done' ? 100 : pct}%`;
  box.querySelector('.x-bar').hidden = st.phase !== 'run' && st.phase !== 'wait';
  if (btn) {
    const b = document.createElement('button');
    b.textContent = btn;
    b.addEventListener('click', () => { if (fx) fx.cancel(st.dir); });
    box.querySelector('.x-top').appendChild(b);
  }
  if (st.phase !== 'run' && st.phase !== 'wait') xferHide = setTimeout(() => { box.hidden = true; }, st.phase === 'done' ? 5000 : 8000);
}

// ───────── 시작 ─────────

renderRecent();
if (new URLSearchParams(location.search).has('id')) {
  $('f-id').value = NM.fmtId(new URLSearchParams(location.search).get('id'));
}
// 시험용
window.__web = () => ({ live: live(), shown, authed, mode, zoom, cx, cy, curMode, disp, canTxt, filesCap, fx: fx && fx.debug(), kbd: document.activeElement === kbd });
