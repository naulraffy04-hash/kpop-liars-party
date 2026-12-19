/* Gumagawa ng www/ para sa Capacitor: kinokopya ang laro (walang server), sine-set ang KPL_SERVER,
   at dina-download ang three.js para gumana kahit mabagal ang CDN. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), www = path.join(root, "www");
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of ["index.html", "css", "js", "images", "images2"]) fs.cpSync(path.join(root, f), path.join(www, f), { recursive: true });
/* tinatanggap kahit https://... (gagawing wss://), at inaalis ang sobrang / sa dulo */
let server = (process.env.KPL_SERVER || "").trim().replace(/^https?:\/\//i, "wss://").replace(/\/+$/, "");
if (server && !/^wss:\/\//i.test(server)) server = "wss://" + server;
if (!server) console.warn("WARNING: walang KPL_SERVER; hindi makakakonekta sa multiplayer ang APK.");
fs.writeFileSync(path.join(www, "js", "server-config.js"), `window.KPL_SERVER=${JSON.stringify(server)};\n`);
(async () => {
  const CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  try {
    const r = await fetch(CDN); if (!r.ok) throw new Error(r.status);
    fs.writeFileSync(path.join(www, "js", "three.min.js"), Buffer.from(await r.arrayBuffer()));
    const p = path.join(www, "index.html");
    fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(CDN, "js/three.min.js"));
    console.log("three.js naka-bundle na.");
  } catch (e) { console.warn("Hindi na-download ang three.js, gagamitin ang CDN:", e.message); }
  console.log("www handa na. KPL_SERVER =", server || "(wala)");
})();
