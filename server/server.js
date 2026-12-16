/* K-Pop Liar's Party — multiplayer server. Server ang may hawak ng rules at ng baraha (hidden hands). */
const http = require("http"), fs = require("fs"), path = require("path");
const { WebSocketServer } = require("ws");
const PORT = process.env.PORT || 8080, ROOT = path.join(__dirname, "..");
const IDOLS = ["star", "sun", "heart", "moon", "bolt"];
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp" };
const PROTO = 8; /* dapat kapareho ng client (online.js). Kapag magkaiba, hindi sila magkakasama sa isang room para walang desync */
const TURN_MS = 20000, GRACE = 3000, DROP_MS = 60000;
const AWAY_GRACE = 6000, AWAY_LONG = 30000; /* nag-ALT+TAB / nag-home: 6s muna bago auto-play ang turn niya (30s+ na wala: 1.2s na lang). Hindi na hinihintay ang ack niya kaya hindi napapahinto ang iba */
const awayDelay = (h) => (h && h.away && Date.now() - h.awayAt > AWAY_LONG ? 1200 : AWAY_GRACE);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuf = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (v) => String(v || "").replace(/[<>&"'`]/g, "").trim().slice(0, 12);
const KINDS = ["mint", "lime", "lilac", "rose", "violet", "coral"];
const rooms = new Map();
/* walang tinype na pangalan: pangalan ng character ang gamit */
const CHAR_NAME = { mint: "Mori", lime: "Lorelei", lilac: "Jiyeon", rose: "Rosie", violet: "Irene", coral: "Dalnim" };

const srv = http.createServer((req, res) => {
  let f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!f.startsWith(ROOT) || f.startsWith(__dirname)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); res.end(d);
  });
});
const wss = new WebSocketServer({ server: srv, maxPayload: 4096 });
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const newCode = () => { let c; do c = Math.random().toString(36).slice(2, 6).toUpperCase(); while (rooms.has(c) || c.length < 4); return c; };

/* ---------- ROOM (tao lang, walang bots) ---------- */
function mkRoom(ws, name, kind, np) {
  const r = { code: newCode(), humans: [], g: null, running: false, seq: 0, pending: null, idle: null, np: Math.min(200, Math.max(5, Math.floor(+np) || 12)) };
  rooms.set(r.code, r); addHuman(r, ws, name, kind); return r;
}
function freeKind(r, want, me) {
  const used = r.humans.filter((h) => h !== me).map((h) => h.kind);
  if (KINDS.includes(want) && used.indexOf(want) < 0) return want;
  return KINDS.find((k) => used.indexOf(k) < 0) || "mint";
}
function addHuman(r, ws, name, kind) {
  const h = { token: Math.random().toString(36).slice(2) + Date.now().toString(36), name: clean(name), kind: freeKind(r, kind, null), ws, conn: true, acked: 0, away: false, awayAt: 0, host: !r.humans.length, ready: false };
  if (!h.name) h.name = CHAR_NAME[h.kind];
  r.humans.push(h); ws.h = h; ws.room = r;
  send(ws, { t: "hello", code: r.code, token: h.token }); lobby(r); return h;
}
const lobby = (r) => r.humans.forEach((h) => send(h.ws, { t: "lobby", code: r.code, running: r.running,
  players: r.humans.map((p) => ({ name: p.name, kind: p.kind, host: p.host, ready: !!p.ready, you: p === h })) }));
const all = (r, f) => r.humans.forEach((h) => h.conn && send(h.ws, typeof f === "function" ? f(h) : f));
const playerOf = (r, h) => (r.g && r.running ? r.g.P.find((q) => q.h === h) : null);
function dropHuman(r, h, hard) {
  h.conn = false; clearTimeout(h.gt);
  const p = playerOf(r, h);
  if (hard || !p) {
    r.humans = r.humans.filter((x) => x !== h);
    if (p) playerLeft(r, p); /* tuluyang umalis: agad tanggal sa laro, tuloy ang iba (o panalo agad kung isa na lang) */
    if (h.host && r.humans.length) { r.humans.forEach((x) => (x.host = false)); (r.humans.find((x) => x.conn) || r.humans[0]).host = true; r.humans.forEach((x) => { if (x.host) x.ready = false; }); }
    lobby(r);
  } else h.gt = setTimeout(() => { if (!h.conn) dropHuman(r, h, true); }, DROP_MS); /* nawalan ng net: may 60s para bumalik */
  if (p && !(hard || !p)) { if (r.pending && r.pending.p === p) r.pending.go(); if (r.cutWait && r.cutWait.p === p) r.cutWait.go(); } /* nawalan lang ng net: auto-play */
  if (!r.humans.some((x) => x.conn)) { clearTimeout(r.idle); r.idle = setTimeout(() => { r.dead = 1; rooms.delete(r.code); }, 90000); }
}

/* tuluyang umalis ang player sa gitna ng laro */
function playerLeft(r, p) {
  const g = r.g; if (!g || g.over || p.dead) { p.leaving = true; return; }
  p.leaving = true; p.dead = true; p.hand = [];
  const clearLast = !!(g.last && g.last.p === p);
  if (clearLast) { g.last = null; g.first = true; } /* wala nang tatawaging LIAR na galing sa umalis */
  const ab = stay(g).length <= 1;
  all(r, { t: "gone", seat: seatOf(g, p), clearLast, abort: ab, ...counts(g) });
  if (ab) { g.abort = true; if (r.pending) r.pending.abort(); if (r.cutWait) r.cutWait.abort(); } /* panalo agad ang natira */
  else { if (r.pending && r.pending.p === p) r.pending.go(true); if (r.cutWait && r.cutWait.p === p) r.cutWait.go(true); }
}

/* ---------- GAME RULES (parehong-pareho sa client) ---------- */
const alive = (g) => g.P.filter((p) => !p.dead);
const stay = (g) => alive(g).filter((p) => !p.leaving);
const holders = (g) => alive(g).filter((p) => p.hand.length > 0);
const mustLiar = (g, p) => !!(g.last && !g.first && p.hand.length > 0 && holders(g).length === 1 && holders(g)[0] === p && g.last.p !== p);
function nextAlive(g, from) { const N = g.P.length, i = g.P.indexOf(from); for (let k = 1; k <= N; k++) { const q = g.P[(i + k) % N]; if (!q.dead) return q; } return null; }
function finalizeLeavers(g) { g.P.forEach((p) => { if (p.leaving && !p.dead) { p.dead = true; p.hand = []; } }); }
/* SET ng mga larawan ng 5 idol (index sa PICS ng client). Server ang pumipili para PAREHO ang itsura ng baraha sa lahat ng device. */
function pickSet(g) {
  const s = [];
  while (s.length < IDOLS.length) {
    if (!g.q.length) g.q = shuf(Array.from({ length: g.np }, (_, i) => i));
    const u = g.q.shift();
    if (!s.includes(u)) s.push(u); else g.q.push(u);
  }
  g.set = s;
}
function dealHands(g) {
  pickSet(g);
  const al = alive(g), t = pick(IDOLS), others = IDOLS.filter((k) => k !== t), size = Math.max(50, al.length * 8), deck = [];
  for (let i = 0; i < 25; i++) deck.push(t);
  for (let i = 0; i < size - 25; i++) deck.push(others[i % others.length]);
  shuf(deck); g.target = t; g.P.forEach((p) => (p.hand = []));
  al.forEach((p) => (p.hand = deck.splice(0, 8)));
}
function autoAct(g, p) { /* AFK / nawalan ng net / aalis na: kapareho ng autoAct ng client */
  if (g.last && !g.first && (mustLiar(g, p) || g.last.p.hand.length === 0)) return { type: "liar" };
  if (p.hand.length) return { type: "play", idx: [Math.floor(Math.random() * p.hand.length)] };
  return { type: "liar" };
}
function valid(g, p, a) {
  if (!a) return false;
  if (a.type === "liar") return !!(g.last && !g.first);
  if (a.type !== "play" || !Array.isArray(a.idx) || mustLiar(g, p)) return false;
  const s = new Set(a.idx); return s.size === a.idx.length && s.size >= 1 && s.size <= 3 && a.idx.every((i) => Number.isInteger(i) && i >= 0 && i < p.hand.length);
}

/* ---------- FLOW ---------- */
const step = async (r, ev, ms) => { /* ipadala sa lahat, hintayin ang ack (tapos na ang animation) o timeout */
  const s = ++r.seq; all(r, (h) => ({ ...(typeof ev === "function" ? ev(h, s) : ev), s })); await barrier(r, s, ms); };
async function barrier(r, s, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end && !r.dead && !(r.g && r.g.abort)) { if (r.humans.every((h) => !h.conn || h.away || h.acked >= s)) return; /* away (nasa ibang tab) = hindi hinihintay, para hindi huminto ang buong mesa */ await sleep(80); }
}
const seatOf = (g, p) => g.P.indexOf(p);
const counts = (g) => ({ nc: g.P.map((p) => p.hand.length), nw: g.P.map((p) => p.wires.length), nd: g.P.map((p) => !!p.dead) });
const seatsInfo = (g) => g.P.map((p) => ({ name: p.name, kind: p.kind }));

async function startGame(r) {
  const hs = r.humans.filter((h) => h.conn);
  if (hs.length < 2) { const hh = r.humans.find((h) => h.host); if (hh) send(hh.ws, { t: "err", msg: "Need at least 2 players", code: "few" }); return; }
  r.running = true;
  /* lock at gawing unique ang characters bago magsimula (may race sa lobby) */
  const seen = new Set();
  hs.forEach((h) => {
    if (seen.has(h.kind)) h.kind = KINDS.find((k) => !seen.has(k)) || h.kind;
    seen.add(h.kind);
  });
  lobby(r);
  const P = hs.slice(0, 6).map((h) => ({ name: h.name, kind: h.kind, h }));
  shuf(P); /* random ang upuan */
  const g = (r.g = { np: r.np, q: [], set: [], P, T: 0, target: null, last: null, first: true, noLoss: 0, round: 1, over: false });
  P.forEach((p) => { p.dead = false; p.leaving = false; p.wires = shuf(["L", "S", "S", "S", "S"]); p.hand = []; });
  dealHands(g);
  const starter = pick(alive(g)); g.T = seatOf(g, starter);
  hs.forEach((h) => (h.acked = 0)); r.seq = 0;
  await step(r, (h, s) => { const p = g.P.find((q) => q.h === h); return { t: "start", s, you: seatOf(g, p), seats: seatsInfo(g), hand: p.hand, wires: p.wires, target: g.target, set: g.set, starter: g.T }; }, 90000);
  try { await loop(r, g); } catch (e) { console.error("game error", e); }
  g.over = true; r.running = false; r.humans.forEach((x) => (x.ready = false)); lobby(r); /* bagong lobby pagkatapos ng laro: lahat unready ulit */
}
async function newRound(r, g, starter) {
  finalizeLeavers(g);
  if (alive(g).length <= 1) return;
  g.round++; g.last = null; g.first = true; let sudden = false;
  if (g.noLoss >= 3) { sudden = true; g.noLoss = 0;
    alive(g).forEach((p) => { if (p.wires.length > 1) { const ss = p.wires.map((w, i) => (w === "S" ? i : -1)).filter((i) => i >= 0); if (ss.length) p.wires.splice(pick(ss), 1); } }); }
  dealHands(g);
  const s = !starter.dead ? starter : nextAlive(g, starter); g.T = seatOf(g, s);
  await step(r, (h, sq) => { const p = g.P.find((q) => q.h === h); return { t: "round", s: sq, round: g.round, starter: g.T, target: g.target, set: g.set, sudden,
    hand: p ? p.hand : [], wires: p ? p.wires : [], ...counts(g) }; }, 70000);
}
function waitCut(r, p) { /* hintayin ang pagpili ng wire (o auto kapag AFK / nawalan ng net / umalis / nasa ibang tab) */
  return new Promise((res) => {
    let done = false, t1, ta; const fin = () => { if (done) return; done = true; clearTimeout(t1); clearTimeout(ta); r.cutWait = null; res(); };
    r.cutWait = { p, got: fin, abort: fin,
      go: (now) => { if (!done) { clearTimeout(t1); t1 = setTimeout(fin, now ? 0 : 1500); } },
      away: () => { if (!done) { clearTimeout(ta); ta = setTimeout(fin, awayDelay(p.h)); } },
      back: () => clearTimeout(ta) };
    if (r.g && r.g.abort) return fin();
    if (p.h && p.h.conn && !p.leaving) { t1 = setTimeout(fin, 45000); if (p.h.away) r.cutWait.away(); } else r.cutWait.go();
  });
}
function getAction(r, g, p) {
  return new Promise((res) => {
    let done = false, t1, ta; const fin = (a) => { if (done) return; done = true; clearTimeout(t1); clearTimeout(ta); r.pending = null; res(p.dead || g.abort ? { type: "skip" } : a); };
    const live = () => p.h && p.h.conn && !p.leaving;
    const dl = Date.now() + TURN_MS; /* oras ng server: iisa ang deadline ng lahat kahit magkaiba ang bilis ng internet */
    r.pending = { p, dl, abort: () => fin(), go: (now) => { if (!done) { clearTimeout(t1); t1 = setTimeout(() => fin(autoAct(g, p)), now ? 0 : 1200); } }, act: (a) => { if (valid(g, p, a)) fin(a); },
      away: () => { if (!done) { clearTimeout(ta); ta = setTimeout(() => fin(autoAct(g, p)), awayDelay(p.h)); } }, /* nasa ibang tab: auto-play pagkalipas ng grace */
      back: () => clearTimeout(ta) };
    if (live()) { t1 = setTimeout(() => fin(autoAct(g, p)), TURN_MS + GRACE); if (p.h.away) r.pending.away(); } else r.pending.go();
    all(r, { t: "turn", seat: seatOf(g, p), ms: TURN_MS, dl });
  });
}
async function loop(r, g) {
  while (!g.over && !r.dead) {
    if (g.abort || stay(g).length <= 1 || alive(g).length <= 1) break;
    if (!holders(g).length) { const st = g.last ? g.last.p : g.P[g.T]; await newRound(r, g, st); continue; }
    const p = g.P[g.T];
    if (p.dead || !p.hand.length) { g.T = (g.T + 1) % g.P.length; continue; }
    const a = await getAction(r, g, p);
    if (g.abort) break;
    if (a.type === "skip") { g.T = (g.T + 1) % g.P.length; continue; } /* umalis ang player na ito */
    if (a.type === "play") {
      const cards = a.idx.map((i) => p.hand[i]); p.hand = p.hand.filter((_, i) => !a.idx.includes(i));
      g.last = { p, cards }; g.first = false;
      await step(r, (h) => ({ t: "play", seat: g.T, n: cards.length, ...(p.h === h ? { idx: a.idx } : {}) }), 9000);
      g.T = (g.T + 1) % g.P.length;
    } else {
      const L = g.last, tgt = L.p, lie = L.cards.some((c) => c !== g.target), sure = lie && !tgt.hand.length, loser = lie ? tgt : p;
      g.last = null;
      const base = { t: "liar", acc: seatOf(g, p), cards: L.cards, loser: seatOf(g, loser), sure };
      if (sure) { /* walang wire-cut: siguradong sabog */
        loser.dead = true;
        await step(r, { ...base, left: loser.wires.length, dead: true }, 50000);
      } else {
        /* ipakita muna ang reveal sa lahat; HINTAYIN ang mismong pagpili ng wire ng may-ari ng bomba, saka ibunyag ang resulta sa LAHAT nang sabay */
        all(r, base);
        await waitCut(r, loser);
        const gone = loser.dead; /* umalis habang naghihintay */
        const wire = gone ? "L" : g.abort ? "S" : loser.wires.shift(); /* kapag natapos na ang laro (umalis ang kalaban) ligtas ang natira */
        if (wire === "L") loser.dead = true;
        await step(r, { t: "cut", seat: seatOf(g, loser), wire, left: loser.wires.length, dead: !!loser.dead, gone }, 50000);
      }
      if (!loser.dead && lie) g.noLoss++; else g.noLoss = 0;
      if (g.abort || stay(g).length <= 1 || alive(g).length <= 1) break;
      await newRound(r, g, loser);
    }
  }
  finalizeLeavers(g);
  const w = stay(g)[0] || alive(g)[0];
  all(r, { t: "over", winner: w ? seatOf(g, w) : -1, round: g.round, abort: !!g.abort, nd: g.P.map((p) => !!p.dead) });
}

/* snapshot ng buong mesa para sa isang player (reconnect o "sync" pagbalik mula sa ibang tab) */
function sendSnap(r, h, ws) {
  const g = r.g, p = g && r.running ? g.P.find((q) => q.h === h) : null;
  if (!p) return send(ws, { t: "nosnap" });
  h.acked = r.seq; /* ang mga event na lumipas na ay nasa snapshot na: huwag na silang hintayin */
  send(ws, { t: "snap", you: seatOf(g, p), seats: seatsInfo(g), hand: p.hand, wires: p.wires, target: g.target, set: g.set, round: g.round, noLoss: g.noLoss,
    T: g.T, last: g.last ? { seat: seatOf(g, g.last.p), n: g.last.cards.length } : null, first: g.first, s: r.seq,
    cut: r.cutWait ? seatOf(g, r.cutWait.p) : -1, /* may bomba na hinihintay ang wire-cut */ ...counts(g) });
  if (r.pending) send(ws, { t: "turn", seat: seatOf(g, r.pending.p), ms: TURN_MS, dl: r.pending.dl });
}

/* ---------- SOCKETS ---------- */
wss.on("connection", (ws) => {
  ws.isAlive = true; ws.on("pong", () => (ws.isAlive = true)); let rate = 0;
  ws.on("message", (raw) => {
    if (++rate > 60) { setTimeout(() => (rate = 0), 1000); if (rate > 90) return; }
    let m; try { m = JSON.parse(raw); } catch { return; }
    const r = ws.room, h = ws.h;
    switch (m.t) {
      case "ping": return send(ws, { t: "pong", ts: m.ts, now: Date.now() });
      case "create": if (r) return; if (m.v !== PROTO) return send(ws, { t: "err", msg: "Please update the game", code: "ver" }); mkRoom(ws, m.name, m.kind, m.np); return;
      case "join": { if (r) return; if (m.v !== PROTO) return send(ws, { t: "err", msg: "Please update the game", code: "ver" }); const rm = rooms.get(String(m.code || "").toUpperCase());
        if (!rm) return send(ws, { t: "err", msg: "Room not found", code: "join" });
        if (rm.running) return send(ws, { t: "err", msg: "Game already started", code: "join" });
        if (rm.humans.length >= 6) return send(ws, { t: "err", msg: "Room is full", code: "join" });
        clearTimeout(rm.idle);
        return void addHuman(rm, ws, m.name, m.kind); }
      case "resume": { const rm = rooms.get(String(m.code || "").toUpperCase()); const hh = rm && rm.humans.find((x) => x.token === m.token);
        if (!hh) return send(ws, { t: "err", msg: "Room expired", gone: 1 });
        if (hh.ws && hh.ws !== ws) { hh.ws.room = null; hh.ws.h = null; try { hh.ws.close(); } catch {} }
        clearTimeout(rm.idle); clearTimeout(hh.gt); hh.ws = ws; hh.conn = true; ws.h = hh; ws.room = rm; send(ws, { t: "hello", code: rm.code, token: hh.token, resumed: 1 });
        hh.away = false; if (rm.pending && rm.pending.p.h === hh) rm.pending.back(); if (rm.cutWait && rm.cutWait.p.h === hh) rm.cutWait.back();
        lobby(rm); if (rm.g && rm.running) sendSnap(rm, hh, ws);
        return; }
    }
    if (!r || !h) return;
    switch (m.t) {
      case "prof": if (!r.running) { h.kind = freeKind(r, m.kind, h); h.name = clean(m.name) || CHAR_NAME[h.kind]; lobby(r); } break;
      case "ready": if (!h.host && !r.running) { h.ready = !!m.on; lobby(r); } break; /* toggle ng Ready: nakikita ng lahat sa lobby */
      case "start": if (h.host && !r.running) startGame(r); break;
      case "rematch": if (h.host && !r.running && r.g) { r.humans = r.humans.filter((x) => x.conn); startGame(r); } break;
      case "cut": if (r.cutWait && r.cutWait.p.h === h) r.cutWait.got(); break;
      case "ack": h.acked = Math.max(h.acked, +m.s || 0); break;
      case "away": /* nag-ALT+TAB / nag-home ang player: huwag siyang hintayin, auto-play kung turn/bomba niya */
        h.away = true; h.awayAt = Date.now();
        if (r.pending && r.pending.p.h === h) r.pending.away(); if (r.cutWait && r.cutWait.p.h === h) r.cutWait.away(); break;
      case "back": h.away = false; if (r.pending && r.pending.p.h === h) r.pending.back(); if (r.cutWait && r.cutWait.p.h === h) r.cutWait.back(); break;
      case "sync": h.away = false; if (r.pending && r.pending.p.h === h) r.pending.back(); if (r.cutWait && r.cutWait.p.h === h) r.cutWait.back(); sendSnap(r, h, ws); break;
      case "act": if (r.pending && r.pending.p.h === h) r.pending.act({ type: m.type, idx: m.idx }); break;
      case "emote": if (r.g) { const p = r.g.P.find((q) => q.h === h); if (p) all(r, { t: "emote", seat: seatOf(r.g, p), ch: String(m.ch || "").slice(0, 4) }); } break;
      case "chat": {
        const text = String(m.text || "").replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, 80);
        if (!text || Date.now() - (h.chatAt || 0) < 800) break; /* anti-spam */
        h.chatAt = Date.now();
        r.humans.forEach((x) => x.conn && send(x.ws, { t: "chat", name: h.name, text, you: x === h }));
        break; }
      case "leave": ws.room = null; ws.h = null; dropHuman(r, h, true); break;
    }
  });
  ws.on("close", () => { const r = ws.room, h = ws.h; if (r && h && h.ws === ws) dropHuman(r, h, false); });
});
setInterval(() => wss.clients.forEach((ws) => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; ws.ping(); }), 15000);
srv.listen(PORT, () => console.log("KPL server on :" + PORT));
