/* REDARY site — a playable taste of the OMEGA FACE fight.
 * A floating cube of six evil faces turns a face toward you and uses that face's attack.
 * Move to dodge (mouse or finger), click / tap the cube to strike. */
(function () {
  const R = (window.R = window.R || {});

  const FACES = [
    { id: 'grinbomb', atk: 'BOMB BARRAGE', rot: [0, 0], phase: 1 },
    { id: 'shades', atk: 'LASER SWEEP', rot: [0, -90], phase: 1 },
    { id: 'devil', atk: 'FIREBALL RING', rot: [0, 180], phase: 1 },
    { id: 'hollow', atk: 'SUMMON SKULLS', rot: [0, 90], phase: 2 },
    { id: 'ragehead', atk: 'RAGE SLAM', rot: [-90, 0], phase: 2 },
    { id: 'glitch', atk: 'GLITCH STORM', rot: [90, 0], phase: 3 },
  ];
  const SIDES = ['front', 'right', 'back', 'left', 'top', 'bottom'];
  const SIDE_T = {
    front: (h) => `translateZ(${h}px)`, right: (h) => `rotateY(90deg) translateZ(${h}px)`, back: (h) => `rotateY(180deg) translateZ(${h}px)`,
    left: (h) => `rotateY(-90deg) translateZ(${h}px)`, top: (h) => `rotateX(90deg) translateZ(${h}px)`, bottom: (h) => `rotateX(-90deg) translateZ(${h}px)`,
  };

  R.Boss = function (root) {
    const $ = (s) => root.querySelector(s);
    const cv = $('.arena-canvas'), g = cv.getContext('2d');
    const stage = $('.cube-stage'), cube = $('.cube');
    const bar = $('.boss-bar i'), phaseEl = $('.boss-phase'), atkEl = $('.attack-name'), hearts = $('.player-ui');
    const ovStart = $('.ov-start'), ovWin = $('.ov-win'), ovLose = $('.ov-lose');
    const S = { running: false, hp: 100, maxHp: 100, lives: 5, revives: 1, t: 0, state: 'idle', st: 0, face: 0, hazards: [], parts: [], pops: [], minions: [], rot: [12, -20], rotT: [12, -20], pos: [0.5, 0.42], posT: [0.5, 0.42], inv: 0, freeze: 0, slow: 1, slowT: 0, rush: 0, hits: 0, taken: 0, start: 0, lastHit: 0, visible: false };
    const P = { x: 0.5, y: 0.82, has: false };
    let W = 0, H = 0, dpr = 1, size = 170;

    // build the six faces from the game's pixel art
    FACES.forEach((f, i) => {
      const c = R.faceCanvas(f.id, 64);
      c.dataset.side = SIDES[i];
      cube.appendChild(c);
    });
    function layoutCube() {
      size = parseFloat(getComputedStyle(cube).getPropertyValue('--s')) || 170;
      cube.querySelectorAll('canvas').forEach((c) => (c.style.transform = SIDE_T[c.dataset.side](size / 2)));
    }
    function resize() {
      const r = root.querySelector('.arena').getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      layoutCube();
    }
    window.addEventListener('resize', resize); resize();

    // pointer = the player
    const arenaEl = root.querySelector('.arena');
    function setP(e) { const r = arenaEl.getBoundingClientRect(); P.x = (e.clientX - r.left) / r.width; P.y = (e.clientY - r.top) / r.height; P.has = true; }
    arenaEl.addEventListener('pointermove', setP);
    arenaEl.addEventListener('pointerdown', (e) => { setP(e); });
    cube.addEventListener('pointerdown', (e) => { e.stopPropagation(); setP(e); strike(e); });
    // touch: a tap anywhere near the cube counts
    arenaEl.addEventListener('pointerdown', (e) => {
      if (!S.running || e.pointerType === 'mouse') return;
      const cx = S.pos[0] * W, cy = S.pos[1] * H, r = arenaEl.getBoundingClientRect();
      if (Math.hypot(e.clientX - r.left - cx, e.clientY - r.top - cy) < size * 0.9) strike(e);
    });

    function drawHearts() { hearts.textContent = '❤'.repeat(Math.max(0, S.lives)) + '🖤'.repeat(Math.max(0, 5 - S.lives)); }
    function phase() { return S.hp > 66 ? 1 : S.hp > 33 ? 2 : 3; }

    function strike(e) {
      if (!S.running) return;
      const now = performance.now();
      if (now - S.lastHit < 140) return;
      S.lastHit = now;
      const dmg = (1.6 + R.state.relics * 0.55) * (S.rush > 0 ? 2 : 1);
      damage(dmg, e ? e.clientX : null, e ? e.clientY : null);
    }
    function damage(dmg, clientX, clientY) {
      if (!S.running) return;
      S.hp = Math.max(0, S.hp - dmg); S.hits++;
      cube.classList.add('flash'); setTimeout(() => cube.classList.remove('flash'), 70);
      R.audio.hit();
      const r = arenaEl.getBoundingClientRect();
      const x = clientX != null ? clientX - r.left : S.pos[0] * W, y = clientY != null ? clientY - r.top : S.pos[1] * H;
      S.pops.push({ x, y, v: Math.round(dmg * 10), t: 0, c: R.state.relicColor || '#ffd23f' });
      for (let i = 0; i < 8; i++) S.parts.push({ x, y, vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.8) * 300, t: 0, life: 0.5, c: R.state.relicColor || '#ffd23f', r: 3 });
      bar.style.width = S.hp + '%';
      const ph = phase(); phaseEl.textContent = ['', 'PHASE I', 'PHASE II · THE FLOOR CRACKS', 'PHASE III · FACES SHATTER'][ph];
      if (S.hp <= 0) win();
    }
    R.bossDamage = (d) => damage(d);
    R.bossFreeze = (s) => { S.freeze = s; };
    R.bossSlow = (s) => { S.slowT = s; };
    R.bossHeal = (n) => { S.lives = Math.min(5, S.lives + n); drawHearts(); };
    R.bossRush = (s) => { S.rush = s; };
    R.bossActive = () => S.running;

    function hurt() {
      if (S.inv > 0 || !S.running) return;
      S.lives--; S.taken++; S.inv = 1.1; drawHearts(); R.audio.hurt();
      arenaEl.animate([{ boxShadow: 'inset 0 0 80px #ff0030' }, { boxShadow: 'inset 0 0 0 transparent' }], { duration: 400 });
      if (S.lives <= 0) lose();
    }

    function begin() {
      Object.assign(S, { running: true, hp: 100, lives: 5, t: 0, state: 'idle', st: 0, hazards: [], minions: [], pops: [], inv: 0, freeze: 0, slowT: 0, rush: 0, hits: 0, taken: 0, start: performance.now() });
      S.revives = R.state.revives;
      bar.style.width = '100%'; phaseEl.textContent = 'PHASE I'; drawHearts();
      cube.classList.remove('dead'); cube.style.opacity = '';
      [ovStart, ovWin, ovLose].forEach((o) => o.classList.remove('show'));
      R.audio.whoosh();
    }
    function win() {
      S.running = false; atkEl.classList.remove('show'); S.hazards = []; S.minions = [];
      cube.classList.add('dead'); R.audio.boom(); setTimeout(() => R.audio.victory(), 500);
      for (let i = 0; i < 80; i++) S.parts.push({ x: S.pos[0] * W, y: S.pos[1] * H, vx: (Math.random() - 0.5) * 800, vy: (Math.random() - 0.5) * 800, t: 0, life: 1.4, c: ['#ffd23f', '#ff4d6d', '#b44cff', '#7fe9ff'][i % 4], r: 4 });
      const secs = Math.round((performance.now() - S.start) / 1000);
      R.state.bossWins++;
      R.addEssence(500);
      ovWin.querySelector('.stats').innerHTML =
        `<span><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</span><span><b>${S.hits}</b>strikes</span><span><b>${S.taken}</b>hits taken</span><span><b>${R.state.relics}/5</b>relics freed</span><span><b>${R.state.essence}</b>◆ essence</span>`;
      setTimeout(() => ovWin.classList.add('show'), 1300);
    }
    function lose() {
      S.running = false; atkEl.classList.remove('show');
      ovLose.querySelector('.rev-count').textContent = S.revives;
      ovLose.querySelector('.revive').disabled = S.revives <= 0;
      ovLose.classList.add('show');
    }
    root.querySelectorAll('.fight').forEach((b) => b.addEventListener('click', begin));
    ovLose.querySelector('.revive').addEventListener('click', () => {
      if (S.revives <= 0) return;
      S.revives--; R.state.revives = S.revives; S.lives = 5; S.inv = 2; S.running = true; S.hazards = []; drawHearts(); ovLose.classList.remove('show'); R.audio.free();
    });

    // ---------- attacks ----------
    function pickFace() {
      const ph = phase(), pool = FACES.map((f, i) => i).filter((i) => FACES[i].phase <= ph && i !== S.face);
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function launch(i) {
      const f = FACES[i].id, px = P.x, py = P.y, cx = S.pos[0], cy = S.pos[1];
      if (f === 'grinbomb') {
        const n = 3 + phase() * 2;
        for (let k = 0; k < n; k++) S.hazards.push({ k: 'bomb', x: Math.min(0.95, Math.max(0.05, px + (Math.random() - 0.5) * 0.5)), y: Math.min(0.95, Math.max(0.2, py + (Math.random() - 0.5) * 0.45)), r: 0.08, t: -k * 0.15, fuse: 1.3 });
      } else if (f === 'shades') {
        const vertical = Math.random() < 0.5;
        S.hazards.push({ k: 'laser', v: vertical, t: 0, warn: 0.7, dur: 1.7, dir: Math.random() < 0.5 ? 1 : -1 });
        setTimeout(() => R.audio.laser(), 700);
      } else if (f === 'devil') {
        const n = 10 + phase() * 4, off = Math.random();
        for (let k = 0; k < n; k++) { const a = (k / n + off) * Math.PI * 2; S.hazards.push({ k: 'fire', x: cx, y: cy, vx: Math.cos(a) * 0.32, vy: Math.sin(a) * 0.32 * (W / H), t: 0, life: 4 }); }
      } else if (f === 'hollow') {
        for (let k = 0; k < 4; k++) S.minions.push({ x: cx + (Math.random() - 0.5) * 0.2, y: cy + 0.1, hp: 1, t: 0 });
      } else if (f === 'ragehead') {
        S.posT = [px, Math.max(0.25, py - 0.05)];
        S.hazards.push({ k: 'slam', t: 0, delay: 1.0, x: px, y: py });
      } else if (f === 'glitch') {
        S.pos = [0.15 + Math.random() * 0.7, 0.25 + Math.random() * 0.35]; S.posT = S.pos.slice();
        for (let k = 0; k < 4; k++) S.hazards.push({ k: 'static', x: Math.random() * 0.8 + 0.1, y: Math.random() * 0.6 + 0.3, w: 0.14, h: 0.12, t: -k * 0.2, warn: 0.6, dur: 2.2 });
      }
    }

    function update(dt) {
      if (S.slowT > 0) { S.slowT -= dt; dt *= 0.35; }
      if (S.rush > 0) S.rush -= dt;
      S.t += dt; S.inv = Math.max(0, S.inv - dt);
      if (S.running) {
        if (S.freeze > 0) S.freeze -= dt;
        else {
          S.st += dt;
          if (S.state === 'idle' && S.st > (phase() === 3 ? 0.6 : 1.1)) { S.face = pickFace(); S.rotT = FACES[S.face].rot.slice(); S.state = 'turn'; S.st = 0; }
          else if (S.state === 'turn' && S.st > 0.6) { atkEl.textContent = FACES[S.face].atk; atkEl.classList.add('show'); S.state = 'tell'; S.st = 0; }
          else if (S.state === 'tell' && S.st > 0.5) { launch(S.face); S.state = 'attack'; S.st = 0; }
          else if (S.state === 'attack' && S.st > 2.1) { atkEl.classList.remove('show'); S.state = 'idle'; S.st = 0; S.posT = [0.5, 0.42]; }
        }
      }
      // cube motion
      for (let i = 0; i < 2; i++) { S.rot[i] += (S.rotT[i] - S.rot[i]) * Math.min(1, dt * 7); S.pos[i] += (S.posT[i] - S.pos[i]) * Math.min(1, dt * 4); }
      const bob = Math.sin(S.t * 2) * 8, wob = S.state === 'idle' ? Math.sin(S.t * 1.3) * 10 : 0;
      stage.style.left = S.pos[0] * W + 'px'; stage.style.top = S.pos[1] * H + bob + 'px';
      if (!cube.classList.contains('dead')) cube.style.transform = `rotateX(${S.rot[0] - 14}deg) rotateY(${S.rot[1] + wob}deg)`;
      else cube.style.transform = `rotateX(${S.rot[0] + S.t * 200}deg) rotateY(${S.rot[1] + S.t * 300}deg) scale(.2)`;

      const px = P.x * W, py = P.y * H, near = (x, y, r) => P.has && Math.hypot(px - x, py - y) < r;
      for (const h of S.hazards) {
        h.t += dt;
        if (h.k === 'bomb' && h.t > h.fuse && !h.done) {
          h.done = true; R.audio.boom();
          for (let i = 0; i < 18; i++) S.parts.push({ x: h.x * W, y: h.y * H, vx: (Math.random() - 0.5) * 500, vy: (Math.random() - 0.5) * 500, t: 0, life: 0.6, c: i % 2 ? '#ffcf2e' : '#ff5a1a', r: 5 });
          if (near(h.x * W, h.y * H, h.r * Math.min(W, H) * 1.6)) hurt();
        }
        if (h.k === 'laser' && h.t > h.warn && h.t < h.warn + h.dur) {
          const k = (h.t - h.warn) / h.dur, pos = h.dir > 0 ? k : 1 - k;
          if (P.has && (h.v ? Math.abs(px - pos * W) < 14 : Math.abs(py - (0.18 + pos * 0.8) * H) < 14)) hurt();
        }
        if (h.k === 'fire') { h.x += h.vx * dt; h.y += h.vy * dt; if (near(h.x * W, h.y * H, 16)) { hurt(); h.t = h.life; } }
        if (h.k === 'slam' && h.t > h.delay && !h.done) { h.done = true; S.posT = [h.x, Math.min(0.75, h.y)]; R.audio.boom(); S.hazards.push({ k: 'ring', x: h.x, y: h.y, t: 0, life: 1.4 }); S.hazards.push({ k: 'ring', x: h.x, y: h.y, t: -0.35, life: 1.4 }); }
        if (h.k === 'ring' && h.t > 0) { const r = h.t * 380; if (P.has && Math.abs(Math.hypot(px - h.x * W, py - h.y * H) - r) < 12) hurt(); }
        if (h.k === 'static' && h.t > h.warn && h.t < h.warn + h.dur) { if (P.has && px > h.x * W - h.w * W / 2 && px < h.x * W + h.w * W / 2 && py > h.y * H - h.h * H / 2 && py < h.y * H + h.h * H / 2) hurt(); }
      }
      S.hazards = S.hazards.filter((h) => !(h.k === 'bomb' && h.t > h.fuse + 0.3) && !(h.k === 'laser' && h.t > h.warn + h.dur) && !(h.k === 'fire' && h.t >= h.life) && !(h.k === 'slam' && h.done && h.t > h.delay + 0.2) && !(h.k === 'ring' && h.t > h.life) && !(h.k === 'static' && h.t > h.warn + h.dur));
      for (const m of S.minions) {
        m.t += dt; const dx = P.x - m.x, dy = P.y - m.y, d = Math.hypot(dx, dy) || 1, sp = 0.16;
        m.x += (dx / d) * sp * dt; m.y += (dy / d) * sp * dt * (W / H);
        if (near(m.x * W, m.y * H, 20)) { hurt(); m.hp = 0; }
        if (m.t > 6) m.hp = 0;
      }
      S.minions = S.minions.filter((m) => m.hp > 0);
      for (const p of S.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; }
      S.parts = S.parts.filter((p) => p.t < p.life);
      for (const p of S.pops) p.t += dt;
      S.pops = S.pops.filter((p) => p.t < 0.8);
    }
    arenaEl.addEventListener('pointerdown', (e) => {
      // kill a skull minion by tapping it
      const r = arenaEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (const m of S.minions) if (Math.hypot(m.x * W - x, m.y * H - y) < 26) { m.hp = 0; R.audio.hit(); R.addEssence(15); S.pops.push({ x, y, v: '+15◆', t: 0, c: '#7fe9ff' }); }
    });

    const skull = R.faceCanvas('hollow', 32);
    function draw() {
      g.clearRect(0, 0, W, H);
      // lava sea + glow
      const t = S.t;
      const lg = g.createLinearGradient(0, H * 0.55, 0, H); lg.addColorStop(0, 'rgba(255,90,20,0)'); lg.addColorStop(1, 'rgba(255,90,20,.35)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      // the round tiled island
      const ix = W / 2, iy = H * 0.74, rx = Math.min(W * 0.46, 440), ry = rx * 0.28;
      g.fillStyle = '#1a0e14'; g.beginPath(); g.ellipse(ix, iy + 18, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.beginPath(); g.ellipse(ix, iy, rx, ry, 0, 0, 7); g.clip();
      for (let y = -6; y < 6; y++) for (let x = -12; x < 12; x++) {
        const tx = ix + x * rx / 8, ty = iy + y * ry / 3.2, cracked = phase() >= 2 && ((x * 7 + y * 13) % 5 === 0);
        g.fillStyle = cracked ? (Math.sin(t * 6 + x) > 0 ? '#ff5a1a' : '#5a1a10') : (x + y) % 2 ? '#3a2630' : '#30202a';
        g.fillRect(tx, ty, rx / 8 - 2, ry / 3.2 - 2);
      }
      g.restore();
      // 8 pillars around the island
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2, x = ix + Math.cos(a) * rx * 0.86, y = iy + Math.sin(a) * ry * 0.86, h = 60 + (Math.sin(a) + 1) * 14;
        g.fillStyle = Math.sin(a) > 0 ? '#2e1e28' : '#24161e'; g.fillRect(x - 9, y - h, 18, h);
        g.fillStyle = '#4a3040'; g.fillRect(x - 11, y - h - 6, 22, 6);
        g.fillStyle = 'rgba(255,140,40,.7)'; g.fillRect(x - 2, y - h + 10, 4, 6);
      }
      // cube shadow
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(S.pos[0] * W, iy - 4, size * 0.45, size * 0.1, 0, 0, 7); g.fill();

      for (const h of S.hazards) {
        if (h.k === 'bomb' && h.t > 0) {
          const x = h.x * W, y = h.y * H, R0 = h.r * Math.min(W, H) * 1.6, k = Math.min(1, h.t / h.fuse);
          if (!h.done) {
            g.strokeStyle = 'rgba(255,60,40,.8)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.arc(x, y, R0, 0, 7); g.stroke(); g.setLineDash([]);
            g.fillStyle = `rgba(255,60,40,${0.1 + k * 0.25})`; g.beginPath(); g.arc(x, y, R0 * k, 0, 7); g.fill();
            g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = Math.sin(t * 30) > 0 ? '#ffcf2e' : '#ff3a1a'; g.fillRect(x - 2, y - 18, 4, 6);
          } else { g.fillStyle = `rgba(255,200,80,${0.6 - (h.t - h.fuse) * 2})`; g.beginPath(); g.arc(x, y, R0 * 1.1, 0, 7); g.fill(); }
        }
        if (h.k === 'laser') {
          const active = h.t > h.warn, k = active ? (h.t - h.warn) / h.dur : 0, pos = h.dir > 0 ? k : 1 - k;
          const draw1 = (a, w, c) => { g.fillStyle = c; g.globalAlpha = a; if (h.v) g.fillRect(pos * W - w / 2, 0, w, H); else g.fillRect(0, (0.18 + pos * 0.8) * H - w / 2, W, w); g.globalAlpha = 1; };
          if (!active) { g.globalAlpha = 0.5 + Math.sin(t * 40) * 0.3; g.fillStyle = '#ff2040'; if (h.v) g.fillRect((h.dir > 0 ? 0 : 1) * W - 2, 0, 4, H); else g.fillRect(0, (h.dir > 0 ? 0.18 : 0.98) * H - 2, W, 4); g.globalAlpha = 1; }
          else { draw1(0.25, 34, '#ff2040'); draw1(0.9, 8, '#ff5070'); draw1(1, 3, '#fff'); }
        }
        if (h.k === 'fire') { const x = h.x * W, y = h.y * H; const fg = g.createRadialGradient(x, y, 0, x, y, 16); fg.addColorStop(0, '#fff3a0'); fg.addColorStop(0.4, '#ff7a1a'); fg.addColorStop(1, 'rgba(255,40,10,0)'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); }
        if (h.k === 'slam' && !h.done) { g.strokeStyle = `rgba(255,50,50,${0.4 + Math.sin(t * 20) * 0.3})`; g.lineWidth = 3; g.beginPath(); g.arc(h.x * W, h.y * H, 40, 0, 7); g.stroke(); }
        if (h.k === 'ring' && h.t > 0) { g.strokeStyle = `rgba(255,120,60,${1 - h.t / h.life})`; g.lineWidth = 10; g.beginPath(); g.ellipse(h.x * W, h.y * H, h.t * 380, h.t * 380, 0, 0, 7); g.stroke(); }
        if (h.k === 'static' && h.t > 0) {
          const active = h.t > h.warn, x = h.x * W - h.w * W / 2, y = h.y * H - h.h * H / 2, w = h.w * W, hh = h.h * H;
          if (!active) { g.strokeStyle = 'rgba(127,233,255,.7)'; g.setLineDash([4, 4]); g.strokeRect(x, y, w, hh); g.setLineDash([]); }
          else for (let i = 0; i < 60; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(127,233,255,.8)' : 'rgba(255,60,200,.7)'; g.fillRect(x + Math.random() * w, y + Math.random() * hh, 6, 3); }
        }
      }
      for (const m of S.minions) { g.save(); g.translate(m.x * W, m.y * H + Math.sin(m.t * 8) * 4); g.rotate(Math.sin(m.t * 5) * 0.2); g.drawImage(skull, -16, -16, 32, 32); g.restore(); }
      for (const p of S.parts) { g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x, p.y, p.r, p.r); }
      g.globalAlpha = 1;
      g.font = '900 20px system-ui, sans-serif'; g.textAlign = 'center';
      for (const p of S.pops) { g.globalAlpha = 1 - p.t / 0.8; g.fillStyle = '#000'; g.fillText(p.v, p.x + 2, p.y - p.t * 60 + 2); g.fillStyle = p.c; g.fillText(p.v, p.x, p.y - p.t * 60); }
      g.globalAlpha = 1;
      // the player
      if (P.has && S.running) {
        const x = P.x * W, y = P.y * H, col = getComputedStyle(document.body).getPropertyValue('--hero').trim() || '#7fd0ff';
        if (S.inv > 0 && Math.sin(t * 40) > 0) g.globalAlpha = 0.3;
        const pg = g.createRadialGradient(x, y, 0, x, y, 22); pg.addColorStop(0, '#fff'); pg.addColorStop(0.3, col); pg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = pg; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.globalAlpha = 1;
      }
      if (S.freeze > 0) { g.fillStyle = 'rgba(190,240,255,.18)'; g.fillRect(0, 0, W, H); }
    }

    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (S.visible) { update(dt); draw(); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    new IntersectionObserver((es) => { S.visible = es[0].isIntersecting; if (S.visible) resize(); }, { threshold: 0.05 }).observe(arenaEl);
    drawHearts();
  };
})();
