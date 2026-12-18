/* Ginagamit ang MISMONG icon (walang adaptive background/foreground). Tumatakbo pagkatapos ng "cap add/sync android".
   1) binubura ang adaptive icon ng Capacitor (mipmap-anydpi-v26 + foreground/background)
   2) kinokopya ang android-icons/mipmap-* papunta sa android/app/src/main/res
   Ligtas ito kahit ilang beses patakbuhin. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const res = path.join(root, "android", "app", "src", "main", "res");
if (!fs.existsSync(res)) { console.error("set-android-icon: walang android/app/src/main/res"); process.exit(1); }
const rm = (p) => { try { fs.rmSync(p, { recursive: true, force: true }); } catch (_) {} };
rm(path.join(res, "mipmap-anydpi-v26"));
fs.readdirSync(res).filter((d) => /^drawable/.test(d)).forEach((d) => {
  ["ic_launcher_foreground", "ic_launcher_background"].forEach((n) => ["xml", "png", "webp"].forEach((e) => rm(path.join(res, d, n + "." + e))));
});
const src = path.join(root, "android-icons");
let n = 0;
fs.readdirSync(src).forEach((d) => {
  const to = path.join(res, d); fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(to).filter((f) => f.startsWith("ic_launcher")).forEach((f) => rm(path.join(to, f))); /* alisin ang luma (png/webp) para walang duplicate */
  fs.readdirSync(path.join(src, d)).forEach((f) => { fs.copyFileSync(path.join(src, d, f), path.join(to, f)); n++; });
});
console.log("set-android-icon: " + n + " icon files, walang adaptive layers.");
