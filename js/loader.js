/* ===== SCRIPT 2: Loading screen logic ===== */
(function () {
  var L = document.getElementById("loader");
  if (!L) {
    window.__ldWait = Promise.resolve();
    return;
  }
  var resolveWait,
    fill = document.getElementById("ldFill"),
    spark = document.getElementById("ldSpark"),
    bomb = document.getElementById("ldBomb"),
    pct = document.getElementById("ldPct"),
    tip = document.getElementById("ldTip"),
    t0 = Date.now(),
    MIN = 1300,
    MAX = 12000,
    p = 0,
    loaded = false,
    fontsOk = false,
    finished = false,
    failed = false,
    tipI = 0;
  window.__ldWait = new Promise(function (r) {
    resolveWait = r;
  });
  /* mga lumulutang na kislap */
  var sym = ["\u2726", "\u2665", "\u2605", "\u2727"],
    cl = ["#ff4fa3", "#37e6ff", "#ffd25e", "#b79cff", "#fff"];
  for (var i = 0; i < 16; i++) {
    var s = document.createElement("span");
    s.className = "ld-sp";
    s.textContent = sym[i % 4];
    s.style.cssText =
      "left:" +
      (4 + Math.random() * 92) +
      "%;top:" +
      (4 + Math.random() * 90) +
      "%;font-size:" +
      (12 + Math.random() * 16) +
      "px;color:" +
      cl[i % 5] +
      ";animation-delay:" +
      (Math.random() * 2.6).toFixed(2) +
      "s";
    L.insertBefore(s, L.querySelector(".ld-card"));
  }
  var TIPS = [
    "Lying is allowed... just don't get caught!",
    "Play 1-3 cards face down and say they match the Target.",
    "Think someone is bluffing? Call LIAR!",
    "Cut the wrong wire and... BOOM!",
    "Last cat standing wins!",
  ];
  tipI = Math.floor(Math.random() * TIPS.length);
  tip.textContent = TIPS[tipI];
  var tipTimer = setInterval(function () {
    tip.classList.add("fade");
    setTimeout(function () {
      tipI = (tipI + 1) % TIPS.length;
      tip.textContent = TIPS[tipI];
      tip.classList.remove("fade");
    }, 250);
  }, 2200);
  function paint() {
    fill.style.width = p + "%";
    spark.style.left = p + "%";
    pct.textContent = Math.round(p);
    if (p > 75 && !bomb.classList.contains("pop")) bomb.classList.add("hot");
  }
  function tick() {
    if (finished || failed) return;
    var el = Date.now() - t0,
      target = Math.min(88, 88 * (1 - Math.exp(-el / 900)));
    if (p < target) p += (target - p) * 0.12;
    paint();
    requestAnimationFrame(tick);
  }
  function fail(msg) {
    failed = true;
    clearInterval(tipTimer);
    document.getElementById("ldErrTxt").textContent = msg;
    L.classList.add("err");
  }
  function go() {
    if (finished || failed) return;
    finished = true;
    clearInterval(tipTimer);
    p = 100;
    paint();
    bomb.classList.remove("hot");
    bomb.classList.add("pop");
    tip.textContent = "Ready! Let's party!";
    setTimeout(function () {
      L.classList.add("out");
      resolveWait();
      setTimeout(function () {
        if (L.parentNode) L.parentNode.removeChild(L);
      }, 800);
    }, 380);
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
