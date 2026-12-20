/* REDARY site — painted world renderer.
 * Every visit grows its worlds from a seed, like a match does: layered sculpted ridges in the
 * game's own theme colours, trees per biome, ruins, a far black-hole beam, swaying grass and
 * biome particles. Pure 2D canvas, cheap enough for phones. */
(function () {
  const R = (window.R = window.R || {});

  // ---------- helpers ----------
  R.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const hex = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * t)); };
  const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const shade = (c, k) => c.map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  R.css = css; R.hex = hex; R.mix = mix;

  function noise1(rnd) {
    const N = 256, v = []; for (let i = 0; i < N; i++) v.push(rnd());
    const at = (x) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return v[i & 255] * (1 - t) + v[(i + 1) & 255] * t; };
    return (x, oct = 4) => { let s = 0, amp = 1, f = 1, tot = 0; for (let o = 0; o < oct; o++) { s += at(x * f + o * 31.7) * amp; tot += amp; amp *= 0.5; f *= 2.03; } return s / tot; };
  }

  // ---------- the game's level themes (colours from src/world/themes.ts) ----------
  R.THEMES = [
    { name: 'Smile Meadows', sky: [0x4d86c9, 0xd6e2e0, 0xe6ecdf], sun: 0xffe7b8, fog: 0xc8d6d2, stone: 0x8d877c, top: 0x5d8a34, leaves: 0x4d7a2c, trunk: 0x5c4130, liquid: 0x3c86b4, grass: [0x3a5f22, 0x9cba55], flowers: [0xe0628f, 0xf2d55a, 0xf4f0e6, 0x8f76d8, 0xe88a3c], tree: 'oak', p: { kind: 'pollen', color: 0xfff3a0 }, rough: 0.5, snow: false, glowLiquid: false },
    { name: 'Sobbing Dunes', sky: [0x4a9fe0, 0xffd29a, 0xffe6c2], sun: 0xffe2a0, fog: 0xffd8ab, stone: 0xa45d3e, top: 0xd9b072, leaves: 0x6f8740, trunk: 0x8a6646, liquid: 0x2aa6a0, grass: [0x8a6a34, 0xd8bb72], flowers: [0xff5e5e, 0xffb13b], tree: 'cactus', p: { kind: 'dust', color: 0xf6dcaa }, rough: 0.3, snow: false, glowLiquid: false },
    { name: 'Frostbite Glitchlands', sky: [0x2c4fa8, 0xaee0ff, 0xdaf1ff], sun: 0xe8f6ff, fog: 0xcde9ff, stone: 0x5e6878, top: 0xe8eef2, leaves: 0x2c5446, trunk: 0x4a3426, liquid: 0x2a5f94, grass: [0x6f9fb0, 0xeefcff], flowers: [0x8ff3ff, 0xc6b8ff], tree: 'pine', p: { kind: 'snow', color: 0xffffff }, rough: 0.9, snow: true, glowLiquid: false },
    { name: 'Toxic Rot Swamp', sky: [0x3b2a6e, 0xc0a8f0, 0xd8c8ff], sun: 0xe8ffb0, fog: 0xa996d8, stone: 0x55505e, top: 0x4e6a2e, leaves: 0x7a3fb8, trunk: 0xcfc2a8, liquid: 0x6fd13a, grass: [0x2f4f2a, 0x8fc24a], flowers: [0xc6ff4a, 0xff7af0, 0x7af7ff], tree: 'mushroom', p: { kind: 'spores', color: 0xd6ff7a }, rough: 0.6, snow: false, glowLiquid: true },
    { name: 'Inferno Void', sky: [0x1c0716, 0xff6a35, 0x40101a], sun: 0xffd0a0, fog: 0x6e2118, stone: 0x271a2c, top: 0x4a2c4e, leaves: 0x3a1f30, trunk: 0x2a1a22, liquid: 0xff6a1a, grass: [0x5a1f2a, 0xff7a3a], flowers: [0xffd23a, 0xff4a4a], tree: 'spire', p: { kind: 'embers', color: 0xffa040 }, rough: 1, snow: false, glowLiquid: true },
    { name: 'Omega Arena', sky: [0x0a0208, 0x5a1408, 0x200408], sun: 0xff9a50, fog: 0x3a0c0c, stone: 0x1a0f18, top: 0x2a1418, leaves: 0x1a0a10, trunk: 0x140810, liquid: 0xff5a10, grass: [0x3a0f14, 0xff5a2a], flowers: [0xffb41f], tree: 'none', p: { kind: 'embers', color: 0xffb060 }, rough: 0.8, snow: false, glowLiquid: true, arena: true },
  ];

  // ---------- trees & props ----------
  function tree(g, type, x, y, s, T, rnd, fogK) {
    const leaf = mix(T.leaves, T.fog, fogK), trunk = mix(T.trunk, T.fog, fogK);
    const dark = shade(leaf, 0.72), lit = shade(leaf, 1.22);
    if (type === 'oak') {
      g.fillStyle = css(trunk); g.fillRect(x - s * 0.07, y - s * 0.55, s * 0.14, s * 0.6);
      const blobs = [[0, -0.75, 0.38], [-0.26, -0.6, 0.28], [0.27, -0.62, 0.3], [0.05, -1.0, 0.28]];
      for (const [bx, by, br] of blobs) { g.fillStyle = css(dark); g.beginPath(); g.arc(x + bx * s, y + by * s + s * 0.05, br * s, 0, 7); g.fill(); }
      for (const [bx, by, br] of blobs) { g.fillStyle = css(leaf); g.beginPath(); g.arc(x + bx * s - s * 0.03, y + by * s, br * s * 0.9, 0, 7); g.fill(); }
      g.fillStyle = css(lit, 0.6); g.beginPath(); g.arc(x - s * 0.08, y - s * 0.95, s * 0.14, 0, 7); g.fill();
    } else if (type === 'pine') {
      g.fillStyle = css(trunk); g.fillRect(x - s * 0.05, y - s * 0.25, s * 0.1, s * 0.3);
      for (let i = 0; i < 4; i++) {
        const w = s * (0.42 - i * 0.08), yy = y - s * (0.2 + i * 0.28);
        g.fillStyle = css(i % 2 ? leaf : dark); g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.lineTo(x, yy - s * 0.42); g.fill();
        if (T.snow) { g.fillStyle = 'rgba(245,252,255,.9)'; g.beginPath(); g.moveTo(x - w * 0.35, yy - s * 0.27); g.lineTo(x + w * 0.35, yy - s * 0.27); g.lineTo(x, yy - s * 0.42); g.fill(); }
      }
    } else if (type === 'cactus') {
      const c = mix(T.leaves, T.fog, fogK);
      g.strokeStyle = css(c); g.lineCap = 'round'; g.lineWidth = s * 0.16;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.9); g.stroke();
      g.lineWidth = s * 0.11;
      g.beginPath(); g.moveTo(x, y - s * 0.4); g.lineTo(x - s * 0.22, y - s * 0.4); g.lineTo(x - s * 0.22, y - s * 0.65); g.stroke();
      g.beginPath(); g.moveTo(x, y - s * 0.55); g.lineTo(x + s * 0.2, y - s * 0.55); g.lineTo(x + s * 0.2, y - s * 0.78); g.stroke();
      g.strokeStyle = css(shade(c, 1.25), 0.6); g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(x - s * 0.03, y - s * 0.1); g.lineTo(x - s * 0.03, y - s * 0.85); g.stroke();
    } else if (type === 'mushroom') {
      g.fillStyle = css(trunk); g.beginPath(); g.moveTo(x - s * 0.07, y); g.quadraticCurveTo(x + s * 0.06, y - s * 0.4, x - s * 0.02, y - s * 0.75); g.lineTo(x + s * 0.08, y - s * 0.75); g.quadraticCurveTo(x + s * 0.14, y - s * 0.4, x + s * 0.07, y); g.fill();
      g.fillStyle = css(dark); g.beginPath(); g.ellipse(x + s * 0.03, y - s * 0.75, s * 0.42, s * 0.2, 0, Math.PI, 0); g.fill();
      g.fillStyle = css(leaf); g.beginPath(); g.ellipse(x + s * 0.03, y - s * 0.78, s * 0.38, s * 0.24, 0, Math.PI, 0); g.fill();
      g.fillStyle = css(hex(0xfff27a), 0.85 - fogK * 0.5);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + (rnd() - 0.5) * s * 0.55, y - s * (0.84 + rnd() * 0.1), s * 0.035, 0, 7); g.fill(); }
    } else if (type === 'spire') {
      g.fillStyle = css(mix(T.stone, T.fog, fogK * 0.8)); g.beginPath(); g.moveTo(x - s * 0.16, y); g.lineTo(x - s * 0.05, y - s * 0.6); g.lineTo(x - s * 0.1, y - s * 0.62); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * 0.08, y - s * 0.55); g.lineTo(x + s * 0.15, y); g.fill();
      g.fillStyle = css(hex(0xff7a1a), 0.9 - fogK * 0.4); g.beginPath(); g.arc(x, y - s * 1.12, s * 0.05, 0, 7); g.fill();
      g.strokeStyle = css(hex(0xff6a1a), 0.6 - fogK * 0.3); g.lineWidth = Math.max(1, s * 0.02); g.beginPath(); g.moveTo(x - s * 0.02, y - s * 0.2); g.lineTo(x + s * 0.03, y - s * 0.5); g.lineTo(x - s * 0.01, y - s * 0.8); g.stroke();
    }
  }

  function ruin(g, x, y, s, T, fogK, rnd) {
    // crafted-block ruins: the built things in REDARY stay blocks
    const c = mix(0xb9b2a4, T.fog, fogK), d = shade(c, 0.75);
    const cols = 3 + Math.floor(rnd() * 3), b = s * 0.16;
    for (let i = 0; i < cols; i++) {
      const h = Math.floor(2 + rnd() * (i === 1 ? 6 : 4));
      for (let j = 0; j < h; j++) {
        if (j === h - 1 && rnd() < 0.4) continue;
        g.fillStyle = css((i + j) % 2 ? c : d); g.fillRect(x + i * b, y - (j + 1) * b, b - 1, b - 1);
      }
    }
  }

  // ---------- build a world (static layers) ----------
  function ridge(w, base, amp, freq, n, off, rough) {
    const pts = [];
    for (let x = -10; x <= w + 10; x += 6) {
      const v = n(x * freq + off, 5);
      const r = Math.abs(n(x * freq * 3 + off * 2, 3) - 0.5) * rough;
      pts.push([x, base - (v - 0.35) * amp - r * amp * 0.5]);
    }
    return pts;
  }
  function fillRidge(g, pts, h, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], h); for (const p of pts) g.lineTo(p[0], p[1]); g.lineTo(pts[pts.length - 1][0], h); g.fill(); }
  function strokes(g, pts, h, col, rnd, count, len) {
    // painterly dabs below the ridge
    for (let i = 0; i < count; i++) {
      const p = pts[Math.floor(rnd() * pts.length)], yy = p[1] + rnd() * (h - p[1]) * 0.7 + 4;
      g.strokeStyle = css(shade(col, 0.82 + rnd() * 0.36), 0.18 + rnd() * 0.22); g.lineWidth = 2 + rnd() * 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(p[0], yy); g.lineTo(p[0] + (rnd() - 0.3) * len, yy + (rnd() - 0.5) * len * 0.35); g.stroke();
    }
  }
  function rim(g, pts, col, a, wid) { g.strokeStyle = css(col, a); g.lineWidth = wid; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + wid * 0.5) : g.moveTo(p[0], p[1] + wid * 0.5))); g.stroke(); }
  const surfaceY = (pts, x) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * t; } return pts[pts.length - 1][1]; };

  R.buildWorld = function (T, seed, W, H) {
    const rnd = R.rng(seed), n = noise1(rnd);
    const PW = Math.ceil(W * 1.18), layers = [];
    const mk = () => { const c = document.createElement('canvas'); c.width = PW; c.height = H; return c; };
    const fog = hex(T.fog), sun = hex(T.sun);
    const sunX = PW * (0.25 + rnd() * 0.5), sunY = H * (T.arena ? 0.52 : 0.2 + rnd() * 0.12);

    // sky
    const sky = mk(), s = sky.getContext('2d');
    const gr = s.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(hex(T.sky[0]))); gr.addColorStop(0.62, css(hex(T.sky[1]))); gr.addColorStop(1, css(hex(T.sky[2])));
    s.fillStyle = gr; s.fillRect(0, 0, PW, H);
    const sg = s.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * 0.55); sg.addColorStop(0, css(sun, 0.95)); sg.addColorStop(0.06, css(sun, 0.8)); sg.addColorStop(0.2, css(sun, 0.25)); sg.addColorStop(1, css(sun, 0));
    s.fillStyle = sg; s.fillRect(0, 0, PW, H);
    // painterly clouds
    const cloudC = T.arena ? hex(0x401010) : T.name === 'Inferno Void' ? hex(0x6a2a30) : hex(0xffffff);
    for (let i = 0; i < 9; i++) {
      const cx = rnd() * PW, cy = H * (0.06 + rnd() * 0.3), cw = 80 + rnd() * 220;
      for (let k = 0; k < 7; k++) { s.fillStyle = css(shade(cloudC, 0.9 + rnd() * 0.15), 0.12 + rnd() * 0.18); s.beginPath(); s.ellipse(cx + (rnd() - 0.5) * cw, cy + (rnd() - 0.5) * 18, cw * (0.25 + rnd() * 0.3), 10 + rnd() * 22, 0, 0, 7); s.fill(); }
    }
    layers.push({ c: sky, depth: 0.02 });

    // black-hole beam, visible from afar (the game puts one in every level)
    const beamX = PW * (0.15 + rnd() * 0.7);

    // far mountains
    const far = mk(), f = far.getContext('2d');
    const fp = ridge(PW, H * 0.5, H * (T.arena ? 0.25 : 0.42), 0.0022, n, 10, T.rough);
    const farC = mix(T.stone, T.fog, 0.62);
    fillRidge(f, fp, H, css(farC));
    if (T.snow || T.rough > 0.8) rim(f, fp, T.snow ? [250, 254, 255] : shade(sun, 1), T.snow ? 0.85 : 0.25, T.snow ? 8 : 3);
    strokes(f, fp, H, farC, rnd, 220, 40);
    const fh = f.createLinearGradient(0, H * 0.35, 0, H); fh.addColorStop(0, css(fog, 0)); fh.addColorStop(1, css(fog, 0.65)); f.fillStyle = fh; f.fillRect(0, 0, PW, H);
    layers.push({ c: far, depth: 0.06, beamX });

    // mid hills with tree lines and ruins
    const mid = mk(), m = mid.getContext('2d');
    const mp = ridge(PW, H * 0.64, H * 0.22, 0.004, n, 50, T.rough * 0.7);
    const midC = mix(T.arena ? T.stone : T.top, T.fog, 0.42);
    fillRidge(m, mp, H, css(midC));
    strokes(m, mp, H, midC, rnd, 260, 30);
    if (T.tree !== 'none') for (let x = 0; x < PW; x += 14 + rnd() * 30) if (n(x * 0.01 + 3) > 0.45) tree(m, T.tree, x, surfaceY(mp, x) + 4, 26 + rnd() * 18, T, rnd, 0.45);
    for (let i = 0; i < 2; i++) { const x = rnd() * PW; ruin(m, x, surfaceY(mp, x) + 6, 70 + rnd() * 30, T, 0.4, rnd); }
    if (T.arena) for (let i = 0; i < 7; i++) { const x = rnd() * PW, y = surfaceY(mp, x), w = 14 + rnd() * 16; m.fillStyle = css(mix(0x2a1a22, T.fog, 0.3)); m.fillRect(x, y - 80 - rnd() * 90, w, 200); }
    rim(m, mp, sun, 0.35, 3);
    const mh = m.createLinearGradient(0, H * 0.5, 0, H); mh.addColorStop(0, css(fog, 0)); mh.addColorStop(1, css(fog, 0.35)); m.fillStyle = mh; m.fillRect(0, 0, PW, H);
    layers.push({ c: mid, depth: 0.12 });

    // liquid band
    const liq = mk(), l = liq.getContext('2d'), ly = H * (T.arena ? 0.7 : 0.76);
    const lc = hex(T.liquid);
    const lg = l.createLinearGradient(0, ly, 0, H); lg.addColorStop(0, css(mix(T.liquid, T.sky[1], 0.4))); lg.addColorStop(1, css(shade(lc, 0.6)));
    l.fillStyle = lg; l.fillRect(0, ly, PW, H - ly);
    for (let i = 0; i < 160; i++) { l.fillStyle = css(T.glowLiquid ? shade(lc, 1.5) : hex(T.sky[1]), 0.1 + rnd() * 0.3); l.fillRect(rnd() * PW, ly + rnd() * (H - ly), 10 + rnd() * 60, 1.5); }
    layers.push({ c: liq, depth: 0.16, liquidY: ly, glow: T.glowLiquid ? lc : null });

    // near hills
    const near = mk(), q = near.getContext('2d');
    const np = ridge(PW, H * (T.arena ? 0.86 : 0.8), H * 0.16, 0.006, n, 90, T.rough * 0.5);
    const nearC = mix(T.arena ? 0x2a1418 : T.top, T.fog, 0.12);
    fillRidge(q, np, H, css(nearC));
    strokes(q, np, H, nearC, rnd, 320, 26);
    const soilG = q.createLinearGradient(0, H * 0.78, 0, H); soilG.addColorStop(0, 'rgba(0,0,0,0)'); soilG.addColorStop(1, 'rgba(10,5,15,.55)'); q.fillStyle = soilG; q.fillRect(0, 0, PW, H);
    if (T.tree !== 'none') for (let x = 20; x < PW; x += 60 + rnd() * 120) if (rnd() < 0.55) tree(q, T.tree, x, surfaceY(np, x) + 8, 60 + rnd() * 50, T, rnd, 0.08);
    rim(q, np, sun, 0.45, 3);
    layers.push({ c: near, depth: 0.24, ridge: np });

    // foreground grass blades (animated each frame)
    const blades = [], flowers = [];
    const gbase = hex(T.grass[0]), gtip = hex(T.grass[1]);
    for (let x = -10; x < PW + 10; x += 5) {
      if (T.arena && rnd() < 0.6) continue;
      const y = H + 4, h = 18 + rnd() * 46 * (T.name === 'Sobbing Dunes' ? 0.5 : 1);
      blades.push({ x, y, h, ph: rnd() * 6.28, c: mix(T.grass[0], T.grass[1], rnd()) });
      if (rnd() < 0.05) flowers.push({ x, y: y - h * 0.9, c: hex(T.flowers[Math.floor(rnd() * T.flowers.length)]), ph: rnd() * 6, r: 3 + rnd() * 3 });
    }

    // particles
    const P = [], cnt = T.p.kind === 'snow' ? 140 : 90;
    for (let i = 0; i < cnt; i++) P.push({ x: rnd() * W, y: rnd() * H, z: 0.3 + rnd() * 0.7, ph: rnd() * 6.28 });

    return { T, W, H, PW, layers, blades, flowers, gbase, gtip, P, beamX, sunX, sunY };
  };

  // ---------- draw a frame ----------
  R.drawWorld = function (g, wd, t, mx, my, scrollK, slow) {
    const { W, H, PW, T } = wd;
    const k = slow || 1;
    for (const L of wd.layers) {
      const ox = -(PW - W) / 2 - (mx - 0.5) * (PW - W) * L.depth * 3.2;
      const oy = scrollK * L.depth * -60 + (my - 0.5) * L.depth * -40;
      g.drawImage(L.c, ox, oy);
      if (L.beamX !== undefined) {
        // the far black hole beam
        const bx = L.beamX + ox, a = 0.35 + Math.sin(t * 1.3) * 0.08;
        const bg = g.createLinearGradient(bx - 30, 0, bx + 30, 0);
        bg.addColorStop(0, 'rgba(180,76,255,0)'); bg.addColorStop(0.5, `rgba(200,120,255,${a})`); bg.addColorStop(1, 'rgba(180,76,255,0)');
        g.fillStyle = bg; g.fillRect(bx - 30, 0, 60, H * 0.55 + oy);
        g.fillStyle = `rgba(230,190,255,${a + 0.2})`; g.fillRect(bx - 2, 0, 4, H * 0.55 + oy);
        g.save(); g.translate(bx, H * 0.52 + oy); g.rotate(t * 0.8); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(${i ? '127,233,255' : '200,120,255'},${0.35 - i * 0.08})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 26 + i * 8, 7 + i * 2, i, 0, 5); g.stroke(); }
        g.restore();
        g.fillStyle = '#05010a'; g.beginPath(); g.arc(bx, H * 0.52 + oy, 7, 0, 7); g.fill();
      }
      if (L.glow) {
        const a = 0.12 + Math.sin(t * 2) * 0.05;
        g.fillStyle = css(L.glow, a); g.fillRect(0, L.liquidY + oy, W, 3);
      }
    }
    // grass
    const ox = -(PW - W) / 2 - (mx - 0.5) * (PW - W) * 0.4 * 3.2;
    g.lineCap = 'round';
    for (const b of wd.blades) {
      const sw = Math.sin(t * 1.6 * k + b.ph + b.x * 0.01) * 6 + (mx - 0.5) * 10;
      g.strokeStyle = css(b.c); g.lineWidth = 3;
      g.beginPath(); g.moveTo(b.x + ox, b.y); g.quadraticCurveTo(b.x + ox + sw * 0.3, b.y - b.h * 0.5, b.x + ox + sw, b.y - b.h); g.stroke();
    }
    for (const f of wd.flowers) { const sw = Math.sin(t * 1.6 * k + f.ph) * 5; g.fillStyle = css(f.c); g.beginPath(); g.arc(f.x + ox + sw, f.y, f.r, 0, 7); g.fill(); }
    // particles
    const pc = hex(T.p.color), kind = T.p.kind;
    if (kind === 'embers' || kind === 'pollen' || kind === 'spores') g.globalCompositeOperation = 'lighter';
    for (const p of wd.P) {
      const dt = 0.016 * k;
      if (kind === 'snow') { p.y += (40 + p.z * 50) * dt; p.x += Math.sin(t + p.ph) * 0.4 + 0.3; }
      else if (kind === 'dust') { p.x += (120 + p.z * 160) * dt; p.y += Math.sin(t * 2 + p.ph) * 0.3; }
      else if (kind === 'embers') { p.y -= (30 + p.z * 60) * dt; p.x += Math.sin(t * 1.5 + p.ph) * 0.6; }
      else { p.y -= (8 + p.z * 14) * dt; p.x += Math.sin(t * 0.8 + p.ph) * 0.5; }
      if (p.y > H + 10) p.y = -10; if (p.y < -10) p.y = H + 10; if (p.x > W + 10) p.x = -10; if (p.x < -10) p.x = W + 10;
      const r = (kind === 'snow' ? 1.5 : kind === 'dust' ? 1 : 1.3) + p.z * 2;
      const a = kind === 'dust' ? 0.35 : 0.5 + Math.sin(t * 3 + p.ph) * 0.3;
      g.fillStyle = css(pc, a); g.beginPath();
      if (kind === 'dust') g.fillRect(p.x, p.y, r * 5, r * 0.8); else g.arc(p.x, p.y, r, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    // vignette
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.8);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,2,10,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  };

  // ---------- the black hole you fall through between levels ----------
  R.drawVortex = function (g, W, H, t, c, debris) {
    // c: closeness 0..1 (1 = it has swallowed the screen)
    g.clearRect(0, 0, W, H);
    if (c <= 0.001) return;
    const cx = W / 2, cy = H * 0.46, diag = Math.hypot(W, H);
    const e = c * c * (3 - 2 * c);
    const core = 30 + e * 110 + Math.pow(e, 5) * diag * 0.8;
    // darkening + purple glow
    g.fillStyle = `rgba(12,3,24,${Math.min(0.92, e * 1.15)})`; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(cx, cy, core * 0.6, cx, cy, core * 3.2 + 80);
    glow.addColorStop(0, `rgba(180,76,255,${0.55 * e + 0.2})`); glow.addColorStop(0.5, `rgba(90,30,180,${0.3 * e})`); glow.addColorStop(1, 'rgba(40,10,80,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    // sky beam
    g.fillStyle = `rgba(210,150,255,${0.5 * (1 - e)})`; g.fillRect(cx - 3, 0, 6, cy);
    // accretion disk
    g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const r = core * (1.25 + i * 0.16), rot = t * (1.6 - i * 0.06) + i;
      g.strokeStyle = i % 3 === 0 ? `rgba(127,233,255,${0.5 - i * 0.025})` : i % 3 === 1 ? `rgba(200,110,255,${0.55 - i * 0.03})` : `rgba(255,120,200,${0.35 - i * 0.02})`;
      g.lineWidth = 2 + (14 - i) * 0.35;
      g.beginPath(); g.ellipse(0, 0, r, r * 0.42, -0.25, rot, rot + 2.2 + (i % 4) * 0.5); g.stroke();
    }
    // streaking stars when falling
    if (e > 0.5) {
      const a = (e - 0.5) * 2;
      for (let i = 0; i < 90; i++) {
        const ang = i * 2.399 + t * 0.4, d = ((i * 37.7 + t * 900) % (diag * 0.6)) + core * 0.3;
        g.strokeStyle = `rgba(230,210,255,${a * 0.5})`; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(Math.cos(ang) * d, Math.sin(ang) * d); g.lineTo(Math.cos(ang) * (d + 30 + a * 60), Math.sin(ang) * (d + 30 + a * 60)); g.stroke();
      }
    }
    g.restore();
    // orbiting debris (rocks pulled in)
    for (const d of debris) {
      const ang = d.a + t * d.s, rr = (core * 1.4 + d.r * (1 - e * 0.6) * Math.min(W, H) * 0.5);
      const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr * 0.45;
      g.save(); g.translate(x, y); g.rotate(ang * 2);
      g.fillStyle = '#3a3346'; g.beginPath(); g.moveTo(-d.z, -d.z * 0.6); g.lineTo(d.z * 0.8, -d.z); g.lineTo(d.z, d.z * 0.5); g.lineTo(-d.z * 0.5, d.z); g.fill();
      g.fillStyle = 'rgba(127,233,255,.6)'; g.fillRect(-d.z * 0.3, -d.z * 0.1, d.z * 0.6, 1.5);
      g.restore();
    }
    // the event horizon
    const hole = g.createRadialGradient(cx, cy, 0, cx, cy, core);
    hole.addColorStop(0, '#000'); hole.addColorStop(0.85, '#05010b'); hole.addColorStop(1, 'rgba(20,5,40,0)');
    g.fillStyle = hole; g.beginPath(); g.arc(cx, cy, core, 0, 7); g.fill();
    g.strokeStyle = `rgba(230,190,255,${0.7})`; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, core * 0.98, 0, 7); g.stroke();
  };
})();
