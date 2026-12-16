/* ===== SCRIPT 5: SVG icons + cat emote stickers ===== */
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

  /* ===== custom cat-idol reaction stickers ===== */
  const K = "#5b3b4d",
    ST = ' fill="none" stroke="' + K + '" stroke-linecap="round" stroke-linejoin="round"';
  const shape =
    '<path d="M9 21L11 4L22.5 12.5Z"/><path d="M39 21L37 4L25.5 12.5Z"/><circle cx="24" cy="27" r="16"/>';
  const sticker = (col, f) =>
    '<svg class="emj" viewBox="0 0 48 48" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="6.5" stroke-linejoin="round">' +
    shape +
    '</g><g fill="' +
    col +
    '" stroke="' +
    col +
    '" stroke-width="1" stroke-linejoin="round">' +
    shape +
    '</g><path d="M12.5 18L13.5 9.5L19.5 13.5Z M35.5 18L34.5 9.5L28.5 13.5Z" fill="#ff9fbf" opacity=".85"/>' +
    f +
    "</svg>";
  const dot = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 2.3) + '" fill="' + K + '"/>';
  const drop =
    '<path d="M41 9.5Q46 16.5 41 20Q36 16.5 41 9.5Z" fill="#6bbcff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>';
  const blush =
    '<ellipse cx="11.5" cy="33" rx="3.2" ry="2" fill="#ff8fb8" opacity=".55"/><ellipse cx="36.5" cy="33" rx="3.2" ry="2" fill="#ff8fb8" opacity=".55"/>';
  const E = {
    worried: sticker(
      "#cfe6ff",
      '<path d="M12.5 24L20 21M35.5 24L28 21"' +
        ST +
        ' stroke-width="2.2"/>' +
        dot(17, 28.5, 2.5) +
        dot(31, 28.5, 2.5) +
        '<path d="M18.5 37Q21.2 34.2 24 37Q26.8 39.8 29.5 37"' +
        ST +
        ' stroke-width="2.2"/>' +
        drop,
    ),
    smug: sticker(
      "#ffd9e6",
      '<path d="M12.5 26.5H21M27 26.5H35.5"' +
        ST +
        ' stroke-width="2.8"/>' +
        dot(17.5, 29.2, 1.9) +
        dot(30.5, 29.2, 1.9) +
        '<path d="M18 36Q24.5 39.5 31 33.5"' +
        ST +
        ' stroke-width="2.4"/>' +
        blush,
    ),
    scared: sticker(
      "#e3dcff",
      '<path d="M20 16.5V21M24 15.5V21M28 16.5V21" fill="none" stroke="#8a6fd0" stroke-width="1.8" stroke-linecap="round"/><circle cx="17" cy="27.5" r="4.6" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.7"/><circle cx="31" cy="27.5" r="4.6" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.7"/>' +
        dot(17, 28, 1.7) +
        dot(31, 28, 1.7) +
        '<ellipse cx="24" cy="37.5" rx="3" ry="3.7" fill="' +
        K +
        '"/>',
    ),
    relieved: sticker(
      "#fff0b8",
      '<path d="M13.5 28.5Q17 23.8 20.5 28.5M27.5 28.5Q31 23.8 34.5 28.5"' +
        ST +
        ' stroke-width="2.5"/><path d="M18 34.5Q24 40.5 30 34.5"' +
        ST +
        ' stroke-width="2.5"/>' +
        blush +
        drop,
    ),
    angry: sticker(
      "#ffb9b0",
      '<path d="M12.5 21L21 25.2M35.5 21L27 25.2"' +
        ST +
        ' stroke-width="3"/>' +
        dot(17.5, 29, 2.3) +
        dot(30.5, 29, 2.3) +
        '<path d="M18.5 38.5Q24 33.5 29.5 38.5"' +
        ST +
        ' stroke-width="2.5"/><path d="M35 8.5H41.5M35 13H41.5M37 6.5V15M39.5 6.5V15" fill="none" stroke="#ff4d6d" stroke-width="2" stroke-linecap="round"/>',
    ),
    frozen: sticker(
      "#d4f1ff",
      '<circle cx="17" cy="27.5" r="4" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.7"/><circle cx="31" cy="27.5" r="4" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.7"/>' +
        dot(17, 27.5, 1.5) +
        dot(31, 27.5, 1.5) +
        '<path d="M16.5 36.5L19.5 33.5L22 36.5L25 33.5L27.5 36.5L30.5 33.5L32 36"' +
        ST +
        ' stroke-width="2.1"/><ellipse cx="11.5" cy="33" rx="3.2" ry="2" fill="#7ec8ff" opacity=".6"/><ellipse cx="36.5" cy="33" rx="3.2" ry="2" fill="#7ec8ff" opacity=".6"/><path d="M40 6V16M35 11H45M36.5 7.5L43.5 14.5M43.5 7.5L36.5 14.5" fill="none" stroke="#6bbcff" stroke-width="1.9" stroke-linecap="round"/>',
    ),
    cool: sticker(
      "#c9f2dc",
      '<rect x="10.5" y="23" width="12" height="8.6" rx="3.4" fill="#3b2a45"/><rect x="25.5" y="23" width="12" height="8.6" rx="3.4" fill="#3b2a45"/><path d="M22.5 26.5H25.5" stroke="#3b2a45" stroke-width="2"/><path d="M13 25.6L16 25.6M28 25.6L31 25.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M18 35.5Q24 40.5 30 35.5"' +
        ST +
        ' stroke-width="2.4"/><path d="M41 5L42.6 9.4L47 11L42.6 12.6L41 17L39.4 12.6L35 11L39.4 9.4Z" fill="#ffd25e" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>',
    ),
    grimace: sticker(
      "#ffe2c6",
      dot(17, 27.5, 2.4) +
        dot(31, 27.5, 2.4) +
        '<rect x="15.5" y="33" width="17" height="7.5" rx="2.8" fill="#fff" stroke="' +
        K +
        '" stroke-width="1.9"/><path d="M20 33V40.5M24 33V40.5M28 33V40.5M15.5 36.7H32.5" fill="none" stroke="' +
        K +
        '" stroke-width="1.3"/>',
    ),
  };
  const EM = {
    "😰": "worried",
    "😏": "smug",
    "😨": "scared",
    "😅": "relieved",
    "😠": "angry",
    "🥶": "frozen",
    "😎": "cool",
    "😬": "grimace",
  };
  I.e = (ch) => (EM[ch] ? E[EM[ch]] : String(ch).replace(/&/g, "&amp;").replace(/</g, "&lt;"));
  I.E = E;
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
