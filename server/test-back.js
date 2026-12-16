/* Mabilis na alt-tab: umalis, bumalik sa loob ng grace -> HINDI dapat ma-auto-play ang turn; at sync sa gitna ng laro ay nagbibigay ng snapshot */
const WebSocket = require("ws"); const URL = "ws://localhost:" + process.env.PORT; let code;
const mk = (n) => { const c = { n, me: -1, ev: [] }; c.open = () => { c.ws = new WebSocket(URL); c.ws.on("open", () => c.onopen()); c.ws.on("message", (r) => { const m = JSON.parse(r); c.ev.push([Date.now(), m]); if (m.t === "hello") code = code || m.code; if (m.t === "start") c.me = m.you; if (m.s) c.send({ t: "ack", s: m.s }); }); }; c.send = (o) => c.ws.send(JSON.stringify(o)); return c; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const A = mk("A"), B = mk("B");
  A.onopen = () => A.send({ t: "create", v: 7, name: "A" }); A.open(); await sleep(300);
  B.onopen = () => B.send({ t: "join", v: 7, code, name: "B" }); B.open(); await sleep(300);
  A.send({ t: "start" });
  let X, turnT; /* hintayin kung sino ang unang may turn */
  for (let i = 0; i < 100 && !X; i++) { await sleep(100); for (const c of [A, B]) { const t = c.ev.find(([, m]) => m.t === "turn" && m.seat === c.me); if (t && c.me >= 0) { X = c; turnT = t[0]; } } }
  const Y = X === A ? B : A; const plays = () => A.ev.filter(([t, m]) => m.t === "play" && t >= turnT).length;
  X.send({ t: "away" }); await sleep(2000); X.send({ t: "back" });                 /* 2s lang nawala */
  await sleep(6000);                                                                 /* total 8s > 6s grace */
  const autoPlayed = plays() > 0;
  X.send({ t: "act", type: "play", idx: [0] }); await sleep(600);
  const playedByMe = plays() > 0;
  /* sync sa gitna ng laro */
  Y.send({ t: "sync" }); await sleep(400);
  const snap = Y.ev.map(([, m]) => m).filter((m) => m.t === "snap").pop();
  console.log(JSON.stringify({ quickAltTab_autoPlayedWrongly: autoPlayed, myPlayAccepted: playedByMe, syncSnap: snap ? { you: snap.you, hand: snap.hand.length, T: snap.T, last: snap.last, cut: snap.cut, hasCounts: !!(snap.nc && snap.nw && snap.nd) } : null }));
  process.exit(0);
})();
