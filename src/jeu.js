const E = Engine, plateau = $('#plateau');
let S = null;            // état de la manche (moteur)
let J = null;            // la partie : format, niv, figs, jour, seed, manche, scores, comptee, finie, classe, bilan
let M = {};              // mesures de la table
let occupe = true, tour = 0, provis = new Map(), curseur = -1, survol = null, prise = null;
const val = id => E.VAL[id], MOI = 0;
// vitesse 3 : réservée aux tests
const dort = ms => new Promise(r => setTimeout(r, ms)), pas = ms => dort(ms * [1.7, 1, .5, .04][cfg.vitesse] * (cfg.calme ? .8 : 1));
const nomNiv = k => k === 'j' ? 'Défi du jour' : E.NIVEAUX[k].nom;
const nom = j => j === MOI ? 'Toi' : E.FIGURES[J.figs[j - 1]].nom;
const pts = n => `${Art.num(n)} point${Math.abs(n) > 1 ? 's' : ''}`;

/* ---------- cartes à l'écran : x, y désignent le centre ---------- */
const cartes = E.VAL.map((_, id) => {
  const el = document.createElement('div'); el.className = 'carte'; el.dataset.c = id; el.innerHTML = '<img alt="" draggable="false"><img alt="" draggable="false">'; el.style.display = 'none'; plateau.append(el);
  return { id, el, r: el.children[0], v: el.children[1], x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, a: -1, ta: -1, s: 1, ts: 1, bs: 1, rz: 0, tr: 0, z: 0, k: 190, vole: false, att: 0, prop: null, vu: null, cache: true };
});
const place = (cl, html = '') => { const e = document.createElement('div'); e.className = 'place ' + cl; e.innerHTML = html; plateau.prepend(e); return e; };
const P = { pile: place('pile', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"><path d="M19 8a8 8 0 1 0 1 5M20 4v5h-5"/></svg>'), def: place('def'), g: [0, 1, 2, 3].map(j => Array.from({ length: 12 }, () => place('case', '<svg viewBox="-12 -12 24 24"><circle r="5.500" fill="none" stroke="currentColor"/><path d="' + Art.rays(12, 7, 10.5, .1) + '" fill="currentColor"/></svg>'))) };
const cadre = place('cadre'), plaques = [1, 2, 3].map(() => { const e = document.createElement('div'); e.className = 'plaque'; plateau.append(e); return e; });
const totaux = [0, 1, 2, 3].map(() => { const e = document.createElement('div'); e.className = 'total'; plateau.append(e); return e; });

// Les SVG deviennent des images fixes à la taille affichée : bien plus léger pour la carte graphique.
let lot = 0, retaille = 0; const faces = {};
async function habille() {
  const l = ++lot, d = Math.min(devicePixelRatio || 1, 2), w = Math.round(M.cw * d * 1.06), h = Math.round(M.ch * d * 1.06);
  const pose = (k, u) => { faces[k] = u; for (const c of cartes) if (k === 'dos') c.v.src = u; else if (val(c.id) === k) c.r.src = u; };
  const fige = async src => { const i = new Image(); i.src = src; await i.decode(); const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); return k.toDataURL(); };
  const src = { dos: Art.back(cfg.dos) }; for (let v = -2; v <= 12; v++) src[v] = Art.face(v);
  for (const k of ['dos', ...Array.from({ length: 15 }, (_, i) => i - 2)]) { if (!faces[k]) pose(k, src[k]); try { const u = await fige(src[k]); if (l !== lot) return; pose(k, u); } catch { } }
}
function mesure() {
  const W = innerWidth, H = innerHeight, haut = 66, n = J ? J.figs.length : 2, dispo = H - haut - 18;
  let ho = dispo * (n === 1 ? .118 : .102), go = ho * .07, bo = 3 * ho + 2 * go, entre = Math.max(18, dispo * .04);
  let ch = (dispo - bo - entre) / 3.12, cw = ch / 1.5, g = ch * .06;
  const max = W * .4; if (4 * cw + 3 * g > max) { const k = max / (4 * cw + 3 * g); cw *= k; ch *= k; g *= k; }
  cw = Math.round(cw); ch = Math.round(ch); const wo = ho / 1.5, plaq = Math.max(104, Math.min(140, W * .085)), bloc = plaq + 12 + 4 * wo + 3 * go, ecart = Math.min(90, (W - 30 - n * bloc) / (n + .001));
  const large = 4 * cw + 3 * g, x0 = W / 2 - large / 2, y0 = haut + bo + entre + (dispo - bo - entre - 3 * ch - 2 * g) / 2;
  const cxG = Math.max(cw * 1.2 + 14, x0 - Math.min(x0 / 2, cw * 1.55)), py = y0 + ch * .5 + ch * .34, rd = (W - x0 - large) / 2;
  M = { W, H, cw, ch, g, x0, y0, large, so: wo / cw,
    pile: [cxG - cw * .58, py], def: [cxG + cw * .58, py], main: [cxG, py + ch * 1.17], bas: y0 + 3 * ch + 2 * g,
    astre: { x: W - rd, y: y0 + (3 * ch + 2 * g) / 2, r: Math.min(rd * .8, (3 * ch) * .42) },
    adv: j => { const X = n === 1 ? W / 2 - (4 * wo + 3 * go) / 2 - plaq - 12 : W / 2 - (n * bloc + (n - 1) * ecart) / 2 + (j - 1) * (bloc + ecart); return { px: X, gx: X + plaq + 12, y: haut, wo, ho, go, plaq, bo }; } };
  const st = document.documentElement.style; st.setProperty('--cw', cw + 'px'); st.setProperty('--ch', ch + 'px'); st.setProperty('--wo', wo + 'px');
  const met = (e, x, y, w, h) => { e.style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`; };
  met(P.pile, ...M.pile, cw, ch); met(P.def, ...M.def, cw, ch);
  for (let j = 0; j < 4; j++) { const on = j <= n; for (let i = 0; i < 12; i++) { const e = P.g[j][i]; if (!on) { e.style.display = 'none'; continue; } const [x, y] = lieu(j, i); met(e, x, y, j ? wo : cw, j ? ho : ch); }
    const T = totaux[j], c = on && lieu(j, 4), d = on && lieu(j, 7); if (on) { T.style.left = (c[0] + d[0]) / 2 + 'px'; T.style.top = c[1] + 'px'; T.style.fontSize = (j ? ho * .62 : ch * .52) + 'px'; } }
  cadre.style.cssText = `left:${x0 - 13}px;top:${y0 - 13}px;width:${large + 26}px;height:${3 * ch + 2 * g + 26}px`;
  plaques.forEach((e, k) => { if (k >= n) return e.style.display = 'none'; const a = M.adv(k + 1); e.style.cssText = `left:${a.px}px;top:${a.y}px;width:${a.plaq}px;height:${a.bo}px;--p:${Math.min(a.bo * .36, a.plaq * .74)}px`; });
  const c = $('#consigne').style; c.left = cxG + 'px'; c.top = y0 + 'px'; c.width = 2 * Math.min(cxG - 8, x0 - 24 - cxG) + 'px'; c.height = ch * .32 + 'px';
  const v = $('#avis').style; v.left = (x0 - 13) / 2 + 'px'; v.maxWidth = x0 - 37 + 'px';
  const t = $('#manche').style; t.left = M.astre.x + 'px'; t.top = Math.min(H - 30, M.astre.y + M.astre.r * 1.06 + 12) + 'px';
}
// Colonne = i / 3, rangée = i % 3.
function lieu(j, i) { const k = i / 3 | 0, r = i % 3; if (!j) return [M.x0 + k * (M.cw + M.g) + M.cw / 2, M.y0 + r * (M.ch + M.g) + M.ch / 2]; const a = M.adv(j); return [a.gx + k * (a.wo + a.go) + a.wo / 2, a.y + r * (a.ho + a.go) + a.ho / 2]; }
const lieuMain = j => { if (!j) return [...M.main, 1.04]; const a = M.adv(j); return [a.gx - a.wo * .82, a.y + a.bo - a.ho * .55, M.so * 1.12]; };

function montreCarte(c, v) { if (c.cache === !v) return; c.cache = !v; c.el.style.display = v ? '' : 'none'; }
function vise(id, x, y, face, z, s = 1, att = 0) {
  const c = cartes[id], o = { x: Math.round(x), y: Math.round(y), a: face ? 1 : -1, z, s }; montreCarte(c, true);
  if (att > 0) { c.att = att; c.prop = o; c.z = z; c.el.style.zIndex = c.vole ? 300 + z : z; } else { c.att = 0; c.prop = null; pose(c, o); }
}
function pose(c, o) {
  if (Math.abs(o.x - c.x) + Math.abs(o.y - c.y) > 3 || o.a !== c.ta) c.vole = true;
  c.tx = o.x; c.ty = o.y; c.ta = o.a; c.z = o.z; c.ts = c.bs = o.s; c.tr = 0; c.k = 190; c.el.style.zIndex = c.vole ? 300 + o.z : o.z;
}
function range(id, x, y, a) { const c = cartes[id]; c.prop = null; c.x = c.tx = x; c.y = c.ty = y; c.vx = c.vy = 0; c.a = c.ta = a; c.s = c.ts = c.bs = 1; c.vole = false; montreCarte(c, false); }
// Fait converger toutes les cartes vers leur place. attente(id) : retard en secondes.
function dispose(attente = () => 0) {
  if (!S) return; let z = 1; const L = S.pile.length;
  S.pile.forEach((id, k) => { const e = L - 1 - k; if (e > 2 && !cartes[id].vole) range(id, ...M.pile, -1); else vise(id, M.pile[0] - e * 1.6, M.pile[1] - e * 1.6, false, z + k, 1, attente(id)); }); z += L;
  const D = S.def.filter(id => !provis.has(id)); D.forEach((id, k) => { if (D.length - k > 5) range(id, ...M.def, 1); else { const t = (id * 37 % 7 - 3) * .5; vise(id, M.def[0] + t, M.def[1] + t * .6, true, z + k, 1, attente(id)); } }); z += 150;
  S.g.forEach((g, j) => { for (let i = 0; i < 12; i++) { const id = g.c[i]; P.g[j][i].classList.toggle('vide', id < 0 && ![...provis.values()].some(p => p[0] === j && p[1] === i)); if (id >= 0) { const [x, y] = lieu(j, i); vise(id, x, y, !!g.v[i], z++, j ? M.so : 1, attente(id)); } } });
  for (const [id, [j, i]] of provis) { const [x, y] = lieu(j, i); vise(id, x, y, true, z++, j ? M.so : 1, attente(id)); }
  if (S.main >= 0) { const [x, y, s] = lieuMain(S.tour); vise(S.main, x, y, true, 320, s, attente(S.main)); }
}

/* ---------- boucle d'animation ---------- */
let avant = performance.now();
function image(now) {
  requestAnimationFrame(image);
  const dt = Math.min(.1, (now - avant) / 1000); avant = now; Ciel.dessine(now / 1000, dt); Fx.dessine(dt);
  for (const c of cartes) {
    if (c.cache) continue;
    if (c.prop) { c.att -= dt; if (c.att <= 0) { const o = c.prop; c.prop = null; pose(c, o); } }
    if (c.x !== c.tx || c.y !== c.ty || c.vx || c.vy) {
      const n = Math.max(2, Math.ceil(dt / .006)), h = dt / n, am = 2 * Math.sqrt(c.k) * .84;
      for (let i = 0; i < n; i++) { c.vx += ((c.tx - c.x) * c.k - c.vx * am) * h; c.vy += ((c.ty - c.y) * c.k - c.vy * am) * h; c.x += c.vx * h; c.y += c.vy * h; }
      if (Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) < .3 && Math.abs(c.vx) + Math.abs(c.vy) < 6) { c.x = c.tx; c.y = c.ty; c.vx = c.vy = 0; }
    }
    if (c.a !== c.ta) { c.a += Math.sign(c.ta - c.a) * dt * 6.5; if (Math.abs(c.a) > 1 || Math.abs(c.ta - c.a) < .02) c.a = c.ta; }
    c.s += (c.ts - c.s) * Math.min(1, dt * 11); if (Math.abs(c.ts - c.s) < .002) c.s = c.ts;
    const inc = cfg.calme ? 0 : Math.max(-11, Math.min(11, c.vx * .011)) + c.tr; c.rz += (inc - c.rz) * Math.min(1, dt * 13); if (Math.abs(c.rz) < .03 && !inc) c.rz = 0;
    if (c.vole && Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) < 2 && c.a === c.ta) { c.vole = false; if (!c.prop && prise?.id !== c.id) c.el.style.zIndex = c.z; }
    const m = Math.cos((1 - c.a) * Math.PI / 2), sx = c.s * Math.max(.02, Math.abs(m)), sy = c.s * (1 + .05 * (1 - Math.abs(m)));
    const tf = `translate3d(${(c.x - M.cw / 2).toFixed(1)}px,${(c.y - M.ch / 2).toFixed(1)}px,0) rotate(${c.rz.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    if (tf !== c.vu) { c.el.style.transform = tf; c.vu = tf; }
    const face = c.a > 0; if (face !== c.face) { c.face = face; c.r.style.display = face ? '' : 'none'; c.v.style.display = face ? 'none' : ''; }
  }
}

/* ---------- déroulement ---------- */
const sauve = () => { if (J && S && !J.finie) ecris('partie', { S, J }); };
const profils = () => J.figs.map(f => E.profil(J.niv === 'j' ? J.nj : J.niv, f));
const avance = j => { const g = S.g[j]; let n = 0; for (let i = 0; i < 12; i++) if (g.c[i] < 0 || g.v[i]) n++; return n / 12; };
function consigne(t) { const e = $('#consigne'); if (e.textContent !== t) e.innerHTML = `<span>${t}</span>`; }
function majTable() {
  if (!S || !J) return; const a = S.phase === 'init' ? MOI : S.phase === 'fin' || S.phase === 'compte' ? -1 : S.tour, dern = S.fermeur >= 0 && S.phase !== 'compte';
  Ciel.etat(S.g.map((_, j) => avance(j)), dern, a);
  plaques.forEach((e, k) => { if (k >= J.figs.length) return; e.classList.toggle('actif', a === k + 1); e.classList.toggle('ferme', S.fermeur === k + 1); });
  cadre.classList.toggle('actif', a === MOI && !occupe); cadre.classList.toggle('ferme', S.fermeur === MOI);
  $('#manche').innerHTML = (J.format === 'partie' ? `Manche ${J.manche}` : J.jour ? 'Défi du jour' : 'Manche rapide') + `<b>${dern ? 'Dernier tour' : ''}</b>`;
  const ph = a === MOI && !occupe ? S.phase : ''; plateau.dataset.phase = ph;
  P.pile.classList.toggle('appel', ph === 'choix'); P.def.classList.toggle('appel', ph === 'choix' || ph === 'main');
  const g = S.g[MOI]; cartes.forEach(c => c.el.classList.remove('jouable', 'curseur')); P.g[0].forEach(e => e.classList.remove('curseur'));
  g.c.forEach((id, i) => { if (id < 0) return; if (libre({ z: 'case', i })) cartes[id].el.classList.add('jouable'); if (i === curseur && ph) cartes[id].el.classList.add('curseur'); });
  if (ph === 'choix') for (const id of [S.pile.at(-1), S.def.at(-1)]) if (id >= 0) cartes[id].el.classList.add('jouable');
  consigne(S.phase === 'compte' || S.phase === 'fin' ? '' : a !== MOI ? `${nom(a)} joue…` : occupe ? '' : { init: E.ouvertes(S, MOI) ? 'Retourne une autre carte' : 'Retourne deux de tes cartes', choix: S.fermeur >= 0 ? 'Dernier tour : pioche, ou prends la défausse' : 'Pioche, ou prends la défausse', main: 'Pose-la sur ta grille, ou défausse-la', prise: 'Pose-la sur ta grille', retourne: 'Retourne une de tes cartes cachées' }[S.phase] || '');
}
function majBarre() {
  const L = [['Niveau', J.niv === 'j' ? nomNiv(J.nj) : nomNiv(J.niv)]]; if (J.format === 'partie') { L.push(['Manche', J.manche]); J.scores.forEach((s, j) => L.push([nom(j), Art.num(s), TEINTES[j]])); }
  $('#compteurs').innerHTML = L.map(([a, b, c]) => `<div><b${c ? ` style="color:${c}"` : ''}>${b}</b><span>${a}</span></div>`).join('');
  plaques.forEach((e, k) => { const f = J.figs[k]; if (!f) return; const F = E.FIGURES[f]; e.style.setProperty('--t', TEINTES[k + 1]); e.innerHTML = `<img alt="" src="${Art.portrait(f)}"><b>${F.nom}</b><span>${F.trait}</span>`; e.title = F.texte; });
}
function abandon() { const v = J || lis('partie', {}).J; if (v && !v.finie && v.comptee && v.classe && stats[v.niv]) { stats[v.niv].serie = 0; ecris('stats', stats); } }
function nouvelle({ format = cfg.format, niv = cfg.niveau, figs = cfg.figs, jour = null, seed = null, rejoue = false } = {}) {
  ferme(); $('#accueil').classList.add('parti'); let nj = null; if (!rejoue) abandon();
  if (jour) { seed = E.jourHash('occultation ' + jour); const r = E.rng(seed), F = Object.keys(E.FIGURES); figs = []; while (figs.length < 3) { const f = F[r() * 6 | 0]; if (!figs.includes(f)) figs.push(f); } niv = 'j'; nj = r() < .5 ? 2 : 3; format = 'manche'; }
  seed ??= Math.random() * 2 ** 31 | 0;
  J = { format, niv, nj, figs: figs.slice(), jour, seed, manche: 1, scores: Array(figs.length + 1).fill(0), premier: -1, comptee: false, classe: !rejoue, finie: false, colonnes: 0, bilan: null };
  return manche();
}
async function manche() { // distribue la manche J.manche
  const t = ++tour; ferme(); avis(); occupe = true; prise = null; curseur = -1; provis.clear(); totaux.forEach(e => e.classList.remove('vu')); J.bilan = null;
  S = E.donne((J.seed + (J.manche - 1) * 7919) | 0, J.figs.length + 1, J.premier); mesure(); majBarre(); majTable();
  const g0 = S.g.map(g => g.c.slice()), paquet = cartes.map(c => c.id); for (const id of paquet) { if (cartes[id].cache) range(id, ...M.pile, -1); else { cartes[id].prop = null; vise(id, ...M.pile, false, 1); } } Son.recycle();
  sauve(); await dort(cfg.calme ? 80 : 420); if (t !== tour) return;
  const ordre = new Map(), dt = cfg.calme ? .01 : .026; let k = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < S.n; j++) ordre.set(g0[j][(i % 4) * 3 + (i / 4 | 0)], ++k * dt); ordre.set(S.def[0], ++k * dt + .1);
  dispose(id => ordre.get(id) || 0); for (let i = 0; i < k; i += 2) setTimeout(() => t === tour && Son.donne(), (i + 1) * dt * 1000);
  await dort(k * dt * 1000 + 350); if (t !== tour) return;
  await departs(t);
}
async function departs(t) { // chaque adversaire retourne deux cartes, puis c'est à toi
  for (let j = 1; j < S.n; j++) { if (E.ouvertes(S, j)) continue; for (const i of E.depart(S, () => E.hasard(S))) E.revele(S, j, i); Son.tourne(); dispose(); await pas(170); if (t !== tour) return; }
  sauve(); if (S.phase !== 'init') return annonce(t); occupe = false; majTable();
}
async function annonce(t) {
  occupe = true; majTable(); await pas(500); if (t !== tour) return;
  if (J.premier < 0) avis(S.tour ? `${nom(S.tour)} commence : ses deux cartes font le plus gros total.` : 'Tu commences : tes deux cartes font le plus gros total.'); else avis(S.tour ? `${nom(S.tour)} commence, pour avoir terminé la manche précédente.` : 'Tu commences, pour avoir terminé la manche précédente.');
  setTimeout(() => t === tour && S.fermeur < 0 && avis(), 3200); await pas(700); if (t === tour) suite(t);
}
async function suite(t) { // laisse jouer les adversaires jusqu'à ton tour
  while (t === tour) {
    if (S.phase === 'fin') return compteManche(t);
    if (S.tour === MOI) { occupe = false; sauve(); majTable(); return; }
    occupe = true; majTable(); const j = S.tour, p = profils()[j - 1]; await pas(280);
    while (t === tour && S.tour === j && S.phase !== 'fin') { const ev = E.joue(S, E.pense(S, p, () => E.hasard(S))); await montre(ev, t); if (t !== tour) return; sauve(); if (S.tour === j && S.phase !== 'fin') await pas(S.phase === 'retourne' ? 260 : 430); }
  }
}
async function agis(a, { muet = false } = {}) { // ton coup
  if (occupe || !S || S.tour !== MOI) return false; const ev = E.joue(S, a); if (!ev) { if (!muet) Son.refus(); return false; }
  if (!J.comptee) { J.comptee = true; if (J.classe) { stats[J.niv][J.format === 'partie' ? 'pj' : 'mj']++; ecris('stats', stats); } }
  const t = tour, fin = S.phase === 'choix' && S.tour !== MOI || S.phase === 'fin' || ev.some(e => e.e === 'pose' || e.e === 'retourne'); if (fin) occupe = true; sauve(); majTable();
  await montre(ev, t); if (t !== tour) return true; if (fin) suite(t); else majTable(); return true;
}
function revele(i) { // départ
  if (occupe || !E.revele(S, MOI, i)) return Son.refus(); Son.tourne(); dispose(); sauve(); if (S.phase !== 'init') annonce(tour); else majTable();
}
async function montre(ev, t) {
  for (const e of ev) if (e.e === 'eclipse') e.ids.forEach((id, r) => provis.set(id, [e.j, e.col * 3 + r]));
  for (const e of ev) {
    if (e.e === 'melange') { Son.recycle(); dispose(); await pas(300); }
    else if (e.e === 'pioche') { Son.tire(); dispose(); }
    else if (e.e === 'prend') { Son.prise(); dispose(); }
    else if (e.e === 'jette') { Son.pose(); dispose(); }
    else if (e.e === 'pose') { Son.pose(); if (!e.vu) Son.tourne(); dispose(); majTable(); await pas(330); }
    else if (e.e === 'retourne') { Son.tourne(); dispose(); majTable(); await pas(330); }
    else if (e.e === 'eclipse') await eclipse(e, t);
    else if (e.e === 'ferme') { Son.ferme(); majTable(); avis(e.j ? `${nom(e.j)} a tout retourné. Encore un tour pour les autres.` : 'Tu as tout retourné. Encore un tour pour les autres.'); setTimeout(() => t === tour && S.phase !== 'compte' && avis(), 4200); await pas(1000); }
    if (t !== tour) return;
  }
  majTable();
}
async function eclipse(e, t) { // la colonne s'assombrit, sa couronne s'allume, puis elle quitte la grille
  await dort(130); if (t !== tour) return; const v = val(e.ids[0]), col = Art.LUEUR(v), s = e.j ? M.so : 1, [x, y] = lieu(e.j, e.col * 3 + 1), h = M.ch * s;
  if (e.j === MOI) { J.colonnes++; stats.colonnes++; ecris('stats', stats); }
  Son.eclipse(v, e.j === MOI); e.ids.forEach((id, r) => { const c = cartes[id]; c.ts = c.bs * 1.1; c.tr = (r - 1) * 3; c.el.style.zIndex = 420 + r; c.el.style.setProperty('--l', col); c.el.classList.add('eclipsee'); });
  Fx.onde(x, y, col, h * 1.7); await dort(cfg.calme ? 300 : 260); if (t !== tour) return nettoie(e); Fx.onde(x, y, '#fff3d0', h * 2.4);
  for (let r = -1; r < 2; r++) Fx.gerbe(x, y + r * h, col, e.j ? 12 : 26, (e.j ? 170 : 330)); await dort(cfg.calme ? 200 : 430); nettoie(e); if (t !== tour) return; dispose(); await pas(260);
}
function nettoie(e) { e.ids.forEach(id => { provis.delete(id); cartes[id].el.classList.remove('eclipsee'); }); }

async function compteManche(t) { // tout se retourne, les points se comptent
  occupe = true; majTable(); await pas(420); if (t !== tour) return; const b = E.bilan(S), M1 = J.format === 'manche';
  for (const e of b.ev) if (e.e === 'eclipse') e.ids.forEach((id, r) => provis.set(id, [e.j, e.col * 3 + r]));
  const ord = new Map(); b.ev.filter(e => e.e === 'retourne').forEach((e, k) => ord.set(e.c, .001 + k * .06)); dispose(id => ord.get(id) || 0); for (let k = 0; k < ord.size; k++) setTimeout(() => t === tour && Son.tourne(), k * 60);
  J.scores = J.scores.map((s, j) => s + b.points[j]); J.premier = b.fermeur; J.bilan = { brut: b.brut, points: b.points, double: b.double, fermeur: b.fermeur };
  const min = Math.min(...J.scores), fini = M1 || Math.max(...J.scores) >= 100, gagne = J.scores[MOI] === min, avantA = acquis();
  J.bilan.fini = fini; J.bilan.gagne = gagne; stats.manches++; if (stats.basse === null || b.points[MOI] < stats.basse) stats.basse = b.points[MOI]; if (b.fermeur === MOI) { stats.fermees++; if (b.double) stats.doubles++; }
  if (fini) {
    if (J.classe) { const R = stats[J.niv]; if (gagne) { R[M1 ? 'mg' : 'pg']++; R.serie++; R.meilleure = Math.max(R.meilleure, R.serie); } else R.serie = 0; }
    if (J.jour && gagne) { const o = stats.jours[J.jour] || {}; stats.jours[J.jour] = { s: Math.min(b.points[MOI], o.s ?? 1e9), jj: o.jj || J.jour === jourStr() }; }
    J.finie = true; try { localStorage.removeItem('occultation.partie'); } catch { }
  }
  ecris('stats', stats); J.bilan.gains = acquis().filter(k => !avantA.includes(k)); sauve();
  await dort(ord.size * 60 + 450); if (t !== tour) return;
  for (const e of b.ev) if (e.e === 'eclipse') { await eclipse(e, t); if (t !== tour) return; }
  dispose(); for (let j = 0; j < S.n; j++) { const e = totaux[j]; e.innerHTML = Art.num(b.brut[j]) + (b.double && j === b.fermeur ? '<small>× 2</small>' : ''); e.style.setProperty('--t', TEINTES[j]); e.classList.add('vu'); Son.compte(j); await pas(230); if (t !== tour) return; }
  majTable(); majBarre(); await pas(700); if (t !== tour) return;
  if (fini && gagne) { Son.victoire(); Ciel.eclair(); for (let i = 0; i < 12; i++) setTimeout(() => { if (t !== tour) return; const x = M.W * (.12 + Math.random() * .76), y = M.H * (.12 + Math.random() * .6), c = TEINTES[i % 4]; Fx.gerbe(x, y, c, 30, 380); Fx.onde(x, y, c, 150); }, i * 210); await dort(cfg.calme ? 300 : 2100); } else { if (fini) Son.defaite(); await dort(900); }
  if (t === tour) panneau('compte');
}
const continuer = () => { if (!J) return; if (J.finie) return nouvelle({ format: J.format, niv: J.niv === 'j' ? cfg.niveau : J.niv, figs: J.niv === 'j' ? cfg.figs : J.figs }); J.manche++; manche(); };
const rejouer = () => nouvelle({ format: J.format, niv: J.niv, figs: J.figs, seed: J.seed, jour: J.jour, rejoue: true });

/* ---------- souris ---------- */
const dans = (x, y, [cx, cy], w = M.cw, h = M.ch) => Math.abs(x - cx) <= w / 2 + 4 && Math.abs(y - cy) <= h / 2 + 4;
function zone(x, y) {
  if (S.main >= 0 && S.tour === MOI && dans(x, y, M.main)) return { z: 'main' }; if (dans(x, y, M.pile)) return { z: 'pile' }; if (dans(x, y, M.def)) return { z: 'def' };
  for (let i = 0; i < 12; i++) if (dans(x, y, lieu(0, i))) return { z: 'case', i }; return null;
}
function libre(q) { // ce geste a-t-il un sens maintenant ?
  if (!q || !S || occupe || S.phase === 'fin' || S.phase === 'compte') return false; const g = S.g[MOI], ici = q.z === 'case' && g.c[q.i] >= 0;
  if (S.phase === 'init') return ici && !g.v[q.i]; if (S.tour !== MOI) return false;
  if (q.z === 'pile') return S.phase === 'choix'; if (q.z === 'def') return S.phase === 'choix' || S.phase === 'main'; if (q.z === 'main') return true;
  return ici && (S.phase === 'main' || S.phase === 'prise' || S.phase === 'retourne' && !g.v[q.i]);
}
function geste(q) {
  if (!q || q.z === 'main') return; if (!libre(q)) { if (!occupe && S?.phase !== 'compte') Son.refus(); return; }
  if (S.phase === 'init') return revele(q.i); if (q.z === 'pile') return agis({ t: 'pioche' }); if (q.z === 'def') return agis({ t: S.phase === 'choix' ? 'prend' : 'jette' });
  agis({ t: S.phase === 'retourne' ? 'retourne' : 'pose', i: q.i });
}
function leve(q) { // la carte sous la souris se soulève
  const k = q && libre(q) ? (q.z === 'case' ? S.g[MOI].c[q.i] : q.z === 'pile' ? S.pile.at(-1) : q.z === 'def' ? S.def.at(-1) : S.main) : null;
  if (k === survol) return; for (const [id, u] of [[survol, 0], [k, 1]]) if (id !== null && id !== undefined && id >= 0) { const c = cartes[id]; if (!c.prop) c.ts = c.bs * (u ? 1.035 : 1); c.el.classList.toggle('survol', !!u); }
  survol = k; plateau.style.cursor = k !== null && k !== undefined ? 'pointer' : '';
}
plateau.addEventListener('pointerdown', e => {
  if (e.button || !S || !J || occupe) return; Son.init(); curseur = -1; const q = zone(e.clientX, e.clientY); if (!q) return;
  prise = { q, x: e.clientX, y: e.clientY, pid: e.pointerId, id: -1 }; try { plateau.setPointerCapture(e.pointerId); } catch { }
});
plateau.addEventListener('pointermove', e => {
  if (!S || !J) return; if (!prise) return leve(zone(e.clientX, e.clientY)); if (e.pointerId !== prise.pid) return;
  if (prise.id < 0) { // glisser depuis la pioche, la défausse ou la main
    if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 7 || prise.mort) return; const z = prise.q.z;
    if (z === 'case' || !libre(prise.q) || z === 'def' && S.phase === 'main') return prise.mort = true;
    if (z !== 'main') agis({ t: z === 'pile' ? 'pioche' : 'prend' }); prise.id = S.main; if (prise.id < 0) return prise.mort = true; leve(null); cartes[prise.id].el.classList.add('tenue');
  }
  const c = cartes[prise.id]; c.prop = null; c.k = 1400; c.tx = e.clientX; c.ty = e.clientY; c.ts = 1.05; c.el.style.zIndex = 600;
  const q = zone(e.clientX, e.clientY), b = q && q.z !== 'main' && q.z !== 'pile' && libre(q) ? (q.z === 'def' ? P.def : cartes[S.g[MOI].c[q.i]].el) : null;
  if (b !== prise.b) { prise.b?.classList.remove('cible'); b?.classList.add('cible'); prise.b = b; }
});
function lache(e, annule) {
  if (!prise || e.pointerId !== prise.pid) return; const p = prise; prise = null; p.b?.classList.remove('cible');
  if (p.id < 0) { if (!annule && !p.mort) geste(p.q); return; }
  cartes[p.id].el.classList.remove('tenue'); const q = annule ? null : zone(e.clientX, e.clientY);
  if (q && (q.z === 'case' || q.z === 'def') && libre(q) && S.main === p.id) geste(q); else { dispose(); Son.pose(); }
}
plateau.addEventListener('pointerup', e => lache(e)); plateau.addEventListener('pointercancel', e => lache(e, true)); plateau.addEventListener('pointerleave', () => !prise && leve(null));
