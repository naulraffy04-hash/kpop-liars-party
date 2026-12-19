/* ===== MUSIC PLAYER UI =====
   Pink card (album art, seek bar, repeat / prev / play / next / shuffle) sa kanang gilid ng screen.
   May tab para i-hide/i-show; kusang nagtatago pagkalipas ng ilang segundo at kapag tinap ang labas, para hindi nakaharang sa laro.
   May playlist button para pumili ng kantang gusto. Engine: window.KPL_MUSIC (js/bgm.js). */
(function () {
  "use strict";
  var M = window.KPL_MUSIC,
    room = document.getElementById("room");
  if (!M || !room) return;

  var AUTO_HIDE_MS = 8000;
  var IC = {
    note: '<svg viewBox="0 0 24 24"><path d="M9 18V6.5l10-2V16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.8" fill="currentColor"/><circle cx="16.5" cy="16" r="2.8" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5v17L21 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="5" height="17" rx="1.6" fill="currentColor"/><rect x="14" y="3.5" width="5" height="17" rx="1.6" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><rect x="4" y="4.5" width="2.6" height="15" rx="1.1" fill="currentColor"/><path d="M20 5v14L8 12z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24"><rect x="17.4" y="4.5" width="2.6" height="15" rx="1.1" fill="currentColor"/><path d="M4 5v14l12-7z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>',
    hide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5 16 12 9 19"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5 8 12 15 19"/></svg>'
  };

  var el = document.createElement("div");
  el.id = "kmp";
  el.dataset.open = "0";
  el.dataset.list = "0";
  el.innerHTML =
    '<button type="button" class="kmp-tab" aria-label="Show music player"><span class="kmp-nt">' + IC.note + '</span><span class="kmp-eq"><i></i><i></i><i></i></span></button>' +
    '<div class="kmp-card" role="group" aria-label="Music player">' +
    '<div class="kmp-art"><img alt="" draggable="false"></div>' +
    '<div class="kmp-side">' +
    '<div class="kmp-meta"><b class="kmp-title"></b><span class="kmp-artist"></span></div>' +
    '<div class="kmp-top"><button type="button" class="kmp-lbtn" aria-label="Playlist">' + IC.list + '</button><button type="button" class="kmp-hide" aria-label="Hide music player">' + IC.hide + '</button></div>' +
    '<div class="kmp-seek"><input type="range" min="0" max="1000" value="0" step="1" aria-label="Seek"></div>' +
    '<div class="kmp-times"><span class="kmp-cur">00:00</span><span class="kmp-dur">--:--</span></div>' +
    '<div class="kmp-ctl">' +
    '<button type="button" class="kmp-md kmp-rep" aria-label="Repeat">' + IC.repeat + '<span class="kmp-one">1</span></button>' +
    '<button type="button" class="kmp-pn kmp-prev" aria-label="Previous">' + IC.prev + '</button>' +
    '<button type="button" class="kmp-pp" aria-label="Play">' + IC.play + '</button>' +
    '<button type="button" class="kmp-pn kmp-next" aria-label="Next">' + IC.next + '</button>' +
    '<button type="button" class="kmp-md kmp-shuf" aria-label="Shuffle">' + IC.shuffle + '</button>' +
    '</div></div></div>' +
    '<div class="kmp-list" role="group" aria-label="Playlist"><div class="kmp-lh"><button type="button" class="kmp-lback" aria-label="Back">' + IC.back + '</button><b>Playlist</b><button type="button" class="kmp-lhide" aria-label="Hide music player">' + IC.hide + '</button></div><ul class="kmp-ul"></ul></div>';
  room.appendChild(el);

  var $ = function (s) { return el.querySelector(s); };
  var img = $(".kmp-art img"),
    tTitle = $(".kmp-title"),
    tArtist = $(".kmp-artist"),
    seek = $(".kmp-seek input"),
    tCur = $(".kmp-cur"),
    tDur = $(".kmp-dur"),
    bPP = $(".kmp-pp"),
    bRep = $(".kmp-rep"),
    bShuf = $(".kmp-shuf"),
    ul = $(".kmp-ul");

  /* ---------- playlist ---------- */
  var T = M.tracks;
  ul.innerHTML = T.map(function (t, i) {
    var d = document.createElement("div");
    d.textContent = t.title;
    var ti = d.innerHTML;
    d.textContent = t.artist;
    var ar = d.innerHTML;
    return '<li data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span class="eq"><i></i><i></i><i></i></span><img alt="" loading="lazy" draggable="false" src="' + t.cover + '"><div class="t"><b>' + ti + "</b><span>" + ar + "</span></div></li>";
  }).join("");

  /* ---------- open / close ---------- */
  var idleT = 0,
    seeking = false;
  function isOpen() { return el.dataset.open === "1"; }
  function poke() {
    clearTimeout(idleT);
    if (!isOpen()) return;
    idleT = setTimeout(function () {
      if (seeking || el.dataset.list === "1") return poke();
      setOpen(false);
    }, AUTO_HIDE_MS);
  }
  function setOpen(v) {
    el.dataset.open = v ? "1" : "0";
    if (!v) el.dataset.list = "0";
    el.querySelector(".kmp-tab").setAttribute("aria-hidden", v ? "true" : "false");
    if (v) {
      render();
      fit();
    }
    poke();
  }
  function setList(v) {
    el.dataset.list = v ? "1" : "0";
    if (v) {
      fit();
      var c = ul.querySelector("li.cur");
      if (c) ul.scrollTop = Math.max(0, c.offsetTop - ul.clientHeight / 2 + c.offsetHeight / 2);
    }
    poke();
  }

  /* ---------- render ---------- */
  function mmss(s) {
    if (!isFinite(s) || s < 0) return "--:--";
    s = Math.floor(s);
    return ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2);
  }
  var shownIdx = -1;
  function render() {
    var i = M.index(),
      t = T[i],
      playing = M.playing();
    if (i !== shownIdx) {
      shownIdx = i;
      img.src = t.cover;
      tTitle.textContent = t.title;
      tArtist.textContent = t.artist;
      var cur = ul.querySelector("li.cur");
      if (cur) cur.classList.remove("cur");
      var n = ul.children[i];
      if (n) {
        n.classList.add("cur");
        if (el.dataset.list === "1") n.scrollIntoView({ block: "nearest" });
      }
    }
    el.classList.toggle("playing", playing);
    el.classList.toggle("muted", !playing && !M.userPaused() && !!M.blocked());
    var showPause = !M.userPaused();
    bPP.innerHTML = showPause ? IC.pause : IC.play;
    bPP.setAttribute("aria-label", showPause ? "Pause" : "Play");
    var rp = M.repeat();
    bRep.classList.toggle("on", rp !== "off");
    bRep.dataset.m = rp;
    bShuf.classList.toggle("on", M.shuffle());
    bShuf.setAttribute("aria-pressed", M.shuffle() ? "true" : "false");
  }
  function progress() {
    if (!isOpen() || seeking) return;
    var d = M.duration(),
      c = M.time();
    seek.value = d ? Math.round((c / d) * 1000) : 0;
    seek.style.setProperty("--p", (d ? (c / d) * 100 : 0) + "%");
    tCur.textContent = mmss(c);
    tDur.textContent = d ? mmss(d) : "--:--";
  }
  setInterval(progress, 250);
  M.onChange(function () {
    render();
    progress();
  });

  /* ---------- sukat: sina-scale para kasya sa maliit na screen ---------- */
  function fit() {
    var W = room.clientWidth || innerWidth,
      H = room.clientHeight || innerHeight;
    var ks = Math.min(1, (H - 24) / 206, (W - 24) / 400);
    if (H < 440) ks = Math.min(ks, 0.86);
    ks = Math.max(0.55, ks);
    el.style.setProperty("--ks", ks.toFixed(3));
    el.style.setProperty("--lh", Math.floor(Math.min(300, (H - 20) / ks)) + "px");
  }
  fit();
  addEventListener("resize", fit);
  addEventListener("orientationchange", function () { setTimeout(fit, 200); });

  /* ---------- events ---------- */
  /* huwag hayaang kumilos ang laro (camera drag, pagpili ng baraha) kapag player ang pinindot */
  ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "wheel"].forEach(function (ev) {
    el.addEventListener(ev, function (e) {
      if (ev === "pointerdown") {
        M.arm(); /* hindi na aabot sa window ang pointerdown, kaya dito i-arm ang audio */
        poke();
      }
      e.stopPropagation();
    });
  });
  /* tap sa labas = itago (hindi hinaharang ang laro) */
  document.addEventListener(
    "pointerdown",
    function (e) {
      if (isOpen() && !el.contains(e.target)) setOpen(false);
    },
    { capture: true, passive: true }
  );
  document.addEventListener("keydown", function (e) {
    var tg = e.target && e.target.tagName;
    if (tg === "INPUT" || tg === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "m" || e.key === "M") setOpen(!isOpen());
    else if (e.key === "Escape" && isOpen()) setOpen(false);
  });

  el.querySelector(".kmp-tab").addEventListener("click", function () { setOpen(true); });
  $(".kmp-hide").addEventListener("click", function () { setOpen(false); });
  $(".kmp-lhide").addEventListener("click", function () { setOpen(false); });
  $(".kmp-lbtn").addEventListener("click", function () { setList(true); });
  $(".kmp-lback").addEventListener("click", function () { setList(false); });

  function warn() {
    var b = M.blocked();
    if (!b || M.userPaused()) return;
    try {
      toast(b === "mute" ? "Sound is off \u2014 turn it on to hear the music" : "Music volume is 0 \u2014 raise it in Settings");
    } catch (_) {}
  }
  bPP.addEventListener("click", function () {
    M.toggle();
    warn();
  });
  $(".kmp-next").addEventListener("click", function () { M.next(); warn(); });
  $(".kmp-prev").addEventListener("click", function () { M.prev(); warn(); });
  bRep.addEventListener("click", function () {
    var r = M.repeat();
    M.repeat(r === "all" ? "one" : r === "one" ? "off" : "all");
  });
  bShuf.addEventListener("click", function () { M.shuffle(!M.shuffle()); });
  ul.addEventListener("click", function (e) {
    var li = e.target.closest && e.target.closest("li");
    if (!li) return;
    M.select(+li.dataset.i);
    warn();
  });

  /* seek */
  function seekTo() {
    var d = M.duration();
    if (d) M.seek((seek.value / 1000) * d);
  }
  seek.addEventListener("pointerdown", function () { seeking = true; });
  addEventListener("pointerup", function () { if (seeking) { seeking = false; poke(); } });
  addEventListener("pointercancel", function () { seeking = false; });
  seek.addEventListener("input", function () {
    var d = M.duration();
    seek.style.setProperty("--p", seek.value / 10 + "%");
    tCur.textContent = mmss((seek.value / 1000) * d);
    seekTo();
    poke();
  });

  render();
})();
