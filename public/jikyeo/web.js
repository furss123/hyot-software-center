'use strict';
/* global JK, Peer */
// 지켜 휴대폰 화면. PC(src/ui/host.js)에 연결해 카메라를 실시간으로 보고, 녹화된 움직임을 받아 보고, 지키기를 켜고 끈다.
// 연결 순서와 열쇠 확인은 common.js 맨 위 설명 참고. 열쇠는 이 휴대폰 브라우저에만 저장한다.
// 안드로이드 앱(android/)도 이 화면을 그대로 쓴다. 앱에서는 android.js가 먼저 window.JkApp(QR 찍기·알림·저장·잠금·업데이트)을 만든다.

const App = window.JkApp || null;
if (App) {
  document.body.classList.add('app');
  document.getElementById('step-scan').textContent = '아래 단추를 눌러 PC에 뜬 QR 코드를 찍습니다.';
}

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const p2 = (n) => String(n).padStart(2, '0');
const hms = (t) => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const lenText = (s) => { const n = Math.max(1, Math.round(s)); return n < 60 ? `${n}초` : `${Math.floor(n / 60)}분${n % 60 ? ` ${n % 60}초` : ''}`; };
const mb = (b) => `${Math.max(0.1, b / 1024 / 1024).toFixed(b > 10 * 1024 * 1024 ? 0 : 1)}MB`;
function dayName(t) {
  const a = dayStart(t), today = dayStart(Date.now());
  if (a === today) return '오늘';
  const y = new Date(today); y.setDate(y.getDate() - 1);
  if (a === y.getTime()) return '어제';
  const d = new Date(t);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
}

const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const pcs = () => store.get('jk-pcs', []).filter((p) => p && /^\d{9}$/.test(p.id) && p.dev && p.key);
const prefs = store.get('jk-prefs', { save: false });
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const CAM = {
  none: ['PC에 연결된 카메라가 없습니다', 'PC에 웹캠을 꽂으면 바로 보입니다.'],
  missing: ['고른 카메라가 빠져 있습니다', 'PC에 카메라를 다시 꽂아 주세요.'],
  blocked: ['PC에서 카메라를 막고 있습니다', 'PC의 카메라 권한 설정을 확인해 주세요.'],
  busy: ['다른 프로그램이 카메라를 쓰고 있습니다', '그 프로그램이 끝나면 자동으로 보입니다.'],
  lost: ['카메라 연결이 끊겼습니다', 'PC에 다시 꽂으면 자동으로 보입니다.'],
};

let toastTimer = 0;
function toast(text, ms = 3000) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, ms);
}

async function deviceName() {
  if (prefs.name) return prefs.name;
  if (App) return App.device;
  if (/iPhone/.test(navigator.userAgent)) return '아이폰';
  if (isIOS) return '아이패드';
  try {
    const h = await navigator.userAgentData.getHighEntropyValues(['model']);
    if (h.model) return h.model.slice(0, 40);
  } catch { /* 지원하지 않는 브라우저 */ }
  return /Android/.test(navigator.userAgent) ? 'Android 휴대폰' : '브라우저';
}

// 예/아니요를 묻는 창
let answer = null;
function askUser(title, text, yes, danger) {
  if (answer) answer(false);
  $('ask-t').textContent = title;
  $('ask-s').textContent = text;
  $('ask-yes').textContent = yes;
  $('ask-yes').style.background = $('ask-yes').style.borderColor = danger ? 'var(--ember)' : '';
  $('ask-bg').hidden = false;
  $('ask-no').focus({ preventScroll: true });
  return new Promise((r) => { answer = (v) => { answer = null; $('ask-bg').hidden = true; r(v); }; });
}
$('ask-no').onclick = () => { if (answer) answer(false); };
$('ask-yes').onclick = () => { if (answer) answer(true); };
$('ask-bg').onclick = (e) => { if (e.target === $('ask-bg') && answer) answer(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && answer) answer(false); });

function ago(t) {
  if (!t) return '';
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return '방금 봤습니다';
  if (m < 60) return `${m}분 전에 봤습니다`;
  if (dayStart(t) === dayStart(Date.now())) return `오늘 ${hms(t).slice(0, 5)}에 봤습니다`;
  return `${dayName(t)}에 봤습니다`;
}

// ───────── 처음 화면 ─────────

let link = null; // QR로 들어온 { id, code }
let adding = false; // PC 추가를 눌렀는지

function showHome(err) {
  disconnect();
  target = null;
  $('session').hidden = true;
  $('home').hidden = false;
  document.title = '지켜';
  const list = pcs();
  const form = !list.length || adding || !!link;
  $('panel').hidden = true;
  closePlayer();
  $('pcs-box').hidden = form;
  $('form').hidden = !form;
  $('hello-s').hidden = !!list.length;
  $('pcs').replaceChildren(...list.map((p) => {
    const li = el('li'), b = el('button'), w = el('span', '', p.name || JK.fmtId(p.id));
    w.append(el('small', '', ago(p.last)));
    b.append(w);
    b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M9.500 5.500L16 12l-6.500 6.500"/></svg>');
    b.onclick = () => open(p);
    li.append(b);
    return li;
  }));
  $('steps').hidden = $('f-manual').hidden = !!link;
  $('f-scan').hidden = !App || !!link;
  $('form-t').textContent = link ? '이 휴대폰을 연결할까요?' : 'PC 등록하기';
  $('form-s').hidden = !link;
  if (link) $('form-s').textContent = `PC 번호 ${JK.fmtId(link.id)}의 카메라와 녹화된 영상을 이 휴대폰에서 볼 수 있게 됩니다.`;
  $('f-cancel').hidden = !link && !list.length;
  $('get-app').hidden = !!App || !/Android/.test(navigator.userAgent);
  manual(!link && !$('fields').hidden);
  formError(err || '');
  if (err && !form) toast(err, 6000); // 다른 PC가 있으면 등록 칸이 안 보인다
}

// 번호로 등록하는 칸 펼치기
function manual(on) {
  $('fields').hidden = !on;
  $('f-manual').setAttribute('aria-expanded', on);
  $('f-go').hidden = !on && !link;
  $('f-go').classList.toggle('primary', true);
}
$('f-manual').onclick = () => { manual($('fields').hidden); if (!$('fields').hidden) $('f-id').focus(); };
$('add-open').onclick = () => { adding = true; showHome(); scrollTo(0, 0); };
$('f-cancel').onclick = () => { adding = false; link = null; manual(false); showHome(); };
$('f-scan').onclick = async () => {
  formError('');
  const r = await App.scan();
  if (r.error === 'denied') { formError('카메라를 쓸 수 없습니다. 휴대폰 설정에서 지켜의 카메라 권한을 허용하거나 번호로 등록해 주세요.'); return; }
  if (r.text && !takeLink(r.text)) formError('지켜의 QR 코드가 아닙니다. PC에서 지켜 > 휴대폰 > QR 코드 보기를 눌러 주세요.');
};
// QR 주소에서 PC 번호와 연결 코드를 꺼낸다
function takeLink(text) {
  const m = /^https:\/\/hyot\.dev\/jikyeo\/#p=(\d{9})\.([A-Z0-9]{8})$/i.exec(String(text).trim());
  if (!m) return false;
  link = { id: m[1], code: m[2].toUpperCase() };
  showHome();
  return true;
}

function formError(t) { $('f-err').textContent = t; $('f-err').hidden = !t; $('f-go').disabled = false; $('f-go').textContent = '연결'; }

$('f-id').oninput = (e) => { const v = JK.fmtId(e.target.value); if (v !== e.target.value) e.target.value = v; };
$('f-code').oninput = (e) => { const v = JK.fmtCode(e.target.value); if (v !== e.target.value) e.target.value = v; };
$('form').onsubmit = (e) => {
  e.preventDefault();
  const id = link ? link.id : JK.cleanId($('f-id').value), code = link ? link.code : JK.cleanCode($('f-code').value);
  if (id.length !== 9) { formError('PC 번호는 숫자 9자리입니다'); return; }
  if (code.length !== 8) { formError('연결 코드는 8자리입니다'); return; }
  if (document.activeElement) document.activeElement.blur();
  formError('');
  $('f-go').disabled = true;
  $('f-go').textContent = '연결하는 중';
  connect({ id, code });
};

// ───────── 연결 ─────────

let target = null; // { id, dev, key, name } 또는 처음 연결할 때 { id, code }
let link0 = null; // 지금 연결 { peer, conn, pc, bin, ok, ... }
let retryN = 0;
let retryTimer = 0;
let host = null; // PC가 알려 준 상태
let wantClip = ''; // 알림을 눌러 들어온 영상

function open(p) {
  target = p;
  link = null;
  adding = false;
  setup = null;
  retryN = 0;
  items = [];
  more = false;
  host = null;
  $('home').hidden = true;
  $('session').hidden = false;
  $('t-name').textContent = p.name || JK.fmtId(p.id);
  document.title = `지켜 · ${p.name || ''}`;
  renderGuard();
  renderList();
  connect(p);
}

function disconnect() {
  clearTimeout(retryTimer);
  const l = link0;
  link0 = null;
  if (!l) return;
  clearTimeout(l.timer);
  clearInterval(l.beat);
  try { if (l.conn) l.conn.close(); } catch { /* */ }
  try { if (l.pc) l.pc.close(); } catch { /* */ }
  try { l.peer.destroy(); } catch { /* */ }
  for (const j of jobs.values()) if (j.fail) j.fail();
  jobs.clear();
  $('live').srcObject = null;
  liveOn = false;
  lock(false);
  renderStage();
}

function send(m) { try { if (link0 && link0.ok && link0.conn.open) link0.conn.send(m); } catch { /* */ } }

let note = { t: '연결하는 중', s: '', spin: true };
function cover(t, s = '', opt = {}) { note = { t, s, spin: opt.spin !== false, retry: !!opt.retry }; renderStage(); }

// 끊겼을 때: 화면이 보이는 동안 자동으로 다시 연결한다
function broken(t, s, { stop = false } = {}) {
  const pairing = target && target.code;
  disconnect();
  if (pairing) { showHome(s ? `${t}. ${s}` : t); return; }
  if (stop) { cover(t, s, { spin: false, retry: true }); return; }
  retryN++;
  cover(t, s, { spin: false, retry: true });
  if (retryN <= 8) retryTimer = setTimeout(() => { if (!document.hidden && target) connect(target, true); }, Math.min(2000 * retryN, 15000));
}

function connect(p, again) {
  disconnect();
  target = p;
  if (!p.code) cover(again ? '다시 연결하는 중' : '연결하는 중');
  if (navigator.onLine === false) { broken('인터넷에 연결되어 있지 않습니다', 'Wi-Fi나 모바일 데이터를 켜 주세요'); return; }
  let peer;
  try { peer = new Peer(JK.peerOptions()); } catch { broken('이 브라우저에서는 볼 수 없습니다', '크롬이나 사파리에서 열어 주세요', { stop: true }); return; }
  const l = { peer, conn: null, pc: null, bin: null, ok: false, timer: 0, beat: 0, said: '', ice: [] };
  link0 = l;
  l.timer = setTimeout(() => {
    if (l !== link0) return;
    if (!l.conn || !l.conn.open) broken('PC와 직접 연결하지 못했습니다', 'PC가 켜져 있는지 확인하고, Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요');
    else broken('PC가 응답하지 않습니다', '');
  }, 25000);
  peer.on('open', async () => {
    if (l !== link0) return;
    const conn = peer.connect(JK.peerId(p.id), { reliable: true, serialization: 'json', metadata: { name: await deviceName(), v: 1 } });
    if (l !== link0) return;
    l.conn = conn;
    let chain = Promise.resolve();
    conn.on('data', (m) => { chain = chain.then(() => (l === link0 ? onMessage(l, m) : null)).catch((e) => { console.error(e); }); });
    conn.on('close', () => { if (l === link0) broken('연결이 끊겼습니다', '다시 연결하고 있습니다'); });
    conn.on('error', (e) => console.warn('conn', e));
  });
  peer.on('error', (e) => {
    if (l !== link0) return;
    const t = e && e.type;
    if (t === 'peer-unavailable') broken('PC가 꺼져 있거나 지켜가 실행 중이 아닙니다', p.code ? 'PC에서 지켜를 켜고 QR 코드를 다시 찍어 주세요' : '켜지면 자동으로 연결합니다');
    else if (!l.ok) broken('연결하지 못했습니다', '인터넷 연결을 확인해 주세요');
  });
}

const DENY = {
  code: '연결 코드가 맞지 않습니다', nocode: '연결 코드가 만료됐습니다. PC에서 QR 코드를 새로 열어 주세요', busy: '이미 여러 휴대폰이 연결되어 있습니다. 잠시 뒤에 다시 해 주세요',
};

async function onMessage(l, m) {
  if (!m || typeof m !== 'object') return;
  if (!l.ok) {
    if (m.t === 'hello' && !l.said) {
      const p = target;
      l.said = JK.randomB64(24);
      // 브라우저에 예전 common.js가 남아 있을 수 있다
      const fp = await (JK.printsReady || JK.prints)(l.conn.peerConnection);
      l.key = p.code ? await JK.codeKey(p.code, p.id) : p.key;
      l.parts = [String(m.n || ''), l.said, fp.theirs, fp.mine, p.id];
      const mac = await JK.mac(l.key, 'phone', l.parts);
      if (l !== link0) return;
      l.conn.send({ t: 'auth', kind: p.code ? 'pair' : 'dev', dev: p.dev || '', n: l.said, mac });
      return;
    }
    if (m.t === 'deny') {
      if (target.code) { link = null; broken(DENY[m.reason] || '연결하지 못했습니다'); return; }
      if (m.reason === 'unknown' || m.reason === 'key') { forget(target.id); showHome('PC에서 이 휴대폰의 연결을 해제했습니다. 다시 보려면 QR 코드로 연결하세요.'); return; }
      broken(DENY[m.reason] || '연결하지 못했습니다', '');
      return;
    }
    if (m.t !== 'ok' || !l.parts) return;
    // PC도 열쇠를 알고 있는지 확인한다 (PC인 척하는 곳에 연결하지 않게)
    if (!JK.same(await JK.mac(l.key, 'pc', l.parts), m.mac)) { broken('내 PC가 맞는지 확인하지 못했습니다', '', { stop: true }); return; }
    if (l !== link0) return;
    l.ok = true;
    clearTimeout(l.timer);
    retryN = 0;
    const name = String(m.name || '').slice(0, 40);
    const p = target.code ? { id: target.id, dev: String(m.dev), key: String(m.key) } : target;
    const first = !!target.code;
    p.name = name;
    p.vapid = String(m.vapid || '');
    p.last = Date.now();
    l.ver = String(m.ver || '');
    target = p;
    store.set('jk-pcs', [p, ...pcs().filter((x) => x.id !== p.id)]);
    if (first && !pcs().some((x) => x.id === p.id)) toast('이 브라우저는 연결을 저장하지 못합니다. 사생활 보호 모드를 꺼 주세요.', 6000);
    if (first) { link = null; adding = false; manual(false); $('f-id').value = $('f-code').value = ''; items = []; host = null; setup = null; $('home').hidden = true; $('session').hidden = false; }
    $('t-name').textContent = name;
    document.title = `지켜 · ${name}`;
    cover('영상을 받는 중');
    if (l.ver) send({ t: 'cfg' });
    if (first) openPanel(true); else live(watching());
    askList(true);
    l.beat = setInterval(() => ping(l), 10000);
    refreshPush();
    return;
  }
  switch (m.t) {
    case 'state':
      host = m;
      host.skew = m.now - Date.now();
      if (m.name && m.name !== target.name) renamed(String(m.name).slice(0, 40));
      renderGuard();
      renderStage();
      break;
    case 'sdp': await onOffer(l, m.sdp); break;
    case 'ice': if (l.pc && l.pc.remoteDescription) await l.pc.addIceCandidate(m.c).catch(() => {}); else l.ice.push(m.c); break;
    case 'list': onList(m); break;
    case 'new': if (!items.some((x) => x.id === m.item.id)) { items.unshift(m.item); renderList(); } break;
    case 'push': if (l.pushDone) l.pushDone(m.ok); break;
    case 'pong': l.pong = Date.now(); break;
    case 'cfg': setup = m; renderCfg(); break;
    case 'would': if (l.would && m.q === l.wouldQ) l.would(Number(m.n) || 0); break;
    case 'gone': gone(String(m.id)); break;
    case 'bye':
      if (m.reason === 'removed') { forget(target.id); showHome('PC에서 이 휴대폰의 연결을 해제했습니다.'); } else if (m.reason === 'off') broken('PC에서 휴대폰 연결을 껐습니다', '', { stop: true });
      else if (m.reason === 'again') broken('다른 창에서 보고 있습니다', '여기서 보려면 다시 연결하세요', { stop: true });
      else if (m.reason === 'media') broken('영상을 직접 받지 못했습니다', 'Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요');
      break;
    default:
  }
}

// PC 이름이 바뀌면 목록과 제목도 바꾼다
function renamed(name) {
  target.name = name;
  store.set('jk-pcs', pcs().map((p) => (p.id === target.id ? { ...p, name } : p)));
  $('t-name').textContent = $('pn-h-pc').textContent = name;
  document.title = `지켜 · ${name}`;
}

function ping(l) {
  if (l !== link0 || document.hidden) return;
  const at = Date.now();
  send({ t: 'ping' });
  setTimeout(() => { if (l === link0 && !document.hidden && (l.pong || 0) < at) broken('연결이 끊겼습니다', '다시 연결하고 있습니다'); }, 6000);
}

async function onOffer(l, sdp) {
  const pc = new RTCPeerConnection({ iceServers: JK.iceServers(), bundlePolicy: 'max-bundle' });
  l.pc = pc;
  pc.onicecandidate = (e) => { if (e.candidate) send({ t: 'ice', c: e.candidate.toJSON() }); };
  pc.ontrack = (e) => { $('live').srcObject = new MediaStream([e.track]); $('live').play().catch(() => {}); };
  pc.ondatachannel = (e) => { if (e.channel.label !== 'bin') return; l.bin = e.channel; l.bin.binaryType = 'arraybuffer'; l.bin.onmessage = (x) => onBin(x.data); };
  pc.onconnectionstatechange = () => { if (l === link0 && pc.connectionState === 'failed') broken('영상을 직접 받지 못했습니다', 'Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요'); };
  await pc.setRemoteDescription(sdp);
  for (const c of l.ice.splice(0)) await pc.addIceCandidate(c).catch(() => {});
  await pc.setLocalDescription(await pc.createAnswer());
  send({ t: 'sdp', sdp: { type: 'answer', sdp: pc.localDescription.sdp } });
}

function forget(id) { dropPush(id); store.set('jk-pcs', pcs().filter((p) => p.id !== id)); }

// ───────── 실시간 화면 ─────────

let liveOn = false;
let lastFrame = 0;
let wake = null;

function live(want) {
  const on = want && !!target && !target.code; // 영상을 보는 사이 PC 등록이 풀렸으면 켜지 않는다
  liveOn = on;
  lastFrame = 0;
  send({ t: 'live', on, save: !!prefs.save });
  lock(on);
  renderStage();
}

async function lock(on) {
  if (App) { App.awake(on); return; }
  try {
    if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    if (!on && wake) { const w = wake; wake = null; await w.release(); }
  } catch { /* */ }
}

let vt = 0;
setInterval(() => {
  const v = $('live');
  if (liveOn && v.videoWidth && v.currentTime !== vt) { vt = v.currentTime; lastFrame = Date.now(); }
  if (!$('session').hidden) renderStage();
}, 500);

function renderStage() {
  const ok = !!(link0 && link0.ok);
  const cam = host && host.cam;
  const playing = ok && lastFrame && Date.now() - lastFrame < 4000;
  $('stage').classList.toggle('flip', !!(host && host.flip));
  $('cover').hidden = !!playing;
  $('live-tag').hidden = $('stage-act').hidden = !playing;
  if (playing) {
    $('live-time').textContent = hms(Date.now() + (host ? host.skew : 0));
    $('live-tag').classList.toggle('rec', !!(host && host.rec));
    return;
  }
  let n = note;
  if (ok && cam && cam.state === 'error') { const c = CAM[cam.why] || CAM.busy; n = { t: c[0], s: c[1], spin: false }; }
  $('c-t').textContent = n.t;
  $('c-s').textContent = n.s;
  $('c-spin').hidden = !n.spin;
  $('c-retry').hidden = !n.retry;
}
$('c-retry').onclick = () => { retryN = 0; if (target) connect(target); };

$('a-full').onclick = () => full(!$('stage').classList.contains('full'));
async function full(on) {
  const s = $('stage');
  s.classList.toggle('full', on);
  if (App) { App.full(on); return; }
  try {
    if (on && document.documentElement.requestFullscreen) { await s.requestFullscreen(); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {}); } else if (document.fullscreenElement) await document.exitFullscreen();
  } catch { /* 아이폰: 화면 안에서만 크게 */ }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('stage').classList.remove('full'); });

async function saveFile(blob, name) {
  if (App) { toast(await App.save(blob, name) ? '갤러리에 저장했습니다' : '저장하지 못했습니다. 휴대폰의 빈 공간을 확인해 주세요.'); return; }
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 0) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const stampName = (t) => { const d = new Date(t); return `지켜 ${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${hms(t).replace(/:/g, '-')}`; };

$('a-snap').onclick = async () => {
  const v = $('live'), c = el('canvas');
  c.width = v.videoWidth;
  c.height = v.videoHeight;
  const x = c.getContext('2d');
  if (host && host.flip) x.setTransform(-1, 0, 0, -1, c.width, c.height);
  x.drawImage(v, 0, 0);
  const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92));
  saveFile(b, `${stampName(Date.now())}.jpg`);
};

// ───────── 지키기 ─────────

let guardWait = 0;
function renderGuard() {
  const g = host && host.guard;
  const box = $('guard');
  if (!g) { box.dataset.state = 'off'; $('g-t').textContent = '확인하는 중'; $('g-s').textContent = ''; $('g-btn').disabled = true; $('g-btn').textContent = '지키기'; return; }
  const err = g.state === 'on' && !host.rec && host.cam && host.cam.state === 'error';
  box.dataset.state = err ? 'err' : g.state;
  $('g-t').textContent = g.state === 'on' ? (host.rec ? '녹화 중' : err ? '지키지 못하는 중' : '지키는 중') : g.state === 'wait' ? '곧 시작합니다' : '쉬는 중';
  $('g-s').textContent = err ? '카메라가 다시 잡히면 이어서 지킵니다' : g.state === 'on' ? `${hms(g.since).slice(0, 5)}부터 · 오늘 움직임 ${host.today}번` : g.state === 'wait' ? 'PC에서 자리를 비울 시간을 세고 있습니다' : '움직임을 녹화하지 않습니다';
  $('g-btn').textContent = g.state === 'on' ? '그만' : g.state === 'wait' ? '취소' : '지키기';
  $('g-btn').disabled = Date.now() < guardWait;
}
$('g-btn').onclick = () => {
  if (!host) return;
  send({ t: 'guard', on: host.guard.state === 'off' });
  guardWait = Date.now() + 1200;
  renderGuard();
  setTimeout(renderGuard, 1250);
};

// ───────── 녹화된 움직임 ─────────

let items = [];
let more = false;
let q = 0;
let listFresh = false;
const thumbs = new Map(); // id → 주소
const jobs = new Map(); // 'thumb:id' | 'clip:id' → 받는 중
const byN = new Map();

function askList(fresh) {
  listFresh = fresh;
  send({ t: 'list', q: ++q, before: fresh ? 0 : items.length ? items[items.length - 1].at : 0 });
}

function onList(m) {
  if (m.q !== q) return;
  items = listFresh ? m.items : items.concat(m.items.filter((x) => !items.some((y) => y.id === x.id)));
  more = m.more;
  renderList();
  if (wantClip) { const id = wantClip; wantClip = ''; if (items.some((x) => x.id === id)) play(id); else waitClip(id); }
}

// 알림을 눌렀는데 아직 녹화 중이면, 끝나는 대로 연다
let waiting = '';
function waitClip(id) { waiting = id; if (host && host.rec) toast('아직 녹화하고 있습니다. 끝나면 바로 열어 드립니다.', 5000); }

function renderList() {
  $('none').hidden = !!items.length || !(link0 && link0.ok);
  $('more').hidden = !more;
  const out = [];
  let d = 0;
  for (const c of items) {
    const s = dayStart(c.at);
    if (s !== d) { d = s; out.push(el('h3', 'd-head', dayName(s))); }
    const b = el('button', 'ev');
    const th = el('div', 'th');
    const img = el('img');
    img.alt = '';
    if (thumbs.has(c.id)) img.src = thumbs.get(c.id); else { img.hidden = true; b.dataset.need = c.id; }
    th.append(img);
    if (!c.seen) th.append(el('i', 'new'));
    const t = el('div', 'in');
    t.append(el('b', '', hms(c.at)), el('small', '', `${lenText(c.dur)}${c.star ? ' · 보관' : ''}`));
    const w = el('div', 'wave');
    for (const v of c.act.length > 14 ? c.act.filter((_, i) => i % 2 === 0) : c.act) { const i = el('i'); i.style.height = `${Math.round(Math.min(1, Math.sqrt(v / 50)) * 100)}%`; w.append(i); }
    b.append(th, t, w);
    b.onclick = () => play(c.id);
    out.push(b);
  }
  $('list').replaceChildren(...out);
  for (const b of $('list').querySelectorAll('[data-need]')) seer.observe(b);
  if (waiting && items.some((x) => x.id === waiting)) { const id = waiting; waiting = ''; play(id); }
}
$('more').onclick = () => askList(false);

// 화면에 보이는 것만 작은 그림을 받는다
const seer = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    seer.unobserve(e.target);
    const id = e.target.dataset.need, img = e.target.querySelector('img');
    fetchBlob('thumb', id).then((b) => {
      if (!thumbs.has(id)) thumbs.set(id, URL.createObjectURL(b));
      for (const x of $('list').querySelectorAll(`[data-need="${id}"] img`)) { x.src = thumbs.get(id); x.hidden = false; }
      if (img) img.hidden = false;
    }).catch(() => {});
  }
}, { rootMargin: '200px' });

function fetchBlob(kind, id, onProgress) {
  const k = `${kind}:${id}`;
  const old = jobs.get(k);
  if (old) { if (onProgress) old.progress = onProgress; return old.promise; }
  if (!link0 || !link0.ok) return Promise.reject(new Error('연결 안 됨'));
  const j = { parts: [], got: 0, size: 0, progress: onProgress };
  j.promise = new Promise((r, x) => { j.done = r; j.fail = () => x(new Error('끊김')); });
  j.promise.catch(() => {});
  jobs.set(k, j);
  send({ t: 'get', kind, id });
  return j.promise;
}

function onBin(data) {
  if (typeof data === 'string') {
    let m;
    try { m = JSON.parse(data); } catch { return; }
    const k = `${m.kind}:${m.id}`, j = jobs.get(k);
    if (!j) return;
    if ('size' in m) { byN.set(m.n, j); j.size = m.size; if (m.size < 0) { jobs.delete(k); j.fail(); } return; }
    if (m.end) {
      byN.delete(m.n);
      jobs.delete(k);
      if (m.stop || j.got !== j.size) j.fail(); else j.done(new Blob(j.parts, { type: m.kind === 'thumb' ? 'image/jpeg' : 'video/mp4' }));
    }
    return;
  }
  const j = byN.get(new DataView(data).getUint32(0));
  if (!j) return;
  j.parts.push(new Uint8Array(data, 4));
  j.got += data.byteLength - 4;
  if (j.progress) j.progress(j.got, j.size);
}

// ───────── 영상 보기 ─────────

let cur = null;
let curBlob = null;

async function play(id) {
  const c = items.find((x) => x.id === id);
  if (!c) return;
  cur = id;
  curBlob = null;
  $('p-t').textContent = `${dayName(c.at)} ${hms(c.at)}`;
  $('p-s').textContent = `${lenText(c.dur)} · ${mb(c.size)}`;
  $('p-star').textContent = c.star ? '★ 보관 중' : '보관';
  $('p-save').disabled = true;
  $('p-del').hidden = !(link0 && link0.ver);
  $('p-del').disabled = false;
  $('p-load').hidden = false;
  $('p-bar').style.width = '0';
  $('p-pct').textContent = '영상을 받는 중';
  if ($('player').hidden) { full(false); $('player').hidden = false; history.pushState({ player: 1 }, ''); if (App) App.dark(true); }
  live(false); // 받는 동안 실시간 영상은 잠시 멈춘다
  if (!c.seen) { c.seen = 1; send({ t: 'seen', id }); }
  try {
    const b = await fetchBlob('clip', id, (a, s) => { if (cur === id) { $('p-bar').style.width = `${(a / s) * 100}%`; $('p-pct').textContent = `${Math.floor((a / s) * 100)}%`; } });
    if (cur !== id) return;
    curBlob = b;
    const v = $('p-video');
    v.src = URL.createObjectURL(b);
    $('p-load').hidden = true;
    $('p-save').disabled = false;
    v.play().catch(() => {});
  } catch { if (cur === id) $('p-pct').textContent = '영상을 받지 못했습니다. 닫고 다시 눌러 주세요.'; }
}

function closePlayer() {
  if ($('player').hidden) return;
  if (cur && !curBlob) send({ t: 'cancel', id: cur });
  cur = null;
  curBlob = null;
  const v = $('p-video');
  v.pause();
  if (v.src) URL.revokeObjectURL(v.src);
  v.removeAttribute('src');
  v.load();
  $('player').hidden = true;
  if (App) App.dark(false);
  renderList();
  live(watching());
}
$('p-close').onclick = () => history.back();
addEventListener('popstate', () => { if (answer) answer(false); closePlayer(); closePanel(); });
$('p-star').onclick = () => { const c = items.find((x) => x.id === cur); c.star = c.star ? 0 : 1; send({ t: 'star', id: cur, on: !!c.star }); $('p-star').textContent = c.star ? '★ 보관 중' : '보관'; toast(c.star ? '자동으로 지우지 않습니다' : '보관을 풀었습니다'); };
$('p-del').onclick = async () => {
  const id = cur;
  if (!(await askUser('이 영상을 지울까요?', 'PC의 휴지통으로 옮깁니다.', '지우기', true)) || cur !== id) return;
  $('p-del').disabled = true;
  send({ t: 'del', id });
  setTimeout(() => { if (cur === id && !$('player').hidden) { $('p-del').disabled = false; toast('지우지 못했습니다. PC에서 확인해 주세요.'); } }, 8000);
};
// PC에서 지워진 영상
function gone(id) {
  const was = cur === id && !$('player').hidden;
  items = items.filter((x) => x.id !== id);
  renderList();
  if (was) { toast('지웠습니다'); history.back(); }
}
$('p-save').onclick = () => { const c = items.find((x) => x.id === cur); if (curBlob) saveFile(curBlob, `${stampName(c.at)}.mp4`); };

// ───────── 알림 ─────────
// PC마다 따로 등록한다 (PC가 가진 열쇠로 등록해야 그 PC만 알림을 보낼 수 있다)

const canPush = () => !!App || 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const scopeOf = (id) => `./push/${id}/`;

async function pushReg(id, make) {
  const scope = new URL(scopeOf(id), location.href).href;
  let r = (await navigator.serviceWorker.getRegistrations()).find((x) => x.scope === scope);
  if (!r && make) {
    r = await navigator.serviceWorker.register('sw.js', { scope: scopeOf(id) });
    // 구독하려면 켜질 때까지 기다려야 한다
    for (let i = 0; i < 50 && !r.active; i++) await new Promise((x) => setTimeout(x, 100));
  }
  return r || null;
}

// 지금 등록되어 있는 알림 주소
async function curSub(id) {
  if (App) return App.push.sub(id);
  const r = await pushReg(id, false), s = r && await r.pushManager.getSubscription();
  return s ? s.toJSON() : null;
}

async function tellPush(sub) {
  const l = link0;
  if (!l || !l.ok) return false;
  const done = new Promise((r) => { l.pushDone = r; setTimeout(() => r(false), 8000); });
  send({ t: 'push', sub: sub || null });
  return done;
}

async function enablePush() {
  if (!canPush()) { toast(isIOS && !standalone ? '공유 > 홈 화면에 추가로 만든 앱에서 켤 수 있습니다' : '이 브라우저는 알림을 받을 수 없습니다', 5000); return false; }
  if (App) {
    const p = target, r = await App.push.enable(p.id, p.vapid);
    if (r.error === 'denied') { toast('알림이 막혀 있습니다. 휴대폰 설정에서 지켜의 알림을 허용해 주세요.', 5000); return false; }
    if (r.error === 'nogms') { toast('이 휴대폰에는 Google Play 서비스가 없어서 알림을 받을 수 없습니다.', 6000); return false; }
    if (r.error || !(await tellPush(r.sub))) { toast('알림을 켜지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.', 5000); return false; }
    toast('움직임이 잡히면 알려 드립니다');
    return true;
  }
  if ((await Notification.requestPermission()) !== 'granted') { toast('알림이 막혀 있습니다. 브라우저 설정에서 허용해 주세요.', 5000); return false; }
  try {
    const p = target;
    const r = await pushReg(p.id, true);
    const key = Uint8Array.from(atob(p.vapid.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    let sub = await r.pushManager.getSubscription();
    if (sub && JK.b64(sub.options.applicationServerKey) !== JK.b64(key)) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    if (!(await tellPush(sub.toJSON()))) throw new Error('PC가 받지 않음');
    toast('움직임이 잡히면 알려 드립니다');
    return true;
  } catch (e) { console.error(e); toast('알림을 켜지 못했습니다. 잠시 뒤에 다시 해 주세요.'); return false; }
}

async function dropPush(id) {
  if (App) { await App.push.drop(id); return; }
  try { const r = await pushReg(id, false); if (r) { const s = await r.pushManager.getSubscription(); if (s) await s.unsubscribe(); await r.unregister(); } } catch { /* */ }
}

async function pushOn() {
  if (App) return !!target && App.push.on(target.id);
  if (!canPush() || Notification.permission !== 'granted' || !target) return false;
  const r = await pushReg(target.id, false);
  return !!(r && await r.pushManager.getSubscription());
}

// 연결할 때마다: 켜 둔 알림은 PC에 다시 알려 주고(등록이 바뀌었을 수 있음), 안 켰으면 한 번 권한다
async function refreshPush() {
  if (!target) return;
  if (await pushOn()) { const s = await curSub(target.id); if (s) tellPush(s); $('tip').hidden = true; return; }
  const said = store.get('jk-tip', {})[target.id];
  const iosTip = isIOS && !standalone;
  if (said || (!canPush() && !iosTip) || (!App && canPush() && Notification.permission === 'denied')) { $('tip').hidden = true; return; }
  $('tip-t').textContent = iosTip ? '아이폰은 홈 화면에 추가해야 알림을 받을 수 있습니다. 사파리 아래쪽 공유 버튼에서 홈 화면에 추가를 고르고, 새로 생긴 앱에서 연결 코드를 한 번 더 넣어 주세요.' : '지키는 중에 움직임이 잡히면 이 휴대폰으로 알려 드릴까요?';
  $('tip-yes').hidden = iosTip;
  $('tip-no').textContent = iosTip ? '알겠습니다' : '나중에';
  $('tip').hidden = false;
}
const tipDone = () => { const s = store.get('jk-tip', {}); s[target.id] = 1; store.set('jk-tip', s); $('tip').hidden = true; };
$('tip-no').onclick = tipDone;
$('tip-yes').onclick = async () => { if (await enablePush()) tipDone(); };

// ───────── 설정 ─────────
// 이 휴대폰 설정(알림·데이터 절약·앱 잠금)과, PC가 허락한 PC 설정. 처음 연결한 직후에는 꼭 필요한 것만 보여 준다.

let setup = null; // PC 설정 { v, cams, use }
const watching = () => !document.hidden && $('player').hidden && $('panel').hidden;

async function openPanel(first) {
  const pc = !!(target && !target.code);
  $('panel').className = `${first ? 'setup' : ''}${pc ? '' : ' nopc'}`;
  $('pn-t').textContent = first ? '기본 설정' : '설정';
  $('pn-lead').hidden = $('pn-done').hidden = !first;
  $('pn-h-pc').textContent = (pc && target.name) || 'PC';
  $('s-save').checked = !!prefs.save;
  $('s-name').value = await deviceName();
  if (App) { $('s-lock').checked = App.lock; $('s-ver').textContent = App.version; }
  $('s-push').checked = pc && await pushOn();
  $('s-push-s').textContent = canPush() ? '지키는 중에 움직임이 잡히거나 카메라가 끊기면' : isIOS && !standalone ? '홈 화면에 추가하면 켤 수 있습니다' : '이 브라우저는 알림을 받을 수 없습니다';
  $('s-push').disabled = !canPush();
  if (pc && link0 && link0.ver) send({ t: 'cfg' });
  renderCfg();
  if ($('panel').hidden) { full(false); $('panel').hidden = false; $('panel').scrollTop = 0; history.pushState({ panel: 1 }, ''); }
  if (pc) live(false); // 설정을 보는 동안 실시간 영상은 쉰다
}
function closePanel() {
  if ($('panel').hidden) return;
  if (document.activeElement) document.activeElement.blur(); // 고치던 이름을 저장한다
  $('panel').hidden = true;
  if (target && !target.code) { if (!$('tip').hidden) refreshPush(); live(watching()); }
}
$('t-menu').onclick = $('h-set').onclick = () => openPanel(false);
$('pn-back').onclick = $('pn-done').onclick = () => history.back();

const SENS = { low: '가까이에서 크게 움직이면', mid: '방 안에서 사람이 움직이면', high: '멀리서 작게 움직여도' };
const gb = (b) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : `${Math.round(b / 1024 ** 2)} MB`);

function renderCfg() {
  const old = !!(link0 && link0.ok && !link0.ver);
  $('pn-old').hidden = !old;
  $('pn-cfg').hidden = !setup || old;
  if (!setup) return;
  const v = setup.v, cam = $('s-cam');
  const opts = [['', '자동 (첫 번째 카메라)'], ...setup.cams.map((c, i) => [c.id, c.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '') || `카메라 ${i + 1}`])];
  if (v.cameraId && !setup.cams.some((c) => c.id === v.cameraId)) opts.push([v.cameraId, '빠져 있는 카메라']);
  cam.replaceChildren(...opts.map(([id, name]) => { const o = el('option', '', name); o.value = id; return o; }));
  $('s-cam-row').hidden = opts.length < 3 && !v.cameraId;
  for (const e of $('pn-cfg').querySelectorAll('[data-k]')) {
    if (e.type === 'checkbox') e.checked = !!v[e.dataset.k];
    else if (e !== document.activeElement || e.tagName === 'SELECT') e.value = v[e.dataset.k];
  }
  $('pn-cfg').querySelector('[data-k=idleMin]').disabled = !v.autoIdle;
  $('s-sens').textContent = SENS[v.sensitivity] || '';
  $('s-use').textContent = setup.use ? `지금 ${gb(setup.use.used)}${setup.use.free != null ? ` · 디스크에 ${gb(setup.use.free)} 남음` : ''}` : '';
}

function would(p) {
  const l = link0;
  if (!l || !l.ok) return Promise.resolve(0);
  l.wouldQ = (l.wouldQ || 0) + 1;
  return new Promise((r) => { l.would = r; setTimeout(() => r(0), 5000); send({ t: 'would', q: l.wouldQ, p }); });
}

$('pn-cfg').addEventListener('change', async (ev) => {
  const e = ev.target, k = e.dataset.k;
  if (!k || !setup) return;
  if (!link0 || !link0.ok) { toast('PC와 연결이 끊겨 바꾸지 못했습니다'); renderCfg(); return; }
  const v = setup.v;
  let x = e.type === 'checkbox' ? e.checked : typeof v[k] === 'number' ? Number(e.value) : e.value;
  if (k === 'pcName') { x = x.trim(); if (!x || x === v.pcName) { e.value = v.pcName; return; } }
  const patch = { [k]: x };
  if (k === 'cameraId') patch.cameraLabel = (setup.cams.find((c) => c.id === x) || {}).label || '';
  if (k === 'keepDays' || k === 'maxGB') {
    const n = await would({ keepDays: v.keepDays, maxGB: v.maxGB, [k]: x });
    if (n && !(await askUser('오래된 영상을 지울까요?', `이렇게 바꾸면 영상 ${n}개가 바로 지워지고 되돌릴 수 없습니다.`, '바꾸기', true))) { renderCfg(); return; }
  }
  v[k] = x;
  renderCfg();
  send({ t: 'set', p: patch });
});
for (const e of document.querySelectorAll('#panel input:not([type=checkbox])')) e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') e.blur(); });

$('s-name').onchange = (e) => {
  const n = e.target.value.trim().slice(0, 40);
  prefs.name = n;
  store.set('jk-prefs', prefs);
  if (n) send({ t: 'name', name: n }); else deviceName().then((d) => { e.target.value = d; send({ t: 'name', name: d }); });
};
$('s-save').onchange = (e) => { prefs.save = e.target.checked; store.set('jk-prefs', prefs); if (liveOn) live(true); };
$('s-lock').onchange = async (e) => {
  const t = e.target, r = await App.setLock(t.checked);
  if (r.error === 'nolock') toast('휴대폰 설정에서 화면 잠금(지문·PIN·패턴)을 먼저 만들어 주세요', 5000);
  t.checked = App.lock;
};
$('s-push').onchange = async (e) => {
  const t = e.target;
  t.disabled = true;
  if (t.checked) t.checked = await enablePush(); else { await tellPush(null); await dropPush(target.id); }
  t.disabled = false;
  tipDone(); // 여기서 정했으니 다시 권하지 않는다
};
$('s-forget').onclick = async () => {
  if (!(await askUser('이 휴대폰에서 PC를 지울까요?', '다시 보려면 PC에서 QR 코드로 새로 연결해야 합니다.', '지우기', true))) return;
  await tellPush(null);
  forget(target.id);
  history.back();
  setTimeout(() => showHome(), 50);
};
$('t-back').onclick = () => { full(false); showHome(); };

// ───────── 앱 업데이트 (안드로이드 앱) ─────────

async function showUpdate(force) {
  const u = await App.update.check(force);
  if (u.version && (force || !u.snoozed)) {
    $('up-t').textContent = `새 버전 ${u.version}이 나왔습니다. 지금은 ${App.version}입니다.`;
    $('up-week').checked = false;
    $('update').hidden = false;
  } else $('update').hidden = true;
  return u;
}
async function runUpdate(b) {
  b.disabled = true;
  const r = await App.update.install((p) => { b.textContent = `받는 중 ${p}%`; });
  b.disabled = false;
  b.textContent = b === $('s-check') ? '업데이트 확인' : '업데이트';
  if (r.error === 'permission') toast('이 앱이 업데이트를 설치하도록 허용한 뒤 다시 눌러 주세요', 6000);
  else if (r.error) toast('업데이트를 받지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.', 5000);
}
if (App) {
  $('up-no').onclick = () => { if ($('up-week').checked) App.update.snooze(); $('update').hidden = true; };
  $('up-yes').onclick = () => runUpdate($('up-yes'));
  $('s-check').onclick = async () => {
    const b = $('s-check');
    b.disabled = true;
    const u = await showUpdate(true);
    b.disabled = false;
    if (u.error) { toast('확인하지 못했습니다. 인터넷 연결을 확인해 주세요.'); return; }
    if (!u.version) { toast('지금이 최신 버전입니다'); return; }
    if (await askUser(`새 버전 ${u.version}`, '받아서 바로 설치합니다. 등록한 PC와 설정은 그대로입니다.', '업데이트')) runUpdate(b);
  };
  // 안드로이드 뒤로 버튼: 처리했으면 true, 앱을 나가도 되면 false
  window.jkBack = () => {
    if (answer) { answer(false); return true; }
    if ($('stage').classList.contains('full')) { full(false); return true; }
    if (!$('player').hidden || !$('panel').hidden) { history.back(); return true; }
    if ($('home').hidden ? pcs().length > 1 : link || adding) { adding = false; link = null; showHome(); return true; }
    return false;
  };
}

// ───────── 화면이 가려지거나 돌아올 때 ─────────

let hideTimer = 0;
document.addEventListener('visibilitychange', () => {
  if (!target || target.code) return;
  if (document.hidden) {
    live(false); // 안 보는 동안 카메라와 데이터를 쓰지 않는다
    hideTimer = setTimeout(() => { if (document.hidden) disconnect(); }, 60000);
    return;
  }
  clearTimeout(hideTimer);
  if (!link0 || !link0.ok || !link0.conn.open) { retryN = 0; connect(target, true); return; }
  if (watching()) live(true);
  ping(link0);
});
addEventListener('online', () => { if (target && !target.code && !link0) { retryN = 0; connect(target, true); } });

if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.t === 'open') openFrom(e.data.pc, e.data.id); });

function openFrom(pc, id) {
  const p = pcs().find((x) => x.id === pc);
  if (!p) return false;
  if (target && target.id === pc && link0 && link0.ok) { if (id) { if (!$('panel').hidden) history.back(); if (items.some((x) => x.id === id)) play(id); else { wantClip = id; askList(true); } } return true; }
  wantClip = id || '';
  open(p);
  return true;
}

function route() {
  let h = '';
  try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* 잘못된 주소 */ }
  // 연결 코드가 주소창·방문 기록에 남지 않게 바로 지운다
  if (location.hash) history.replaceState(null, '', location.pathname);
  go(h);
}
// p=<PC 번호>.<연결 코드>  등록,  e=<PC 번호>.<영상>  알림에서 열기
function go(h) {
  const p = /^p=(\d{9})\.([A-Z0-9]{8})$/i.exec(h);
  if (p) { link = { id: p[1], code: p[2].toUpperCase() }; showHome(); return; }
  const e = /^e=(\d{9})\.([\w-]*)$/.exec(h);
  if (e && openFrom(e[1], e[2])) return;
  const list = pcs();
  if (list.length === 1 && !target) open(list[0]); else if (!target) showHome();
}
if (App) {
  App.onGo = go;
  App.ready.then((h) => { go(h); showUpdate(false); });
} else {
  addEventListener('hashchange', route);
  route();
}
