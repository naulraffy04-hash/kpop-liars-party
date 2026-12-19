/* ===== SCRIPT 2: Loading screen logic (DALNIM splash) ===== */
(function () {
  var L = document.getElementById("loader");
  if (!L) {
    window.__ldWait = Promise.resolve();
    return;
  }
  var resolveWait,
    pct = document.getElementById("ldPct"),
    t0 = Date.now(), /* sisimulan ulit kapag handa na ang mga larawan */
    MIN = 4200, /* sapat para matapos ang intro animation (mga letra + bituin) */
    MAX = 12000,
    p = 0,
    shown = -1,
    loaded = false,
    fontsOk = false,
    finished = false,
    failed = false;
  window.__ldWait = new Promise(function (r) {
    resolveWait = r;
  });

  /* hintayin ang mga larawan ng splash bago simulan ang animation (hindi hihigit sa 2s) */
  (function () {
    var imgs = L.querySelectorAll("img"),
      left = imgs.length,
      started = false;
    function start() {
      if (started) return;
      started = true;
      t0 = Date.now();
      L.classList.add("go");
      check();
    }
    function one() {
      if (--left <= 0) start();
    }
    setTimeout(start, 2000);
    if (!left) return start();
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].complete) one();
      else {
        imgs[i].addEventListener("load", one);
        imgs[i].addEventListener("error", one);
      }
    }
  })();

  function paint() {
    var n = Math.min(100, Math.round(p));
    if (n !== shown) {
      shown = n;
      pct.textContent = n;
    }
  }
  function tick() {
    if (failed) return;
    if (finished) {
      /* mabilis na akyat papuntang 100 bago mag-fade */
      p += (100 - p) * 0.35 + 0.4;
      if (p >= 99.5) {
        p = 100;
        paint();
        setTimeout(leave, 320);
        return;
      }
      paint();
      requestAnimationFrame(tick);
      return;
    }
    var el = Date.now() - t0,
      target = Math.min(88, 88 * (1 - Math.exp(-el / 1100)));
    if (p < target) p += (target - p) * 0.12;
    paint();
    requestAnimationFrame(tick);
  }
  function leave() {
    L.classList.add("out");
    resolveWait();
    setTimeout(function () {
      if (L.parentNode) L.parentNode.removeChild(L);
    }, 800);
  }
  function fail(msg) {
    failed = true;
    document.getElementById("ldErrTxt").textContent = msg;
    L.classList.add("go");
    L.classList.add("err");
  }
  function go() {
    if (finished || failed) return;
    finished = true; /* itutuloy ng tick() hanggang 100 */
  }
  function check() {
    if (finished || failed || !loaded || !fontsOk) return;
    var left = MIN - (Date.now() - t0);
    if (left > 0) setTimeout(check, left);
    else go();
  }
  document.getElementById("ldRetry").onclick = function () {
    location.reload();
  };
  /* mga font: hintayin pero huwag higit sa 2.5s */
  (function () {
    var d = false;
    function ok() {
      if (!d) {
        d = true;
        fontsOk = true;
        check();
      }
    }
    setTimeout(ok, 2500);
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok, ok);
      else ok();
    } catch (e) {
      ok();
    }
  })();
  window.addEventListener("load", function () {
    if (typeof THREE === "undefined") {
      fail("Couldn't load the 3D engine. Check your internet and try again.");
      return;
    }
    try {
      var c = document.createElement("canvas"),
        g = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!g) throw 0;
      var x = g.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
    } catch (e) {
      fail("This device can't show the 3D table. Try updating your browser.");
      return;
    }
    loaded = true;
    check();
  });
  /* failsafe: huwag mastuck kahit may pumalya */
  setTimeout(function () {
    if (!finished && !failed) {
      if (typeof THREE === "undefined")
        fail("Loading is taking too long. Check your internet and try again.");
      else go();
    }
  }, MAX);
  requestAnimationFrame(tick);
})();
