/* FOUNDRY-BUILT · Social Media Image Resizer — Foundry Tools (web surface).
   Native Canvas. Resize/crop an image to exact platform sizes (cover or contain),
   preview, and download each. Image never leaves the browser. */
(function () {
  "use strict";
  const { el, dropzone, download, readFile } = RW;
  const app = document.getElementById("app");
  let img = null;

  const PRESETS = [
    ["Instagram Post", 1080, 1080], ["Instagram Story / Reel", 1080, 1920],
    ["X / Twitter Post", 1600, 900], ["X Header", 1500, 500],
    ["Facebook Post", 1200, 630], ["Facebook Cover", 820, 312],
    ["LinkedIn Post", 1200, 627], ["LinkedIn Banner", 1584, 396],
    ["YouTube Thumbnail", 1280, 720], ["Pinterest Pin", 1000, 1500]
  ];
  let fit = "cover", bg = "#ffffff";

  function render() {
    const dz = el("div.rw-drop", null, "Drop an image here, or click to choose.");
    dropzone(dz, async files => { const url = await readFile(files[0], "url"); const im = new Image(); await new Promise(r => { im.onload = r; im.src = url; }); img = im; draw(); }, { accept: "image/*" });
    app.replaceChildren(el("div.rw-card", null, dz,
      el("div.rw-row", { style: { marginTop: ".8rem" } },
        el("label.rw-label", { style: { margin: 0 } }, "Fit:"),
        radio("cover", "Cover (crop)"), radio("contain", "Contain (pad)"),
        el("label.rw-label", { style: { margin: "0 0 0 1rem" } }, "Pad color:"),
        el("input", { id: "bg", type: "color", value: "#ffffff", oninput: e => { bg = e.target.value; draw(); } }))),
      el("div", { id: "grid", style: { marginTop: "1rem", display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: ".8rem" } }));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    draw();
  }
  function radio(v, label) {
    return el("label", { style: { display: "flex", gap: ".35rem", alignItems: "center", fontWeight: "600", fontSize: ".9rem" } },
      el("input", { type: "radio", name: "fit", checked: fit === v ? "" : null, onchange: () => { fit = v; draw(); } }), label);
  }

  function renderPreset(w, h) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    const ir = img.naturalWidth / img.naturalHeight, tr = w / h;
    if (fit === "cover") {
      let sw, sh, sx, sy;
      if (ir > tr) { sh = img.naturalHeight; sw = sh * tr; sx = (img.naturalWidth - sw) / 2; sy = 0; }
      else { sw = img.naturalWidth; sh = sw / tr; sx = 0; sy = (img.naturalHeight - sh) / 2; }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      let dw, dh; if (ir > tr) { dw = w; dh = w / ir; } else { dh = h; dw = h * ir; }
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    return cv;
  }

  function draw() {
    const grid = document.getElementById("grid");
    if (!img) { grid.replaceChildren(el("p.rw-note", null, "Add an image to generate every size.")); return; }
    grid.replaceChildren(...PRESETS.map(([name, w, h]) => {
      const cv = renderPreset(w, h);
      const thumb = el("canvas", { style: { width: "100%", height: "auto", borderRadius: "6px", border: "1px solid var(--rw-line)", background: "var(--rw-paper)" } });
      const tctx = thumb.getContext("2d"); const tw = 150, th = Math.round(150 * h / w); thumb.width = tw; thumb.height = th; tctx.drawImage(cv, 0, 0, tw, th);
      return el("div", { style: { textAlign: "center" } }, thumb,
        el("div.rw-note", { style: { margin: ".3rem 0" } }, `${name}`, el("br"), `${w}×${h}`),
        el("button.rw-btn.ghost", { style: { width: "100%" }, onclick: () => cv.toBlob(b => download(b, `${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${w}x${h}.png`), "image/png") }, "Download"));
    }));
  }

  render();
})();
