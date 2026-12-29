// Tout le son est synthétisé : aucun fichier audio.
const Son = (() => {
  let ac, sfx, mus, rev, noise, zik;
  // les effets sont accordés sur la pièce en cours
  const penta = i => { const [b, N] = PIECES[piece()].gamme; return hz(b + N[i % 5] + 12 * Math.floor(i / 5)); };
  // Le contexte se monte en silence au chargement ; il ne démarre qu'au premier geste du joueur.
  let ouvert = false;
  const init = () => { ouvert = true; monte(); if (ac) ac.resume(); };
  const attend = () => Banque.reste ? setTimeout(attend, 100) : monte(); setTimeout(attend, 700);
  function monte() {
    if (ac) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (!ouvert) ac.suspend(); } catch { return; }
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(comp); mus.connect(comp);
    const L = ac.sampleRate * 3, b = ac.createBuffer(2, L, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3); }
    const cv = ac.createConvolver(); cv.buffer = b; rev = ac.createGain(); rev.gain.value = .35; rev.connect(cv); cv.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    volumes(); orchestre();
  }
  function volumes() { if (!ac) return; sfx.gain.setTargetAtTime(cfg.sons / 100, ac.currentTime, .03); mus.gain.setTargetAtTime(cfg.musique / 100 * .8, ac.currentTime, .3); rev.gain.setTargetAtTime(.35 * cfg.sons / 100, ac.currentTime, .1); }
  function souffle(f, q, dur, vol, when = 0) {
    if (!ac) return; const t = ac.currentTime + when, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(sfx); s.start(t, Math.random() * .1, dur + .02);
  }
  function ton(f, dur, vol, { type = 'sine', when = 0, to, wet = false, out } = {}) {
    if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out || sfx); if (wet) g.connect(rev); o.start(t); o.stop(t + dur + .05);
  }
  const cloche = (f, vol, when = 0, out) => { ton(f, 1.5, vol, { when, wet: !out, out }); ton(f * 2.76, .5, vol * .25, { when, out }); ton(f * 2, .9, vol * .3, { when, out }); };
  // Musique : une pièce par tapis, ou celle choisie dans les réglages.
  const piece = () => PIECES[cfg.morceau] ? cfg.morceau : PIECES[cfg.ciel] ? cfg.ciel : 'encre';
  const etat = () => J && S && S.phase !== 'compte' ? { p: Math.max(...S.g.map((_, j) => avance(j))), tendu: S.fermeur >= 0, finie: false } : { p: J?.finie ? 1 : .3, tendu: false, finie: !!J?.finie };
  function orchestre() {
    zik = Musique(ac, mus, etat); zik.lance(piece());
    setInterval(() => { if (ac.state === 'running' && cfg.musique > 0) zik.programme(ac.currentTime + .6); }, 150);
  }
  return {
    init, volumes, morceau: theme => zik && (theme || zik.id !== piece()) && zik.lance(piece(), { dans: .7, theme: theme ? 'A' : null }), get zik() { return zik; }, dort: v => ac && ouvert && (v ? ac.suspend() : ac.resume()),
    prise: () => souffle(2600, 1.2, .05, .22), pose: () => { souffle(900, .8, .08, .5); ton(130, .09, .22, { to: 70 }); },
    tire: () => souffle(1900, .7, .11, .34), donne: () => souffle(1500 + Math.random() * 900, .9, .05, .2),
    tourne: () => { souffle(3200, 1.5, .06, .28, .05); }, refus: () => { ton(150, .13, .16, { type: 'triangle', to: 105 }); },
    recycle: () => { for (let i = 0; i < 6; i++) souffle(1300 + i * 160, .8, .06, .22, i * .035); },
    // l'éclipse : trois cloches qui montent, un souffle grave, et une note tenue à la sortie de l'ombre
    eclipse: (v, moi) => { const k = moi ? 1 : .55, r = 12 - Math.max(0, v); ton(hz(38), 1.3, .26 * k, { to: hz(26), wet: true }); souffle(420, .6, .7, .3 * k); [0, 2, 4].forEach((n, i) => cloche(penta(n + (r >> 2)), .15 * k, .1 + i * .11)); if (moi) [7, 9, 12].forEach((n, i) => cloche(penta(n), .08, .52 + i * .07)); },
    ferme: () => { ton(hz(38), 2.6, .34, { wet: true }); ton(hz(45), 2.2, .16, { when: .02, wet: true }); cloche(penta(5), .16); cloche(penta(3), .14, .24); cloche(penta(0), .14, .48); },
    compte: j => cloche(penta(2 + j * 2), .11),
    defaite: () => { [7, 5, 3, 2, 0].forEach((n, i) => cloche(penta(n), .1, i * .19)); ton(penta(0) / 2, 2.4, .1, { when: .8, wet: true, type: 'triangle' }); },
    victoire: () => { const [r, th] = PIECES[piece()].gloire; if (zik) zik.lance(piece(), { dans: 3, theme: th }); [0, 2, 4, 5, 7, 9, 10, 12, 14].forEach((n, i) => cloche(penta(n), .13, i * .11)); [0, 7, 12, 16, 19].forEach(n => ton(hz(r + n), 5, .07, { type: 'triangle', when: 1, wet: true })); ton(55, 2.5, .4, { when: 1, to: 36 }); },
  };
})();
