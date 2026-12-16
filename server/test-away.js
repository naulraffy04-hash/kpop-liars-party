/* Simulation: isa sa 3 players ang "away" (nasa ibang tab: walang ack, walang aksyon). Sinusukat kung humihinto ang iba. */
const WebSocket = require("ws");
const PORT = process.env.PORT || 8111, URL = "ws://localhost:" + PORT, USE_AWAY = process.env.AWAY !== "0";
let code; const T0 = Date.now(), now = () => ((Date.now() - T0) / 1000).toFixed(1);
const stat = { gaps: [], aTurnToPlay: [], cutWait: [], snaps: [], nosnap: 0 };
function client(name, o = {}) {
  const c = { name, me: -1, away: false, lastEv: Date.now(), token: null, evs: {} };
  c.open = () => { const ws = (c.ws = new WebSocket(URL)); ws.on("open", () => c.onopen && c.onopen());
    ws.on("message", (raw) => { const m = JSON.parse(raw); c.evs[m.t] = (c.evs[m.t] || 0) + 1; c.on(m); }); };
  c.send = (x) => c.ws.readyState === 1 && c.ws.send(JSON.stringify(x));
  c.on = (m) => {
    if (m.t === "hello") { c.token = m.token; code = code || m.code; }
    if (m.t === "start") c.me = m.you;
    if (m.t === "snap") stat.snaps.push({ who: name, hand: m.hand.length, cut: m.cut, T: m.T, s: m.s, keys: Object.keys(m).length });
    if (m.t === "nosnap") stat.nosnap++;
    if (name === "B" && process.env.TL && ["play","liar","cut","round","turn","over"].includes(m.t)) console.log(now(), m.t, JSON.stringify({ seat: m.seat, loser: m.loser, acc: m.acc, sure: m.sure, dead: m.dead, aAway: clients.A.away, aSeat: clients.A.me }));
    if (name === "B" && (m.t === "play" || m.t === "liar" || m.t === "cut" || m.t === "round")) { stat.gaps.push(Date.now() - c.lastEv); c.lastEv = Date.now(); }
    if (m.t === "turn" && m.seat === c.me) {
      c.turnAt = Date.now();
      if (!c.away) setTimeout(() => { c.send({ t: "act", type: "liar" }); c.send({ t: "act", type: "play", idx: [0] }); }, 250);
    }
    if (m.t === "play" && name === "B") { const a = clients.A; if (a.me === m.seat && a.turnAt) { stat.aTurnToPlay.push((Date.now() - a.turnAt) / 1000); a.turnAt = 0; } }
    if (m.t === "liar" && m.loser === c.me && !m.sure && !c.away) setTimeout(() => c.send({ t: "cut", idx: 0 }), 700); /* naglalaro ng wire minigame */
    if (m.t === "liar" && name === "B") { c.liarAt = Date.now(); c.liarLoser = m.loser; }
    if (m.t === "cut" && name === "B" && c.liarAt && c.liarLoser === clients.A.me) { stat.cutWait.push({ s: (Date.now() - c.liarAt) / 1000, awayNow: clients.A.away }); c.liarAt = 0; }
    if (m.s && !c.away) c.send({ t: "ack", s: m.s });
  };
  return c;
}
const clients = { A: client("A"), B: client("B"), C: client("C") };
(async () => {
  const { A, B, C } = clients;
  A.onopen = () => A.send({ t: "create", v: 7, name: "A" }); A.open();
  await new Promise((r) => setTimeout(r, 400));
  B.onopen = () => B.send({ t: "join", v: 7, code, name: "B" }); B.open();
  C.onopen = () => C.send({ t: "join", v: 7, code, name: "C" }); C.open();
  await new Promise((r) => setTimeout(r, 400));
  /* nosnap check: sync habang nasa lobby */
  A.send({ t: "sync" });
  await new Promise((r) => setTimeout(r, 300));
  console.log("nosnap in lobby:", stat.nosnap);
  A.send({ t: "start" });
  await new Promise((r) => setTimeout(r, 6000)); /* hayaan munang tumakbo */
  if (USE_AWAY) { A.away = true; A.send({ t: "away" }); console.log(now(), "A -> AWAY (frozen tab)"); }
  await new Promise((r) => setTimeout(r, 70000));
  if (USE_AWAY) { A.send({ t: "back" }); A.send({ t: "sync" }); await new Promise((r) => setTimeout(r, 500)); A.away = false; console.log(now(), "A back + sync"); }
  await new Promise((r) => setTimeout(r, 800));
  const g = stat.gaps.slice(), mx = Math.max(...g), avg = g.reduce((a, b) => a + b, 0) / g.length;
  console.log(JSON.stringify({ server: process.env.SRV || "new", events_seen_by_B: g.length, max_gap_s: +(mx / 1000).toFixed(1), avg_gap_s: +(avg / 1000).toFixed(1),
    A_turn_to_play_s: stat.aTurnToPlay.map((x) => +x.toFixed(1)), A_bomb_cut_wait: stat.cutWait.map((x) => +x.s.toFixed(1)), snaps: stat.snaps, nosnap: stat.nosnap, A_evs_after: A.evs }));
  process.exit(0);
})();
