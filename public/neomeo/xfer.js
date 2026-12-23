'use strict';
// 파일 주고받기: 화면 연결 안의 파일 전용 채널('f')로 보낸다. 공유 쪽(host.js)과 원격 화면(viewer.js)이 같이 쓴다.
//
// 보내는 쪽 → 받는 쪽: {t:'f-offer', x, items:[{p:'폴더/이름', s:크기, d:폴더면 1}], total}
// 받는 쪽: 받을 자리를 만들고 {t:'f-accept', x} 또는 {t:'f-reject', x, why}
// 보내는 쪽: 조각 [x(4바이트)][항목 번호(4바이트)][내용] … 다 보내면 {t:'f-end', x}
// 받는 쪽: 받은 만큼(r)과 디스크에 쓴 만큼(b) {t:'f-ack', x, r, b} → 다 쓰면 {t:'f-ok', x} / {t:'f-fail', x, why}
// 어느 쪽이든 {t:'f-cancel', x}로 그만둔다.
// 복사·붙여넣기: f-offer에 meta:{paste:1, eff:'copy'|'move', id}가 있으면 받는 쪽은 임시 폴더에 받아 클립보드에 올린다.
//
// 화면이 먼저: 받았다는 확인이 오는 데 걸리는 시간이 평소보다 늘면(네트워크에 줄이 생김) 덜 보내고, 그대로면 더 보낸다.
// 디스크에 아직 못 쓴 양도 정해 둔 만큼만 앞서 보낸다.

const Xfer = (() => {
  const CHUNK = 64 * 1024 - 8;
  const BLOCK = 1024 * 1024; // 디스크에서 한 번에 읽는 양
  const ACK_EVERY = 128 * 1024; // 받은 만큼 알리는 간격
  const WRITE_ACK = 1024 * 1024; // 쓴 만큼 알리는 간격
  const DISK_AHEAD = 64 * 1024 * 1024; // 디스크에 못 쓴 채 앞서 보낼 수 있는 양
  const WIN_MIN = 256 * 1024;
  const WIN_MAX = 48 * 1024 * 1024;
  const BUF_MAX = 512 * 1024; // 채널에 쌓아 두는 최대
  const EXTRA_MS = 20; // 평소 왕복 시간보다 이만큼 늘면 줄인다
  const FLUSH_BYTES = 512 * 1024;

  const rand32 = () => (crypto.getRandomValues(new Uint32Array(1))[0] >>> 0) || 1;

  function summary(items) {
    const tops = new Set(items.map((it) => String(it.p).split('/')[0]));
    const first = items.length ? String(items[0].p).split('/')[0] : '';
    return { name: first, count: tops.size, files: items.filter((it) => !it.d).length };
  }

  // ch: RTCDataChannel, io: 파일 읽기·쓰기 (nm), ev: { accept(info) → true | '거절 이유', state(st) }
  function create(ch, io, ev) {
    ch.binaryType = 'arraybuffer';
    ch.bufferedAmountLowThreshold = BUF_MAX / 2;
    let closed = false;
    let out = null; // 보내는 중
    let inc = null; // 받는 중
    const queue = [];
    let pumping = false;
    let waiters = [];

    const wake = () => { const w = waiters; waiters = []; for (const f of w) f(); };
    ch.addEventListener('bufferedamountlow', wake);

    function sendJson(m) {
      if (closed || ch.readyState !== 'open') return false;
      try { ch.send(JSON.stringify(m)); return true; } catch { return false; }
    }

    // 진행 상황 (0.2초에 한 번만)
    function report(o, phase, extra = {}) {
      const now = performance.now();
      if (phase === 'run' && now - o.reportAt < 200) return;
      o.reportAt = now;
      const bytes = o.dir === 'out' ? o.acked : o.got;
      o.hist.push([now, bytes]);
      while (o.hist.length > 2 && now - o.hist[0][0] > 2500) o.hist.shift();
      const h0 = o.hist[0];
      const rate = now - h0[0] > 300 ? ((bytes - h0[1]) * 1000) / (now - h0[0]) : 0;
      try {
        ev.state({
          dir: o.dir, phase, name: o.sum.name, count: o.sum.count, files: o.sum.files, total: o.total, bytes, rate,
          paste: !!(o.meta && o.meta.paste), eff: o.meta && o.meta.eff === 'move' ? 'move' : 'copy', ...extra,
        });
      } catch (e) { console.warn('xfer state', e); }
    }

    // ───────── 보내기 ─────────

    function room(o) {
      return new Promise((resolve) => {
        const check = () => {
          if (o.cancel || closed) { resolve(); return; }
          if (o.sent - o.rcv < o.win && o.sent - o.acked < DISK_AHEAD && ch.bufferedAmount < BUF_MAX) { resolve(); return; }
          waiters.push(check);
        };
        check();
      });
    }

    function adjust(o, rtt) {
      const now = performance.now();
      // 기준 왕복 시간: 10초마다 그동안의 최솟값으로 새로 잡는다 (경로가 바뀌어도 따라감)
      o.winLow = Math.min(o.winLow, rtt);
      if (o.base == null) o.base = rtt;
      if (now - o.baseAt > 10000) { o.base = o.winLow; o.winLow = Infinity; o.baseAt = now; }
      o.base = Math.min(o.base, rtt);
      const extra = rtt - o.base;
      if (extra > EXTRA_MS) {
        if (now - o.cutAt > Math.max(100, rtt)) { o.win = Math.max(WIN_MIN, Math.floor(o.win * 0.7)); o.cutAt = now; }
      } else if (extra < EXTRA_MS / 2) {
        o.win = Math.min(WIN_MAX, o.win + 128 * 1024);
      }
    }

    function waitReply(o, key, ms) {
      return new Promise((resolve) => {
        const t0 = Date.now();
        const tick = () => {
          if (o[key] || o.cancel || closed) { resolve(o[key] || { ok: false, why: o.cancel ? 'cancel' : 'closed' }); return; }
          // 받는 쪽이 계속 쓰고 있으면(확인이 오고 있으면) 기다린다
          if (Date.now() - Math.max(t0, o.ackAt) > ms) { resolve({ ok: false, why: 'timeout' }); return; }
          setTimeout(tick, 100);
        };
        tick();
      });
    }

    async function runOut(job) {
      const o = {
        dir: 'out', x: rand32(), job, total: job.total, sum: summary(job.items),
        sent: 0, rcv: 0, acked: 0, got: 0, win: 1024 * 1024, base: null, baseAt: performance.now(), winLow: Infinity, cutAt: 0,
        marks: [], cancel: false, accept: null, result: null, ackAt: 0, reportAt: 0, hist: [], meta: job.meta || null,
      };
      out = o;
      const tick = setInterval(wake, 100);
      try {
        report(o, 'wait');
        if (!sendJson({ t: 'f-offer', x: o.x, items: job.items, total: job.total, ...(job.meta ? { meta: job.meta } : {}) })) throw new Error('closed');
        const acc = await waitReply(o, 'accept', 30000);
        if (!acc.ok) throw Object.assign(new Error(acc.why || 'reject'), { why: acc.why || 'reject' });
        o.hist = [];
        report(o, 'run');
        for (let i = 0; i < job.items.length; i++) {
          const it = job.items[i];
          if (it.d || !it.s) continue;
          let off = 0;
          while (off < it.s) {
            const data = await io.read(job.token, i, off, Math.min(BLOCK, it.s - off));
            const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
            if (!bytes.length) throw Object.assign(new Error('read'), { why: 'read' });
            for (let p = 0; p < bytes.length; p += CHUNK) {
              await room(o);
              if (o.cancel) throw Object.assign(new Error('cancel'), { why: 'cancel' });
              if (closed || ch.readyState !== 'open') throw Object.assign(new Error('closed'), { why: 'closed' });
              const part = bytes.subarray(p, Math.min(p + CHUNK, bytes.length));
              const msg = new Uint8Array(8 + part.length);
              const dv = new DataView(msg.buffer);
              dv.setUint32(0, o.x);
              dv.setUint32(4, i);
              msg.set(part, 8);
              ch.send(msg);
              o.sent += part.length;
              o.marks.push([o.sent, performance.now()]);
              report(o, 'run');
            }
            off += bytes.length;
          }
        }
        sendJson({ t: 'f-end', x: o.x });
        const res = await waitReply(o, 'result', 60000);
        if (!res.ok) throw Object.assign(new Error(res.why || 'fail'), { why: res.why || 'fail' });
        o.acked = o.total;
        report(o, 'done');
      } catch (e) {
        const why = (e && e.why) || 'error';
        if (why === 'cancel') report(o, 'cancel');
        else { report(o, 'fail', { why }); if (!o.cancel) sendJson({ t: 'f-cancel', x: o.x }); }
      } finally {
        clearInterval(tick);
        if (out === o) out = null;
        try { await io.sendDone(job.token); } catch { /* */ }
      }
    }

    async function pump() {
      if (pumping) return;
      pumping = true;
      while (queue.length && !closed) await runOut(queue.shift());
      pumping = false;
    }

    // job = { token, items, total, meta? } (nm.xferScan 결과)
    function send(job) {
      if (closed || !job || !job.items || !job.items.length) return false;
      queue.push(job);
      pump();
      return true;
    }

    function onOutMsg(m) {
      const o = out;
      if (!o || m.x !== o.x) return;
      if (m.t === 'f-accept') o.accept = { ok: true };
      else if (m.t === 'f-reject') o.accept = { ok: false, why: String(m.why || 'reject') };
      else if (m.t === 'f-ok') o.result = { ok: true };
      else if (m.t === 'f-fail') o.result = { ok: false, why: String(m.why || 'fail') };
      else if (m.t === 'f-ack') {
        const b = Number(m.b) || 0;
        const r = Math.max(b, Number(m.r) || 0);
        o.ackAt = Date.now();
        if (b > o.acked) o.acked = Math.min(b, o.total);
        if (r > o.rcv) o.rcv = Math.min(r, o.total);
        let t = null;
        while (o.marks.length && o.marks[0][0] <= r) t = o.marks.shift()[1];
        if (t != null) adjust(o, performance.now() - t);
        report(o, 'run');
        wake();
      }
    }

    // ───────── 받기 ─────────

    function cleanItems(list) {
      if (!Array.isArray(list) || !list.length || list.length > 20000) return null;
      const items = [];
      let total = 0;
      for (const it of list) {
        const p = String(it && it.p || '');
        const s = Math.max(0, Math.floor(Number(it && it.s) || 0));
        if (!p || p.length > 4000) return null;
        items.push({ p, s, d: it.d ? 1 : 0 });
        total += s;
      }
      return { items, total };
    }

    async function onOffer(m) {
      const x = Number(m.x) >>> 0;
      if (inc) { sendJson({ t: 'f-reject', x, why: 'busy' }); return; }
      const c = cleanItems(m.items);
      if (!c || Number(m.total) !== c.total) { sendJson({ t: 'f-reject', x, why: 'bad' }); return; }
      const mm = m.meta && typeof m.meta === 'object' && m.meta.paste === 1
        ? { paste: 1, eff: m.meta.eff === 'move' ? 'move' : 'copy', id: String(m.meta.id || '').slice(0, 40) } : null;
      const o = {
        dir: 'in', x, total: c.total, sum: summary(c.items), items: c.items, token: '', meta: mm,
        got: 0, acked: 0, rcv: 0, rcvAcked: 0, chain: Promise.resolve(), failed: false, pend: null, flushTimer: 0, reportAt: 0, hist: [],
      };
      inc = o; // 묻는 동안 다른 제안은 거절
      let ok;
      try { ok = await ev.accept({ name: o.sum.name, count: o.sum.count, files: o.sum.files, total: o.total, meta: mm }); } catch { ok = 'error'; }
      if (ok !== true) { inc = null; sendJson({ t: 'f-reject', x, why: String(ok || 'reject') }); return; }
      let r;
      try { r = await io.recvOpen(c.items, c.total, mm); } catch { r = { ok: false, why: 'error' }; }
      if (inc !== o) { if (r && r.ok) io.recvAbort(r.token); return; }
      if (!r || !r.ok) { inc = null; sendJson({ t: 'f-reject', x, why: (r && r.why) || 'error' }); report(o, 'fail', { why: (r && r.why) || 'error' }); return; }
      o.token = r.token;
      report(o, 'run');
      sendJson({ t: 'f-accept', x });
    }

    function failIn(o, why, tell = true) {
      if (o.failed) return;
      o.failed = true;
      clearTimeout(o.flushTimer);
      if (inc === o) inc = null;
      if (tell) sendJson({ t: 'f-fail', x: o.x, why });
      if (o.token) io.recvAbort(o.token).catch(() => {});
      report(o, why === 'cancel' ? 'cancel' : 'fail', { why });
    }

    // 받은 조각을 모아서(최대 1MB) 디스크에 쓴다. 쓴 만큼만 확인을 보내서 보내는 쪽이 너무 앞서지 않게 한다
    function flush(o) {
      clearTimeout(o.flushTimer);
      o.flushTimer = 0;
      const p = o.pend;
      o.pend = null;
      if (!p) return;
      const data = p.parts.length === 1 ? p.parts[0] : (() => {
        const all = new Uint8Array(p.len);
        let at = 0;
        for (const x of p.parts) { all.set(x, at); at += x.length; }
        return all;
      })();
      o.chain = o.chain.then(async () => {
        if (o.failed) return;
        await io.recvWrite(o.token, p.i, data);
        o.got += data.length;
        if (o.got - o.acked >= WRITE_ACK || o.got === o.total) { o.acked = o.got; sendJson({ t: 'f-ack', x: o.x, r: o.rcv, b: o.got }); }
        report(o, 'run');
      }).catch(() => failIn(o, 'write'));
    }

    function onChunk(buf) {
      if (buf.byteLength < 8) return;
      const dv = new DataView(buf);
      const x = dv.getUint32(0), i = dv.getUint32(4);
      const o = inc;
      if (!o || x !== o.x || o.failed || !o.token) return;
      const data = new Uint8Array(buf, 8);
      // 받자마자 알린다 (보내는 쪽이 네트워크 왕복 시간을 잼). 디스크에 쓴 양은 따로 알림
      o.rcv += data.length;
      if (o.rcv - o.rcvAcked >= ACK_EVERY) { o.rcvAcked = o.rcv; sendJson({ t: 'f-ack', x: o.x, r: o.rcv, b: o.got }); }
      if (o.pend && (o.pend.i !== i || o.pend.len >= FLUSH_BYTES)) flush(o);
      if (!o.pend) o.pend = { i, parts: [], len: 0 };
      o.pend.parts.push(data);
      o.pend.len += data.length;
      if (o.pend.len >= FLUSH_BYTES) flush(o);
      else if (!o.flushTimer) o.flushTimer = setTimeout(() => { o.flushTimer = 0; flush(o); }, 4);
    }

    function onEnd(m) {
      const o = inc;
      if (!o || m.x !== o.x || o.failed) return;
      flush(o);
      o.chain = o.chain.then(async () => {
        if (o.failed) return;
        if (o.got !== o.total) { failIn(o, 'size'); return; }
        const r = await io.recvEnd(o.token);
        if (inc === o) inc = null;
        if (!r || !r.ok) { failIn(o, (r && r.why) || 'error'); return; }
        o.token = '';
        sendJson({ t: 'f-ack', x: o.x, r: o.got, b: o.got });
        sendJson({ t: 'f-ok', x: o.x });
        report(o, 'done', { first: r.first, root: r.root });
      }).catch(() => failIn(o, 'write'));
    }

    // ───────── 공통 ─────────

    ch.addEventListener('message', (e) => {
      if (typeof e.data !== 'string') { onChunk(e.data); return; }
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (!m || typeof m !== 'object') return;
      m.x = Number(m.x) >>> 0;
      switch (m.t) {
        case 'f-offer': onOffer(m); break;
        case 'f-end': onEnd(m); break;
        case 'f-cancel':
          if (inc && inc.x === m.x) failIn(inc, 'cancel', false);
          if (out && out.x === m.x) { out.cancel = true; out.accept = out.accept || { ok: false, why: 'cancel' }; wake(); }
          break;
        default: onOutMsg(m);
      }
    });

    const dropQueue = () => { for (const j of queue.splice(0)) Promise.resolve(io.sendDone(j.token)).catch(() => {}); };

    function cancel(dir) {
      if ((!dir || dir === 'out') && out) {
        out.cancel = true;
        sendJson({ t: 'f-cancel', x: out.x });
        wake();
      }
      if (!dir || dir === 'out') dropQueue();
      if ((!dir || dir === 'in') && inc) {
        sendJson({ t: 'f-cancel', x: inc.x });
        failIn(inc, 'cancel', false);
      }
    }

    // 복사·붙여넣기용 전송만 그만둔다 (새로 복사했을 때 앞의 것을 바꾸려고). 직접 보내던 파일은 그대로
    function cancelPaste(dir) {
      if (dir === 'out') {
        for (let i = queue.length - 1; i >= 0; i--) if (queue[i].meta && queue[i].meta.paste) { io.sendDone(queue[i].token).catch(() => {}); queue.splice(i, 1); }
        if (out && out.meta && out.meta.paste) { out.cancel = true; sendJson({ t: 'f-cancel', x: out.x }); wake(); }
      } else if (inc && inc.meta && inc.meta.paste) {
        sendJson({ t: 'f-cancel', x: inc.x });
        failIn(inc, 'cancel', false);
      }
    }

    function close() {
      if (closed) return;
      dropQueue();
      if (inc) failIn(inc, 'closed', false);
      closed = true;
      if (out) out.cancel = true;
      wake();
    }
    ch.addEventListener('close', close);

    return {
      send, cancel, cancelPaste, close,
      get busy() { return !!(out || inc || queue.length); },
      get open() { return !closed && ch.readyState === 'open'; },
      debug() { return { out: out && { sent: out.sent, rcv: out.rcv, acked: out.acked, win: out.win, base: out.base }, inc: inc && { got: inc.got, total: inc.total }, queue: queue.length }; },
    };
  }

  // 사람이 읽는 크기
  function size(n) {
    n = Number(n) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
    if (n < 1024 ** 3) return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
    return `${(n / 1024 ** 3).toFixed(1)} GB`;
  }

  const WHY = {
    off: "상대 PC에서 '파일 주고받기'가 꺼져 있어요",
    busy: '상대 PC가 다른 파일을 받는 중이에요',
    space: '받을 PC에 빈 공간이 모자라요',
    bad: '보낼 수 없는 파일 이름이 있어요',
    read: '파일을 읽지 못했어요',
    write: '파일을 저장하지 못했어요',
    size: '받은 크기가 맞지 않아요',
    closed: '연결이 끊겼어요',
    timeout: '응답이 없어요',
    'too-many': '파일이 너무 많아요 (2만 개까지)',
    clip: '받은 파일을 클립보드에 올리지 못했어요',
    big: '크기가 커서 자동으로 옮기지 않아요',
  };
  const why = (w) => WHY[w] || '파일을 주고받지 못했어요';

  return { create, size, why };
})();
