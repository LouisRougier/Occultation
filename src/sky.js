// Le ciel : fond peint une fois, étoiles vivantes, et l'horloge de la manche. Chaque joueur y a son astre ; la lune
// avance vers le soleil à mesure que les cartes se retournent, et l'éclipse est totale quand quelqu'un termine.
const CIELS = {
  minuit: { nom: 'Minuit', haut: '#0a1430', bas: '#1d3f62', neb: ['#2f5fae', '#8a6a36', '#2a7480'] },
  lactee: { nom: 'Voie lactée', haut: '#130f2b', bas: '#33295f', neb: ['#7d6fd8', '#d39a6a', '#4a5fc0'] },
  polaire: { nom: 'Nuit polaire', haut: '#071a20', bas: '#17474d', neb: ['#4fc79a', '#6f6bd0', '#2b8aa0'], voile: 1 },
  noir: { nom: 'Soleil noir', haut: '#150d12', bas: '#512519', neb: ['#d9772e', '#7a2f2a', '#c9923f'] },
  sables: { nom: 'Sables bleus', haut: '#14233d', bas: '#80573f', neb: ['#c98a4a', '#3f6a8f', '#d0a07a'] },
};
const TEINTES = ['#ffd873', '#c3a8ff', '#ff8f7a', '#7fe0ef']; // toi, puis les adversaires
const Ciel = (() => {
  const cv = document.getElementById('ciel'), x = cv.getContext('2d');
  let W, H, D, fond, stars = [], prog = [], vis = [0, 0, 0, 0], ferme = false, actif = -1, lune = 0, tot = 0, file = null, next = 6, flash = 0;
  function peins(c, w, h, id, seed = 11) {
    const P = CIELS[id], r = Engine.rng(seed), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, P.haut); g.addColorStop(1, P.bas); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'screen';
    // la nébuleuse suit une diagonale, comme une voie lactée
    for (let i = 0; i < 70; i++) {
      const u = r(), px = w * (u * 1.2 - .1), py = h * (.95 - u * .8 + (r() - .5) * .42), R = Math.min(w, h) * (.08 + r() * .3), q = c.createRadialGradient(px, py, 0, px, py, R);
      q.addColorStop(0, P.neb[i % 3] + '24'); q.addColorStop(1, P.neb[i % 3] + '00'); c.fillStyle = q; c.fillRect(px - R, py - R, 2 * R, 2 * R);
    }
    if (P.voile) for (let k = 0; k < 3; k++) for (let i = 0; i < w; i += Math.max(2, w / 240)) { const y = h * (.18 + k * .12) + Math.sin(i / w * 7 + k * 2) * h * .07, l = h * (.24 + .1 * Math.sin(i / w * 23 + k)); const q = c.createLinearGradient(0, y - l, 0, y); q.addColorStop(0, '#35b98a00'); q.addColorStop(1, k % 2 ? '#2b8aa026' : '#4fd6a02c'); c.fillStyle = q; c.fillRect(i, y - l, Math.max(2, w / 240) + 1, l); }
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < w * h / 1500; i++) { c.globalAlpha = .15 + r() * .5; c.fillStyle = '#fff'; c.fillRect(r() * w, r() * h, 1, 1); } c.globalAlpha = 1;
  }
  function taille() {
    D = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
    fond = document.createElement('canvas'); fond.width = cv.width; fond.height = cv.height; peins(fond.getContext('2d'), cv.width, cv.height, cfg.ciel);
    const r = Engine.rng(3); stars = Array.from({ length: 130 }, () => ({ x: r() * W, y: r() * H, r: .5 + r() * 1.3, p: r() * 7, v: .5 + r() * 1.6 }));
  }
  function dessine(t, dt) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(fond, 0, 0); x.setTransform(D, 0, 0, D, 0, 0);
    const calme = cfg.calme;
    for (const s of stars) { x.globalAlpha = calme ? .6 : .35 + .6 * Math.abs(Math.sin(t * s.v * .6 + s.p)); x.fillStyle = '#fff8e6'; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    // horloge de la manche
    tot += ((ferme ? 1 : 0) - tot) * Math.min(1, dt * 1.5);
    if (tot > .01) { x.globalAlpha = tot * .42; x.fillStyle = '#04060f'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    const A = M.astre;
    if (A && prog.length) {
      const R = A.r, s = R * .25, rot = calme ? 0 : t * .012; x.save(); x.translate(A.x, A.y); x.strokeStyle = '#e6bd68'; x.lineWidth = 1;
      x.globalAlpha = .32; for (const k of [1, 1.06]) { x.beginPath(); x.arc(0, 0, R * k, 0, 7); x.stroke(); }
      x.save(); x.rotate(rot); for (let i = 0; i < 72; i++) { x.rotate(Math.PI / 36); x.beginPath(); x.moveTo(R, 0); x.lineTo(R * (i % 6 ? 1.025 : 1.06), 0); x.stroke(); } x.restore();
      lune += ((ferme ? 1 : Math.max(...prog) * .82) - lune) * Math.min(1, dt * 1.6);
      const pulse = calme ? 1 : 1 + .03 * Math.sin(t * 2.1), h = x.createRadialGradient(0, 0, s * .8, 0, 0, s * (2.1 + tot * .9) * pulse);
      h.addColorStop(0, `rgba(255,226,150,${.6 + tot * .35})`); h.addColorStop(1, 'rgba(255,190,90,0)'); x.globalAlpha = 1; x.fillStyle = h; x.beginPath(); x.arc(0, 0, s * 3.1, 0, 7); x.fill();
      x.save(); x.rotate(-rot * 2); x.fillStyle = tot > .5 ? '#fff3d0' : '#f0b654'; x.globalAlpha = .8; for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); const l = s * ((i % 2 ? 1.42 : 1.24) + tot * (i % 3 ? .35 : .8)); x.beginPath(); x.moveTo(s * 1.04, -s * .05); x.lineTo(l, 0); x.lineTo(s * 1.04, s * .05); x.fill(); } x.restore();
      x.globalAlpha = 1; x.fillStyle = '#ffdf94'; x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(0, 0, s * 1.02, 0, 7); x.clip(); x.fillStyle = '#0a1024'; x.beginPath(); x.arc((1 - lune) * s * 2.05, -(1 - lune) * s * .5, s * .985, 0, 7); x.fill(); x.restore();
      prog.forEach((p, i) => {
        vis[i] += (p - vis[i]) * Math.min(1, dt * 1.8); const r = R * (.48 + i * .14), a = -Math.PI / 2 + vis[i] * 6.283, C = TEINTES[i], on = i === actif;
        x.globalAlpha = .22; x.strokeStyle = '#f3e6c8'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
        x.globalAlpha = on ? .95 : .6; x.strokeStyle = C; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r, -Math.PI / 2, a); x.stroke();
        const px = Math.cos(a) * r, py = Math.sin(a) * r, k = R * (on ? .05 : .038) * (on && !calme ? 1 + .12 * Math.sin(t * 4) : 1), g = x.createRadialGradient(px, py, 0, px, py, k * 3.4); g.addColorStop(0, C + 'aa'); g.addColorStop(1, C + '00');
        x.globalAlpha = on ? 1 : .55; x.fillStyle = g; x.beginPath(); x.arc(px, py, k * 3.4, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = C; x.beginPath(); x.arc(px, py, k, 0, 7); x.fill();
        x.fillStyle = 'rgba(12,20,40,.4)'; x.beginPath(); x.arc(px, py, k, a - 1.57, a + 1.57); x.fill();
      });
      x.restore();
    }
    // étoiles filantes
    if (!calme) {
      next -= dt; if (next < 0) { next = 7 + Math.random() * 12; file = { x: Math.random() * W * .8 + W * .2, y: Math.random() * H * .35, l: 1 }; }
      if (file) { file.l -= dt * 1.1; file.x -= dt * 620; file.y += dt * 260; if (file.l <= 0) file = null; else { const g = x.createLinearGradient(file.x, file.y, file.x + 150, file.y - 63); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.globalAlpha = file.l; x.strokeStyle = g; x.lineWidth = 2; x.beginPath(); x.moveTo(file.x, file.y); x.lineTo(file.x + 150, file.y - 63); x.stroke(); x.globalAlpha = 1; } }
    }
    if (flash > .01) { x.globalAlpha = flash * .55; x.fillStyle = '#ffe9b8'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; flash *= Math.exp(-dt * 2.4); }
  }
  return { taille, dessine, peins, etat: (p, f, a) => { if (p.length !== prog.length) vis = [0, 0, 0, 0]; prog = p; ferme = f; actif = a; }, eclair: () => { if (!cfg.calme) flash = 1; } };
})();

// Particules au-dessus des cartes.
const Fx = (() => {
  const cv = document.getElementById('fx'), x = cv.getContext('2d'); let P = [], O = [], sale = false;
  const taille = () => { cv.width = innerWidth; cv.height = innerHeight; };
  const motifs = {}; // une étoile prédessinée par couleur
  const etoile = c => motifs[c] ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 32; const y = k.getContext('2d'); y.translate(16, 16); y.fillStyle = c; y.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.4 : 16; y.lineTo(Math.cos(i * .7854) * r, Math.sin(i * .7854) * r); } y.fill(); return k; })();
  const gerbe = (px, py, col, n = 22, v = 240) => { if (cfg.calme) n = Math.ceil(n / 5); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = v * (.25 + Math.random()); P.push({ x: px, y: py, u: Math.cos(a) * s, v: Math.sin(a) * s - 50, l: 1, d: 1 + Math.random() * 1.1, r: 2 + Math.random() * 5, c: col, t: Math.random() * 3 }); } };
  const onde = (px, py, col, r = 120) => { if (!cfg.calme) O.push({ x: px, y: py, c: col, r, l: 1 }); };
  const trainee = (px, py, col) => P.push({ x: px + Math.random() * 8 - 4, y: py + Math.random() * 8 - 4, u: Math.random() * 30 - 15, v: Math.random() * 30 - 5, l: 1, d: 1.6, r: 2 + Math.random() * 3.5, c: col, t: Math.random() * 3 });
  function dessine(dt) {
    if (!P.length && !O.length) { if (sale) { x.clearRect(0, 0, cv.width, cv.height); sale = false; } return; }
    sale = true; x.clearRect(0, 0, cv.width, cv.height);
    for (const o of O) { o.l -= dt * 2.1; if (o.l <= 0) continue; x.globalAlpha = o.l * .8; x.strokeStyle = o.c; x.lineWidth = 1 + o.l * 4; x.beginPath(); x.arc(o.x, o.y, o.r * (1 - o.l * o.l * .8), 0, 7); x.stroke(); }
    for (const p of P) {
      p.l -= dt * p.d; if (p.l <= 0) continue; p.v += 260 * dt; p.u *= 1 - dt * 1.4; p.v *= 1 - dt * 1.4; p.x += p.u * dt; p.y += p.v * dt; p.t += dt * 4;
      const k = p.r * p.l * 1.5 / 16, a = Math.cos(p.t) * k, b = Math.sin(p.t) * k; x.globalAlpha = Math.min(1, p.l * 1.6); x.setTransform(a, b, -b, a, p.x, p.y); x.drawImage(etoile(p.c), -16, -16);
    }
    x.setTransform(1, 0, 0, 1, 0, 0); P = P.filter(p => p.l > 0); O = O.filter(o => o.l > 0); x.globalAlpha = 1;
  }
  return { taille, gerbe, onde, trainee, dessine };
})();
