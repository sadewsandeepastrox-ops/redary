/* REDARY site — The Descent. Ties the gate, worlds, portals, relics, heroes and HUD together. */
(function () {
  const R = (window.R = window.R || {});
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  R.state = { essence: 0, relics: 0, relicColor: null, revives: 1, bossWins: 0, hero: null };

  // ---------- the game's face art, shaded the way the game shades it ----------
  R.faceCanvas = function (id, N = 64) {
    const a = document.createElement('canvas'); a.width = a.height = 32;
    const ag = a.getContext('2d');
    window.REDARY_FACES[id]((x, y, w, h, c) => { ag.fillStyle = c; ag.fillRect(x, y, w, h); });
    if (N === 32) return a;
    const art = ag.getImageData(0, 0, 32, 32).data;
    const c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), d = img.data, s = N / 32;
    const at = (x, y) => (Math.min(31, Math.max(0, Math.floor(y / s))) * 32 + Math.min(31, Math.max(0, Math.floor(x / s)))) * 4;
    const lum = (i) => (art[i] * 0.3 + art[i + 1] * 0.59 + art[i + 2] * 0.11) / 255;
    let seed = 1234567 + id.length * 99991;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const si = at(x, y), o = (y * N + x) * 4;
      let k = 0.93 + rnd() * 0.1;
      const e = Math.min(x, y, N - 1 - x, N - 1 - y);
      if (e === 0) k *= 0.6; else if (e === 1) k *= 0.8; else if (e <= 3) k *= x < 4 || y < 4 ? 1.1 : 0.9;
      if (lum(si) > 0.25) for (const [dx, dy] of [[s, 0], [-s, 0], [0, s], [0, -s]]) if (lum(at(x + dx, y + dy)) < 0.12) { k *= 0.72; break; }
      k *= 1 - (Math.hypot(x - N * 0.34, y - N * 0.28) / N) * 0.22;
      d[o] = Math.min(255, art[si] * k); d[o + 1] = Math.min(255, art[si + 1] * k); d[o + 2] = Math.min(255, art[si + 2] * k); d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  };

  // ---------- content (from the game) ----------
  const FOE = {
    grinbomb: ['Grinbomb', 'Grins wider and wider… then explodes.'],
    smirker: ['Smirker', 'Lobs bombs with a smug little smirk.'],
    sobber: ['Sobber', 'Cries acid. Every tear burns.'],
    ragehead: ['Ragehead', 'Steams, snarls, then charges straight at you.'],
    hollow: ['Hollow Laugh', 'A floating skull that summons biting Mini Skulls.'],
    sandgrin: ['Sandgrin', 'Burrows under the sand and bursts up beneath you.'],
    clownmare: ['Clownmare', 'Blinding confetti grenades, then a backflip away.'],
    hothead: ['Hot Head', 'Leaves a trail of fire and bursts with heat.'],
    devil: ['Devil Smile', 'Fireball volleys, served with a smile.'],
    mimic: ['Mimic', 'Looks like a chest. Bites. Drops real loot.'],
    frostbite: ['Frostbite', 'Freezing breath that slows you to a crawl.'],
    nerdlock: ['Nerdlock', 'Laser sight, homing shots. Never miscalculates.'],
    shades: ['Shades', 'Charges, locks on with a flash, fires a beam.'],
    zany: ['Zany', 'Teleports behind you and stabs.'],
    smugshield: ['Smugshield', 'Blocks frontal hits and shields its friends.'],
    stinker: ['Stinker', 'A poison aura and drifting clouds of gas.'],
    invader: ['Pixel Invader', 'Hovers and fires fans of bullets.'],
    rocketbot: ['Rocketbot', 'Homing rockets. A lot of them.'],
    moai: ['Moai Mauler', 'Leap, slam, shockwave ring. Jump it.'],
    glitch: ['Glitchface', 'Blinks around; its static zones jam your dodge.'],
  };
  const LEVELS = [
    { tag: 'Too cheerful. Something is grinning back.', facts: ['🌲 Oak forests', '🦋 Butterflies', '🌼 Pollen on the wind', '🏰 Ruins & a forge camp'], foes: ['grinbomb', 'smirker', 'sobber', 'ragehead'], relic: { name: 'Emberfang', c: '#ff7a2a', type: 'sword', desc: 'Sets enemies on fire.' }, icon: '🌲' },
    { tag: 'The sand remembers every tear.', facts: ['🌵 Cactus fields', '💨 Sandstorms', '🏛 Desert temples'], foes: ['hollow', 'sandgrin', 'clownmare', 'hothead', 'devil', 'mimic'], relic: { name: 'Venom Fang', c: '#8cff4a', type: 'sword', desc: 'Long reach. Poisons everything it touches.' }, icon: '🏜️' },
    { tag: 'Cold faces. Colder hearts.', facts: ['🌲 Snowy pines', '❄ Falling snow', '💎 Crystal ore'], foes: ['frostbite', 'nerdlock', 'shades', 'zany', 'smugshield'], relic: { name: 'Frost Reaper', c: '#bff4ff', type: 'sword', desc: 'Wide sweeps that freeze and slow.' }, icon: '❄️' },
    { tag: 'Pretty mushrooms. Ugly smiles.', facts: ['🍄 Giant mushrooms', '☣ Toxic pools', '✨ Glowing spores'], foes: ['stinker', 'invader', 'rocketbot', 'moai'], relic: { name: 'Thunder Maul', c: '#7ad8ff', type: 'hammer', desc: 'Lightning jumps between enemies.' }, icon: '🍄' },
    { tag: 'Where every face comes home.', facts: ['🔥 Lava seas', '🌑 Void ore', '🗿 Ember spires'], foes: ['glitch', 'devil', 'shades', 'moai'], relic: { name: 'Void Blade', c: '#b44cff', type: 'sword', desc: 'Huge damage. Steals life.' }, icon: '🔥' },
  ];
  const COST = [60, 120, 200, 300, 420], ORB = [15, 25, 40, 55, 75];
  const HEROES = [
    { id: 'aric', name: 'Aric', title: 'the Vanguard', c: '#7fd0ff', icon: '⚡', skill: 'Rally Rush', desc: 'Sprint at double speed and shrug off slows.' },
    { id: 'nyx', name: 'Nyx', title: 'the Shade', c: '#c06bff', icon: '🌀', skill: 'Shadow Blink', desc: 'Teleport where you look, hurting what you land on.' },
    { id: 'skye', name: 'Skye', title: 'the Windrider', c: '#bff8ff', icon: '🪽', skill: 'Skyward', desc: 'Fly for 7 s. Hold jump to climb, let go to glide.' },
    { id: 'bram', name: 'Bram', title: 'the Earthbreaker', c: '#ffa040', icon: '💥', skill: 'Quake Slam', desc: 'Leap and smash the ground. Heavy knockback.' },
    { id: 'lyra', name: 'Lyra', title: 'the Lifebinder', c: '#9dff9d', icon: '✚', skill: 'Renewal', desc: 'Heal half your health and clear slows.' },
    { id: 'kael', name: 'Kael', title: 'the Stormcaller', c: '#ffe85a', icon: '🌩', skill: 'Chain Lightning', desc: 'Lightning leaps between up to 6 enemies.' },
    { id: 'freya', name: 'Freya', title: 'the Frostguard', c: '#9ff0ff', icon: '❄', skill: 'Frost Nova', desc: 'Freeze every nearby enemy solid for 3 s.' },
    { id: 'orin', name: 'Orin', title: 'the Timekeeper', c: '#ffd23f', icon: '⏳', skill: 'Time Warp', desc: 'Slow every enemy and projectile to a crawl.' },
  ];
  const DANGER = [['ready', 'READY'], ['risky', 'RISKY'], ['very', 'VERY DANGEROUS'], ['impossible', 'ALMOST IMPOSSIBLE']];

  // ---------- toast ----------
  let toastT = 0;
  R.toast = function (msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); };

  // ---------- essence ----------
  R.addEssence = function (n) {
    R.state.essence = Math.max(0, Math.round(R.state.essence + n));
    const p = $('.pill.essence'); $('#ess').textContent = R.state.essence;
    if (n > 0) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  };

  // ---------- relic art ----------
  function drawRelic(cv, r, bind, t) {
    const g = cv.getContext('2d'), S = cv.width; g.clearRect(0, 0, S, S);
    g.save(); g.translate(S / 2, S / 2 + Math.sin(t * 2) * 4); g.rotate(-0.6);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.45); glow.addColorStop(0, r.c + (bind < 1 ? '55' : '99')); glow.addColorStop(1, r.c + '00');
    g.fillStyle = glow; g.fillRect(-S, -S, S * 2, S * 2);
    g.fillStyle = '#2a1a14'; g.fillRect(-5, S * 0.12, 10, S * 0.26);                          // handle
    g.fillStyle = '#ffd23f'; g.fillRect(-S * 0.14, S * 0.1, S * 0.28, 8);                       // guard
    g.fillStyle = r.c; g.shadowColor = r.c; g.shadowBlur = 20;
    if (r.type === 'hammer') { g.fillRect(-S * 0.18, -S * 0.32, S * 0.36, S * 0.22); g.fillStyle = '#2a1a14'; g.fillRect(-4, -S * 0.1, 8, S * 0.22); }
    else { g.beginPath(); g.moveTo(-9, S * 0.1); g.lineTo(-9, -S * 0.28); g.lineTo(0, -S * 0.4); g.lineTo(9, -S * 0.28); g.lineTo(9, S * 0.1); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-2, -S * 0.3, 3, S * 0.38); }
    g.restore();
    // vines (fade as you pour)
    if (bind > 0) {
      g.save(); g.globalAlpha = bind; g.strokeStyle = '#4fc94a'; g.lineCap = 'round'; g.shadowColor = '#3fff7a'; g.shadowBlur = 8;
      for (let i = 0; i < 4; i++) {
        g.lineWidth = 6 - i; g.beginPath();
        for (let k = 0; k <= 20; k++) { const u = k / 20, x = S * (0.15 + u * 0.7), y = S * (0.25 + i * 0.16) + Math.sin(u * 9 + i * 2 + t) * 10; k ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      g.restore();
    }
  }

  // ---------- build the descent (levels + portals) ----------
  function buildDescent() {
    const host = $('#descent');
    LEVELS.forEach((L, i) => {
      const T = R.THEMES[i];
      const sec = document.createElement('section');
      sec.className = 'scene level-scene'; sec.id = 'level-' + (i + 1); sec.dataset.world = i;
      sec.innerHTML = `
        <div class="wrap">
          <header class="level-head">
            <span class="lv">LEVEL ${i + 1}</span>
            <h2>${T.name}</h2>
            <p>“${L.tag}”</p>
            <div class="level-facts">${L.facts.map((f) => `<span>${f}</span>`).join('')}</div>
          </header>
          <div class="foes">${L.foes.map((id) => `<article class="foe tablet" data-foe="${id}"><div class="face"></div><h3>${FOE[id][0]}</h3><p>${FOE[id][1]}</p></article>`).join('')}</div>
          <div class="shrine tablet" style="--rc:${L.relic.c}" data-level="${i}">
            <div class="relic-art"><canvas width="300" height="300"></canvas></div>
            <div>
              <p class="k">RELIC SHRINE · ${L.relic.type.toUpperCase()}</p>
              <h3>${L.relic.name}</h3>
              <p>${L.relic.desc} Bound in vines. Pour in Essence to free it.</p>
              <p class="owned">✦ FREED · ${L.relic.name.toUpperCase()} IS YOURS</p>
            </div>
            <button class="hold-btn pour" type="button"><span class="fill"></span>HOLD TO FREE · ${COST[i]} ◆</button>
          </div>
        </div>`;
      host.appendChild(sec);
      $$('.foe', sec).forEach((el) => $('.face', el).appendChild(R.faceCanvas(el.dataset.foe, 64)));
      // essence orbs scattered through the level
      for (let k = 0; k < 6; k++) {
        const o = document.createElement('button');
        o.className = 'orb'; o.type = 'button'; o.setAttribute('aria-label', `Essence orb, +${ORB[i]}`);
        o.style.left = 6 + Math.random() * 88 + '%'; o.style.top = 6 + Math.random() * 88 + '%'; o.style.animationDelay = -Math.random() * 3 + 's';
        o.dataset.v = ORB[i];
        sec.appendChild(o);
      }
      // the black hole that leads on
      const to = i + 1, P = document.createElement('section');
      P.className = 'scene portal-scene'; P.dataset.from = i; P.dataset.to = to; P.id = 'portal-' + (i + 1);
      P.innerHTML = `<div class="portal-sticky"><div class="portal-card tablet">
          <p class="k">🌀 BLACK HOLE · ${to < 5 ? 'TO LEVEL ' + (to + 1) : 'TO THE OMEGA ARENA'}</p>
          <h3>${to < 5 ? 'Fall into ' + R.THEMES[to].name : 'The final black hole'}</h3>
          <p>${to < 5 ? 'Keep scrolling to be sucked in. Your level, gear and Essence come with you; enemies hit 2.3× harder.' : 'Something with six faces is waiting below.'}</p>
          <span class="danger" data-target="${to}"></span>
        </div></div>`;
      host.appendChild(P);
    });
  }

  function updateDanger() {
    $$('.danger').forEach((d) => {
      const to = +d.dataset.target, idx = Math.max(0, Math.min(3, to - 1 - R.state.relics + (to === 5 ? 1 : 0)));
      d.className = 'danger ' + DANGER[idx][0]; d.textContent = 'DANGER FOR YOUR GEAR: ' + DANGER[idx][1];
    });
  }

  // ---------- worlds (background) ----------
  const world = $('#world'), wg = world.getContext('2d'), warp = $('#warp'), vg = warp.getContext('2d'), fxc = $('#fx'), fg = fxc.getContext('2d');
  let W = 0, H = 0, dpr = 1, seed = (Math.random() * 99999) | 0, worlds = [], cur = 0, prev = -1, fade = 0;
  const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, px: -100, py: -100 };
  const debris = Array.from({ length: 18 }, () => ({ a: Math.random() * 7, s: 0.3 + Math.random() * 0.8, r: 0.3 + Math.random() * 0.7, z: 4 + Math.random() * 9 }));

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, W > 900 ? 1.25 : 1.5);
    W = innerWidth; H = innerHeight;
    for (const c of [world, warp, fxc]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
    worlds = [];
  }
  function getWorld(i) { return worlds[i] || (worlds[i] = R.buildWorld(R.THEMES[i], seed * 7 + i * 1013, W, H)); }
  function setSeed(s) { seed = s; worlds = []; $('#seed').textContent = String(seed).padStart(5, '0'); }
  let rT = 0;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(size, 150); });
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; mouse.px = e.clientX; mouse.py = e.clientY; });

  // which world is under the viewer, and how close is a black hole
  let sections = [], vortexC = 0;
  function readScroll() {
    const mid = innerHeight / 2;
    let w = cur, c = 0;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        if (s.dataset.from !== undefined) {
          const p = (mid - r.top) / r.height;
          w = p < 0.5 ? +s.dataset.from : +s.dataset.to;
          c = Math.max(0, Math.min(1, (1 - Math.abs(p - 0.5) * 2) * 1.15));
          $('.portal-card', s).style.opacity = Math.max(0, 1 - Math.max(0, c - 0.55) * 3);
        } else w = +s.dataset.world;
        break;
      }
    }
    vortexC = c;
    if (w !== cur) {
      if (c < 0.85) { prev = cur; fade = 1; }      // a jump without the vortex: cross-fade
      cur = w; R.audio.world(w); updateCompass();
      if (c >= 0.85) R.audio.whoosh();
    }
    R.audio.drone(c);
    const doc = document.documentElement, prog = doc.scrollTop / Math.max(1, doc.scrollHeight - innerHeight);
    $('.compass .track i').style.width = prog * 100 + '%';
  }

  function updateCompass() {
    $$('.compass button').forEach((b, i) => { b.classList.toggle('here', i === cur); if (i <= cur) b.classList.add('seen'); });
  }

  // ---------- fx layer (gate burst, skills, trails, lightning) ----------
  const FX = { parts: [], bolts: [], lines: 0, slow: 0 };
  R.burst = function (x, y, col, n = 30, sp = 400) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = Math.random() * sp; FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.6 + Math.random() * 0.6, c: col, r: 2 + Math.random() * 3, g: 300 }); } };
  function drawFx(dt) {
    fg.clearRect(0, 0, W, H);
    if (R.state.hero && mouse.px > 0 && Math.random() < 0.6) FX.parts.push({ x: mouse.px, y: mouse.py, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, t: 0, life: 0.6, c: R.state.hero.c, r: 2, g: 0 });
    fg.globalCompositeOperation = 'lighter';
    for (const p of FX.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; fg.globalAlpha = Math.max(0, 1 - p.t / p.life); fg.fillStyle = p.c; fg.beginPath(); fg.arc(p.x, p.y, p.r, 0, 7); fg.fill(); }
    FX.parts = FX.parts.filter((p) => p.t < p.life);
    for (const b of FX.bolts) {
      b.t += dt; fg.globalAlpha = Math.max(0, 1 - b.t / 0.5); fg.strokeStyle = b.c; fg.lineWidth = 3; fg.shadowColor = b.c; fg.shadowBlur = 16; fg.beginPath();
      fg.moveTo(b.x1, b.y1); for (let k = 1; k < 8; k++) { const u = k / 8; fg.lineTo(b.x1 + (b.x2 - b.x1) * u + (Math.random() - 0.5) * 30, b.y1 + (b.y2 - b.y1) * u + (Math.random() - 0.5) * 30); } fg.lineTo(b.x2, b.y2); fg.stroke(); fg.shadowBlur = 0;
    }
    FX.bolts = FX.bolts.filter((b) => b.t < 0.5);
    if (FX.lines > 0) { FX.lines -= dt; fg.strokeStyle = R.state.hero ? R.state.hero.c : '#fff'; for (let i = 0; i < 30; i++) { fg.globalAlpha = 0.3 * Math.min(1, FX.lines); const y = Math.random() * H, x = Math.random() * W; fg.lineWidth = 2; fg.beginPath(); fg.moveTo(x, y); fg.lineTo(x - 120, y); fg.stroke(); } }
    fg.globalAlpha = 1; fg.globalCompositeOperation = 'source-over';
  }

  // ---------- main loop ----------
  let last = performance.now(), t0 = last;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    readScroll();
    const slow = FX.slow > 0 ? 0.25 : 1; if (FX.slow > 0) FX.slow -= dt;
    const doc = document.documentElement, k = (doc.scrollTop % innerHeight) / innerHeight;
    R.drawWorld(wg, getWorld(cur), t, mouse.sx, mouse.sy, reduce ? 0 : k, slow);
    if (fade > 0 && prev >= 0) { fade -= dt * 1.6; wg.globalAlpha = Math.max(0, fade); R.drawWorld(wg, getWorld(prev), t, mouse.sx, mouse.sy, 0, slow); wg.globalAlpha = 1; }
    R.drawVortex(vg, W, H, t, reduce ? Math.min(vortexC, 0.6) : vortexC, debris);
    drawFx(dt);
    // shrines
    $$('.shrine').forEach((s) => { if (s._vis) drawRelic($('canvas', s), LEVELS[+s.dataset.level].relic, s._bind ?? 1, t); });
    requestAnimationFrame(frame);
  }

  // ---------- gate: hold to pour Essence into the bound emblem ----------
  function gate() {
    const G = $('#gate'), btn = $('#gate-hold'), ring = $('#gate .ring'), ess = $('#gate-ess'), img = $('#gate img');
    const LEN = 2 * Math.PI * 47; ring.style.strokeDasharray = LEN + ' 2000'; ring.style.strokeDashoffset = LEN;
    $$('#gate .vine').forEach((v) => { const l = v.getTotalLength(); v.style.strokeDasharray = l; v.style.strokeDashoffset = 0; });
    let k = 0, holding = false, done = false, raf = 0, lastT = 0;
    let soundPick = false;
    $$('#gate [data-sound]').forEach((b) => b.addEventListener('click', () => { soundPick = b.dataset.sound === 'on'; $$('#gate [data-sound]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
    function tick(now) {
      const dt = Math.min(0.3, (now - lastT) / 1000); lastT = now;
      k = Math.max(0, Math.min(1, k + (holding ? dt / 1.5 : -dt * 1.2)));
      ring.style.strokeDashoffset = LEN * (1 - k);
      $('.fill', btn).style.width = k * 100 + '%';
      ess.textContent = Math.round(k * 300) + ' / 300 ◆';
      img.style.filter = `saturate(${0.25 + k * 0.75}) brightness(${0.55 + k * 0.5}) drop-shadow(0 0 ${k * 30}px #b44cff)`;
      R.audio.pour(holding, k);
      if (k >= 1 && !done) return free();
      if (holding || k > 0) raf = requestAnimationFrame(tick); else raf = 0;
    }
    function start(e) { if (done) return; e && e.preventDefault(); if (soundPick && !R.audio.on) setSound(true); holding = true; btn.classList.add('pouring'); if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); } }
    function stop() { holding = false; btn.classList.remove('pouring'); }
    function free() {
      done = true; holding = false; raf = 0; R.audio.pour(false); R.audio.free();
      G.classList.add('freed'); img.style.filter = '';
      const r = img.getBoundingClientRect();
      R.burst(r.left + r.width / 2, r.top + r.height / 2, '#b44cff', 70, 700); R.burst(r.left + r.width / 2, r.top + r.height / 2, '#7fe9ff', 50, 500);
      R.addEssence(0);
      setTimeout(enter, 900);
    }
    function enter() { G.classList.add('gone'); document.body.classList.remove('locked'); document.body.classList.add('entered'); setTimeout(() => G.remove(), 1000); R.toast('Seed ' + $('#seed').textContent + ': a brand-new world grew for you.'); }
    btn.addEventListener('pointerdown', start); addEventListener('pointerup', stop); addEventListener('pointercancel', stop); btn.addEventListener('pointerleave', stop);
    addEventListener('keydown', (e) => { if (!done && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !e.repeat) start(e); });
    addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') stop(); });
    $('#gate-skip').addEventListener('click', () => { if (soundPick) setSound(true); done = true; enter(); });
  }

  function setSound(on) { R.audio.setOn(on); $('#sound-btn').textContent = on ? '🔊' : '🔇'; $('#sound-btn').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); }

  // ---------- relic shrines: hold to pour ----------
  function shrines() {
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.target._vis = e.isIntersecting)));
    $$('.shrine').forEach((s) => {
      io.observe(s); s._bind = 1;
      const i = +s.dataset.level, btn = $('.pour', s), L = LEVELS[i];
      let poured = 0, holding = false, lt = 0, warned = false;
      function tick(now) {
        const dt = Math.min(0.3, (now - lt) / 1000); lt = now;
        if (!holding || s.classList.contains('freed')) return;
        const rate = COST[i] / 1.8;
        let step = rate * dt;
        if (R.state.essence > 0) { const take = Math.min(step, R.state.essence); R.state.essence -= take; $('#ess').textContent = Math.round(R.state.essence); }
        else { step *= 0.3; if (!warned) { warned = true; R.toast('Out of Essence ◆. Grab the glowing orbs to pour faster.'); } }
        poured += step;
        const k = Math.min(1, poured / COST[i]); s._bind = 1 - k; $('.fill', btn).style.width = k * 100 + '%';
        R.audio.pour(true, k);
        if (k >= 1) {
          s.classList.add('freed'); R.audio.pour(false); R.audio.free();
          R.state.relics++; R.state.relicColor = L.relic.c; updateDanger();
          const r = $('canvas', s).getBoundingClientRect(); R.burst(r.left + r.width / 2, r.top + r.height / 2, L.relic.c, 60, 500);
          R.toast(`✦ ${L.relic.name} freed! Your strikes on the OMEGA FACE hit harder.`);
          R.addEssence(0);
          return;
        }
        requestAnimationFrame(tick);
      }
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); holding = true; btn.classList.add('pouring'); lt = performance.now(); requestAnimationFrame(tick); });
      const stop = () => { if (holding) { holding = false; btn.classList.remove('pouring'); R.audio.pour(false); } };
      btn.addEventListener('pointerup', stop); btn.addEventListener('pointerleave', stop); btn.addEventListener('pointercancel', stop);
      btn.addEventListener('keydown', (e) => { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); holding = true; btn.classList.add('pouring'); lt = performance.now(); requestAnimationFrame(tick); } });
      btn.addEventListener('keyup', stop);
    });
  }

  // ---------- orbs ----------
  function orbs() {
    document.addEventListener('pointerover', (e) => { if (e.target.classList && e.target.classList.contains('orb') && e.pointerType === 'mouse') take(e.target); });
    document.addEventListener('click', (e) => { if (e.target.classList && e.target.classList.contains('orb')) take(e.target); });
    function take(o) {
      if (o.classList.contains('taken')) return;
      o.classList.add('taken'); const v = +o.dataset.v; R.addEssence(v); R.audio.ping();
      const r = o.getBoundingClientRect(); R.burst(r.left + 15, r.top + 15, '#7fe9ff', 14, 160);
      setTimeout(() => o.remove(), 500);
    }
    R.takeVisibleOrbs = () => $$('.orb').forEach((o) => { const r = o.getBoundingClientRect(); if (r.top > 0 && r.bottom < innerHeight) take(o); });
  }

  // ---------- enemies react ----------
  function foes() {
    let lastG = 0;
    $$('.foe').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `perspective(600px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 18}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 18}deg)`; });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
      el.addEventListener('pointerenter', () => { const n = performance.now(); if (n - lastG > 500) { lastG = n; R.audio.giggle(0.7 + Math.random() * 0.8); } });
      el.addEventListener('click', (e) => { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); R.audio.hit(); R.burst(e.clientX, e.clientY, '#ff4d6d', 12, 250); });
    });
  }

  // ---------- heroes & skills ----------
  let cdUntil = 0;
  function heroes() {
    const host = $('#hero-grid');
    host.innerHTML = HEROES.map((h) => `<button class="hero-card" type="button" aria-pressed="false" data-hero="${h.id}" style="--hc:${h.c}"><span class="sig">${h.icon}</span><span><b>${h.name}</b><em>${h.title}</em></span><small><b style="display:inline;color:${h.c}">${h.skill}:</b> ${h.desc}</small></button>`).join('');
    $$('.hero-card', host).forEach((b) => b.addEventListener('click', () => {
      const h = HEROES.find((x) => x.id === b.dataset.hero);
      R.state.hero = h; document.body.style.setProperty('--hero', h.c); document.body.classList.add('has-hero');
      $$('.hero-card', host).forEach((x) => x.setAttribute('aria-pressed', x === b));
      $('#skill-btn .ico').textContent = h.icon; $('#skill-btn small').textContent = h.skill.toUpperCase() + ' · Q';
      const r = b.getBoundingClientRect(); R.burst(r.left + 30, r.top + 30, h.c, 30, 300); R.audio.skill();
      R.toast(`${h.name} ${h.title} joins the descent. Press Q or tap ${h.icon} to use ${h.skill}.`);
    }));
    $('#skill-btn').addEventListener('click', useSkill);
    addEventListener('keydown', (e) => { if (e.code === 'KeyQ' && !e.repeat && R.state.hero) useSkill(); });
    (function cd() { const left = Math.max(0, cdUntil - performance.now()); $('#skill-btn .cd').style.setProperty('--cd', (left / 8000) * 100 + '%'); requestAnimationFrame(cd); })();
  }
  function visibleFoes() { return $$('.foe').map((f) => f.getBoundingClientRect()).filter((r) => r.bottom > 0 && r.top < innerHeight); }
  function useSkill() {
    const h = R.state.hero; if (!h) return;
    if (performance.now() < cdUntil) { R.toast(`${h.skill} is recharging…`); return; }
    cdUntil = performance.now() + 8000; R.audio.skill();
    const fight = R.bossActive && R.bossActive();
    const cx = innerWidth / 2, cy = innerHeight / 2;
    switch (h.id) {
      case 'aric': FX.lines = 2.5; if (fight) R.bossRush(5); R.toast('Rally Rush!' + (fight ? ' Double damage for 5 s.' : '')); break;
      case 'nyx': {
        R.burst(mouse.px > 0 ? mouse.px : cx, mouse.py > 0 ? mouse.py : cy, h.c, 40, 400);
        if (fight) { R.bossDamage(8); break; }
        const next = sections.find((s) => s.getBoundingClientRect().top > 10);
        if (next) next.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        break;
      }
      case 'skye': for (let i = 0; i < 40; i++) FX.parts.push({ x: Math.random() * innerWidth, y: innerHeight + 10, vx: (Math.random() - 0.5) * 60, vy: -200 - Math.random() * 300, t: 0, life: 2, c: '#ffffff', r: 3, g: 0 }); R.takeVisibleOrbs(); R.toast('Skyward! You swoop up every Essence orb in sight.'); break;
      case 'bram': document.body.classList.remove('fx-shake'); void document.body.offsetWidth; document.body.classList.add('fx-shake'); setTimeout(() => document.body.classList.remove('fx-shake'), 520); R.audio.boom(); $$('.foe').forEach((f) => { f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); }); if (fight) R.bossDamage(10); break;
      case 'lyra': for (let i = 0; i < 50; i++) FX.parts.push({ x: Math.random() * innerWidth, y: innerHeight * (0.5 + Math.random() * 0.5), vx: 0, vy: -60 - Math.random() * 80, t: 0, life: 1.6, c: h.c, r: 3, g: 0 }); if (fight) { R.bossHeal(2); R.toast('Renewal: +2 hearts.'); } break;
      case 'kael': {
        const pts = visibleFoes().slice(0, 6).map((r) => [r.left + r.width / 2, r.top + 50]);
        const cube = $('.cube'); if (fight && cube) { const r = cube.getBoundingClientRect(); pts.unshift([r.left + r.width / 2, r.top + r.height / 2]); R.bossDamage(12); }
        const from = [mouse.px > 0 ? mouse.px : cx, mouse.py > 0 ? mouse.py : cy];
        [from, ...pts].forEach((p, i, a) => { if (i) FX.bolts.push({ x1: a[i - 1][0], y1: a[i - 1][1], x2: p[0], y2: p[1], t: 0, c: h.c }); });
        $$('.foe').forEach((f) => { f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); });
        if (pts.length === 0) R.toast('Chain Lightning needs enemies nearby.');
        break;
      }
      case 'freya': $('#frost').classList.add('on'); setTimeout(() => $('#frost').classList.remove('on'), 3000); if (fight) { R.bossFreeze(3); R.toast('Frost Nova: OMEGA FACE is frozen for 3 s!'); } break;
      case 'orin': FX.slow = 6; if (fight) { R.bossSlow(6); R.toast('Time Warp: everything slows to a crawl.'); } else R.toast('Time Warp: the world slows down.'); break;
    }
  }

  // ---------- init ----------
  addEventListener('DOMContentLoaded', () => {
    buildDescent(); updateDanger();
    sections = $$('[data-world], [data-from]');
    size(); setSeed(seed);
    $('#reroll').addEventListener('click', () => { setSeed((Math.random() * 99999) | 0); prev = -1; R.audio.whoosh(); R.toast('New seed. Every world just regrew.'); });
    $('#sound-btn').addEventListener('click', () => setSound(!R.audio.on));
    $$('.compass button').forEach((b, i) => b.addEventListener('click', () => $(i < 5 ? '#level-' + (i + 1) : '#arena').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })));
    updateCompass();
    gate(); shrines(); orbs(); foes(); heroes();
    R.Boss($('#arena'));
    requestAnimationFrame(frame);
  });
})();
