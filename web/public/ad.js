/* Bhaava: put one ad on your page.
   <script src="https://OUR-HOST/ad.js" data-campaign="KEY" data-shape="card"></script>
   data-shape is full, card, strip or sound. The ad appears where the tag is. If anything goes wrong, nothing appears and your page carries on. */
(function () {
  "use strict";
  try {
    var tag = document.currentScript;
    if (!tag) for (var all = document.querySelectorAll('script[src*="/ad.js"][data-campaign]'), i = 0; i < all.length && !tag; i++) if (!all[i].bhaava) tag = all[i];
    var key = tag && tag.getAttribute("data-campaign");
    if (!key || tag.bhaava) return;
    tag.bhaava = true;

    var home = new URL(tag.src).origin, shape = (tag.getAttribute("data-shape") || "card").toLowerCase();
    // widest in px, then height in px from the width there is
    var SIZES = {
      full: [420, function (w) { return Math.min(Math.round(w * 16 / 9), Math.max(560, window.innerHeight - 24)); }],
      card: [420, function (w) { return Math.max(460, Math.round(w * 1.15)); }],
      strip: [728, function (w) { return w < 600 ? 100 : 90; }],
      sound: [420, function () { return 200; }]
    };
    if (!Object.prototype.hasOwnProperty.call(SIZES, shape)) shape = "card";

    var frame, size = shape, watch;
    var set = function (name, value) { frame.style.setProperty(name, value, "important"); };
    var fit = function () {
      if (!frame || !frame.parentNode) return;
      var room = frame.parentNode.clientWidth || 320, w = Math.min(room, SIZES[size][0]);
      set("width", w + "px"); set("height", SIZES[size][1](w) + "px");
    };
    var end = function () {
      window.removeEventListener("message", hear); window.removeEventListener("resize", fit);
      if (watch) watch.disconnect();
      if (frame && frame.parentNode) frame.parentNode.removeChild(frame);
      frame = null;
    };
    var hear = function (e) {
      if (!frame || e.source !== frame.contentWindow || e.origin !== home || !e.data) return;
      if (e.data.type === "andaaz:end") end();
      if (e.data.type === "andaaz:open" && size === "strip") { size = "card"; fit(); }
    };
    var show = function () {
      var after = tag.parentNode && document.body && document.body.contains(tag) ? tag : null;
      if (!after && !document.body) return;
      frame = document.createElement("iframe");
      frame.title = "Advertisement you can talk to";
      frame.allow = "microphone; autoplay";
      frame.referrerPolicy = "origin";
      frame.src = home + "/ask?c=" + encodeURIComponent(key) + "&site=web&shape=" + shape;
      set("display", "block"); set("border", "0"); set("max-width", "100%"); set("margin", "0 auto"); set("border-radius", shape === "strip" ? "8px" : "14px"); set("background", "#17151c"); set("color-scheme", "normal");
      if (!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) set("transition", "height .35s ease-out");
      if (after) after.parentNode.insertBefore(frame, after.nextSibling); else document.body.appendChild(frame);
      window.addEventListener("message", hear); window.addEventListener("resize", fit);
      if (window.ResizeObserver) { watch = new ResizeObserver(fit); watch.observe(frame.parentNode); }
      fit();
    };
    var start = function () {
      fetch(home + "/api/sites?c=" + encodeURIComponent(key), { credentials: "omit", referrerPolicy: "origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (got) {
        if (got && got.show) show(); else if (got && window.console) console.info("Bhaava ad: " + got.why);
      }).catch(function () {});
    };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  } catch (e) { /* never the host page's problem */ }
})();
