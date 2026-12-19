(function () {
  const C = CONFIG;
  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), tip = $("tip");
  let api = null, view = 3, mi = 0;

  document.title = C.site.title;
  $("siteTitle").textContent = C.site.title;
  $("siteSubtitle").textContent = C.site.subtitle;
  $("aboutText").textContent = C.site.about;
  $("footer").textContent = C.site.footer;
  $("keyDiff").textContent = C.site.keyDifference || "";
  C.team.forEach((n) => { const li = document.createElement("li"); li.textContent = n; $("team").appendChild(li); });
  C.references.forEach((r) => { const li = document.createElement("li"); li.textContent = r; $("refs").appendChild(li); });

  /* mechanism tabs */
  C.mechs.map((m) => m.tab).concat(["All three"]).forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tab"; b.textContent = t; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => setView(i));
    $("mechTabs").appendChild(b);
  });

  function setView(v) {
    view = v;
    [...$("mechTabs").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === v)));
    if (api) api.setView(v);
    const single = v < 3;
    $("lifecycle").hidden = !single;
    if (single) {
      mi = v;
      const m = C.mechs[v];
      $("mechTitle").textContent = m.title + " (" + m.example + ")";
      $("steps").innerHTML = "";
      m.stages.forEach((s, i) => {
        const b = document.createElement("button");
        b.className = "step"; b.type = "button"; b.setAttribute("role", "tab");
        b.textContent = (i + 1) + ". " + s.name;
        b.addEventListener("click", () => goStage(i));
        $("steps").appendChild(b);
      });
      goStage(0);
    }
  }

  let stageIndex = 0;
  function goStage(i, silent) {
    stageIndex = i;
    const stages = C.mechs[mi].stages, s = stages[i];
    $("stageTitle").textContent = s.name;
    $("stageText").textContent = s.text;
    [...$("steps").children].forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
    $("prevStage").disabled = i === 0;
    $("nextStage").disabled = i === stages.length - 1;
    if (api && !silent) api.goTo(s.s);
  }
  $("prevStage").addEventListener("click", () => goStage(stageIndex - 1));
  $("nextStage").addEventListener("click", () => goStage(stageIndex + 1));

  /* hover label */
  function onHover(key, x, y) {
    const L = key && C.labels[key];
    if (!L) { tip.hidden = true; return; }
    tip.innerHTML = "";
    const n = document.createElement("strong"); n.textContent = L.name;
    const t = document.createElement("span"); t.textContent = L.text;
    tip.append(n, t); tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let left = Math.min(x + 14, stage.clientWidth - w - 6), top = y + 16;
    if (top + h > stage.clientHeight - 4) top = y - h - 12;
    tip.style.left = Math.max(4, left) + "px";
    tip.style.top = Math.max(4, top) + "px";
  }

  /* 3D */
  try {
    api = Model3D.init($("stageInner"), C, {
      onHover,
      onStage: (i) => { if (view < 3) goStage(i, true); },
      onProgress: (s) => { $("scrub").value = Math.round(s * 1000); }
    });
    $("playBtn").addEventListener("click", () => api.play());
    $("scrub").addEventListener("input", (e) => api.scrub(e.target.value / 1000));
    $("resetBtn").addEventListener("click", () => { api.resetView(); if (view < 3) goStage(0, true); });
    $("stageHint").textContent = "Drag to rotate. Scroll to zoom. Hover over a part to see its name.";
  } catch (err) {
    console.error(err);
    $("stageInner").innerHTML = '<p style="color:#fff;padding:20px">The 3D view could not start in this browser. Try Chrome or Edge.</p>';
  }
  setView(3);

  /* video */
  const dlg = $("videoDialog");
  $("videoBtn").addEventListener("click", () => {
    const body = $("videoBody"); body.innerHTML = "";
    const v = C.video || {};
    if (v.file) { const el = document.createElement("video"); el.src = v.file; el.controls = true; el.autoplay = true; body.appendChild(el); }
    else if (v.youtube) { const el = document.createElement("iframe"); el.src = "https://www.youtube.com/embed/" + v.youtube; el.allowFullscreen = true; el.title = "Explanation video"; body.appendChild(el); }
    else body.innerHTML = "<h3>Video coming soon</h3><p>The explanation video has not been added yet.</p>";
    dlg.showModal();
  });
  const closeVideo = () => { dlg.close(); $("videoBody").innerHTML = ""; };
  $("closeVideo").addEventListener("click", closeVideo);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) closeVideo(); });
  dlg.addEventListener("cancel", () => { $("videoBody").innerHTML = ""; });
})();
