/* ===== SETTINGS SCREEN =====
   Bubukas mula sa Main Menu (gear sa kanang itaas) at sa Pause menu (Settings button).
   Ang mga halaga ay nasa window.KPL_SET (game.js) at naka-save sa device. */
(function () {
  "use strict";
  /* --- baguhin dito kapag may bagong version / link --- */
  var VERSION = "1.0.0";
  var BUILD = 23;
  var BUG_URL = ""; /* ilagay dito ang link o mailto: para sa bug report (hal. "mailto:you@email.com"). Kapag walang laman, kokopyahin lang ang info. */
  var CREDITS = ["K-Pop Liars Party", "Made by the K-Pop Liars Party team", "3D engine: three.js"];

  var room = document.getElementById("room");
  if (!room || !window.KPL_SET) return;
  var S = window.KPL_SET,
    V = S.v;
  var $ = function (id) {
    return document.getElementById(id);
  };
  var isSndOn = function () {
    return typeof sndOn === "undefined" ? true : !!sndOn;
  };

  /* ---------- WIKA ---------- */
  var T = {
    en: {
      title: "Settings", sound: "Sound", mute: "Mute all", music: "Music", sfx: "Sound FX",
      game: "Game", lang: "Language", vib: "Vibration", gfx: "Graphics", quality: "Quality",
      low: "Low", high: "High", motion: "Motion", full: "Full", reduced: "Reduced",
      confetti: "Confetti", shake: "Screen shake", alerts: "Alerts", turn: "Turn reminder",
      off: "Off", snd: "Sound", vibe: "Vibrate", both: "Both", privacy: "Privacy",
      showname: "Show my name", nameHint: "If off, others see your idol's name.",
      data: "Data", clear: "Clear saved data", clearBtn: "Clear", sure: "Tap again", cleared: "Saved data cleared",
      about: "About", version: "Version", credits: "Credits", bug: "Report a bug", copied: "Info copied. Send it to the developer.",
      back: "Back", close: "Close",
      paused: "Paused", breather: "Take a breather", yourname: "Your name", players: "Players",
      resume: "Resume", how: "How to play", settings: "Settings", leave: "Leave game", on: "On"
    },
    fil: {
      title: "Mga Setting", sound: "Tunog", mute: "I-mute lahat", music: "Musika", sfx: "Sound FX",
      game: "Laro", lang: "Wika", vib: "Vibration", gfx: "Graphics", quality: "Kalidad",
      low: "Mababa", high: "Mataas", motion: "Galaw", full: "Buo", reduced: "Bawas",
      confetti: "Confetti", shake: "Alog ng screen", alerts: "Paalala", turn: "Paalala sa turn",
      off: "Wala", snd: "Tunog", vibe: "Vibrate", both: "Pareho", privacy: "Privacy",
      showname: "Ipakita ang pangalan ko", nameHint: "Kapag off, idol name ang makikita.",
      data: "Data", clear: "Burahin ang data", clearBtn: "Burahin", sure: "Tap ulit", cleared: "Nabura na ang naka-save",
      about: "Tungkol", version: "Bersyon", credits: "Credits", bug: "Report bug", copied: "Nakopya na. Ipadala sa developer.",
      back: "Balik", close: "Isara",
      paused: "Naka-pause", breather: "Pahinga muna", yourname: "Pangalan mo", players: "Mga player",
      resume: "Ituloy", how: "Paano maglaro", settings: "Settings", leave: "Umalis sa laro", on: "On"
    }
  };
  T.fil.off = "Off";
  var t = function (k) {
    return (T[V.lang] || T.en)[k] || T.en[k] || k;
  };

  /* ---------- HTML ---------- */
  var GEAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="12" r="6.6"/>' +
    [0, 45, 90, 135].map(function (a) {
      return '<rect x="-2" y="-10.6" width="4" height="21.2" rx="1.4" transform="translate(12 12) rotate(' + a + ')"/>';
    }).join("") +
    '</g><circle cx="12" cy="12" r="2.9" fill="var(--cream,#fff7ee)"/></svg>';
  var sw = function (id, key) {
    return '<button type="button" class="sw" id="' + id + '" role="switch" aria-checked="false" aria-labelledby="' + key + '"><i></i></button>';
  };
  var row = function (key, ctl, cls) {
    return '<div class="sr ' + (cls || "") + '"><span class="sl" id="l_' + key + '" data-i="' + key + '"></span>' + ctl + "</div>";
  };
  var seg = function (id, opts) {
    return '<div class="seg" id="' + id + '" role="group">' + opts.map(function (o) {
      return '<button type="button" data-v="' + o + '" data-i="' + o + '"></button>';
    }).join("") + "</div>";
  };
  var html =
    '<div id="setBox"><div class="setHead">' + GEAR + '<h2 id="setT" data-i="title"></h2>' +
    '<button type="button" id="setX" data-ai="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div>' +
    '<div class="setGrid">' +
    /* kolum 1 */
    '<div class="setCol"><h3 data-i="sound"></h3>' +
    row("mute", sw("setMute", "l_mute")) +
    row("music", '<input type="range" id="setMusic" min="0" max="100" step="1" aria-labelledby="l_music">') +
    row("sfx", '<input type="range" id="setSfx" min="0" max="100" step="1" aria-labelledby="l_sfx">') +
    '<h3 data-i="game"></h3>' +
    row("lang", '<select id="setLang" aria-labelledby="l_lang"><option value="en">English</option><option value="fil">Filipino</option></select>') +
    row("vib", sw("setVib", "l_vib")) +
    "</div>" +
    /* kolum 2 */
    '<div class="setCol"><h3 data-i="gfx"></h3>' +
    row("quality", seg("segQ", ["low", "high"])) +
    row("motion", seg("segM", ["full", "reduced"])) +
    row("confetti", sw("setCf", "l_confetti")) +
    row("shake", sw("setShk", "l_shake")) +
    '<h3 data-i="alerts"></h3>' +
    row("turn", seg("segT", ["off", "snd", "vibe", "both"]), "stack") +
    "</div>" +
    /* kolum 3 */
    '<div class="setCol"><h3 data-i="privacy"></h3>' +
    row("showname", sw("setName", "l_showname")) +
    '<p class="hint" data-i="nameHint"></p>' +
    '<h3 data-i="data"></h3>' +
    row("clear", '<button type="button" class="sb" id="setClear" data-i="clearBtn"></button>') +
    '<h3 data-i="about"></h3>' +
    '<div class="sr"><span class="sl" data-i="version"></span><b class="ver">v' + VERSION + " · " + BUILD + "</b></div>" +
    '<div class="two"><button type="button" class="sb" id="setCred" data-i="credits"></button><button type="button" class="sb" id="setBug" data-i="bug"></button></div>' +
    '<p class="hint note" id="setNote" aria-live="polite"></p>' +
    "</div></div>" +
    '<div class="setCredits"><h3 data-i="credits"></h3><div id="setCredList"></div><button type="button" class="sb big" id="setBack" data-i="back"></button></div>' +
    "</div>";
  var ui = document.createElement("div");
  ui.className = "ov";
  ui.id = "setUI";
  ui.setAttribute("role", "dialog");
  ui.setAttribute("aria-modal", "true");
  ui.setAttribute("aria-labelledby", "setT");
  ui.innerHTML = html;
  room.appendChild(ui);
  $("setCredList").innerHTML = CREDITS.map(function (c, i) {
    return i === 0 ? "<b>" + c + "</b>" : "<p>" + c + "</p>";
  }).join("") + '<p class="ver">v' + VERSION + " · build " + BUILD + "</p>";

  /* ---------- WIKA: i-apply ---------- */
  function applyLang() {
    ui.querySelectorAll("[data-i]").forEach(function (e) {
      e.textContent = t(e.getAttribute("data-i"));
    });
    ui.querySelectorAll("[data-ai]").forEach(function (e) {
      e.setAttribute("aria-label", t(e.getAttribute("data-ai")));
    });
    document.documentElement.lang = V.lang === "fil" ? "fil" : "en";
    /* pause menu */
    var q = function (s) {
      return document.querySelector(s);
    };
    var set = function (s, k) {
      var e = q(s);
      if (e) e.textContent = t(k);
    };
    set("#pauseUI h2", "paused");
    set("#pauseUI p", "breather");
    set("#pauseUI .nrow span", "yourname");
    set("#pauseUI #pRow span", "players");
    set("#pResume", "resume");
    set("#pHow", "how");
    set("#pSet", "settings");
    set("#pLeave", "leave");
    window.sndLbl();
    var it = $("pName");
    if (it) it.placeholder = V.lang === "fil" ? "Ikaw" : "You";
    if (ui.classList.contains("show")) fit();
  }
  window.sndLbl = function () {
    var b = $("pSnd");
    if (b) b.textContent = t("snd") + ": " + (isSndOn() ? t("on") : t("off"));
  };

  /* ---------- MUSIC (gawa sa code, walang file) — ang slider ang nagkokontrol ng volume ---------- */
  var Mus = (function () {
    var ac = null, master = null, bus = null, timer = 0, nextT = 0, step = 0, armed = false, last = "";
    var BPM = 84, SP = 60 / BPM / 2;
    var CH = [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]]; /* C  Am  F  G */
    var ARP = [[0, 2, 3, 2, 1, 2, 3, 2], [3, 2, 1, 2, 3, 2, 0, 1]];
    var f = function (m) {
      return 440 * Math.pow(2, (m - 69) / 12);
    };
    function ensure() {
      if (ac) return;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = 0;
      var lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2200;
      bus = ac.createGain();
      var dl = ac.createDelay(1),
        fb = ac.createGain(),
        wet = ac.createGain();
      dl.delayTime.value = SP * 3;
      fb.gain.value = 0.32;
      wet.gain.value = 0.35;
      bus.connect(lp);
      bus.connect(dl);
      dl.connect(fb);
      fb.connect(dl);
      dl.connect(wet);
      wet.connect(lp);
      lp.connect(master);
      master.connect(ac.destination);
    }
    function note(t0, m, dur, type, vol, atk) {
      var o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.value = f(m);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(bus);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    function sched() {
      while (nextT < ac.currentTime + 0.35) {
        var bar = Math.floor(step / 8) % 4,
          i = step % 8,
          c = CH[bar],
          pat = ARP[Math.floor(step / 32) % 2];
        if (i === 0) {
          c.slice(1).forEach(function (m) {
            note(nextT, m + 12, SP * 7.5, "sine", 0.045, 0.5);
          });
          note(nextT, c[0] - 12, SP * 3.6, "sine", 0.16, 0.02);
        }
        if (i === 4) note(nextT, c[0] - 12, SP * 3, "sine", 0.11, 0.02);
        note(nextT, c[pat[i]] + 12, SP * 1.7, "triangle", 0.06, 0.006);
        step++;
        nextT += SP;
      }
    }
    function want() {
      return !window.KPL_BGM && armed && V.music > 0 && isSndOn() && !document.hidden; /* kapag may js/bgm.js, doon na ang music */
    }
    function sync() {
      var key = want() + "|" + V.music;
      if (key === last) return;
      last = key;
      if (want()) {
        try {
          ensure();
          if (ac.state === "suspended") ac.resume();
          master.gain.setTargetAtTime((V.music / 100) * 0.5, ac.currentTime, 0.08);
          if (!timer) {
            nextT = ac.currentTime + 0.1;
            timer = setInterval(sched, 90);
          }
        } catch (_) {}
      } else {
        if (timer) {
          clearInterval(timer);
          timer = 0;
        }
        if (master) master.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      }
    }
    var arm = function () {
      armed = true;
      last = "";
      sync();
    };
    addEventListener("pointerdown", arm, { once: true });
    addEventListener("keydown", arm, { once: true });
    document.addEventListener("visibilitychange", function () {
      last = "";
      sync();
    });
    setInterval(sync, 500); /* sinusundan ang Mute all / HUD sound button */
    return { sync: function () { last = ""; sync(); } };
  })();

  /* ---------- UI <-> halaga ---------- */
  var note = $("setNote"),
    noteT = 0;
  function say(msg) {
    note.textContent = msg;
    clearTimeout(noteT);
    noteT = setTimeout(function () {
      note.textContent = "";
    }, 3200);
  }
  function setSw(id, on) {
    var b = $(id);
    b.setAttribute("aria-checked", on ? "true" : "false");
    b.classList.toggle("on", !!on);
  }
  function setSeg(id, v) {
    $(id).querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.v === v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function setRange(id, v) {
    var r = $(id);
    r.value = v;
    r.style.setProperty("--v", v + "%");
  }
  function refresh() {
    setSw("setMute", !isSndOn());
    setRange("setMusic", V.music);
    setRange("setSfx", V.sfx);
    $("setLang").value = V.lang;
    setSw("setVib", V.vib);
    setSeg("segQ", V.q);
    setSeg("segM", document.body.classList.contains("reduce") ? "reduced" : "full");
    setSw("setCf", V.confetti);
    setSw("setShk", V.shake);
    setSeg("segT", V.turn === "sound" ? "snd" : V.turn);
    setSw("setName", !V.hide);
  }
  var tog = function (id, fn) {
    $(id).onclick = function () {
      var on = this.getAttribute("aria-checked") !== "true";
      setSw(id, on);
      fn(on);
    };
  };
  var segOn = function (id, fn) {
    $(id).onclick = function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      setSeg(id, b.dataset.v);
      fn(b.dataset.v);
    };
  };
  tog("setMute", function (muted) {
    if (muted === isSndOn()) $("snd").click(); /* parehong switch ng HUD sound button */
    Mus.sync();
  });
  var rng = function (id, key, after) {
    var r = $(id);
    r.oninput = function () {
      r.style.setProperty("--v", r.value + "%");
      S.set(key, +r.value);
      if (after) after(false);
    };
    r.onchange = function () {
      if (after) after(true);
    };
  };
  rng("setMusic", "music", function () {
    Mus.sync();
  });
  rng("setSfx", "sfx", function (done) {
    if (done && isSndOn()) try { sfx.pick(); } catch (_) {}
  });
  $("setLang").onchange = function () {
    S.set("lang", this.value);
    applyLang();
  };
  tog("setVib", function (on) {
    S.set("vib", on ? 1 : 0);
    if (on) KPL_vibRaw(45);
  });
  segOn("segQ", function (v) {
    window.KPL_setQuality(v);
  });
  segOn("segM", function (v) {
    window.KPL_setMotion(v === "reduced");
  });
  tog("setCf", function (on) {
    S.set("confetti", on ? 1 : 0);
  });
  tog("setShk", function (on) {
    S.set("shake", on ? 1 : 0);
  });
  segOn("segT", function (v) {
    var m = v === "snd" ? "sound" : v;
    S.set("turn", m);
    if ((m === "sound" || m === "both") && isSndOn()) try { sfx.pick(); } catch (_) {}
    if (m === "vibe" || m === "both") KPL_vibRaw([60, 40, 60]);
  });
  tog("setName", function (shown) {
    S.set("hide", shown ? 0 : 1);
    var p = $("pName");
    if (p) p.dispatchEvent(new Event("input", { bubbles: true })); /* i-update ang profile sa room */
  });

  /* Clear saved data (2 tap) */
  var clrT = 0;
  $("setClear").onclick = function () {
    var b = this;
    if (!b.classList.contains("arm")) {
      b.classList.add("arm");
      b.textContent = t("sure");
      clearTimeout(clrT);
      clrT = setTimeout(function () {
        b.classList.remove("arm");
        b.textContent = t("clearBtn");
      }, 3000);
      return;
    }
    clearTimeout(clrT);
    b.classList.remove("arm");
    b.textContent = t("clearBtn");
    KPL_LS.del("kpl_stats");
    KPL_LS.del("kpl_name");
    var p = $("pName");
    if (p) {
      p.value = "";
      p.dispatchEvent(new Event("input", { bubbles: true }));
    }
    document.querySelectorAll("#mainMenu .nm").forEach(function (i) {
      i.value = "";
      i.classList.remove("filled");
    });
    KPL_LS.del("kpl_name");
    say(t("cleared"));
  };

  /* About */
  $("setCred").onclick = function () {
    $("setBox").classList.add("cred");
    fit();
  };
  $("setBack").onclick = function () {
    $("setBox").classList.remove("cred");
    fit();
  };
  function copy(text) {
    var fb = function () {
      var ta = document.createElement("textarea"),
        ok = false;
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-999px;top:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove();
      return ok;
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fb(); });
    } catch (_) {}
    return Promise.resolve(fb());
  }
  $("setBug").onclick = function () {
    var O = window.ONL || {};
    var info = [
      "K-Pop Liars Party v" + VERSION + " (build " + BUILD + ")",
      "Device: " + navigator.userAgent,
      "Screen: " + innerWidth + "x" + innerHeight + " @" + (window.devicePixelRatio || 1) + "x",
      "Quality: " + V.q + " | Motion: " + (document.body.classList.contains("reduce") ? "reduced" : "full"),
      O.inRoom ? "Room: " + O.code : "Room: -"
    ].join("\n");
    copy(info).then(function () {
      say(t("copied"));
    });
    if (BUG_URL) try { window.open(BUG_URL, "_blank"); } catch (_) {}
  };

  /* ---------- buksan / isara ---------- */
  var from = "";
  function fit() {
    var bx = $("setBox");
    bx.style.transform = "translate(-50%,-50%)";
    var w = bx.offsetWidth,
      h = bx.offsetHeight,
      rw = room.clientWidth || innerWidth,
      rh = room.clientHeight || innerHeight,
      s = Math.min((rw * 0.96) / w, (rh * 0.94) / h, 1.25);
    bx.style.transform = "translate(-50%,-50%) scale(" + s.toFixed(3) + ")";
  }
  function open(src) {
    from = src || "";
    var pu = $("pauseUI");
    if (pu && pu.classList.contains("show")) {
      from = "pause";
      pu.classList.remove("show");
    }
    $("setBox").classList.remove("cred");
    applyLang();
    refresh();
    ui.classList.add("show");
    fit();
    try { $("setX").focus({ preventScroll: true }); } catch (_) {}
  }
  function close() {
    ui.classList.remove("show");
    if (from === "pause") $("pauseUI").classList.add("show");
    from = "";
  }
  window.KPL_openSettings = open;
  $("setX").onclick = close;
  ui.addEventListener("pointerdown", function (e) {
    if (e.target === ui) close();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && ui.classList.contains("show")) close();
  });
  addEventListener("resize", function () {
    if (ui.classList.contains("show")) fit();
  });
  try { new ResizeObserver(function () { if (ui.classList.contains("show")) fit(); }).observe(room); } catch (_) {}

  /* Pause menu button */
  var ps = $("pSet");
  if (ps) ps.onclick = function () { open("pause"); };

  /* Main menu gear (kanang itaas ng unang page) */
  var sMain = document.getElementById("sMain");
  if (sMain) {
    var g = document.createElement("button");
    g.type = "button";
    g.id = "mmSet";
    g.className = "hit";
    g.setAttribute("aria-label", "Settings");
    g.innerHTML = GEAR;
    g.onclick = function () { open("menu"); };
    sMain.appendChild(g);
  }

  applyLang();
  refresh();
})();
