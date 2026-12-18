/* ===== SCRIPT 5: SVG icons + character emotes ===== */
const ic = (() => {
  const W = (b, x) =>
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (x || "") + ">" + b + "</svg>";
  const L = 'stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  const I = {
    card: W(
      '<rect x="3.5" y="4" width="11" height="15" rx="2.5" fill="currentColor" fill-opacity=".3" ' +
        L +
        ' stroke-width="1.8" transform="rotate(-12 9 11)"/><rect x="9" y="5" width="11.5" height="16" rx="2.6" fill="currentColor" ' +
        L +
        ' stroke-width="1.8"/><path d="M14.75 10.2l1.1 2.2 2.4.35-1.75 1.7.42 2.4-2.17-1.15-2.17 1.15.42-2.4-1.75-1.7 2.4-.35z" fill="var(--ice)"/>',
    ),
    wire: W(
      '<path d="M3.5 16.5c4.5 0 3.5-9 8.5-9s4 9 8.5 9" fill="none" ' +
        L +
        ' stroke-width="2.6"/><circle cx="3.6" cy="16.5" r="2.1" fill="currentColor"/><circle cx="20.4" cy="16.5" r="2.1" fill="currentColor"/>',
    ),
    skull: W(
      '<path d="M12 2.8c-4.6 0-7.5 3-7.5 7.1 0 2.4 1.1 4 2.5 5.1v3.5h10v-3.5c1.4-1.1 2.5-2.7 2.5-5.1 0-4.1-2.9-7.1-7.5-7.1z" fill="currentColor"/><circle cx="9" cy="10.8" r="1.9" fill="var(--ice)"/><circle cx="15" cy="10.8" r="1.9" fill="var(--ice)"/><path d="M10.5 17.8v2M13.5 17.8v2" stroke="var(--ice)" stroke-width="1.4" stroke-linecap="round"/>',
    ),
    crown: W(
      '<path d="M3.5 18.5l-1-11 5.5 4.5L12 5l4 7 5.5-4.5-1 11z" fill="currentColor" ' +
        L +
        ' stroke-width="1.6"/>',
    ),
    spark: W(
      '<path d="M12 2.5l2.2 7.3 7.3 2.2-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z" fill="currentColor"/>',
    ),
    scis: W(
      '<circle cx="6" cy="6.5" r="2.7" fill="none" ' +
        L +
        ' stroke-width="2.2"/><circle cx="6" cy="17.5" r="2.7" fill="none" ' +
        L +
        ' stroke-width="2.2"/><path d="M8.2 8l12 9.5M8.2 16l12-9.5" fill="none" ' +
        L +
        ' stroke-width="2.2"/>',
    ),
    bolt: W('<path d="M13.5 2L5 13.5h6L10 22l9-12h-6z" fill="currentColor" ' + L + ' stroke-width="1.6"/>'),
    check: W(
      '<circle cx="12" cy="12" r="9.3" fill="currentColor"/><path d="M7.6 12.4l3 3 5.8-6.3" fill="none" stroke="var(--ice)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    ),
    on: W(
      '<path d="M3.5 9.5H7l4.5-4v13L7 14.5H3.5z" fill="currentColor" ' +
        L +
        ' stroke-width="1.6"/><path d="M15.2 9.2a4.1 4.1 0 0 1 0 5.6M18 6.6a8 8 0 0 1 0 10.8" fill="none" ' +
        L +
        ' stroke-width="2.2"/>',
    ),
    off: W(
      '<path d="M3.5 9.5H7l4.5-4v13L7 14.5H3.5z" fill="currentColor" ' +
        L +
        ' stroke-width="1.6"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" ' +
        L +
        ' stroke-width="2.2"/>',
    ),
    liar: W(
      '<path d="M4.5 4.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7.2L7.5 20.5v-4H4.5A1.5 1.5 0 0 1 3 15V6a1.5 1.5 0 0 1 1.5-1.5z" fill="currentColor" ' +
        L +
        ' stroke-width="1.4"/><path d="M12 7.6v4.2" stroke="var(--ice)" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="14" r="1.2" fill="var(--ice)"/>',
    ),
    phone: W(
      '<rect x="7" y="2.5" width="10" height="19" rx="2.8" fill="none" ' +
        L +
        ' stroke-width="2"/><path d="M10.5 18.6h3" ' +
        L +
        ' stroke-width="2" fill="none"/>',
    ),
    link: W(
      '<path d="M10.2 13.8a4.2 4.2 0 0 0 5.9 0l3-3a4.2 4.2 0 0 0-5.9-5.9l-1.4 1.4" fill="none" ' +
        L +
        ' stroke-width="2.2"/><path d="M13.8 10.2a4.2 4.2 0 0 0-5.9 0l-3 3a4.2 4.2 0 0 0 5.9 5.9l1.4-1.4" fill="none" ' +
        L +
        ' stroke-width="2.2"/>',
    ),
  };
  const M = {
    "🃏": "card",
    "🔌": "wire",
    "💀": "skull",
    "👑": "crown",
    "🎉": "spark",
    "✂": "scis",
    "⚡": "bolt",
    "✅": "check",
    "✔": "check",
    "🔗": "link",
  };
  I.s = (t) =>
    String(t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/(🃏|🔌|💀|👑|🎉|✂\uFE0F?|⚡\uFE0F?|✅|✔\uFE0F?|🔗)/g, (m) => I[M[m.replace(/\uFE0F/g, "")]])
      .replace(/ · /g, '<i class="dot"></i>');

  /* ===== character emotes (bawat idol may sariling 6 emote art) =====
     images/emotes/<kind>-<1..6>.webp ; kind = mint | lime | lilac | rose | violet | coral
     Ang "ch" na ipinapadala sa server ay emoji code pa rin, kaya walang babaguhin sa multiplayer. */
  const KINDS = ["mint", "lime", "lilac", "rose", "violet", "coral"];
  const SLOT = { "😰": 1, "😏": 2, "😭": 3, "😅": 4, "😎": 5, "😨": 6 };
  /* lumang code -> pinakamalapit na bagong emote */
  const ALIAS = { "😠": "😏", "😬": "😭", "🥶": "😭" };
  I.SLOTS = ["😰", "😏", "😭", "😅", "😎", "😨"]; /* ayos ng emote row */
  I.kind = (kd) => (KINDS.indexOf(kd) >= 0 ? kd : KINDS.indexOf(window.MYKIND) >= 0 ? window.MYKIND : "mint");
  I.e = (ch, kd) => {
    const n = SLOT[ch] || SLOT[ALIAS[ch]];
    if (!n) return String(ch).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return '<img class="emj" alt="" draggable="false" src="images/emotes/' + I.kind(kd) + "-" + n + '.webp">';
  };
  /* i-preload lahat para walang pagkurap sa unang labas */
  setTimeout(() => {
    KINDS.forEach((k) => {
      for (let n = 1; n <= 6; n++) new Image().src = "images/emotes/" + k + "-" + n + ".webp";
    });
  }, 300);
  /* icon ng emote button: kawaii sticker face + sparkle + puso (cream/rose/gold) */
  I.emo =
    '<svg class="emj" viewBox="0 0 48 48" aria-hidden="true"><circle cx="23" cy="26" r="17.5" fill="#fff" stroke="#fff" stroke-width="5"/>' +
    '<circle cx="23" cy="26" r="17.5" fill="#ffd9e6" stroke="#5b3b4d" stroke-width="2.2"/>' +
    '<path d="M13.5 25.5Q16.5 21 19.5 25.5M26.5 25.5Q29.5 21 32.5 25.5" fill="none" stroke="#5b3b4d" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M16.5 31.5Q23 40 29.5 31.5Z" fill="#ff6f9c" stroke="#5b3b4d" stroke-width="2" stroke-linejoin="round"/>' +
    '<ellipse cx="11.5" cy="31" rx="3.2" ry="2" fill="#ff8fb8" opacity=".6"/><ellipse cx="34.5" cy="31" rx="3.2" ry="2" fill="#ff8fb8" opacity=".6"/>' +
    '<path d="M39.5 3.5L41.2 8.3L46 10L41.2 11.7L39.5 16.5L37.8 11.7L33 10L37.8 8.3Z" fill="#ffd25e" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M8 6.2C8 4.4 10.7 3.8 11.6 5.8C12.5 3.8 15.2 4.4 15.2 6.2C15.2 8.4 11.6 10.4 11.6 10.4C11.6 10.4 8 8.4 8 6.2Z" fill="#ff4d8d" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  return I;
})();
(function () {
  const q = (s) => document.querySelector(s);
  q("#snd").innerHTML = ic.on;
  q("#stat").innerHTML = ic.s("🃏 8 · 🔌 5");
  q("#playBtn").innerHTML = ic.card + "<span>Play</span>";
  q("#liarBtn").innerHTML = ic.liar + "<span>LIAR!</span>";
})();
/* room code bilang magkakahiwalay na tile (host lobby) */
window.KPL_CODE = function (el, v) {
  if (!el) return;
  var s = String(v == null ? "" : v);
  el.textContent = "";
  for (var i = 0; i < s.length; i++) {
    var b = document.createElement("i");
    b.textContent = s.charAt(i);
    el.appendChild(b);
  }
};
