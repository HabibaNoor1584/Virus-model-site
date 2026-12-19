/* Three virus entry mechanisms in one 3D scene.
   Each mechanism has its own progress number s (0 to 1) that drives its animation. */
(function () {
  const R = 1.3, W = 4, BOT = -5, DEPTH = 3, TH = 0.28, NEAR = 0.9992, GAP = 9.5;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const V = (x, y) => new THREE.Vector2(x, y);
  const std = (c, r, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r || 0.6 }, extra || {}));
  const tag = (o, k) => { o.traverse((n) => { if (n.isMesh) n.userData.k = k; }); return o; };
  const dispose = (g) => g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  const cellMats = () => ({ membrane: std(0xf2799f), lumen: std(0xf9b4c8), cyto: std(0xf8a98b, 0.8) });

  /* ---------- cell block ---------- */
  function topCurve(yc) {
    const pit = yc < R * NEAR;
    if (!pit) return { pts: [V(-W, 0), V(W, 0)], pit, lip: 0, n: 0 };
    const w0 = Math.sqrt(Math.max(R * R - yc * yc, 0.0001));
    let tL = Math.atan2(yc, -w0); if (tL < 0) tL += Math.PI * 2;
    let tR = Math.atan2(yc, w0); if (tR < 0) tR += Math.PI * 2;
    if (tR <= tL) tR += Math.PI * 2;
    const n = 56, pts = [];
    for (let k = 0; k < 7; k++) pts.push(V(-W + ((W - w0) * k) / 7, 0));
    for (let j = 0; j <= n; j++) { const t = tL + ((tR - tL) * j) / n; pts.push(V(R * Math.cos(t), -yc + R * Math.sin(t))); }
    for (let k = 1; k <= 7; k++) pts.push(V(w0 + ((W - w0) * k) / 7, 0));
    for (let pass = 0; pass < 3; pass++) {
      const c = pts.map((p) => p.clone());
      for (let i = 1; i < pts.length - 1; i++) {
        pts[i].x = 0.25 * c[i - 1].x + 0.5 * c[i].x + 0.25 * c[i + 1].x;
        pts[i].y = 0.25 * c[i - 1].y + 0.5 * c[i].y + 0.25 * c[i + 1].y;
      }
    }
    return { pts, pit, lip: 7, n };
  }
  const circ = (Cls, r, yc) => { const p = new Cls(); p.absarc(0, -yc, r, 0, Math.PI * 2, false); return p; };

  function makeCell(yc, mats, key, hr) {
    hr = hr === undefined ? 1 : hr;
    const g = new THREE.Group();
    const { pts, pit, lip, n } = topCurve(yc);
    const outer = new THREE.Shape([V(-W, BOT), V(W, BOT)].concat(pts.slice().reverse().map((p) => V(p.x, p.y))));
    const hole = !pit && hr > 0.05;
    if (hole) outer.holes.push(circ(THREE.Path, R * hr, yc));
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: DEPTH, bevelEnabled: false, curveSegments: 8 }), mats.membrane);
    body.position.z = -DEPTH / 2; body.userData.k = key; g.add(body);
    const off = pts.map((p, i) => {
      const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      return V(p.x + ty * TH, p.y - tx * TH);
    });
    off[0].set(-(W - TH), -TH); off[off.length - 1].set(W - TH, -TH);
    const inner = new THREE.Shape([V(-(W - TH), BOT + TH), V(W - TH, BOT + TH)].concat(off.slice().reverse()));
    if (hole) inner.holes.push(circ(THREE.Path, R * hr + TH, yc));
    const face = new THREE.Mesh(new THREE.ShapeGeometry(inner), mats.cyto);
    face.position.z = DEPTH / 2 + 0.003; face.userData.block = true; g.add(face);
    let lumen = null;
    if (!pit) { if (hole) lumen = circ(THREE.Shape, R * hr + 0.02, yc); }
    else if (yc > -R + 0.03) lumen = new THREE.Shape(pts.slice(lip, lip + n + 1).map((p) => V(p.x, p.y)));
    if (lumen) {
      const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(lumen, { depth: 0.1, bevelEnabled: false, curveSegments: 8 }), mats.lumen);
      plate.position.z = -DEPTH / 2 + 0.005; plate.userData.k = key; g.add(plate);
    }
    g.userData.pts = pts;
    return g;
  }
  function cellHolder(g, mats, key) {
    let cell = null, last = 1e9, lastH = 1;
    return {
      set(yc, hr) {
        hr = hr === undefined ? 1 : hr;
        if (Math.abs(yc - last) > 0.001 || Math.abs(hr - lastH) > 0.002) { if (cell) { g.remove(cell); dispose(cell); } cell = makeCell(yc, mats, key, hr); g.add(cell); last = yc; lastH = hr; }
      },
      get pts() { return cell.userData.pts; }
    };
  }
  function yAt(pts, x) {
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (x >= a.x && x <= b.x && b.x > a.x) return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x); }
    return 0;
  }

  /* ---------- parts ---------- */
  const UP = new THREE.Vector3(0, 1, 0);
  function buildVirus(bodyMat, spikeMat, bk, sk, N) {
    const virus = new THREE.Group();
    const vb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), bodyMat); vb.userData.k = bk; virus.add(vb);
    N = N || 28;
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, rr = Math.sqrt(1 - y * y), ph = i * 2.399963;
      const dir = new THREE.Vector3(Math.cos(ph) * rr, y, Math.sin(ph) * rr);
      const sp = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.2, 10), spikeMat); stem.position.y = 0.1; sp.add(stem);
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3, b = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), spikeMat);
        b.position.set(Math.cos(a) * 0.075, 0.23, Math.sin(a) * 0.075); sp.add(b);
      }
      tag(sp, sk); sp.position.copy(dir.clone().multiplyScalar(0.72)); sp.quaternion.setFromUnitVectors(UP, dir); virus.add(sp);
    }
    return virus;
  }
  function makeY(mat, k) {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 10), mat); stem.position.y = 0.1; g.add(stem);
    [0.55, -0.55].forEach((f) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.17, 10), mat);
      arm.position.set(-Math.sin(f) * 0.085, 0.2 + Math.cos(f) * 0.085, 0); arm.rotation.z = f; g.add(arm);
    });
    return tag(g, k);
  }
  function heart(mat, k) {
    const g = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), mat); st.position.y = 0.1; g.add(st);
    [-1, 1].forEach((d) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat); b.position.set(d * 0.07, 0.24, 0); g.add(b); });
    return tag(g, k);
  }
  function adenoVirus(mat, k) {
    const g = new THREE.Group(), t = (1 + Math.sqrt(5)) / 2;
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), mat));
    [[0, 1, t], [0, 1, -t], [0, -1, t], [0, -1, -t], [1, t, 0], [1, -t, 0], [-1, t, 0], [-1, -t, 0], [t, 0, 1], [t, 0, -1], [-t, 0, 1], [-t, 0, -1]].forEach((v) => {
      const dir = new THREE.Vector3(v[0], v[1], v[2]).normalize(), sp = new THREE.Group();
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8), mat); f.position.y = 0.225; sp.add(f);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat); b.position.y = 0.47; sp.add(b);
      sp.position.copy(dir.clone().multiplyScalar(0.78)); sp.quaternion.setFromUnitVectors(UP, dir); g.add(sp);
    });
    return tag(g, k);
  }
  function squiggle(mat, k, len, amp, rot) {
    const p = [];
    for (let i = 0; i <= 10; i++) p.push(new THREE.Vector3((i / 10 - 0.5) * len, Math.sin(i * 1.3) * amp, Math.cos(i * 0.9) * 0.05));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, 0.055, 8), mat);
    m.rotation.z = rot; m.userData.k = k; return m;
  }

  const grow = (grp, v) => { grp.visible = v > 0; grp.children.forEach((c) => c.scale.setScalar(Math.max(v, 0.001))); };

  /* ---------- mechanism 2: SARS-CoV-2, endocytosis then fusion with the endosome ---------- */
  function stateAt(s) {
    let yc, vy;
    if (s <= 0.2) { yc = -R; vy = R + 2.6 * (1 - s / 0.2); }
    else {
      if (s <= 0.55) yc = -R + ((s - 0.2) / 0.35) * 1.6 * R;
      else if (s <= 0.76) yc = 0.6 * R + ((s - 0.55) / 0.21) * (NEAR - 0.6) * R;
      else yc = NEAR * R + clamp((s - 0.76) / 0.12, 0, 1) * (R + 1.0 - NEAR * R);
      vy = -yc;
    }
    return { yc, vy };
  }
  function mkSars(ox) {
    const g = new THREE.Group(); g.position.x = ox;
    const m = Object.assign(cellMats(), { body: std(0xe9eef5, 0.5), spike: std(0xe02424, 0.4), rec: std(0xf5a623, 0.45), rna: std(0xe83a2f, 0.5) });
    const ch = cellHolder(g, m, "sars.membrane");
    const virus = buildVirus(m.body, m.spike, "sars.virion", "sars.spike"); g.add(virus);
    const D = Math.PI / 180;
    const recs = [[0, 0], [-38 * D, 0], [38 * D, 0], [0, 0.45], [0, -0.45]].map(([a, z]) => { const r = makeY(m.rec, "sars.receptor"); g.add(r); return { r, a, z }; });
    const rna = new THREE.Group(); rna.position.z = 1.56; g.add(rna);
    [[2.4, -2.0, 1.0, 0.4], [-2.4, -2.4, 1.0, -0.4], [2.3, -3.1, 1.0, 0.1]].forEach(([x, y, l, r]) => { const q = squiggle(m.rna, "sars.rna", l, 0.15, r); q.position.set(x, y, 0); rna.add(q); });
    return { g, spin: virus, update(s) {
      const { yc, vy } = stateAt(s); ch.set(yc);
      const f = clamp((s - 0.88) / 0.08, 0, 1);
      virus.position.set(0, vy - f * R, 0); virus.scale.setScalar(1 - 0.98 * f); virus.visible = f < 0.999;
      const gf = 0.35 + 0.65 * clamp((yc + R) / R, 0, 1);
      recs.forEach((o) => { const a = o.a * gf; o.r.position.set(R * Math.sin(a), -yc - R * Math.cos(a), o.z); o.r.rotation.z = a; });
      grow(rna, clamp((s - 0.93) / 0.07, 0, 1));
    } };
  }

  /* ---------- mechanism 1: HIV, fusion at the plasma membrane ---------- */
  function mkHiv(ox) {
    const g = new THREE.Group(); g.position.x = ox;
    const m = Object.assign(cellMats(), { body: std(0x7b3fbf, 0.55), spike: std(0xe02424, 0.4), cd4: std(0x6a2fb0, 0.5), cor: std(0x1fb5a8, 0.5), cap: std(0xf2b84b, 0.5), rna: std(0xe83a2f, 0.5) });
    const ch = cellHolder(g, m, "hiv.membrane");
    const virus = buildVirus(m.body, m.spike, "hiv.envelope", "hiv.spike", 16); g.add(virus);
    const recs = [[-1.7, "cd4"], [-0.85, "cor"], [0, "cd4"], [0.85, "cor"], [1.7, "cd4"]].map(([x, t]) => { const r = heart(m[t], t === "cd4" ? "hiv.cd4" : "hiv.coreceptor"); g.add(r); return { r, x }; });
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 12), m.cap); core.rotation.z = Math.PI; core.userData.k = "hiv.capsid"; g.add(core);
    const rna = new THREE.Group(); rna.position.z = 1.56; g.add(rna);
    [[-0.45, -1.5, 1.0, 0.4], [0.5, -2.0, 1.0, -0.5]].forEach(([x, y, l, r]) => { const q = squiggle(m.rna, "hiv.rna", l, 0.15, r); q.position.set(x, y, 0); rna.add(q); });
    return { g, spin: virus, update(s) {
      const yc = -R + 0.28 * R * clamp((s - 0.25) / 0.25, 0, 1); ch.set(yc);
      const f = clamp((s - 0.45) / 0.3, 0, 1), base = s < 0.25 ? R + 2.6 * (1 - s / 0.25) : -yc;
      virus.position.set(0, base - f * R, 0); virus.scale.setScalar(1 - 0.98 * f); virus.visible = f < 0.999;
      recs.forEach((o) => o.r.position.set(o.x, yAt(ch.pts, o.x), 0));
      const c = clamp((s - 0.6) / 0.2, 0, 1), u = clamp((s - 0.85) / 0.15, 0, 1);
      core.visible = c > 0 && u < 0.999; core.scale.setScalar(Math.max(c * (1 - u), 0.001)); core.position.set(0, -0.5 - 1.0 * c, 1.56);
      grow(rna, u);
    } };
  }

  /* ---------- mechanism 3: adenovirus, endocytosis then endosomal escape ---------- */
  function mkAdeno(ox) {
    const g = new THREE.Group(); g.position.x = ox;
    const m = Object.assign(cellMats(), { cap: std(0x2b6fe0, 0.5, { flatShading: true }), car: std(0x3aa0ff, 0.5), integ: std(0x1fb5a8, 0.5), gen: std(0xff8a1f, 0.5), nuc: std(0xb9a7e8, 0.8), ring: std(0x8b78c9, 0.7) });
    const ch = cellHolder(g, m, "adeno.membrane");
    const virus = adenoVirus(m.cap, "adeno.capsid"); g.add(virus);
    const D = Math.PI / 180;
    const recs = [[0, 0, "car"], [-38 * D, 0, "car"], [38 * D, 0, "car"], [0, 0.45, "int"], [0, -0.45, "int"]].map(([a, z, t]) => {
      const r = t === "car" ? heart(m.car, "adeno.car") : makeY(m.integ, "adeno.integrin"); g.add(r); return { r, a, z };
    });
    const nuc = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), m.nuc), ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 40), m.ring);
    ring.position.z = 0.003; nuc.add(disc); nuc.add(ring); tag(nuc, "adeno.nucleus"); nuc.position.set(2.3, -3.6, 1.52); g.add(nuc);
    const dna = new THREE.Group(); dna.position.set(2.3, -3.6, 1.6); g.add(dna);
    dna.add(squiggle(m.gen, "adeno.dna", 1.1, 0.15, 0.2));
    return { g, spin: virus, update(s) {
      let yc, vy;
      if (s <= 0.15) { yc = -R; vy = R + 2.6 * (1 - s / 0.15); }
      else {
        if (s <= 0.45) yc = -R + ((s - 0.15) / 0.3) * 1.6 * R;
        else if (s <= 0.6) yc = 0.6 * R + ((s - 0.45) / 0.15) * (NEAR - 0.6) * R;
        else yc = NEAR * R + clamp((s - 0.6) / 0.1, 0, 1) * (R + 0.5 - NEAR * R);
        vy = -yc;
      }
      ch.set(yc, s <= 0.72 ? 1 : 1 - 0.98 * clamp((s - 0.72) / 0.1, 0, 1));
      const esc = clamp((s - 0.7) / 0.12, 0, 1), trv = clamp((s - 0.82) / 0.12, 0, 1), d = clamp((s - 0.94) / 0.06, 0, 1);
      virus.position.set(0.6 * esc + 1.7 * trv, vy - 0.5 * esc + 0.1 * trv, 1.45 * esc + 0.15 * trv);
      virus.scale.setScalar(1 - 0.25 * trv - 0.35 * d);
      const gf = 0.35 + 0.65 * clamp((yc + R) / R, 0, 1);
      recs.forEach((o) => { const a = o.a * gf; o.r.visible = s < 0.72; o.r.position.set(R * Math.sin(a), -yc - R * Math.cos(a), o.z); o.r.rotation.z = a; });
      grow(dna, d);
    } };
  }

  /* ---------- scene ---------- */
  function init(container, cfg, cb) {
    const scene = new THREE.Scene();
    const w0 = container.clientWidth || 800, h0 = container.clientHeight || 450;
    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 150);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0, false);
    container.appendChild(renderer.domElement);
    const dom = renderer.domElement;
    const controls = new THREE.OrbitControls(camera, dom);
    controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 8; controls.maxDistance = 42;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(6, 10, 12); scene.add(sun);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3 * 2 * W + 2 * (GAP - 2 * W) + 0.8 + 0.0, 0.5, DEPTH + 0.8), std(0x1e5bd8));
    base.position.y = BOT - 0.25; scene.add(base);

    const mechs = [mkHiv(-GAP), mkSars(0), mkAdeno(GAP)];
    mechs.forEach((m, i) => { scene.add(m.g); m.stops = cfg.mechs[i].stages.map((s) => s.s); m.sCur = 0; m.sT = 0; m.playing = false; m.lastIdx = -1; });

    let view = 3, tween = 0, lastProg = -1;
    const tanH = Math.tan((38 * Math.PI) / 360), OX = [-GAP, 0, GAP];
    function frame(v) {
      const needW = v === 3 ? 31 : 10.5, needH = 12.5, cx = v === 3 ? 0 : OX[v];
      const dist = Math.max(needH / (2 * tanH), needW / (2 * tanH * camera.aspect));
      const tgt = new THREE.Vector3(cx, -0.6, 0);
      return { tgt, pos: tgt.clone().add(new THREE.Vector3(0.22, 0.14, 1).normalize().multiplyScalar(dist)) };
    }
    { const f = frame(3); camera.position.copy(f.pos); controls.target.copy(f.tgt); controls.update(); }
    const affected = () => (view === 3 ? mechs : [mechs[view]]);

    function reportStage(i) {
      const m = mechs[i]; let idx = 0; m.stops.forEach((s, k) => { if (m.sCur >= s - 0.002) idx = k; });
      if (idx !== m.lastIdx) { m.lastIdx = idx; cb.onStage && cb.onStage(idx); }
    }

    /* hover and tap */
    let hovMat = null;
    const setGlow = (obj) => {
      const mat = obj ? obj.material : null; if (mat === hovMat) return;
      if (hovMat) { hovMat.emissive.setHex(0); hovMat.emissiveIntensity = 0; }
      hovMat = mat; if (mat) { mat.emissive.setHex(0xffffff); mat.emissiveIntensity = 0.3; }
    };
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    function probe(e) {
      let key = null;
      if (e) {
        const r = dom.getBoundingClientRect();
        const offs = e.pointerType === "mouse" ? [[0, 0]] : [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]];
        let hit = null;
        for (const [dx, dy] of offs) {
          mouse.set(((e.clientX + dx - r.left) / r.width) * 2 - 1, -((e.clientY + dy - r.top) / r.height) * 2 + 1);
          ray.setFromCamera(mouse, camera);
          hit = ray.intersectObjects(scene.children, true).find((h) => h.object.userData.k || h.object.userData.block);
          if (hit && hit.object.userData.k) break;
        }
        if (hit && hit.object.userData.k) { key = hit.object.userData.k; setGlow(hit.object); cb.onHover && cb.onHover(key, e.clientX - r.left, e.clientY - r.top); }
      }
      if (!key) { setGlow(null); cb.onHover && cb.onHover(null); }
      dom.style.cursor = key ? "pointer" : "grab";
    }
    let down = null;
    dom.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; tween = 0; probe(null); });
    dom.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && e.buttons === 0) probe(e); });
    dom.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") probe(null); });
    dom.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse" && down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 12) probe(e); });

    if (window.ResizeObserver) new ResizeObserver(() => {
      const w = container.clientWidth, h = container.clientHeight;
      if (w && h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); tween = 40; }
    }).observe(container);

    const clock = new THREE.Clock();
    function loop() {
      const dt = Math.min(clock.getDelta(), 0.05);
      mechs.forEach((m, i) => {
        const diff = m.sT - m.sCur;
        if (Math.abs(diff) > 1e-4) {
          const sp = m.playing ? 0.1 : Math.min(0.5, Math.abs(diff) * 3 + 0.03);
          m.sCur += clamp(diff, -sp * dt, sp * dt);
          if (m.playing && view === i) reportStage(i);
        } else m.playing = false;
        m.spin.rotation.y += dt * 0.4; m.update(m.sCur);
      });
      const p = mechs[view === 3 ? 1 : view].sCur;
      if (p !== lastProg) { lastProg = p; cb.onProgress && cb.onProgress(p); }
      if (tween > 0) { const f = frame(view); camera.position.lerp(f.pos, 0.1); controls.target.lerp(f.tgt, 0.1); tween--; }
      controls.update(); renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    loop();

    return {
      setView(v) { view = v; tween = 90; },
      goTo(s) { affected().forEach((m) => { m.sT = s; m.playing = false; }); },
      play() { affected().forEach((m) => { m.sCur = 0; m.sT = 1; m.playing = true; m.lastIdx = -1; }); },
      scrub(s) { affected().forEach((m) => { m.sCur = m.sT = s; m.playing = false; }); if (view < 3) reportStage(view); },
      resetView() { tween = 90; affected().forEach((m) => { m.sCur = m.sT = 0; m.playing = false; m.lastIdx = -1; }); }
    };
  }

  window.Model3D = { init, makeCell, stateAt, builders: [mkHiv, mkSars, mkAdeno] };
})();
