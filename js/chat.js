/* Chat box para sa online rooms */
(function () {
  var room = document.getElementById("room"), sendFn = null, unread = 0;
  room.insertAdjacentHTML("beforeend",
    '<button type="button" id="chatBtn" aria-label="Chat" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.2 1.100 4.200 2.900 5.600L4 21l4.800-2.400c1 .3 2.100.4 3.200.4 5.500 0 10-3.600 10-8S17.500 3 12 3Z"/><path fill="#fff" d="M12 14.800 8.600 11.600c-2-2 1-4.700 3.400-2.300 2.400-2.400 5.400.3 3.400 2.300Z"/></svg><i></i></button>' +
    '<div id="chatBox" role="dialog" aria-label="Chat" hidden><div id="chatLog" aria-live="polite"></div><div id="chatQuick"><button type="button">You liar!</button><button type="button">Hurry up!</button><button type="button">Haha</button><button type="button">GG</button></div><form id="chatForm"><input id="chatIn" maxlength="80" autocomplete="off" placeholder="Type here" aria-label="Message"><button>Send</button></form></div>');
  var $ = function (id) { return document.getElementById(id); };
  var btn = $("chatBtn"), box = $("chatBox"), log = $("chatLog"), input = $("chatIn"), badge = btn.querySelector("i");
  function open(on) {
    box.hidden = !on;
    if (on) { unread = 0; badge.textContent = ""; $("emoRow").classList.remove("show"); log.scrollTop = log.scrollHeight; }
    else input.blur();
  }
  function say(text) { text = text.trim(); if (text && sendFn) sendFn(text); }
  btn.onclick = function () { open(box.hidden); };
  $("emoBtn").addEventListener("click", function () { open(false); });
  $("chatQuick").onclick = function (e) { if (e.target.tagName === "BUTTON") say(e.target.textContent); };
  $("chatForm").onsubmit = function (e) { e.preventDefault(); say(input.value); input.value = ""; };
  input.onfocus = function () { box.classList.add("typing"); };
  input.onblur = function () { setTimeout(function () { box.classList.remove("typing"); }, 200); };
  ["keydown", "keyup"].forEach(function (t) {
    box.addEventListener(t, function (e) { e.stopPropagation(); if (e.key === "Escape") open(false); });
  });
  ["pointerdown", "click", "touchstart"].forEach(function (t) {
    box.addEventListener(t, function (e) { e.stopPropagation(); });
  });
  window.KPL_CHAT = {
    show: function (fn) { sendFn = fn; btn.hidden = false; },
    hide: function () { open(false); btn.hidden = true; log.textContent = ""; unread = 0; badge.textContent = ""; },
    add: function (name, text, mine) {
      var row = document.createElement("div"), who = document.createElement("b");
      who.textContent = (mine ? "You" : name) + ": ";
      row.append(who, document.createTextNode(text));
      log.append(row);
      while (log.childElementCount > 40) log.firstChild.remove();
      log.scrollTop = log.scrollHeight;
      if (box.hidden && !mine) badge.textContent = ++unread > 9 ? "9+" : unread;
    }
  };
})();
