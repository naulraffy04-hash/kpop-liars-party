const WebSocket = require("ws"); const URL = "ws://localhost:" + (process.env.PORT || 8099);
let code, leaks = 0, log = {};
function client(name, opts = {}) {
  const c = { name, me: -1, hand: [], conn: null, evs: {}, token: null };
  c.open = () => { const ws = (c.ws = new WebSocket(URL)); ws.on("open", () => c.onopen && c.onopen());
    ws.on("message", (raw) => { const m = JSON.parse(raw); c.evs[m.t] = (c.evs[m.t] || 0) + 1; c.on(m); }); };
  c.send = (o) => c.ws.readyState === 1 && c.ws.send(JSON.stringify(o));
  c.on = (m) => {
    if (m.t === "hello") { c.token = m.token; code = code || m.code; }
    if (m.t === "start") { c.me = m.you; c.hand = m.hand; }
    if (m.t === "round") { c.hand = m.hand; }
    if (m.t === "play" && m.seat === c.me && m.idx) c.hand = c.hand.filter((_, i) => !m.idx.includes(i));
    if (m.t === "play" && m.hand) leaks++;
    if (m.t === "turn" && m.seat === c.me && !opts.afk) setTimeout(() => {
      const L = Math.random() < 0.3; c.send(L ? { t: "act", type: "liar" } : { t: "act", type: "play", idx: [0] }); c.send({ t: "act", type: "liar" }); }, 200);
    if (m.s) c.send({ t: "ack", s: m.s });
    if (m.t === "over") { log.over = m; }
  };
  return c;
}
(async () => {
  const a = client("A"), b = client("B"), d = client("D", { afk: false });
  a.onopen = () => a.send({ t: "create", name: "A" }); a.open();
  await new Promise((r) => setTimeout(r, 300));
  b.onopen = () => b.send({ t: "join", code, name: "B" }); b.open();
  d.onopen = () => d.send({ t: "join", code, name: "D" }); d.open();
  await new Promise((r) => setTimeout(r, 300));
  a.send({ t: "start", n: 5 });
  setTimeout(() => { console.log("kill B connection"); b.ws.terminate(); }, 6000);
  setTimeout(() => { console.log("B resume"); b.onopen = () => b.send({ t: "resume", code, token: b.token }); b.open(); }, 14000);
  const t0 = Date.now();
  const iv = setInterval(() => { if (log.over || Date.now() - t0 > 170000) { clearInterval(iv);
    console.log("over:", JSON.stringify(log.over), "events A:", JSON.stringify(a.evs), "B:", JSON.stringify(b.evs), "leaks", leaks, "secs", (Date.now() - t0) / 1000 | 0); process.exit(0); } }, 500);
})();
