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
