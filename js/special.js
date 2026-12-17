/* ===== SPECIAL CARDS (online) =====
   Server ang may hawak ng rules (server/server.js). Dito ang UI: slot ng special card, modal ng paggamit,
   face-down na card sa tabi ng ibang players, at ang mga animation ng bawat special.
   I-load PAGKATAPOS ng online.js. */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  var Q = function (s) { return document.querySelector(s); };
  if (typeof G === "undefined" || !window.ONL || !$("bar")) return;
  var O = window.ONL, SP = window.KPL_SP;

  var NAME = { poison: "Poison Gift", defier: "Death Defier", silencio: "Silencio", deadend: "Dead End", deception: "Grand Deception", resurrection: "Resurrection" };
  var DESC = {
    poison: "Give 1 bad card (a card that does not match the Target Idol) to an opponent. They must include it in their next play. This cannot be used on your last card.",
    defier: "Activates automatically when a penalty is about to drop you from 1/5 to 0/5 wires. You survive with 1/5 wires and choose the new Target Idol.",
    silencio: "No one can call \"LIAR!\" on you for your next 2 turns. You need at least 4 cards to use it, and the effect ends early if you have 3 or fewer cards left.",
    deadend: "The player who draws this card explodes instantly, even with all 5 wires. Death Defier cannot stop it.",
    deception: "Secretly disguise 1 card that is not the Target Idol. If it is revealed, everyone sees it as the Target Idol, and the player who called \"LIAR!\" takes the penalty.",
    resurrection: "Bring back 1 eliminated player with 1/5 wires and the same number of cards as you. They cannot call \"LIAR!\" on you for 1 round. In a 2-player game, you gain 1 wire instead (maximum of 5)."
  };
  var AUTO = { defier: 1, deadend: 1 };
  var seatOf = function (i) { return (i + O.you) % O.seats.length; };
  var locOf = function (seat) { return (seat - O.you + O.seats.length) % O.seats.length; };
  function send(o) { if (O.ws && O.ws.readyState === 1) O.ws.send(JSON.stringify(o)); }
  var wt = function (s) { return new Promise(function (r) { setTimeout(r, s * 1000); }); };
  var imgOf = function (k) { return "images/sp-" + k + ".jpg"; };
  var backSrc = function () { try { return backTex.im.src; } catch (_) { return ""; } };

  /* ---------- DOM ---------- */
  var bar = $("bar"), roomEl = $("room") || document.body;
  var btn = document.createElement("button");
  btn.id = "spBtn"; btn.type = "button"; btn.hidden = true;
  btn.innerHTML = '<i class="spThumb"></i><span class="spLbl">Special</span>';
  bar.appendChild(btn);
  var pop = document.createElement("div"); pop.id = "spPop"; roomEl.appendChild(pop);
  var modal = document.createElement("div"); modal.id = "spModal"; roomEl.appendChild(modal);
  modal.addEventListener("pointerdown", function (e) { e.stopPropagation(); });

  function refreshBtn() {
    var on = !!(O.active && SP.mine && typeof me !== "undefined" && me && !me.dead && !G.over);
    btn.hidden = !on;
    if (!on) return;
    btn.querySelector(".spThumb").style.backgroundImage = 'url("' + imgOf(SP.mine) + '")';
    btn.querySelector(".spLbl").textContent = NAME[SP.mine];
    btn.classList.toggle("auto", !!AUTO[SP.mine]);
    btn.classList.toggle("ready", !!(G.myTurn && !AUTO[SP.mine] && !SP.used));
  }

  /* ---------- face-down card / silencio icon sa tabi ng ibang players ---------- */
  function box(p) {
    if (!p.el) return null;
    var b = p.el.querySelector(".spx");
    if (!b) {
      b = document.createElement("div"); b.className = "spx";
      b.innerHTML = '<i class="spf"></i><i class="spl">\uD83D\uDD07</i>';
      b.firstChild.style.backgroundImage = 'url("' + backSrc() + '")';
      p.el.appendChild(b);
    }
    return b;
  }
  function meta(ev) {
    if (!ev || !ev.ns) return;
    G.P.forEach(function (p, i) {
      var s = seatOf(i), dead = !!(ev.nd ? ev.nd[s] : p.dead);
      if (p.isMe) { var st = $("stat"); if (st) st.classList.toggle("sil", !!(ev.sl && ev.sl[s] && !dead)); return; }
      var b = box(p); if (!b) return;
      b.classList.toggle("hasSp", !!ev.ns[s] && !dead);
      b.classList.toggle("hasSil", !!(ev.sl && ev.sl[s]) && !dead);
    });
  }

  /* ---------- popup ng card ---------- */
  var popT = 0;
  function showPop(k, title, sub, back) {
    clearTimeout(popT);
    pop.innerHTML = '<div class="spCard"><img alt="" src="' + (back ? backSrc() : imgOf(k)) + '"></div><b></b><span></span>';
    pop.querySelector("b").textContent = title || "";
    pop.querySelector("span").textContent = sub || "";
    pop.classList.remove("show"); void pop.offsetWidth; pop.classList.add("show");
    popT = setTimeout(function () { pop.classList.remove("show"); }, 2300);
    try { if (typeof sfx !== "undefined") (sfx.win || sfx.pick)(); } catch (_) {}
  }
  var say = function (t) { var m = $("msg"); if (m) m.textContent = t; };

  /* ---------- modal ng paggamit ---------- */
  function closeModal() { modal.classList.remove("show"); modal.innerHTML = ""; }
  function badCards() { var o = []; hand.forEach(function (k, i) { if (TY(k) !== G.target) o.push(i); }); return o; }
  function thumbList(idxs, onPick, cur) {
    var w = document.createElement("div"); w.className = "spRow";
    idxs.forEach(function (i) {
      var c = document.createElement("button"); c.type = "button"; c.className = "spPick" + (cur === i ? " on" : "");
      c.style.backgroundImage = 'url("' + picOf(hand[i]) + '")';
      c.onclick = function () { onPick(i); };
      w.appendChild(c);
    });
    return w;
  }
  function nameList(idxs, onPick, cur) {
    var w = document.createElement("div"); w.className = "spRow";
    idxs.forEach(function (i) {
      var c = document.createElement("button"); c.type = "button"; c.className = "spName" + (cur === i ? " on" : "");
      c.textContent = pname(G.P[i]);
      c.onclick = function () { onPick(i); };
      w.appendChild(c);
    });
    return w;
  }
  function openUse() {
    if (!SP.mine) return;
    var t = SP.mine, st = { card: -1, to: -1 };
    var turnOk = !!(G.myTurn && !G.over && !me.dead && !SP.used);
    function draw() {
      modal.innerHTML = "";
      var card = document.createElement("div"); card.className = "spBox";
      var im = document.createElement("img"); im.className = "spBig"; im.alt = ""; im.src = imgOf(t); card.appendChild(im);
      var body = document.createElement("div"); body.className = "spBody";
      var h = document.createElement("b"); h.textContent = NAME[t]; body.appendChild(h);
      var d = document.createElement("p"); d.textContent = DESC[t]; body.appendChild(d);
      var hint = document.createElement("em"); body.appendChild(hint);
      var ok = turnOk, why = "";
      if (AUTO[t]) { ok = false; why = t === "defier" ? "This card activates automatically." : ""; }
      else if (!G.myTurn) why = "Use it on your turn, before playing your cards.";
      else if (SP.used) why = "A special card was already used this round.";
      var alive = []; G.P.forEach(function (p, i) { if (!p.isMe && !p.dead) alive.push(i); });
      var dead = []; G.P.forEach(function (p, i) { if (!p.isMe && p.dead) dead.push(i); });
      if (ok) {
        if (t === "poison") {
          if (hand.length < 2) { ok = false; why = "You can't use this on your last card."; }
          else if (!badCards().length) { ok = false; why = "You have no bad card to give."; }
          else {
            var l1 = document.createElement("small"); l1.textContent = "Choose a bad card"; body.appendChild(l1);
            body.appendChild(thumbList(badCards().filter(function (i) { return i !== SP.pz && i !== SP.dg; }), function (i) { st.card = i; draw(); }, st.card));
            var l2 = document.createElement("small"); l2.textContent = "Choose an opponent"; body.appendChild(l2);
            body.appendChild(nameList(alive, function (i) { st.to = i; draw(); }, st.to));
            ok = st.card >= 0 && st.to >= 0; if (!ok) why = "Pick a card and an opponent.";
          }
        } else if (t === "deception") {
          var bc = badCards().filter(function (i) { return i !== SP.pz; });
          if (!bc.length) { ok = false; why = "You have no card to disguise."; }
          else {
            var l3 = document.createElement("small"); l3.textContent = "Choose a card to disguise"; body.appendChild(l3);
            body.appendChild(thumbList(bc, function (i) { st.card = i; draw(); }, st.card));
            ok = st.card >= 0; if (!ok) why = "Pick a card.";
          }
        } else if (t === "silencio") {
          if (hand.length < 4) { ok = false; why = "You need at least 4 cards."; }
        } else if (t === "resurrection") {
          if (O.seats.length === 2) { if (me.wires.length >= 5) { ok = false; why = "You already have 5 wires."; } }
          else if (!dead.length) { ok = false; why = "No one has been eliminated yet."; }
          else if (dead.length > 1) {
            var l4 = document.createElement("small"); l4.textContent = "Choose who comes back"; body.appendChild(l4);
            body.appendChild(nameList(dead, function (i) { st.to = i; draw(); }, st.to));
            ok = st.to >= 0; if (!ok) why = "Pick a player.";
          } else st.to = dead[0];
        }
      }
      hint.textContent = ok ? "" : why;
      var row = document.createElement("div"); row.className = "spAct";
      if (!AUTO[t]) {
        var use = document.createElement("button"); use.type = "button"; use.className = "spUse"; use.textContent = "Use"; use.disabled = !ok;
        use.onclick = function () {
          var m = { t: "sp" };
          if (st.card >= 0) m.card = st.card;
          if (st.to >= 0) m.to = seatOf(st.to);
          send(m); closeModal();
        };
        row.appendChild(use);
      }
      var cl = document.createElement("button"); cl.type = "button"; cl.className = "spClose"; cl.textContent = AUTO[t] ? "OK" : "Cancel"; cl.onclick = closeModal;
      row.appendChild(cl);
      body.appendChild(row); card.appendChild(body); modal.appendChild(card);
    }
    draw(); modal.classList.add("show");
  }
  btn.addEventListener("click", function () { try { sfx.pick(); } catch (_) {} openUse(); });

  /* ---------- Death Defier: pumili ng bagong Target Idol ---------- */
  var pickTm = 0;
  function pickTarget(ms) {
    closeModal();
    var kinds = IDOLS.slice(), left = Math.round((ms || 12000) / 1000);
    modal.innerHTML = "";
    var card = document.createElement("div"); card.className = "spBox pickT";
    var body = document.createElement("div"); body.className = "spBody";
    var h = document.createElement("b"); h.textContent = "Death Defier"; body.appendChild(h);
    var p = document.createElement("p"); body.appendChild(p);
    var row = document.createElement("div"); row.className = "spRow";
    kinds.forEach(function (k) {
      var c = document.createElement("button"); c.type = "button"; c.className = "spPick big";
      c.style.backgroundImage = 'url("' + picOf(k) + '")';
      c.onclick = function () { clearInterval(pickTm); send({ t: "tgt", k: k }); closeModal(); };
      row.appendChild(c);
    });
    body.appendChild(row); card.appendChild(body); modal.appendChild(card); modal.classList.add("show");
    clearInterval(pickTm);
    var tick = function () { p.textContent = "You survived! Choose the new Target Idol (" + left + "s)"; if (left-- <= 0) { clearInterval(pickTm); closeModal(); } };
    tick(); pickTm = setInterval(tick, 1000);
  }

  /* ---------- mga hook mula sa online.js ---------- */
  function applyCounts(ev) {
    G.P.forEach(function (p, i) {
      if (p.isMe || !ev.nc) return;
      var s = seatOf(i);
      if (ev.nd && ev.nd[s]) return;
      if (p.hand.length !== ev.nc[s]) { p.hand = new Array(ev.nc[s]).fill(IDOLS[0]); try { syncFan(p); } catch (_) {} }
      if (ev.nw && p.wires.length !== ev.nw[s]) p.wires = new Array(ev.nw[s]).fill("S");
      try { updTag(p); } catch (_) {}
    });
  }
  function resetState(m, full) {
    SP.mine = m.sp || null; SP.used = false;
    if (full) { SP.pz = -1; SP.dg = -1; SP.nlo = -1; }
    closeModal(); meta(m); refreshBtn();
  }

  function revive(v, ev) {
    seatRevive(v);
    v.dead = false;
    if (v.isMe) {
      me.hand = ev.hand.slice(); me.wires = ev.wires.slice(); me.cutW = new Set();
      me.grp.visible = false; me.el.style.display = "none"; $("tags").style.opacity = 1;
      spec.on = 0; spec.focus = null; G.myTurn = false;
      $("handWrap").style.display = ""; $("bar").style.display = "";
      try { resize(); } catch (_) {}
      sel.clear(); renderHand(true);
      SP.nlo = locOf(ev.seat);
    } else {
      v.hand = new Array(ev.nc[seatOf(G.P.indexOf(v))]).fill(IDOLS[0]); v.wires = ["L"];
      try { syncFan(v); } catch (_) {}
    }
    try { updTag(v); } catch (_) {}
  }

  async function onEvent(ev) {
    var who, name;
    if (ev.t === "sp") {
      who = G.P[locOf(ev.seat)]; name = pname(who);
      SP.used = true;
      if (ev.hand) {
        SP.pz = ev.pz; SP.dg = ev.dg;
        if (JSON.stringify(hand) !== JSON.stringify(ev.hand)) { hand = ev.hand.slice(); sel.clear(); renderHand(); }
        if (ev.wires && (who.isMe || ev.k === "resurrection")) { if (who.isMe) me.wires = ev.wires.slice(); }
      }
      if (who.isMe) SP.mine = null;
      var sub = "", title = NAME[ev.k];
      if (ev.k === "poison") sub = name + " gave a poison card to " + pname(G.P[locOf(ev.to)]) + "!";
      else if (ev.k === "silencio") sub = name + " can't be called LIAR for 2 turns";
      else if (ev.k === "resurrection") sub = O.seats.length === 2 ? name + " gains 1 wire" : name + " brings " + pname(G.P[locOf(ev.to)]) + " back!";
      else if (ev.k === "deception") sub = "A card is now disguised...";
      /* Grand Deception: sikreto ang uri ng card sa ibang players */
      var hide = ev.k === "deception" && !who.isMe;
      showPop(ev.k, hide ? name + " used a special card" : title, hide ? "" : sub, hide);
      say(hide ? name + " used a special card" : sub);
      if (ev.k === "resurrection" && ev.to >= 0) revive(G.P[locOf(ev.to)], ev);
      else if (ev.k === "resurrection" && who.isMe && ev.wires) { me.wires = ev.wires.slice(); }
      applyCounts(ev); meta(ev); refreshBtn(); try { updAll(); } catch (_) {}
      try { updBtns(); } catch (_) {}
      await wt(2.2);
      return;
    }
    if (ev.t === "defy") {
      who = G.P[locOf(ev.seat)]; name = pname(who);
      who.dead = false; who.wires = new Array(1).fill("L");
      if (who.isMe) { SP.mine = null; me.wires = ["L"]; }
      showPop("defier", "Death Defier!", name + " survives with 1 wire");
      say("Death Defier! " + name + " cheats death");
      applyCounts(ev); meta(ev); refreshBtn(); try { updAll(); emote(who, "😎"); } catch (_) {}
      await wt(2.4);
      return;
    }
    if (ev.t === "deadend") {
      who = G.P[locOf(ev.seat)]; name = pname(who);
      showPop("deadend", "Dead End!", name + " drew the Dead End card...");
      say("Dead End! " + name + " drew the Dead End card...");
      await wt(2.0);
      say("BOOM! " + name + " blew up!");
      if (who.isMe) { me.grp.visible = true; me.el.style.display = ""; $("tags").style.opacity = 1; boom(me); me.dead = true; SP.mine = null; orbit(); }
      else { boom(who); who.dead = true; }
      try { updAll(); } catch (_) {}
      await wt(2.2);
      if (!who.isMe) { var bx = box(who); if (bx) bx.classList.remove("hasSp", "hasSil"); }
      refreshBtn();
      return;
    }
  }

  window.KPL_SP.api = {
    reset: function (m) { resetState(m, true); },
    round: function (ev) { resetState(ev, true); },
    snap: function (m) {
      SP.mine = m.sp || null; SP.pz = m.pz == null ? -1 : m.pz; SP.dg = m.dg == null ? -1 : m.dg;
      SP.nlo = m.nlo >= 0 ? locOf(m.nlo) : -1; SP.used = !!m.spr; closeModal(); meta(m); refreshBtn();
    },
    meta: function (ev) { meta(ev); },
    play: function (ev) {
      if (G.last) G.last.prot = !!ev.prot;
      if (ev.idx) { SP.pz = ev.pz == null ? -1 : ev.pz; SP.dg = ev.dg == null ? -1 : ev.dg; }
      meta(ev);
    },
    liar: function (ev) {
      G.defyNow = !!ev.defy;
      if (ev.dg >= 0) {
        var acc = G.P[locOf(ev.acc)], tg = G.P[locOf(ev.loser)];
        showPop("deception", "Grand Deception!", "The disguised card shows as the Target Idol");
      }
      if (ev.dg >= 0 && !ev.cards.some(function (c) { return TY(c) !== G.target; })) SP.dgRevealed = true;
    },
    liarDone: function () { G.defyNow = false; },
    event: onEvent,
    pickTarget: pickTarget,
    refresh: refreshBtn,
    close: closeModal
  };

  /* ---------- updBtns: LIAR! naka-lock (Silencio / Resurrection), Poison laging kasama, Special button ---------- */
  var _ub = window.updBtns;
  window.updBtns = function () {
    _ub();
    try {
      var can = G.myTurn && !G.over && !me.dead;
      if (can && G.last && !G.first && !mustLiar(me)) {
        var lp = G.last.p, silenced = G.last.prot && lp.hand.length >= 4, nlo = SP.nlo >= 0 && G.P[SP.nlo] === lp;
        if (silenced || nlo) $("liarBtn").disabled = true;
      }
      if (can && SP.pz >= 0 && hand[SP.pz] && !sel.has(SP.pz) && sel.size < 3 && !window.__spAuto) {
        window.__spAuto = true; sel.add(SP.pz); renderHand(); window.__spAuto = false; return;
      }
      refreshBtn();
    } catch (_) { window.__spAuto = false; }
  };
})();
