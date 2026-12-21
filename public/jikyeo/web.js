'use strict';
/* global JK, Peer */
// 지켜 휴대폰 화면. PC(src/ui/host.js)에 연결해 카메라를 실시간으로 보고, 녹화된 움직임을 받아 보고, 지키기를 켜고 끈다.
// 연결 순서와 열쇠 확인은 common.js 맨 위 설명 참고. 열쇠는 이 휴대폰 브라우저에만 저장한다.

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
  none: ['PC에 연결된 카메라가 없어요', 'PC에 웹캠을 꽂으면 바로 보여요.'],
  missing: ['고른 카메라가 빠져 있어요', 'PC에 카메라를 다시 꽂아 주세요.'],
  blocked: ['PC에서 카메라를 막고 있어요', 'PC의 카메라 권한 설정을 확인해 주세요.'],
  busy: ['다른 프로그램이 카메라를 쓰고 있어요', '그 프로그램이 끝나면 자동으로 보여요.'],
  lost: ['카메라 연결이 끊겼어요', 'PC에 다시 꽂으면 자동으로 보여요.'],
};

let toastTimer = 0;
function toast(text, ms = 3000) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, ms);
}

async function deviceName() {
  if (/iPhone/.test(navigator.userAgent)) return '아이폰';
  if (isIOS) return '아이패드';
  try {
    const h = await navigator.userAgentData.getHighEntropyValues(['model']);
    if (h.model) return h.model.slice(0, 40);
  } catch { /* 지원하지 않는 브라우저 */ }
  return /Android/.test(navigator.userAgent) ? 'Android 휴대폰' : '브라우저';
}

// ───────── 처음 화면 ─────────

let link = null; // QR로 들어온 { id, code }

function showHome(err) {
  disconnect();
  target = null;
  $('session').hidden = true;
  $('home').hidden = false;
  document.title = '지켜';
  const list = pcs();
  $('pcs-box').hidden = !list.length || !!link;
  $('pcs').replaceChildren(...list.map((p) => {
    const li = el('li'), b = el('button', '', p.name || JK.fmtId(p.id));
    b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M9.500 5.500L16 12l-6.500 6.500"/></svg>');
    b.onclick = () => open(p);
    li.append(b);
    return li;
  }));
  $('fields').hidden = !!link;
  $('form-t').textContent = link ? '이 휴대폰을 연결할까요?' : list.length ? '다른 PC 연결하기' : 'PC 연결하기';
  $('form-s').textContent = link ? `PC 번호 ${JK.fmtId(link.id)}의 카메라와 녹화된 영상을 이 휴대폰에서 볼 수 있게 돼요.` : 'PC에서 지켜 > 휴대폰 > QR 코드 보기를 누르고, 휴대폰 카메라로 찍으세요. 찍을 수 없으면 아래에 적으세요.';
  formError(err || '');
}

function formError(t) { $('f-err').textContent = t; $('f-err').hidden = !t; $('f-go').disabled = false; $('f-go').textContent = '연결'; }

$('f-id').oninput = (e) => { const v = JK.fmtId(e.target.value); if (v !== e.target.value) e.target.value = v; };
$('f-code').oninput = (e) => { const v = JK.fmtCode(e.target.value); if (v !== e.target.value) e.target.value = v; };
$('form').onsubmit = (e) => {
  e.preventDefault();
  const id = link ? link.id : JK.cleanId($('f-id').value), code = link ? link.code : JK.cleanCode($('f-code').value);
  if (id.length !== 9) { formError('PC 번호는 숫자 9자리예요'); return; }
  if (code.length !== 8) { formError('연결 코드는 8자리예요'); return; }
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
  if (navigator.onLine === false) { broken('인터넷에 연결되어 있지 않아요', 'Wi-Fi나 모바일 데이터를 켜 주세요'); return; }
  let peer;
  try { peer = new Peer(JK.peerOptions()); } catch { broken('이 브라우저에서는 볼 수 없어요', '크롬이나 사파리에서 열어 주세요', { stop: true }); return; }
  const l = { peer, conn: null, pc: null, bin: null, ok: false, timer: 0, beat: 0, said: '', ice: [] };
  link0 = l;
  l.timer = setTimeout(() => {
    if (l !== link0) return;
    if (!l.conn || !l.conn.open) broken('PC와 직접 연결하지 못했어요', 'PC가 켜져 있는지 확인하고, Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요');
    else broken('PC가 응답하지 않아요', '');
  }, 25000);
  peer.on('open', async () => {
    if (l !== link0) return;
    const conn = peer.connect(JK.peerId(p.id), { reliable: true, serialization: 'json', metadata: { name: await deviceName(), v: 1 } });
    if (l !== link0) return;
    l.conn = conn;
    let chain = Promise.resolve();
    conn.on('data', (m) => { chain = chain.then(() => (l === link0 ? onMessage(l, m) : null)).catch((e) => { console.error(e); }); });
    conn.on('close', () => { if (l === link0) broken('연결이 끊겼어요', '다시 연결하고 있어요'); });
    conn.on('error', (e) => console.warn('conn', e));
  });
  peer.on('error', (e) => {
    if (l !== link0) return;
    const t = e && e.type;
    if (t === 'peer-unavailable') broken('PC가 꺼져 있거나 지켜가 실행 중이 아니에요', p.code ? 'PC에서 지켜를 켜고 QR 코드를 다시 찍어 주세요' : '켜지면 자동으로 연결해요');
    else if (!l.ok) broken('연결하지 못했어요', '인터넷 연결을 확인해 주세요');
  });
}

const DENY = {
  code: '연결 코드가 맞지 않아요', nocode: '연결 코드가 만료됐어요. PC에서 QR 코드를 새로 열어 주세요', busy: '이미 여러 휴대폰이 연결되어 있어요. 잠시 뒤에 다시 해 주세요',
};

async function onMessage(l, m) {
  if (!m || typeof m !== 'object') return;
  if (!l.ok) {
    if (m.t === 'hello' && !l.said) {
      const p = target;
      l.said = JK.randomB64(24);
      const fp = JK.prints(l.conn.peerConnection);
      l.key = p.code ? await JK.codeKey(p.code, p.id) : p.key;
      l.parts = [String(m.n || ''), l.said, fp.theirs, fp.mine, p.id];
      const mac = await JK.mac(l.key, 'phone', l.parts);
      if (l !== link0) return;
      l.conn.send({ t: 'auth', kind: p.code ? 'pair' : 'dev', dev: p.dev || '', n: l.said, mac });
      return;
    }
    if (m.t === 'deny') {
      if (target.code) { link = null; broken(DENY[m.reason] || '연결하지 못했어요'); return; }
      if (m.reason === 'unknown' || m.reason === 'key') { forget(target.id); showHome('PC에서 이 휴대폰의 연결을 해제했어요. 다시 보려면 QR 코드로 연결하세요.'); return; }
      broken(DENY[m.reason] || '연결하지 못했어요', '');
      return;
    }
    if (m.t !== 'ok' || !l.parts) return;
    // PC도 열쇠를 알고 있는지 확인한다 (PC인 척하는 곳에 연결하지 않게)
    if (!JK.same(await JK.mac(l.key, 'pc', l.parts), m.mac)) { broken('내 PC가 맞는지 확인하지 못했어요', '', { stop: true }); return; }
    if (l !== link0) return;
    l.ok = true;
    clearTimeout(l.timer);
    retryN = 0;
    const name = String(m.name || '').slice(0, 40);
    const p = target.code ? { id: target.id, dev: String(m.dev), key: String(m.key) } : target;
    const first = !!target.code;
    p.name = name;
    p.vapid = String(m.vapid || '');
    target = p;
    store.set('jk-pcs', [p, ...pcs().filter((x) => x.id !== p.id)]);
    if (first && !pcs().some((x) => x.id === p.id)) toast('이 브라우저는 연결을 저장하지 못해요. 사생활 보호 모드를 꺼 주세요.', 6000);
    if (first) { link = null; items = []; $('home').hidden = true; $('session').hidden = false; }
    $('t-name').textContent = name;
    document.title = `지켜 · ${name}`;
    cover('영상을 받는 중');
    live(!document.hidden);
    ask(true);
    l.beat = setInterval(() => ping(l), 10000);
    refreshPush();
    return;
  }
  switch (m.t) {
    case 'state':
      host = m;
      host.skew = m.now - Date.now();
      if (m.name && m.name !== $('t-name').textContent) $('t-name').textContent = m.name;
      renderGuard();
      renderStage();
      break;
    case 'sdp': await onOffer(l, m.sdp); break;
    case 'ice': if (l.pc && l.pc.remoteDescription) await l.pc.addIceCandidate(m.c).catch(() => {}); else l.ice.push(m.c); break;
    case 'list': onList(m); break;
    case 'new': if (!items.some((x) => x.id === m.item.id)) { items.unshift(m.item); renderList(); } break;
    case 'push': if (l.pushDone) l.pushDone(m.ok); break;
    case 'pong': l.pong = Date.now(); break;
    case 'bye':
      if (m.reason === 'removed') { forget(target.id); showHome('PC에서 이 휴대폰의 연결을 해제했어요.'); } else if (m.reason === 'off') broken('PC에서 휴대폰 연결을 껐어요', '', { stop: true });
      else if (m.reason === 'again') broken('다른 창에서 보고 있어요', '여기서 보려면 다시 연결하세요', { stop: true });
      else if (m.reason === 'media') broken('영상을 직접 받지 못했어요', 'Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요');
      break;
    default:
  }
}

function ping(l) {
  if (l !== link0 || document.hidden) return;
  const at = Date.now();
  send({ t: 'ping' });
  setTimeout(() => { if (l === link0 && !document.hidden && (l.pong || 0) < at) broken('연결이 끊겼어요', '다시 연결하고 있어요'); }, 6000);
}

async function onOffer(l, sdp) {
  const pc = new RTCPeerConnection({ iceServers: JK.iceServers(), bundlePolicy: 'max-bundle' });
  l.pc = pc;
  pc.onicecandidate = (e) => { if (e.candidate) send({ t: 'ice', c: e.candidate.toJSON() }); };
  pc.ontrack = (e) => { $('live').srcObject = new MediaStream([e.track]); $('live').play().catch(() => {}); };
  pc.ondatachannel = (e) => { if (e.channel.label !== 'bin') return; l.bin = e.channel; l.bin.binaryType = 'arraybuffer'; l.bin.onmessage = (x) => onBin(x.data); };
  pc.onconnectionstatechange = () => { if (l === link0 && pc.connectionState === 'failed') broken('영상을 직접 받지 못했어요', 'Wi-Fi와 모바일 데이터를 바꿔 가며 다시 해 보세요'); };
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

function live(on) {
  liveOn = on;
  lastFrame = 0;
  send({ t: 'live', on, save: !!prefs.save });
  lock(on);
  renderStage();
}

async function lock(on) {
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

$('a-full').onclick = async () => {
  const s = $('stage'), on = !s.classList.contains('full');
  s.classList.toggle('full', on);
  try {
    if (on && document.documentElement.requestFullscreen) { await s.requestFullscreen(); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {}); } else if (document.fullscreenElement) await document.exitFullscreen();
  } catch { /* 아이폰: 화면 안에서만 크게 */ }
};
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('stage').classList.remove('full'); });

async function saveFile(blob, name) {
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
  $('g-t').textContent = g.state === 'on' ? (host.rec ? '녹화 중' : err ? '지키지 못하는 중' : '지키는 중') : g.state === 'wait' ? '곧 시작해요' : '쉬는 중';
  $('g-s').textContent = err ? '카메라가 다시 잡히면 이어서 지켜요' : g.state === 'on' ? `${hms(g.since).slice(0, 5)}부터 · 오늘 움직임 ${host.today}번` : g.state === 'wait' ? 'PC에서 자리를 비울 시간을 세고 있어요' : '움직임을 녹화하지 않아요';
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

function ask(fresh) {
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
function waitClip(id) { waiting = id; if (host && host.rec) toast('아직 녹화하고 있어요. 끝나면 바로 열어 드릴게요.', 5000); }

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
$('more').onclick = () => ask(false);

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
  $('p-load').hidden = false;
  $('p-bar').style.width = '0';
  $('p-pct').textContent = '영상을 받는 중';
  if ($('player').hidden) { $('player').hidden = false; history.pushState({ player: 1 }, ''); }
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
  } catch { if (cur === id) $('p-pct').textContent = '영상을 받지 못했어요. 닫고 다시 눌러 주세요.'; }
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
  renderList();
  live(!document.hidden);
}
$('p-close').onclick = () => history.back();
addEventListener('popstate', () => { closePlayer(); sheet(false); });
$('p-star').onclick = () => { const c = items.find((x) => x.id === cur); c.star = c.star ? 0 : 1; send({ t: 'star', id: cur, on: !!c.star }); $('p-star').textContent = c.star ? '★ 보관 중' : '보관'; toast(c.star ? '자동으로 지우지 않아요' : '보관을 풀었어요'); };
$('p-save').onclick = () => { const c = items.find((x) => x.id === cur); if (curBlob) saveFile(curBlob, `${stampName(c.at)}.mp4`); };

// ───────── 알림 ─────────
// PC마다 따로 등록한다 (PC가 가진 열쇠로 등록해야 그 PC만 알림을 보낼 수 있다)

const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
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

async function tellPush(sub) {
  const l = link0;
  if (!l || !l.ok) return false;
  const done = new Promise((r) => { l.pushDone = r; setTimeout(() => r(false), 8000); });
  send({ t: 'push', sub: sub ? sub.toJSON() : null });
  return done;
}

async function enablePush() {
  if (!canPush()) { toast(isIOS && !standalone ? '공유 > 홈 화면에 추가로 만든 앱에서 켤 수 있어요' : '이 브라우저는 알림을 받을 수 없어요', 5000); return false; }
  if ((await Notification.requestPermission()) !== 'granted') { toast('알림이 막혀 있어요. 브라우저 설정에서 허용해 주세요.', 5000); return false; }
  try {
    const p = target;
    const r = await pushReg(p.id, true);
    const key = Uint8Array.from(atob(p.vapid.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    let sub = await r.pushManager.getSubscription();
    if (sub && JK.b64(sub.options.applicationServerKey) !== JK.b64(key)) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    if (!(await tellPush(sub))) throw new Error('PC가 받지 않음');
    toast('움직임이 잡히면 알려 드릴게요');
    return true;
  } catch (e) { console.error(e); toast('알림을 켜지 못했어요. 잠시 뒤에 다시 해 주세요.'); return false; }
}

async function dropPush(id) {
  try { const r = await pushReg(id, false); if (r) { const s = await r.pushManager.getSubscription(); if (s) await s.unsubscribe(); await r.unregister(); } } catch { /* */ }
}

async function pushOn() {
  if (!canPush() || Notification.permission !== 'granted' || !target) return false;
  const r = await pushReg(target.id, false);
  return !!(r && await r.pushManager.getSubscription());
}

// 연결할 때마다: 켜 둔 알림은 PC에 다시 알려 주고(등록이 바뀌었을 수 있음), 안 켰으면 한 번 권한다
async function refreshPush() {
  if (await pushOn()) { const r = await pushReg(target.id, false); tellPush(await r.pushManager.getSubscription()); $('tip').hidden = true; return; }
  const said = store.get('jk-tip', {})[target.id];
  const iosTip = isIOS && !standalone;
  if (said || (!canPush() && !iosTip) || (canPush() && Notification.permission === 'denied')) { $('tip').hidden = true; return; }
  $('tip-t').textContent = iosTip ? '아이폰은 홈 화면에 추가해야 알림을 받을 수 있어요. 사파리 아래쪽 공유 버튼에서 홈 화면에 추가를 고르고, 새로 생긴 앱에서 연결 코드를 한 번 더 넣어 주세요.' : '지키는 중에 움직임이 잡히면 이 휴대폰으로 알려 드릴까요?';
  $('tip-yes').hidden = iosTip;
  $('tip-no').textContent = iosTip ? '알겠어요' : '나중에';
  $('tip').hidden = false;
}
const tipDone = () => { const s = store.get('jk-tip', {}); s[target.id] = 1; store.set('jk-tip', s); $('tip').hidden = true; };
$('tip-no').onclick = tipDone;
$('tip-yes').onclick = async () => { if (await enablePush()) tipDone(); };

// ───────── 설정 ─────────

async function sheet(on) {
  if (!on) { $('sheet').hidden = $('sheet-bg').hidden = true; return; }
  $('s-save').checked = !!prefs.save;
  $('s-push').checked = await pushOn();
  $('s-push-s').textContent = canPush() ? '지키는 중에 움직임이 잡히거나 카메라가 끊기면' : isIOS && !standalone ? '홈 화면에 추가하면 켤 수 있어요' : '이 브라우저는 알림을 받을 수 없어요';
  $('s-push').disabled = !canPush();
  $('sheet').hidden = $('sheet-bg').hidden = false;
}
$('t-menu').onclick = () => sheet(true);
$('s-close').onclick = $('sheet-bg').onclick = () => sheet(false);
$('s-save').onchange = (e) => { prefs.save = e.target.checked; store.set('jk-prefs', prefs); if (liveOn) live(true); };
$('s-push').onchange = async (e) => {
  const t = e.target;
  t.disabled = true;
  if (t.checked) t.checked = await enablePush(); else { await tellPush(null); await dropPush(target.id); }
  t.disabled = false;
  if (t.checked) $('tip').hidden = true;
};
$('s-forget').onclick = async () => {
  if (!confirm('이 휴대폰에서 지울까요? 다시 보려면 PC에서 QR 코드로 새로 연결해야 해요.')) return;
  sheet(false);
  await tellPush(null);
  forget(target.id);
  showHome();
};
$('t-back').onclick = () => showHome();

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
  if ($('player').hidden) live(true);
  ping(link0);
});
addEventListener('online', () => { if (target && !target.code && !link0) { retryN = 0; connect(target, true); } });

if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.t === 'open') openFrom(e.data.pc, e.data.id); });

function openFrom(pc, id) {
  const p = pcs().find((x) => x.id === pc);
  if (!p) return false;
  if (target && target.id === pc && link0 && link0.ok) { if (id) { if (items.some((x) => x.id === id)) play(id); else { wantClip = id; ask(true); } } return true; }
  wantClip = id || '';
  open(p);
  return true;
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  // 연결 코드가 주소창·방문 기록에 남지 않게 바로 지운다
  if (h) history.replaceState(null, '', location.pathname);
  const p = /^p=(\d{9})\.([A-Z0-9]{8})$/i.exec(h);
  if (p) { link = { id: p[1], code: p[2].toUpperCase() }; showHome(); return; }
  const e = /^e=(\d{9})\.([\w-]*)$/.exec(h);
  if (e && openFrom(e[1], e[2])) return;
  const list = pcs();
  if (list.length === 1 && !target) open(list[0]); else if (!target) showHome();
}
addEventListener('hashchange', route);
route();
