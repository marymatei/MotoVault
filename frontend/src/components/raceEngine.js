// The Grand Prix game: everything that is drawn on the canvas and the rules of the race.
// Game.jsx only shows the numbers and the buttons; this file does the rest.

export function createRace(canvas, frame, ui) {
  // "self" keeps the values the page shows; every change is sent to Game.jsx through ui()
  var self = {
    state: { hud: { speed: 50, dist: 0, score: 0, lives: 3 }, gstate: "idle", best: 0, total: 0, newBest: false, cd: 3, fs: false },
    setState: function (o) {
      Object.assign(this.state, o);
      ui(o);
    },
  };
  var host = {};

  // ---------- the game ----------
  var gc = canvas, gx = gc.getContext('2d');
  var GW = 800, GH = 420, HZ = 128, ROAD_TOP = 70, ROAD_BOTTOM = 700, PLAYER_P = 0.86, SCALE = 1;
  // HD: the canvas gets as many pixels as the screen shows; the drawing keeps its 420 units of height
  function fit() {
    var r = gc.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    GW = Math.max(600, Math.round(GH * r.width / r.height));
    gc.width = Math.round(r.width * dpr); gc.height = Math.round(r.height * dpr);
    SCALE = gc.height / GH;
  }
  fit();
  host.gro = new ResizeObserver(fit); host.gro.observe(gc);
  var OBST = ['oil', 'cone', 'hole'], BONUS = [{ k: 'fuel', pts: 25 }, { k: 'helmet', pts: 15 }, { k: 'star', pts: 30 }];
  var G = self.G = { state: 'idle', lane: 0, target: 0, items: [], pops: [], road: 0, score: 0, dist: 0, speed: 50, lives: 3, spawn: 0, inv: 0, shake: 0, flash: 0, t: 0 };
  var best;
  try { best = +localStorage.getItem('motovault_best') || 0; } catch { best = 0; }
  self.setState({ best: best });
  function roadW(p) { return ROAD_TOP + (ROAD_BOTTOM - ROAD_TOP) * p; }
  function pOfZ(z) { return 4 / (4 + z); }
  function C(dark) {
    return dark
      ? { sky1: '#0d0908', sky2: '#2a1512', glow: 'rgba(158,42,32,.35)', hill: '#1a110f', g1: '#120d0c', g2: '#16100e', r1: '#2b2422', r2: '#302826', kerbA: '#9E2A20', kerbB: '#EDE3D1', dash: 'rgba(237,227,209,.55)' }
      : { sky1: '#e9dccb', sky2: '#f4ede1', glow: 'rgba(158,42,32,.18)', hill: '#d9cbb6', g1: '#cdbfa8', g2: '#d4c6b0', r1: '#3a3230', r2: '#423936', kerbA: '#8E2A22', kerbB: '#FBF7F0', dash: 'rgba(251,247,240,.6)' };
  }
  function star(c, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); }
  function sprite(kind, x, y, s, t) {
    gx.save(); gx.translate(x, y); gx.scale(s, s);
    if (kind === 'oil') {
      gx.fillStyle = 'rgba(0,0,0,.85)'; gx.beginPath(); gx.ellipse(0, -4, 30, 9, 0, 0, 6.283); gx.fill();
      gx.strokeStyle = 'rgba(160,140,220,.35)'; gx.lineWidth = 2; gx.beginPath(); gx.ellipse(-6, -6, 14, 3, 0, 3.4, 5.9); gx.stroke();
    } else if (kind === 'hole') {
      gx.fillStyle = '#4a403c'; gx.beginPath(); gx.ellipse(0, -5, 28, 10, 0, 0, 6.283); gx.fill();
      gx.fillStyle = '#0b0807'; gx.beginPath(); gx.ellipse(0, -4, 22, 7, 0, 0, 6.283); gx.fill();
    } else if (kind === 'cone') {
      gx.fillStyle = 'rgba(0,0,0,.35)'; gx.beginPath(); gx.ellipse(0, 0, 20, 5, 0, 0, 6.283); gx.fill();
      gx.fillStyle = '#2b2422'; gx.fillRect(-17, -6, 34, 6);
      gx.fillStyle = '#E2762E'; gx.beginPath(); gx.moveTo(-12, -6); gx.lineTo(-3, -44); gx.lineTo(3, -44); gx.lineTo(12, -6); gx.closePath(); gx.fill();
      gx.fillStyle = '#F6ECDC'; gx.beginPath(); gx.moveTo(-8.5, -20); gx.lineTo(-6, -30); gx.lineTo(6, -30); gx.lineTo(8.5, -20); gx.closePath(); gx.fill();
    } else {
      var bob = Math.sin(t * 5) * 3;
      gx.translate(0, -26 + bob);
      gx.strokeStyle = 'rgba(246,236,220,.55)'; gx.lineWidth = 2; gx.beginPath(); gx.arc(0, 0, 22, 0, 6.283); gx.stroke();
      if (kind === 'fuel') {
        gx.fillStyle = '#B23226'; gx.beginPath(); gx.roundRect(-11, -13, 22, 27, 3); gx.fill();
        gx.fillStyle = '#B23226'; gx.fillRect(-11, -18, 9, 6);
        gx.strokeStyle = '#F6ECDC'; gx.lineWidth = 2.2; gx.beginPath(); gx.moveTo(-6, -6); gx.lineTo(6, 8); gx.moveTo(6, -6); gx.lineTo(-6, 8); gx.stroke();
      } else if (kind === 'helmet') {
        gx.fillStyle = '#EDE3D1'; gx.beginPath(); gx.arc(0, 0, 13, 0, 6.283); gx.fill();
        gx.fillStyle = '#1c1513'; gx.beginPath(); gx.roundRect(-10, -3, 20, 8, 3); gx.fill();
        gx.fillStyle = '#9E2A20'; gx.fillRect(-1.5, -13, 3, 9);
      } else {
        gx.fillStyle = '#F6ECDC'; star(gx, 14); gx.fill();
        gx.strokeStyle = '#9E2A20'; gx.lineWidth = 2; star(gx, 14); gx.stroke();
      }
    }
    gx.restore();
  }
  function bike(x, y, lean, blink) {
    if (blink) return;
    gx.save(); gx.translate(x, y); gx.rotate(lean); gx.lineCap = 'round'; gx.lineJoin = 'round';
    gx.fillStyle = 'rgba(0,0,0,.42)'; gx.beginPath(); gx.ellipse(0, 1, 30, 6.5, 0, 0, 6.283); gx.fill();
    // rear tyre
    var tyre = gx.createLinearGradient(-9, 0, 9, 0); tyre.addColorStop(0, '#060505'); tyre.addColorStop(0.5, '#2c2624'); tyre.addColorStop(1, '#060505');
    gx.fillStyle = tyre; gx.beginPath(); gx.roundRect(-8.5, -32, 17, 33, 7); gx.fill();
    // mudguard
    gx.fillStyle = '#1d1817'; gx.beginPath(); gx.moveTo(-11, -30); gx.quadraticCurveTo(0, -36, 11, -30); gx.lineTo(9, -38); gx.lineTo(-9, -38); gx.closePath(); gx.fill();
    // handlebar, a little wider than the shoulders
    gx.strokeStyle = '#2a2321'; gx.lineWidth = 2.4; gx.beginPath(); gx.moveTo(-30, -76); gx.lineTo(30, -76); gx.stroke();
    gx.strokeStyle = '#2a2321'; gx.lineWidth = 1.4; gx.beginPath(); gx.moveTo(-26, -77); gx.lineTo(-29, -86); gx.moveTo(26, -77); gx.lineTo(29, -86); gx.stroke();
    gx.fillStyle = '#141010'; gx.beginPath(); gx.ellipse(-30, -88, 5, 3, -0.15, 0, 6.283); gx.fill(); gx.beginPath(); gx.ellipse(30, -88, 5, 3, 0.15, 0, 6.283); gx.fill();
    // fairing seen past the rider
    var fair = gx.createLinearGradient(-20, 0, 20, 0); fair.addColorStop(0, '#5e1712'); fair.addColorStop(0.5, '#9E2A20'); fair.addColorStop(1, '#5e1712');
    gx.fillStyle = fair; gx.beginPath(); gx.moveTo(-17, -46); gx.quadraticCurveTo(-21, -60, -15, -72); gx.lineTo(15, -72); gx.quadraticCurveTo(21, -60, 17, -46); gx.closePath(); gx.fill();
    // legs close to the bike, boots on the pegs next to the wheel
    gx.strokeStyle = '#1b1615'; gx.lineWidth = 7.5;
    gx.beginPath(); gx.moveTo(-8, -64); gx.lineTo(-15, -55); gx.lineTo(-13, -42); gx.stroke();
    gx.beginPath(); gx.moveTo(8, -64); gx.lineTo(15, -55); gx.lineTo(13, -42); gx.stroke();
    gx.fillStyle = '#0c0a09'; gx.beginPath(); gx.roundRect(-17, -44, 8, 7, 2); gx.fill(); gx.beginPath(); gx.roundRect(9, -44, 8, 7, 2); gx.fill();
    // seat cowl with a wide LED tail light and the number plate
    var tail = gx.createLinearGradient(0, -62, 0, -40); tail.addColorStop(0, '#b23226'); tail.addColorStop(1, '#6e1a1f');
    gx.fillStyle = tail; gx.beginPath(); gx.moveTo(-11, -40); gx.lineTo(11, -40); gx.lineTo(8, -62); gx.lineTo(-8, -62); gx.closePath(); gx.fill();
    gx.fillStyle = '#ff4433'; gx.shadowColor = '#ff2a1a'; gx.shadowBlur = 12; gx.beginPath(); gx.roundRect(-8, -50, 16, 4, 2); gx.fill(); gx.shadowBlur = 0;
    gx.fillStyle = '#efe6d6'; gx.fillRect(-5, -40, 10, 4);
    // back: the rider sits low, crouched over the tank
    var back = gx.createLinearGradient(-18, 0, 18, 0); back.addColorStop(0, '#100c0b'); back.addColorStop(0.5, '#2c2422'); back.addColorStop(1, '#100c0b');
    gx.fillStyle = back; gx.beginPath(); gx.moveTo(-10, -61); gx.quadraticCurveTo(-18, -72, -17, -86); gx.quadraticCurveTo(0, -92, 17, -86); gx.quadraticCurveTo(18, -72, 10, -61); gx.closePath(); gx.fill();
    gx.fillStyle = '#9E2A20'; gx.beginPath(); gx.roundRect(-3, -87, 6, 22, 3); gx.fill();
    // arms forward to the grips, elbows slightly out
    gx.strokeStyle = '#191413'; gx.lineWidth = 6;
    gx.beginPath(); gx.moveTo(-15, -84); gx.lineTo(-24, -80); gx.lineTo(-28, -76); gx.stroke();
    gx.beginPath(); gx.moveTo(15, -84); gx.lineTo(24, -80); gx.lineTo(28, -76); gx.stroke();
    gx.fillStyle = '#0c0a09'; gx.beginPath(); gx.arc(-28, -76, 3.3, 0, 6.283); gx.fill(); gx.beginPath(); gx.arc(28, -76, 3.3, 0, 6.283); gx.fill();
    // helmet
    var hel = gx.createRadialGradient(-4, -99, 1, 0, -94, 13); hel.addColorStop(0, '#5a4f4a'); hel.addColorStop(0.55, '#1a1514'); hel.addColorStop(1, '#0a0807');
    gx.fillStyle = hel; gx.beginPath(); gx.ellipse(0, -95, 10, 10.5, 0, 0, 6.283); gx.fill();
    gx.fillStyle = '#EDE3D1'; gx.beginPath(); gx.roundRect(-1.3, -105, 2.6, 18, 1.3); gx.fill();
    gx.restore();
  }
  function pop(text, x, y, good) { G.pops.push({ text: text, x: x, y: y, life: 1, good: good }); }
  function hud(force) {
    var now = performance.now();
    if (!force && now - (self.lastHud || 0) < 150) return;
    self.lastHud = now;
    var h = { speed: Math.round(G.speed), dist: Math.round(G.dist), score: G.score, lives: G.lives }, o = self.state.hud;
    if (force || h.speed !== o.speed || h.dist !== o.dist || h.score !== o.score || h.lives !== o.lives || self.state.gstate !== G.state)
      self.setState({ hud: h, gstate: G.state });
  }
  var RUN_KEY = 'motovault_run';
  function save() {
    if (G.state !== 'playing' && G.state !== 'paused' && G.state !== 'countdown') return;
    var keep = { lane: G.target, items: G.items, score: G.score, dist: G.dist, speed: G.speed, lives: G.lives, run: G.run, spawn: G.spawn };
    try { sessionStorage.setItem(RUN_KEY, JSON.stringify(keep)); } catch { self.memRun = keep; }
  }
  function forget() { try { sessionStorage.removeItem(RUN_KEY); } catch { /* nothing saved */ } self.memRun = null; }
  function countdown() { G.state = 'countdown'; G.cd = 3; self.setState({ cd: 3 }); hud(true); }
  self.startGame = function () {
    Object.assign(G, { lane: 0, laneV: 0, target: 0, run: 0, items: [], pops: [], score: 0, dist: 0, speed: 50, lives: 3, spawn: 0, inv: 0, shake: 0, flash: 0 });
    self.setState({ newBest: false }); countdown(); save();
  };
  self.pauseGame = function () { if (G.state === 'playing' || G.state === 'countdown') { G.state = 'paused'; save(); hud(true); } };
  self.resumeGame = function () { if (G.state === 'paused') countdown(); };
  self.stopGame = function () { Object.assign(G, { state: 'idle', items: [], pops: [], lane: 0, target: 0, laneV: 0, score: 0, dist: 0, speed: 50, lives: 3, run: 0 }); forget(); hud(true); };
  self.saveRun = save;
  // a race left unfinished comes back paused, exactly where it was
  var saved;
  try { saved = JSON.parse(sessionStorage.getItem(RUN_KEY) || 'null'); } catch { saved = self.memRun || null; }
  if (saved) {
    Object.assign(G, saved, { state: 'paused', lane: saved.lane, target: saved.lane, laneV: 0, pops: [], inv: 0, shake: 0, flash: 0 });
    hud(true);
  }
  host.onHide = function () { if (document.hidden) self.pauseGame(); };
  document.addEventListener('visibilitychange', host.onHide);
  host.onFs = function () { self.setState({ fs: document.fullscreenElement === frame }); };
  document.addEventListener('fullscreenchange', host.onFs);
  function crash() {
    G.state = 'over'; forget();
    var total = G.score + Math.round(G.dist), cur = self.state.best || 0;
    if (total > cur) { try { localStorage.setItem('motovault_best', String(total)); } catch { self.memBest = total; } self.setState({ best: total, newBest: true }); }
    self.setState({ total: total }); hud(true);
  }
  host.onKey = function (e) {
    var k = e.key;
    if (k === ' ' || k === 'p' || k === 'P') {
      if (G.state === 'playing') { e.preventDefault(); self.pauseGame(); return; }
      if (G.state === 'paused') { e.preventDefault(); self.resumeGame(); return; }
    }
    if (G.state === 'playing' && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'A' || k === 'd' || k === 'D')) {
      e.preventDefault();
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') G.target = Math.max(-1, G.target - 1);
      else G.target = Math.min(1, G.target + 1);
    }
  };
  window.addEventListener('keydown', host.onKey);
  host.onTap = function (e) { if (G.state !== 'playing') return; var b = gc.getBoundingClientRect(); if (e.clientX - b.left < b.width / 2) G.target = Math.max(-1, G.target - 1); else G.target = Math.min(1, G.target + 1); };
  gc.addEventListener('pointerdown', host.onTap);
  var last = performance.now();
  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
    if (G.state === 'countdown') {
      G.cd -= dt;
      var shown = Math.max(1, Math.ceil(G.cd));
      if (G.cd <= 0) { G.state = 'playing'; hud(true); } else if (shown !== self.state.cd) self.setState({ cd: shown });
    }
    var dark = document.documentElement.dataset.theme !== 'light', c = C(dark), playing = G.state === 'playing';
    if (playing) {
      // smooth lane change: a spring, no jumps
      var acc = (G.target - G.lane) * 160 - G.laneV * 24;
      G.laneV += acc * dt; G.lane += G.laneV * dt;
      // speed grows with time: about 160 km/h after one minute, close to 230 later
      G.run += dt;
      G.speed = 50 + 180 * (1 - Math.exp(-G.run / 65));
      G.dist += G.speed / 3.6 * dt * 3;
      G.spawn -= dt;
      if (G.spawn <= 0) {
        var bad = Math.random() < 0.55, b2 = BONUS[Math.floor(Math.random() * 3)];
        G.items.push({ lane: Math.floor(Math.random() * 3) - 1, z: 60, bad: bad, kind: bad ? OBST[Math.floor(Math.random() * 3)] : b2.k, pts: bad ? 0 : b2.pts });
        G.spawn = Math.max(0.5, 1.3 - G.speed * 0.0034) * (0.85 + Math.random() * 0.3);
      }
      G.inv = Math.max(0, G.inv - dt);
    }
    var v = playing ? (4 + G.speed * 0.08) * 2 : 0;
    G.road += v * dt;
    G.shake = Math.max(0, G.shake - dt * 2); G.flash = Math.max(0, G.flash - dt * 2.5);

    gx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    gx.save();
    if (G.shake > 0) gx.translate((Math.random() - .5) * 14 * G.shake, (Math.random() - .5) * 10 * G.shake);
    var sky = gx.createLinearGradient(0, 0, 0, HZ); sky.addColorStop(0, c.sky1); sky.addColorStop(1, c.sky2);
    gx.fillStyle = sky; gx.fillRect(-20, -20, GW + 40, HZ + 20);
    var glow = gx.createRadialGradient(GW / 2, HZ, 0, GW / 2, HZ, 260); glow.addColorStop(0, c.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
    gx.fillStyle = glow; gx.fillRect(0, 0, GW, HZ);
    gx.fillStyle = c.hill; gx.beginPath(); gx.moveTo(-20, HZ);
    for (var hx = -20; hx <= GW + 20; hx += 20) gx.lineTo(hx, HZ - 14 - Math.sin(hx * 0.013 + 1.7) * 10 - Math.sin(hx * 0.031) * 5);
    gx.lineTo(GW + 20, HZ); gx.closePath(); gx.fill();
    var SEG = 2, base = Math.floor(G.road / SEG), frac = G.road - base * SEG, cx = GW / 2;
    function Y(z) { return HZ + (GH - HZ) * pOfZ(z); }
    function HW(z) { return roadW(pOfZ(z)) / 2; }
    function quad(xa, xb, ya, xc, xd, yb) { gx.beginPath(); gx.moveTo(xa, ya); gx.lineTo(xb, ya); gx.lineTo(xd, yb); gx.lineTo(xc, yb); gx.closePath(); gx.fill(); }
    // first the whole ground, road and kerbs in one piece, so there are no lines between the stripes
    var yF = Y(180), hF = HW(180), yN = Y(-3.5), hN = HW(-3.5);
    gx.fillStyle = c.g2; gx.fillRect(-20, HZ, GW + 40, GH - HZ + 20);
    gx.fillStyle = c.kerbB; quad(cx - hF * 1.07 - 1, cx + hF * 1.07 + 1, yF, cx - hN * 1.07 - 1, cx + hN * 1.07 + 1, yN);
    gx.fillStyle = c.r2; quad(cx - hF, cx + hF, yF, cx - hN, cx + hN, yN);
    // then every second stripe on top
    for (var n = 90; n >= 0; n--) {
      if ((n + base) % 2 !== 0) continue;
      var z0 = Math.max(n * SEG - frac, -3.5), z1 = n * SEG - frac + SEG;
      if (z1 < -3.5) continue;
      var y0 = Y(z1), y1 = Y(z0), h0 = HW(z1), h1 = HW(z0), k0 = h0 * 0.07 + 1, k1 = h1 * 0.07 + 1;
      gx.fillStyle = c.g1; gx.fillRect(-20, y0, cx - h0 - k0 + 20, y1 - y0); gx.fillRect(cx + h0 + k0, y0, GW, y1 - y0);
      gx.fillStyle = c.g1; quad(cx - h0 - k0 - 30, cx - h0 - k0, y0, cx - h1 - k1 - 30, cx - h1 - k1, y1);
      gx.fillStyle = c.g1; quad(cx + h0 + k0, cx + h0 + k0 + 30, y0, cx + h1 + k1, cx + h1 + k1 + 30, y1);
      gx.fillStyle = c.r1; quad(cx - h0, cx + h0, y0, cx - h1, cx + h1, y1);
      gx.fillStyle = c.kerbA; quad(cx - h0 - k0, cx - h0, y0, cx - h1 - k1, cx - h1, y1); quad(cx + h0, cx + h0 + k0, y0, cx + h1, cx + h1 + k1, y1);
      gx.fillStyle = c.dash; var d0 = h0 * 0.012 + 0.4, d1 = h1 * 0.012 + 0.4;
      quad(cx - h0 / 3 - d0, cx - h0 / 3 + d0, y0, cx - h1 / 3 - d1, cx - h1 / 3 + d1, y1);
      quad(cx + h0 / 3 - d0, cx + h0 / 3 + d0, y0, cx + h1 / 3 - d1, cx + h1 / 3 + d1, y1);
    }
    if (playing && G.speed > 120) {
      gx.strokeStyle = dark ? 'rgba(237,227,209,.12)' : 'rgba(30,23,20,.10)'; gx.lineWidth = 2;
      for (var s = 0; s < 6; s++) { var sy = HZ + ((G.t * 900 + s * 57) % (GH - HZ)), side = s % 2 ? 1 : -1; gx.beginPath(); var sx = GW / 2 + side * (Math.max(360, GW * 0.44) + s * 8); gx.moveTo(sx, sy); gx.lineTo(sx + side * 40, sy + 30); gx.stroke(); }
    }
    G.items.sort(function (a, b) { return b.z - a.z; });
    for (var i = G.items.length - 1; i >= 0; i--) {
      var it = G.items[i];
      it.z -= v * dt;
      var ip = pOfZ(it.z), iy = HZ + (GH - HZ) * ip, ix = GW / 2 + it.lane * roadW(ip) / 3;
      if (playing && !it.done && it.z < 1.2 && it.z > -0.2 && Math.abs(G.lane - it.lane) < 0.45) {
        it.done = true;
        if (it.bad) {
          if (G.inv <= 0) { G.lives--; G.inv = 1.2; G.shake = 1; G.flash = 1; pop('−1', ix, iy - 40, false); if (G.lives <= 0) crash(); }
        } else { G.score += it.pts; pop('+' + it.pts, ix, iy - 50, true); }
      }
      if (it.z < -3 || (it.done && !it.bad)) { G.items.splice(i, 1); continue; }
      sprite(it.kind, ix, iy, Math.max(0.15, ip * 1.7), G.t);
    }
    var py = HZ + (GH - HZ) * PLAYER_P, px = GW / 2 + G.lane * roadW(PLAYER_P) / 3;
    bike(px, py + 8, Math.max(-0.35, Math.min(0.35, G.laneV * 0.09)), G.inv > 0 && Math.floor(G.t * 14) % 2 === 0);
    for (var j = G.pops.length - 1; j >= 0; j--) {
      var pp = G.pops[j]; pp.life -= dt * 1.4; pp.y -= dt * 40;
      if (pp.life <= 0) { G.pops.splice(j, 1); continue; }
      gx.globalAlpha = pp.life; gx.font = '600 22px "IBM Plex Mono", monospace'; gx.textAlign = 'center';
      gx.fillStyle = pp.good ? '#F6ECDC' : '#ff5a4a'; gx.fillText(pp.text, pp.x, pp.y); gx.globalAlpha = 1;
    }
    gx.restore();
    if (G.flash > 0) { gx.fillStyle = 'rgba(158,42,32,' + G.flash * 0.35 + ')'; gx.fillRect(0, 0, GW, GH); }
    if (playing) hud(false);
    host.raf = requestAnimationFrame(tick);
  }
  host.raf = requestAnimationFrame(tick);

  return {
    start: function () { self.startGame(); },
    pause: function () { self.pauseGame(); },
    resume: function () { self.resumeGame(); },
    stop: function () { self.stopGame(); },
    // when the page is left: the race is paused and saved, everything stops
    destroy: function () {
      self.pauseGame();
      cancelAnimationFrame(host.raf);
      if (host.gro) host.gro.disconnect();
      window.removeEventListener("keydown", host.onKey);
      gc.removeEventListener("pointerdown", host.onTap);
      document.removeEventListener("visibilitychange", host.onHide);
      document.removeEventListener("fullscreenchange", host.onFs);
    },
  };
}