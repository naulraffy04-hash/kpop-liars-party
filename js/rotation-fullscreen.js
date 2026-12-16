/* ===== SCRIPT 4: Portrait -> landscape rotation + fullscreen ===== */
var ROT = false;
function LP(e) {
  return { x: e.clientY, y: innerWidth - e.clientX };
}
(function () {
  var room = document.getElementById("room"),
    coarse = matchMedia("(pointer:coarse)");
  function apply() {
    var W = innerWidth,
      H = innerHeight,
      r = coarse.matches && H > W;
    ROT = r;
    room.classList.toggle("rot", r);
    room.style.cssText = r
      ? "position:fixed;left:0;top:0;width:" +
        H +
        "px;height:" +
        W +
        "px;min-height:0;transform-origin:0 0;transform:translateX(" +
        W +
        "px) rotate(90deg)"
      : "";
  }
  apply();
  addEventListener("resize", apply);
  addEventListener("orientationchange", apply);
  /* i-lock sa landscape (Android Chrome: gumagana kapag fullscreen) */
  function lockL() {
    try {
      var o = screen.orientation;
      if (o && o.lock) {
        var p = o.lock("landscape");
        if (p && p.catch) p.catch(function () {});
      }
    } catch (_) {}
  }
  document.addEventListener("fullscreenchange", function () {
    if (document.fullscreenElement) lockL();
    apply();
    setTimeout(apply, 250);
  });
  /* fullscreen sa unang tap (at kapag nawala, sa susunod na tap) */
  var last = 0;
  function fs() {
    if (!coarse.matches) return;
    var now = Date.now();
    if (now - last < 600) return;
    last = now;
    var el = document.documentElement,
      f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      lockL();
      return;
    }
    if (!f) {
      lockL();
      return;
    }
    try {
      var r = f.call(el, { navigationUI: "hide" });
      if (r && r.then) r.then(lockL, function () {});
      else lockL();
      if (r && r.catch) r.catch(function () {});
    } catch (_) {}
  }
  addEventListener("pointerup", fs, { capture: true, passive: true });
  addEventListener("touchend", fs, { capture: true, passive: true });
  addEventListener("click", fs, { capture: true, passive: true });
})();
