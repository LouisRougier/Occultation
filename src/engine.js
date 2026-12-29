// Règles et adversaires d'Occultation. Aucun accès à l'écran : ce fichier tourne aussi dans Node pour les simulations.
const Engine = (() => {
  // 150 cartes : 5 × -2, 10 × -1, 15 × 0, 10 × chaque valeur de 1 à 12
  const VAL = []; for (let v = -2; v <= 12; v++) for (let i = 0; i < (v === -2 ? 5 : v === 0 ? 15 : 10); i++) VAL.push(v);
  const TOT = Array(15).fill(10); TOT[0] = 5; TOT[2] = 15;
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // hasard rangé dans l'état : une partie reprise ou un défi rejoué se déroule à l'identique
  const hasard = S => { S.h = S.h + 0x6D2B79F5 | 0; let t = Math.imul(S.h ^ S.h >>> 15, 1 | S.h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const melange = (a, S) => { for (let i = a.length - 1; i > 0; i--) { const j = hasard(S) * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const jourHash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  /* ---------- règles ---------- */
  // Grille : 12 emplacements, colonne = i / 3. c = carte (-1 : emplacement vide), v = visible.
  function donne(seed, n, premier = -1) {
    const S = { h: seed | 0, n, pile: null, def: [], g: [], phase: 'init', tour: -1, main: -1, fermeur: -1, reste: 0, premier, tours: 0 };
    S.pile = melange(VAL.map((_, i) => i), S);
    for (let j = 0; j < n; j++) S.g.push({ c: S.pile.splice(-12), v: Array(12).fill(0) });
    S.def.push(S.pile.pop()); return S;
  }
  const cachees = (S, j) => { const g = S.g[j]; let n = 0; for (let i = 0; i < 12; i++) if (g.c[i] >= 0 && !g.v[i]) n++; return n; };
  const visibles = (S, j) => { const g = S.g[j]; let n = 0; for (let i = 0; i < 12; i++) if (g.c[i] >= 0 && g.v[i]) n += VAL[g.c[i]]; return n; };
  const ouvertes = (S, j) => S.g[j].v.reduce((a, b) => a + b, 0);
  function revele(S, j, i) { // les deux cartes du départ
    const g = S.g[j]; if (S.phase !== 'init' || !(g.c[i] >= 0) || g.v[i] || ouvertes(S, j) >= 2) return null; g.v[i] = 1;
    if (S.g.every((_, k) => ouvertes(S, k) >= 2)) {
      let p = S.premier; if (p < 0) { const t = S.g.map((_, k) => visibles(S, k)), m = Math.max(...t), q = t.map((x, k) => x === m ? k : -1).filter(k => k >= 0); p = q[hasard(S) * q.length | 0]; } // égalité : tirage au sort
      S.tour = p; S.phase = 'choix';
    }
    return [{ e: 'retourne', j, i, c: g.c[i] }];
  }
  function permis(S, a) {
    const g = S.g[S.tour], ici = a.i >= 0 && g && g.c[a.i] >= 0;
    if (a.t === 'pioche' || a.t === 'prend') return S.phase === 'choix';
    if (a.t === 'pose') return (S.phase === 'main' || S.phase === 'prise') && ici;
    if (a.t === 'jette') return S.phase === 'main';
    if (a.t === 'retourne') return S.phase === 'retourne' && ici && !g.v[a.i];
    return false;
  }
  function eclipse(S, j, k, ev) {
    const g = S.g[j], q = [k * 3, k * 3 + 1, k * 3 + 2]; if (q.some(i => g.c[i] < 0 || !g.v[i]) || VAL[g.c[q[0]]] !== VAL[g.c[q[1]]] || VAL[g.c[q[0]]] !== VAL[g.c[q[2]]]) return false;
    const ids = q.map(i => g.c[i]); q.forEach(i => g.c[i] = -1); S.def.push(...ids); ev.push({ e: 'eclipse', j, col: k, ids }); return true;
  }
  function joue(S, a) { // rend la liste des événements à montrer, ou null si le coup est interdit
    if (!permis(S, a)) return null; const j = S.tour, g = S.g[j], ev = [];
    if (a.t === 'pioche') {
      if (!S.pile.length) { const d = S.def.pop(); S.pile = melange(S.def, S); S.def = [d]; ev.push({ e: 'melange' }); }
      S.main = S.pile.pop(); S.phase = 'main'; ev.push({ e: 'pioche', j, c: S.main }); return ev;
    }
    if (a.t === 'prend') { S.main = S.def.pop(); S.phase = 'prise'; ev.push({ e: 'prend', j, c: S.main }); return ev; }
    if (a.t === 'jette') { S.def.push(S.main); ev.push({ e: 'jette', j, c: S.main }); S.main = -1; S.phase = 'retourne'; return ev; }
    if (a.t === 'pose') { const o = g.c[a.i], vu = g.v[a.i]; g.c[a.i] = S.main; g.v[a.i] = 1; S.def.push(o); ev.push({ e: 'pose', j, i: a.i, c: S.main, o, vu }); S.main = -1; }
    else { g.v[a.i] = 1; ev.push({ e: 'retourne', j, i: a.i, c: g.c[a.i] }); }
    eclipse(S, j, a.i / 3 | 0, ev); S.tours++;
    if (S.fermeur < 0 && !cachees(S, j)) { S.fermeur = j; S.reste = S.n; ev.push({ e: 'ferme', j }); }
    if (S.fermeur >= 0 && --S.reste <= 0) S.phase = 'fin'; else { S.tour = (j + 1) % S.n; S.phase = 'choix'; }
    return ev;
  }
  function bilan(S) { // fin de manche : tout se retourne, les dernières colonnes s'éclipsent, on compte
    if (S.phase !== 'fin') return null; const ev = []; for (let j = 0; j < S.n; j++) { const g = S.g[j]; for (let i = 0; i < 12; i++) if (g.c[i] >= 0 && !g.v[i]) { g.v[i] = 1; ev.push({ e: 'retourne', j, i, c: g.c[i] }); } for (let k = 0; k < 4; k++) eclipse(S, j, k, ev); }
    const brut = S.g.map((_, j) => visibles(S, j)), f = S.fermeur, double = f >= 0 && brut[f] > 0 && brut.some((b, j) => j !== f && b <= brut[f]);
    S.phase = 'compte'; return { ev, brut, points: brut.map((b, j) => double && j === f ? 2 * b : b), double, fermeur: f };
  }

  /* ---------- adversaires ---------- */
  // Chacun ne voit que ce qui est visible sur la table. Les réglages :
  // bruit : erreur de jugement ; duo : goût des colonnes ; compte : retient les cartes sorties ; gene : surveille le voisin ;
  // elan : envie de retourner ; clot : envie de terminer ; prud : crainte du doublement.
  // Constantes de jugement (sens : voir contexte, colonne et juge). FIN : trouvées par auto-affrontement pour l'Expert.
  // pm, pc : chance de revoir une valeur ; ta, tb : tours restants ; rt, rm, sb : espoir de remplacer une carte au-dessus de sb ; q2 : cartes seules ;
  // od, o0, o1, lg : score des autres à la fermeture ; cb : peur de finir derrière ; pe : élan en posant sur une cachée ; cd : seuil du cadeau au voisin.
  const SENS = { pm: 1.5, pc: .9, ta: 1, tb: 0, rt: .05, rm: .5, sb: 3, q2: .35, od: 2.2, o0: 3, o1: .9, lg: 1.7, cb: 5, pe: .6, cd: 2.5 };
  const FIN = { pm: 1.5, pc: .95, ta: 1.5, tb: 1.1, rt: .18, rm: .84, sb: 4.4, q2: .34, od: -.4, o0: 3.6, o1: 1.2, lg: 2.1, cb: 5.7, pe: .36, cd: 3.1 };
  const NIVEAUX = {
    1: { nom: 'Facile', bruit: 3.4, duo: .25, compte: 0, gene: 0, elan: .5, clot: 0, prud: .3 },
    2: { nom: 'Normal', bruit: 1.7, duo: .6, compte: 0, gene: 0, elan: .4, clot: .5, prud: .7 },
    3: { nom: 'Difficile', bruit: 1.35, duo: .83, compte: 1, gene: .4, elan: .8, clot: .7, prud: 1.2, sens: FIN },
    4: { nom: 'Expert', bruit: 0, duo: .83, compte: 1, gene: .9, elan: .8, clot: .7, prud: 1.2, sens: FIN },
  };
  const FIGURES = {
    ermite: { nom: 'L’Ermite', trait: 'Prudent', texte: 'Garde ses petites cartes et ne termine que sûr de lui.', elan: -1, clot: -1.6, prud: .5, bruit: -.25 },
    chariot: { nom: 'Le Chariot', trait: 'Pressé', texte: 'Retourne ses cartes à toute allure pour finir le premier.', elan: 1.4, clot: 1.8, prud: -.45, bruit: -.25 },
    imperatrice: { nom: 'L’Impératrice', trait: 'Collectionneuse', texte: 'Cherche les colonnes, même avec de grosses cartes.', duo: 1.6, bruit: .1 },
    lune: { nom: 'La Lune', trait: 'Jalouse', texte: 'Rechigne à laisser une bonne carte à qui joue après elle.', gene: 2.5, bruit: -.2 },
    bateleur: { nom: 'Le Bateleur', trait: 'Joueur', texte: 'Préfère la pioche et ses surprises à la carte visible.', pari: 2.2, bruit: -.1 },
    empereur: { nom: 'L’Empereur', trait: 'Méthodique', texte: 'Pas de coup d’éclat, peu d’erreurs.', bruit: -.25, duo: -.2 },
  };
  function profil(niv, fig) {
    const N = NIVEAUX[niv], F = FIGURES[fig] || {}, p = { ...N, pari: 0 };
    for (const k of ['elan', 'clot', 'prud', 'duo', 'gene', 'pari']) p[k] = (p[k] || 0) + (F[k] || 0) * (niv < 3 ? 1 : k === 'duo' ? .15 : .6); // à partir de Difficile, le caractère ne doit pas coûter de force
    if (niv < 3 && F.gene) p.gene = F.gene * .5; p.bruit = Math.max(0, p.bruit * (1 + (F.bruit || 0))); p.prud = Math.max(0, p.prud); return p;
  }
  const X = 99; // carte cachée
  function contexte(S, j, P) {
    const H = P.sens || SENS;
    const n = TOT.slice();
    if (P.compte) { for (const g of S.g) for (let i = 0; i < 12; i++) if (g.c[i] >= 0 && g.v[i]) n[VAL[g.c[i]] + 2]--; for (const c of S.def) n[VAL[c] + 2]--; if (S.main >= 0) n[VAL[S.main] + 2]--; }
    let U = 0, m = 0; for (let k = 0; k < 15; k++) { U += n[k]; m += n[k] * (k - 2); } m /= U;
    let T = 12; for (let k = 0; k < S.n; k++) T = Math.min(T, cachees(S, k) + (k === j ? 1 : 0)); T = S.fermeur >= 0 ? 0 : Math.max(0, H.ta * T + H.tb);
    const p = n.map(x => 1 - Math.pow(1 - Math.min(H.pc, H.pm * x / U), T)); // chance de revoir cette valeur avant la fin
    const K = { n, U, m, T, p, H, duo: P.duo, rho: Math.min(H.rm, T * H.rt) };
    K.eff = v => v > H.sb ? v - K.rho * (v - H.sb) : v; let e = 0; for (let k = 0; k < 15; k++) e += n[k] * K.eff(k - 2); K.mx = e / U; return K;
  }
  // Valeur attendue d'une colonne en fin de manche.
  function colonne(a, b, c, K) {
    if (a === b && b === c && a !== X) return 0;
    const s = (a === X ? K.mx : K.eff(a)) + (b === X ? K.mx : K.eff(b)) + (c === X ? K.mx : K.eff(c)); if (s <= 0 || !K.T) return s;
    const d = a !== X && (a === b || a === c) ? a : b !== X && b === c ? b : X;
    if (d !== X) return d > 0 ? s - Math.min(1, K.duo * K.p[d + 2]) * s : s;
    let q = 0; for (const v of [a, b, c]) if (v !== X && v > 0) q = Math.max(q, K.p[v + 2]); return s - Math.min(1, K.duo) * K.H.q2 * q * q * s;
  }
  const lit = g => g.c.map((c, i) => c < 0 ? null : g.v[i] ? VAL[c] : X);
  const cols = (v, K) => [0, 1, 2, 3].map(k => v[k * 3] === null ? 0 : colonne(v[k * 3], v[k * 3 + 1], v[k * 3 + 2], K));
  const avec = (v, i, x, K) => { const k = (i / 3 | 0) * 3; return colonne(i === k ? x : v[k], i === k + 1 ? x : v[k + 1], i === k + 2 ? x : v[k + 2], K); };
  const triple = (v, i, x) => { const k = (i / 3 | 0) * 3; for (let q = k; q < k + 3; q++) if (q !== i && v[q] !== x) return false; return true; };

  function juge(S, j, P, K) {
    const H = K.H, v = lit(S.g[j]), C = cols(v, K), tot = C.reduce((a, b) => a + b, 0), cach = cachees(S, j), sig = S.fermeur < 0, hate = Math.max(0, S.tours / S.n - 16) * .5; // hâte de finir : sans elle, des Experts prudents peuvent se repasser la même carte sans fin
    // le voisin de gauche profitera de la carte abandonnée
    const vo = (j + 1) % S.n, W = P.gene && !(S.fermeur === vo) ? lit(S.g[vo]) : null, WC = W && cols(W, K), memo = {};
    const cadeau = x => { if (!W) return 0; if (x === X) return 0; if (memo[x] !== undefined) return memo[x]; let b = 0; for (let i = 0; i < 12; i++) if (W[i] !== null) b = Math.max(b, WC[i / 3 | 0] - avec(W, i, x, K)); return memo[x] = P.gene * Math.max(0, b - H.cd); };
    // terminer maintenant : gain d'arrêter les autres, contre risque de voir ses points doublés
    let autres = null; const ferme = s => {
      if (!autres) autres = S.g.map((g, k) => k === j ? null : { e: cols(lit(g), K).reduce((a, b) => a + b, 0) - H.od, t: H.o0 + cachees(S, k) * H.o1 });
      let p = 1; for (const o of autres) if (o) p *= 1 / (1 + Math.exp(-(o.e - s) / o.t * H.lg)); return (s > 0 ? s * (1 - p) * P.prud : 0) + (1 - p) * H.cb * P.prud - p * (2 + P.clot * 2) - hate;
    };
    const somme = (i, x) => { let s = 0; if (triple(v, i, x)) { for (let q = 0; q < 12; q++) if (v[q] !== null && (q / 3 | 0) !== (i / 3 | 0)) s += v[q]; return s; } for (let q = 0; q < 12; q++) if (v[q] !== null) s += q === i ? x : v[q]; return s; };
    const fin = (i, x) => { let r = 0; for (let q = 0; q < 12; q++) if (q !== i && v[q] === X) r++; return sig && !r ? ferme(somme(i, x)) : 0; };
    const pose = (i, x) => tot - C[i / 3 | 0] + avec(v, i, x, K) + fin(i, x) + (triple(v, i, x) ? cadeau(x) : cadeau(v[i])) - (v[i] === X ? P.elan * H.pe + (sig ? hate : 0) : 0);
    const flips = () => { const R = []; for (let i = 0; i < 12; i++) if (v[i] === X) { let e = 0; for (let k = 0; k < 15; k++) if (K.n[k]) e += K.n[k] * (avec(v, i, k - 2, K) + (cach === 1 ? fin(i, k - 2) : 0)); R.push([i, tot - C[i / 3 | 0] + e / K.U - (sig ? P.elan + hate : 0)]); } return R; };
    return { v, pose, flips, cadeau };
  }
  // Prochain geste du joueur j. alea : fonction rendant 0..1.
  function pense(S, P, alea) {
    const j = S.tour, K = contexte(S, j, P), A = juge(S, j, P, K), flou = () => P.bruit ? P.bruit * (alea() + alea() + alea() - 1.5) * 1.4 : 0;
    const F = S.phase === 'prise' ? [] : A.flips(), mf = F.reduce((a, f) => Math.min(a, f[1]), 1e9);
    const places = x => { const R = []; for (let i = 0; i < 12; i++) if (A.v[i] !== null) R.push([i, A.pose(i, x)]); return R; };
    const mini = (R, f = 0) => { let b = null, m = 1e9; for (const [i, e] of R) { const q = e + (f ? flou() : 0); if (q < m) { m = q; b = i; } } return [b, m]; };
    if (S.phase === 'retourne') return { t: 'retourne', i: mini(F, 1)[0] };
    if (S.phase === 'prise') return { t: 'pose', i: mini(places(VAL[S.main]), 1)[0] };
    if (S.phase === 'main') { const x = VAL[S.main], [i, m] = mini(places(x), 1), f = mf + A.cadeau(x) + flou(); return F.length && f < m ? { t: 'jette' } : { t: 'pose', i }; }
    const d = VAL[S.def[S.def.length - 1]]; let e = 0;
    for (let k = 0; k < 15; k++) if (K.n[k]) e += K.n[k] * Math.min(mini(places(k - 2))[1], mf + A.cadeau(k - 2));
    return mini(places(d))[1] + flou() < e / K.U - (P.pari || 0) ? { t: 'prend' } : { t: 'pioche' };
  }
  // Deux cartes de départ : au hasard, dans deux colonnes différentes.
  function depart(S, alea) { const a = alea() * 12 | 0; let b; do b = alea() * 12 | 0; while ((b / 3 | 0) === (a / 3 | 0)); return [a, b]; }

  return { VAL, TOT, rng, hasard, jourHash, donne, cachees, visibles, ouvertes, revele, permis, joue, bilan, NIVEAUX, FIGURES, SENS, FIN, profil, pense, depart };
})();
