/* ===== SCRIPT 1: PWA manifest (built at runtime) ===== */
try {
  if (/^https?:/.test(location.protocol)) {
    var _m = {
        name: "K-Pop Liar's Card",
        short_name: "Liar's Card",
        start_url: location.href.split("#")[0],
        display: "fullscreen",
        orientation: "landscape",
        background_color: "#7d6a76",
        theme_color: "#7d6a76",
        icons: [192, 512].map(function (n) {
          return { src: new URL("images/icon-" + n + ".png", location.href).href, sizes: n + "x" + n, type: "image/png", purpose: "any" };
        }),
      },
      _l = document.createElement("link");
    _l.rel = "manifest";
    _l.href = URL.createObjectURL(new Blob([JSON.stringify(_m)], { type: "application/manifest+json" }));
    document.head.appendChild(_l);
  }
} catch (e) {}
