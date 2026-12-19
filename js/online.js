/* ===== ONLINE MULTIPLAYER (client) =====
   Walang dagdag na UI: ang sarili mong Host/Join lobby ang gamit, tao lang ang mga kalaban (walang bots).
   Server ang may hawak ng rules at ng baraha. Ginagamit dito ang mga kasalukuyang animation ng laro (doPlay, resolveLiar, newRound...).
   I-load PAGKATAPOS ng main-menu.js. SERVER URL: window.KPL_SERVER = "wss://iyong-server" (para sa APK). */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var Q = function (s) { return document.querySelector(s); };
  if (typeof startGame !== "function" || !$("mainMenu") || !$("hGo")) return;
  var URL_ = window.KPL_SERVER || (location.protocol === "https:" ? "wss://" + location.host : location.protocol === "http:" ? "ws://" + location.host : "ws://localhost:8080");
  var O = (window.ONL = { ws: null, active: false, inRoom: false, host: false, code: "", token: "", you: 0, seats: [], q: [], waiter: null, deal: null, start: null, rt: -1, players: [], tries: 0, pend: null, joining: "" });
  var PROTO = 9; /* dapat kapareho ng server */
  var NAMES0 = PEOPLE.map(function (p) { return p[0]; });
  var onPage = function (id) { return $(id).classList.contains("on"); };

  /* ---------- maliliit na helper (walang bagong elemento sa screen) ---------- */
  function shakeBoxes() { var x = $("boxes"); if (!x) return; x.classList.remove("shake"); void x.offsetWidth; x.classList.add("shake"); }
  function blink(el) { try { el && el.animate([{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], { duration: 500 }); } catch (_) {} }
  function net(on, txt) { var e = $("net"); if (!e) return; e.textContent = txt || "Reconnecting\u2026"; e.classList.toggle("on", !!on); }
  function refresh() { syncGo(); syncStatus(); if (window.__kplMark) window.__kplMark(); }
  /* label ng Ready button: "Ready" -> "Cancel" kapag ready ka na (para maibalik mo) */
  function syncGo() {
    var b = $("jGo"); if (!b) return;
    var me = (O.players || []).filter(function (p) { return p.you; })[0];
    var rdy = !!(O.inRoom && !O.host && me && me.ready);
    var t = rdy ? "Cancel" : "Ready";
    if (b.textContent !== t) b.textContent = t;
    b.setAttribute("aria-label", t);
    b.classList.toggle("isReady", rdy);
  }
  /* bilang ng ready sa lobby: nakikita ng host at ng lahat ng nasa room */
  function syncStatus() {
    var guests = (O.players || []).filter(function (p) { return !p.host; });
    var ready = guests.filter(function (p) { return p.ready; }).length;
    var all = guests.length > 0 && ready === guests.length;
    var txt = !guests.length ? "Waiting for players\u2026" : all ? "Everyone is ready!" : ready + " / " + guests.length + " ready";
    ["sHost", "sJoin"].forEach(function (id) {
      var page = $(id); if (!page) return;
      var el = page.querySelector(".rdyStat");
      if (!el) { el = document.createElement("div"); el.className = "rdyStat"; el.setAttribute("role", "status"); page.appendChild(el); }
      if (el.textContent !== txt) el.textContent = txt;
      el.classList.toggle("all", all);
      el.classList.toggle("show", !!O.inRoom);
    });
    $("hGo").classList.toggle("allReady", !!(O.inRoom && O.host && all));
    $("hGo").classList.toggle("notReady", !!(O.inRoom && O.host && guests.length > 0 && !all));
  }
  function myName() {
    /* Settings > Privacy: kapag naka-off ang "Show my name", pangalan ng idol ang makikita ng iba */
    if (window.KPL_SET && KPL_SET.v.hide) return (window.KPL_NAME || {})[window.MYKIND] || "Player";
    return ($("pName") && $("pName").value) || "";
  }

  /* ---------- NETWORK ---------- */
  function send(o) { if (O.ws && O.ws.readyState === 1) O.ws.send(JSON.stringify(o)); }
  function save() { try { sessionStorage.setItem("kpl_room", JSON.stringify({ c: O.code, t: O.token })); } catch (_) {} }
  function forget() { try { sessionStorage.removeItem("kpl_room"); } catch (_) {} }
  function connect(then) {
    if (O.ws && O.ws.readyState <= 1) { if (then) { if (O.ws.readyState === 1) then(); else O.pend = then; } return; }
    O.pend = then || null;
    var ws = (O.ws = new WebSocket(URL_));
    ws.onopen = function () {
      O.tries = 0; syncClock();
      if (O.inRoom) net(false);
      var p = O.pend; O.pend = null;
      if (O.inRoom && O.token && !p) send({ t: "resume", code: O.code, token: O.token });
      else if (p) p();
    };
    ws.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (_) { return; } onMsg(m); };
    ws.onclose = function () {
      if (O.ws !== ws) return;
      O.ws = null;
      if (O.inRoom) { net(true, "Reconnecting\u2026"); setTimeout(function () { if (O.inRoom && !O.ws) connect(); }, Math.min(5000, 500 + 700 * O.tries++)); } /* tahimik na reconnect */
      else if (O.pend) { /* natutulog pa ang libreng server: ulitin hanggang magising */
        var p = O.pend;
        if (O.tries++ < 25) setTimeout(function () { if (O.pend === p && !O.ws) connect(p); }, 3000);
        else { O.pend = null; failed(); }
      }
    };
    ws.onerror = function () {};
  }
  /* ORAS NG SERVER: para pareho ang timer ng lahat (hindi nadadagdagan ng delay ng sarili mong internet) */
  var rttBest = 1e9;
  function syncClock() { for (var i = 0; i < 5; i++) setTimeout(function () { send({ t: "ping", ts: Date.now() }); }, i * 350); }
  O.lastPong = Date.now();
  setInterval(function () {
    if (!(O.ws && O.ws.readyState === 1 && O.inRoom)) return;
    if (!hiddenAt && Date.now() - O.lastPong > 25000) { hardReconnect(); return; } /* "zombie" na socket (nag-iba ang wifi/data, natulog ang phone): walang sagot, kaya bumalik ulit */
    send({ t: "ping", ts: Date.now() });
  }, 10000);
  function onPong(m) {
    var now = Date.now(), rtt = now - m.ts; O.lastPong = now;
    if (rtt < 0 || !m.now) return;
    if (rtt <= rttBest + 30) { rttBest = Math.min(rttBest, rtt); O.off = m.now - (m.ts + rtt / 2); O.offOk = true; }
  }
  /* ---------- ALT+TAB / HOME / BACK: manatiling sync ----------
     Kapag nasa ibang tab (o nasa background ang app) HUMIHINTO ang mga animation (requestAnimationFrame) pero tuloy ang server.
     Kaya: 1) sasabihan ang server na "away" ako (hindi na ako hihintayin ng iba, auto-play lang ang turn ko kung tumagal)
           2) pagbalik ko, hihingi ako ng SNAPSHOT ng mesa at itatayo ulit, hindi ko na papanoorin ang lahat ng nakaraang animation. */
  var hiddenAt = 0, syncT = 0, lastSync = 0, SYNC_AFTER = 1200;
  function hardReconnect() { /* patayin ang patay na socket at mag-resume sa bago (ibibigay ng server ang snapshot) */
    clearTimeout(syncT); O.lastPong = Date.now();
    var w = O.ws; O.ws = null; if (w) { try { w.close(); } catch (_) {} }
    if (O.inRoom) connect();
  }
  function requestSync() {
    if (!O.active || Date.now() - lastSync < 800) return;
    if (!O.ws || O.ws.readyState !== 1) return; /* walang koneksyon: ang reconnect ang magbibigay ng snapshot */
    lastSync = Date.now(); send({ t: "sync" });
    clearTimeout(syncT); syncT = setTimeout(hardReconnect, 3500); /* walang sagot sa 3.5s = patay ang socket */
  }
  function goAway() { if (hiddenAt || !O.active) return; hiddenAt = Date.now(); send({ t: "away" }); }
  function comeBack() {
    if (!hiddenAt) return;
    var dur = Date.now() - hiddenAt; hiddenAt = 0; O.lastPong = Date.now();
    if (!O.active) return;
    if (!O.ws) { if (O.inRoom) connect(); return; } /* nawala ang socket habang wala: resume → snapshot */
    send({ t: "back" });
    if (dur > SYNC_AFTER || O.q.length > 1) requestSync(); /* maikling alt-tab lang (<1.2s) at walang naipon: tuloy lang ang animation */
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) goAway(); else comeBack(); });
  window.addEventListener("pagehide", function () { goAway(); });
  window.addEventListener("pageshow", function () { comeBack(); });
  function failed() { if (onPage("sJoin")) shakeBoxes(); else blink(Q("#sHost .code")); O.joining = ""; }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && O.inRoom && !O.ws) connect(); });
  window.addEventListener("online", function () { if (O.inRoom && !O.ws) connect(); else if (O.active) requestSync(); });

  var SPA = function () { return (window.KPL_SP && window.KPL_SP.api) || null; };
  function onMsg(m) {
    /* natapos na ang laro dahil umalis ang kalaban: huwag hayaang sumabog ang natirang player habang pumuputol pa ng wire */
    if (m.t === "gone" && m.abort && O.active && typeof me !== "undefined" && me.wires && me.wires.length) me.wires[0] = "S";
    if (m.t === "over" && m.abort && O.active && !G.over) { /* umalis ang kalaban: panalo AGAD, huwag nang hintayin ang natitirang animation */
      G.rt++; wg.gen++; O.q = []; O.waiter = null;
      try { resetPickState(); tension(false); room.classList.remove("danger"); } catch (_) {}
      markGone(m.nd); finishGame(); return;
    }
    switch (m.t) {
      case "hello":
        O.code = m.code; O.token = m.token; O.inRoom = true; O.joining = ""; save(); net(false);
        if (!m.resumed && $("hCode")) window.KPL_CODE($("hCode"), m.code);
        return;
      case "pong": return onPong(m);
      case "err":
        if (m.code === "ver") { O.joining = ""; leaveRoom(); try { alert("Please update the game to the latest version (reinstall the APK or reload the page)."); } catch (_) {} return; }
        if (m.gone) { var was = O.active; endOnline(); forget(); net(false); if (was && typeof window.goMenu === "function") window.goMenu(); return; }
        O.joining = "";
        if (m.code === "notready") { blink(Q("#sHost .rdyStat")); return; }
        if (m.code === "join") shakeBoxes(); else blink(Q("#sHost .code"));
        return;
      case "lobby": {
        var more = m.players.length > O.players.length;
        var was = O.players.filter(function (p) { return p.ready; }).length;
        var newReady = m.players.filter(function (p) { return p.ready; }).length > was;
        O.players = m.players; O.host = m.players.some(function (p) { return p.host && p.you; });
        var mine = null;
        m.players.forEach(function (p) { if (p.you) mine = p; });
        if (mine && mine.kind && mine.kind !== window.MYKIND && !O.active) {
          window.MYKIND = mine.kind;
          try { localStorage.setItem("kpl_kind", mine.kind); } catch (_) {}
          if (window.__toast) window.__toast("That idol was taken \u2014 you got " + ((window.KPL_NAME || {})[mine.kind] || mine.kind));
        }
        if ((more || newReady) && O.inRoom) { try { if (sndOn) sfx.pick(); } catch (_) {} }
        refresh(); return;
      }
      case "start": showChat(); return onStart(m);
      case "chat": if (window.KPL_CHAT) window.KPL_CHAT.add(m.name, m.text, m.you); return;
      case "snap": showChat(); clearTimeout(syncT); return onSnap(m);
      case "nosnap": clearTimeout(syncT); return;
      case "pickT": if (SPA()) SPA().pickTarget(m.ms); return; /* Death Defier: pumili ng bagong Target */
      case "emote": if (O.active && m.seat !== O.you) { var p = G.P[loc(m.seat)]; if (p && !p.dead) emote(p, m.ch); } return;
    }
    if (O.active) { O.q.push(m); wake(); }
  }
  function wake() { if (O.waiter && O.q.length) { var w = O.waiter; O.waiter = null; w(O.q.shift()); } }
  function next() { return new Promise(function (r) { O.waiter = r; wake(); }); }
  var ack = function (m) { if (m && m.s) send({ t: "ack", s: m.s }); };
  var loc = function (seat) { return (seat - O.you + O.seats.length) % O.seats.length; };

  /* ---------- MENU: ang sarili mong lobby, may totoong players ---------- */
  function leaveRoom() {
    if (O.inRoom) send({ t: "leave" });
    endOnline(); forget();
  }
  function startRoom() { connect(function () { send({ t: "create", v: PROTO, name: myName(), kind: window.MYKIND, np: PICS.length }); }); }
  function tryJoin(v) {
    if (O.joining === v) return;
    O.joining = v;
    connect(function () { send({ t: "join", v: PROTO, code: v, name: myName(), kind: window.MYKIND }); });
  }
  function wrapHost(id) {
    var o = $(id).onclick;
    $(id).onclick = function () {
      if (onPage("sHost")) return o.apply(this, arguments);
      leaveRoom();
      o.apply(this, arguments);
      window.KPL_CODE($("hCode"), "\u00b7\u00b7\u00b7\u00b7"); refresh(); startRoom();
    };
  }
  ["mmPlay", "hc", "jc"].forEach(wrapHost);
  ["hj", "jj"].forEach(function (id) { var o = $(id).onclick; $(id).onclick = function () { if (!onPage("sJoin")) leaveRoom(); o.apply(this, arguments); refresh(); }; });
  ["hb", "jb", "bBack"].forEach(function (id) { $(id).addEventListener("click", function () { leaveRoom(); setTimeout(refresh, 0); }); });

  /* ---------- ROOM CODE LABEL + AUTO-JOIN (copy UI removed) ---------- */
  (function () {
    var code = $("hCode");
    if (!code) return;
    /* "Room Code" text -> maliit na label */
    var box = code.parentNode;
    for (var i = 0; i < box.childNodes.length; i++) {
      var nd = box.childNodes[i];
      if (nd.nodeType === 3 && /room\s*code/i.test(nd.nodeValue)) {
        var lb = document.createElement("span");
        lb.className = "clb";
        lb.textContent = "Room code";
        box.replaceChild(lb, nd);
        break;
      }
    }
    /* code display only (copy-code removed) */
    var q = "";
    try { q = (new URLSearchParams(location.search).get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); } catch (_) {}
    if (q.length === 4) {
      setTimeout(function () {
        if (O.inRoom || sessionStorage.getItem("kpl_room")) return;
        var goJoin = $("hj");
        if (goJoin && !onPage("sJoin")) goJoin.click();
        setTimeout(function () {
          var inp = $("jCode");
          if (inp && !O.inRoom) { inp.value = q; inp.dispatchEvent(new Event("input", { bubbles: true })); }
        }, 450);
      }, 800);
    }
  })();

  $("jCode").addEventListener("input", function () {
    var v = this.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
    if (v.length === 4) { if (!(O.inRoom && O.code === v)) { if (O.inRoom) leaveRoom(); tryJoin(v); } }
    else { O.joining = ""; if (O.inRoom && !O.active && onPage("sJoin")) { leaveRoom(); refresh(); } }
  });
  var origGo = $("hGo").onclick;
  $("hGo").onclick = function () { /* Start (host) */
    if (O.inRoom) {
      if (O.host) {
        var gs = (O.players || []).filter(function (p) { return !p.host; });
        if (gs.length && gs.some(function (p) { return !p.ready; })) { blink(Q("#sHost .rdyStat")); return; } /* may hindi pa ready: huwag magsimula */
        send({ t: "start" });
      }
      return;
    }
    blink(Q("#sHost .code"));
  };
  var origJGo = $("jGo").onclick;
  $("jGo").onclick = function () { /* Ready (join): kapag nasa room na, toggle ng Ready na nakikita ng lahat */
    if (O.inRoom) {
      if (O.host || O.active) return;
      var me = O.players.filter(function (p) { return p.you; })[0];
      send({ t: "ready", on: !(me && me.ready) });
      return;
    }
    var v = ($("jCode").value || "").trim();
    if (v.length < 4) return origJGo.apply(this, arguments); /* shake animation ng menu mo */
    tryJoin(v.toUpperCase());
  };
  /* pangalan / cat na pinili: makikita ng iba sa lobby */
  var profT;
  function prof() { clearTimeout(profT); profT = setTimeout(function () { if (O.inRoom && !O.active) send({ t: "prof", name: myName(), kind: window.MYKIND }); }, 350); }
  document.querySelectorAll("#mainMenu .nm").forEach(function (i) { i.addEventListener("input", prof); });
  document.querySelectorAll("#mainMenu .av").forEach(function (b) { b.addEventListener("click", prof); });

  var origGoMenu = window.goMenu;
  window.goMenu = function () { if (O.inRoom || O.ws) leaveRoom(); origGoMenu.apply(this, arguments); refresh(); };
  var origAgain = $("rAgain").onclick;
  $("rAgain").onclick = function () {
    if (!O.active) return origAgain.apply(this, arguments);
    if (O.host) send({ t: "rematch" });
  };
  function showChat() { if (window.KPL_CHAT) window.KPL_CHAT.show(function (text) { send({ t: "chat", text: text }); }); }
  function endOnline() {
    if (window.KPL_CHAT) window.KPL_CHAT.hide();
    O.active = false; O.inRoom = false; O.host = false; O.code = ""; O.token = ""; O.players = []; O.q = []; O.waiter = null; O.pend = null; O.joining = ""; O.tries = 0;
    net(false); syncGo(); syncStatus();
    PEOPLE.forEach(function (p, i) { p[0] = NAMES0[i]; });
    if ($("pRow")) $("pRow").style.display = "";
    var w = O.ws; O.ws = null; if (w) { try { w.close(); } catch (_) {} }
  }

  /* ---------- START / REMATCH ---------- */
  function applySeats(m) {
    O.you = m.you; O.seats = m.seats; n = m.seats.length;
    var mk = m.seats[m.you];
    if (mk && mk.kind && mk.kind !== window.MYKIND) {
      window.MYKIND = mk.kind;
      try { localStorage.setItem("kpl_kind", mk.kind); } catch (_) {}
    }
    for (var k = 1; k < n; k++) PEOPLE[k - 1][0] = m.seats[(m.you + k) % n].name;
  }
  function onStart(m) {
    O.q = []; O.waiter = null; O.start = m; O.deal = { hand: m.hand, wires: m.wires, target: m.target, set: m.set, nc: null };
    O.starter = m.starter; O.active = true; O.startMsg = m; applySeats(m);
    if (window.KPL_SP) { KPL_SP.mine = m.sp || null; KPL_SP.pz = KPL_SP.dg = KPL_SP.nlo = -1; KPL_SP.used = false; }
    if ($("pRow")) $("pRow").style.display = "none"; /* walang pagpapalit ng bilang ng players sa online */
    if (window.__inMenu) origGo.call($("hGo")); /* 3-2-1 → begin() → build() + startGame() */
    else { $("resultUI").classList.remove("show"); PAUSED = false; turn = 0; build(); startGame(); }
  }

  /* ---------- OVERRIDES ---------- */
  var _deal = window.dealHands, _sudden = window.suddenDeath, _loop = window.gameLoop, _emote = window.sendEmote, _pause = window.setPause;
  function applyD(d) {
    G.dealTarget = d.target; me.wires = d.wires.slice();
    G.P.forEach(function (p, i) { /* i = local index */
      if (p.isMe) return;
      var s = (i + O.you) % O.seats.length;
      if (d.nw) p.wires = new Array(d.nw[s]).fill("S");
    });
  }
  window.dealHands = function () {
    if (!O.active || !O.deal) return _deal();
    var d = O.deal; applyD(d); nextSet();
    if (d.set && d.set.length) SET = d.set.map(function (i) { return PICS[i % PICS.length]; }); /* parehong larawan ng baraha sa lahat ng device */
    G.P.forEach(function (p) { p.hand = p.dead ? [] : p.isMe ? d.hand.slice() : new Array(8).fill(IDOLS[0]); });
  };
  window.suddenDeath = async function () {
    if (!O.active) return _sudden();
    G.noLoss = 0; Q("#msg").innerHTML = ic.s("⚡ SUDDEN DEATH! Every survivor is missing a safe wire");
    if (O.deal) applyD(O.deal); updAll(); await wait(2.8);
  };
  window.sendEmote = function (ch) {
    if (!O.active) return _emote(ch);
    if (Date.now() < emoCD || G.over || spec.on) return;
    emoCD = Date.now() + 1500;
    var el = Q("#myEmo"); el.innerHTML = ic.e(ch, window.MYKIND); el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    sfx.pick(); Q("#emoRow").classList.remove("show"); send({ t: "emote", ch: ch });
  };
  /* online: lalabas pa rin ang Pause menu (Resume / Sound / Leave) pero tuloy ang laro para hindi maghintay ang iba */
  window.setPause = function (on) {
    if (!O.active) return _pause(on);
    var u = $("pauseUI");
    if (on) { if (G.over || $("resultUI").classList.contains("show")) return; try { sndLbl(); pmark(); } catch (_) {} u.classList.add("show"); }
    else u.classList.remove("show");
  };
  window.gameLoop = function (rt) { return O.active ? onlineLoop(rt, false) : _loop(rt); };
  function markGone(nd) {
    if (!nd) return;
    G.P.forEach(function (p, i) {
      var s = (i + O.you) % O.seats.length;
      if (!p.isMe && nd[s] && !p.dead) { p.dead = true; p.hand = []; try { p.grp.visible = false; p.el.style.display = "none"; } catch (_) {} }
    });
  }

  /* ---------- PUTOL NG WIRE: iisa lang ang totoong nagpuputol, kitang-kita ng lahat ----------
     Ang may-ari ng bomba ang pumipili ng wire; pagpili niya, saka lang ipapadala ng server ang resulta (safe/sabog) sa LAHAT.
     Ang ibang players ay nakikita ang bomba na lumalapit habang naghihintay, hindi na kusang sumasabog. */
  window.__onWirePick = function (idx) { if (O.active) send({ t: "cut", idx: idx }); };
  async function waitCutEv(rt) { /* ibang mensahe (hal. "gone", "over") na dumating habang naghihintay: ibalik sa pila, huwag mawala */
    var defer = [];
    for (;;) { var m = await next(); if (rt !== G.rt) throw ABORT; if (m.t === "cut") { if (defer.length) O.q = defer.concat(O.q); return m; } defer.push(m); }
  }
  var _bomb = window.bombCheck;
  window.bombCheck = async function (p) {
    if (!O.active) return _bomb(p);
    var rt = G.rt, ev, lethal;
    tension(true); p.tense = true; emote(p, "😨");
    try {
      if (p.isMe) {
        var r = await wireGame();
        if (r !== "safe" && r !== "dead") send({ t: "cut", idx: 0 }); /* hindi nakapaglaro ang minigame: huwag hayaang maghintay ang lahat */
        updTag(p);
        if (r === "safe") { sfx.safe(); cfBurst(10); }
        ev = await waitCutEv(rt);
        lethal = r === "dead" || (r !== "safe" && ev.dead);
        ack(ev); return lethal;
      }
      var bm = p.bm, home = bm && bm.position.clone(), sc0 = bm ? bm.scale.x : 1;
      Q("#msg").textContent = pname(p) + " is cutting a wire...";
      if (bm) tween(0.8, function (u) { bm.position.y = home.y + 0.2 * u; bm.scale.setScalar(sc0 * (1 + 0.18 * u)); });
      ev = await waitCutEv(rt);
      if (ev.gone || p.dead) { /* umalis ang may-ari ng bomba: walang sabog, aalis lang siya */
        p.dead = true; p.wires = []; try { p.grp.visible = false; p.el.style.display = "none"; } catch (_) {}
        Q("#msg").textContent = pname(p) + " left the game"; await wait(1.2); ack(ev); return true;
      }
      await wait(2.8); /* tugma sa tagal ng pagputol ng may-ari ng bomba, para sabay ang resulta */
      p.wires = new Array(ev.left).fill("S");
      lethal = !!ev.dead;
      if (lethal) {
        Q("#msg").textContent = "BOOM! " + pname(p) + " blew up!";
        boom(p); p.dead = true; await wait(2.2);
      } else {
        Q("#msg").textContent = "Click! " + pname(p) + " is safe (" + p.wires.length + (p.wires.length == 1 ? " wire" : " wires") + " left)";
        sfx.safe(); cfBurst(10); emote(p, "😅"); updTag(p);
        if (bm) tween(0.5, function (u) { bm.position.y = home.y + 0.2 * (1 - u); bm.scale.setScalar(sc0 * (1.18 - 0.18 * u)); });
        await wait(1.6);
      }
      ack(ev); return lethal;
    } finally { tension(false); p.tense = false; }
  };

  /* ---------- ONLINE GAME LOOP ---------- */
  async function onlineLoop(rt, resume) {
    var chk = function (v) { if (rt !== G.rt) throw ABORT; return v; };
    O.rt = rt;
    if (!resume) {
      ack(O.startMsg);
      if (SPA()) SPA().reset(O.startMsg);
      await newRound(G.P[loc(O.starter)]); chk();
      G.T = loc(O.starter);
    }
    while (!G.over) {
      var ev = chk(await next()); chk();
      if (ev.ns && SPA()) SPA().meta(ev);
      switch (ev.t) {
        case "turn": {
          G.T = loc(ev.seat); setTurn();
          G.deadline = ev.dl && O.offOk ? Math.min(Math.max(ev.dl - O.off, Date.now() + 300), Date.now() + ev.ms + 500) : Date.now() + ev.ms;
          var p = G.P[G.T];
          if (p.isMe && !p.dead) myAction().then(function (a) { if (rt === G.rt && a && a.type) send({ t: "act", type: a.type, idx: a.idx }); });
          break;
        }
        case "play": {
          var pl = G.P[loc(ev.seat)];
          if (pl.isMe) { G.myRes = null; G.myTurn = false; updBtns(); }
          var idx = ev.idx || Array.from({ length: ev.n }, function (_, i) { return i; });
          await doPlay(pl, idx); chk(); if (SPA()) SPA().play(ev); ack(ev); break;
        }
        case "liar": {
          G.myRes = null; G.myTurn = false; updBtns();
          var acc = G.P[loc(ev.acc)], ls = G.P[loc(ev.loser)];
          G.last.cards = ev.cards.slice();
          if (typeof last !== "undefined" && last) last.faces = ev.cards.slice();
          if (SPA()) SPA().liar(ev);
          await resolveLiar(acc); chk(); if (SPA()) SPA().liarDone(); ack(ev); break;
        }
        case "sp": case "defy": case "deadend": { /* special cards */
          if (SPA()) await SPA().event(ev); chk(); ack(ev); break;
        }
        case "gone": { /* may tuluyang umalis: tanggal agad sa mesa, tuloy ang laro */
          var gp = G.P[loc(ev.seat)];
          if (gp && !gp.isMe && !gp.dead) {
            gp.dead = true; gp.hand = []; try { gp.grp.visible = false; gp.el.style.display = "none"; } catch (_) {}
            Q("#msg").textContent = pname(gp) + " left the game";
          }
          if (ev.clearLast) { G.last = null; G.first = true; }
          updBtns(); updAll(); break;
        }
        case "cut": { /* naligaw na resulta ng wire (hal. pagkatapos ng reconnect): ilapat na lang */
          var cp = G.P[loc(ev.seat)];
          if (cp && !cp.isMe) { cp.wires = new Array(ev.left).fill("S"); if (ev.dead && !cp.dead) { try { boom(cp); } catch (_) {} cp.dead = true; } updTag(cp); }
          else if (cp && cp.isMe) { /* ako ang may bomba pero wala ako sa minigame (nasa ibang tab / nag-resync) */
            if (ev.wire !== "L") me.wires.shift();
            if (ev.dead && !me.dead) { me.grp.visible = true; me.el.style.display = ""; $("tags").style.opacity = 1; try { boom(me); } catch (_) {} me.dead = true; orbit(); }
            else { try { updTag(me); } catch (_) {} }
          }
          ack(ev); break;
        }
        case "round": {
          O.deal = ev; markGone(ev.nd); G.noLoss = ev.sudden ? 3 : Math.min(G.noLoss, 2); G.last = null;
          await newRound(G.P[loc(ev.starter)]); chk();
          if (SPA()) SPA().round(ev);
          G.T = loc(ev.starter); ack(ev); break;
        }
        case "over": markGone(ev.nd); finishGame(); return;
      }
    }
  }

  /* ---------- RECONNECT: buuin ulit ang mesa mula sa snapshot ---------- */
  async function onSnap(m) {
    if (!O.active) { O.active = true; $("mainMenu").classList.remove("show"); window.__inMenu = false; }
    applySeats(m); O.q = []; O.waiter = null;
    var rt = ++G.rt; wg.gen++; resetPickState(); TS = 1; tension(false); room.classList.remove("danger", "intro"); sel.clear(); turn = 0;
    build(); O.deal = { hand: m.hand, wires: m.wires, target: m.target, set: m.set, nw: m.nw }; setupGame();
    G.round = m.round; G.noLoss = m.noLoss; G.first = m.first; setTarget(m.target);
    G.P.forEach(function (p, i) {
      var s = (i + O.you) % O.seats.length; p.dead = m.nd[s];
      if (!p.isMe) { p.hand = p.dead ? [] : new Array(m.nc[s]).fill(IDOLS[0]); p.wires = new Array(m.nw[s]).fill("S"); if (p.dead) { p.grp.visible = false; p.el.style.display = "none"; } }
    });
    hand = m.hand.slice(); me.wires = m.wires.slice(); if (me.dead) orbit();
    Q("#handWrap").style.display = ""; Q("#bar").style.display = "";
    renderHand(); G.P.forEach(function (p) { if (!p.isMe) syncFan(p); }); updAll();
    if (SPA()) SPA().snap(m);
    if (m.last) { var lp = G.P[loc(m.last.seat)], fk = new Array(m.last.n).fill(IDOLS[0]);
      G.last = { p: lp, cards: fk.slice() }; G.first = false; await layCards(lp.isMe ? "me" : lp, fk); }
    G.T = loc(m.T); setTurn();
    if (rt !== G.rt) return; /* may mas bagong snapshot na dumating habang nagtatayo */
    if (m.cut >= 0) { /* may bombang pinipili ang wire: ang resulta ay darating bilang "cut" */
      var cs = G.P[loc(m.cut)];
      if (cs && cs.isMe) send({ t: "cut", idx: 0 }); /* nakaligtaan ko na ang minigame; huwag nang paghintayin ang lahat */
      else if (cs) Q("#msg").textContent = pname(cs) + " is cutting a wire...";
    }
    try { await onlineLoop(rt, true); } catch (e) { if (e !== ABORT) console.error(e); }
  }

  /* ---------- QUIT at Android BACK (APK) ---------- */
  var Cap = window.Capacitor, AppP = null;
  try { AppP = Cap && ((Cap.Plugins && Cap.Plugins.App) || (Cap.registerPlugin && Cap.registerPlugin("App"))); } catch (_) {}
  var origQuit = $("mmQuit").onclick;
  $("mmQuit").onclick = function () {
    leaveRoom();
    if (AppP && AppP.exitApp) { try { AppP.exitApp(); return; } catch (_) {} }
    return origQuit.apply(this, arguments);
  };
  if (AppP && AppP.addListener) {
    try { AppP.addListener("appStateChange", function (st) { if (st && st.isActive === false) goAway(); else comeBack(); }); } catch (_) {}
    AppP.addListener("backButton", function () {
      if (!window.__inMenu) { /* nasa laro */
        if ($("resultUI").classList.contains("show")) return $("rMenu").click();
        return window.setPause(!$("pauseUI").classList.contains("show"));
      }
      if (onPage("sHow")) return $("hX").click();
      if (onPage("sHost")) return $("hb").click();
      if (onPage("sJoin")) return $("jb").click();
      if (onPage("sBye")) return $("bBack").click();
      leaveRoom();
      if (AppP.exitApp) AppP.exitApp();
    });
  }

  /* ---------- RESUME PAGE REFRESH ---------- */
  try {
    var sv = JSON.parse(sessionStorage.getItem("kpl_room") || "null");
    if (sv && sv.c) { O.code = sv.c; O.token = sv.t; O.inRoom = true; O.active = false; connect(); }
  } catch (_) {}
})();
