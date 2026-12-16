/* ===== SCRIPT 3: Menu gate (game waits until Play is pressed) ===== */
window.__inMenu = true;
window.__playGate = new Promise(function (r) {
  window.__playGo = r;
});
