const dlg = $('#dlg'), feuille = $('#feuille'), nb = n => n.toLocaleString('fr-FR').replace('-', '−'), pris = v => `aria-pressed="${!!v}"`;
function ferme() { if (dlg.open) dlg.close(); }
function avis(txt, act = []) {
  const e = $('#avis'); if (!txt) { e.classList.remove('vu'); return; }
  e.replaceChildren(Object.assign(document.createElement('span'), { textContent: txt }));
  for (const [t, f, leger] of act) { const b = document.createElement('button'); b.className = 'btn' + (leger ? ' leger' : ''); b.textContent = t; b.onclick = f; e.append(b); }
  e.classList.add('vu');
}
function lune(d) { // phase réelle de la lune, dans le calendrier
  const p = ((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % 29.530588 + 29.530588) % 29.530588 / 29.530588, k = Math.cos(p * 2 * Math.PI), a = (Math.abs(k) * 9).toFixed(1);
  return `<svg viewBox="-11 -11 22 22" aria-hidden="true"><circle r="9.500" fill="#1d2b52"/><path d="M0 -9A9 9 0 0 1 0 9A${a} 9 0 0 ${k > 0 ? 0 : 1} 0 -9Z" fill="#f6dfa2" ${p > .5 ? 'transform="scale(-1 1)"' : ''}/></svg>`;
}
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const vignettes = {};
function vignette(k) { const [t, id] = k.split(':'); if (t === 'dos') return Art.back(id); if (!vignettes[id]) { const c = document.createElement('canvas'); c.width = 240; c.height = 160; Ciel.peins(c.getContext('2d'), 240, 160, id); vignettes[id] = c.toDataURL(); } return vignettes[id]; }
const vign = k => `<span class="vign" style="background-image:url(&quot;${vignette(k)}&quot;)"></span>`;
const nomDe = k => { const [t, id] = k.split(':'); return t === 'dos' ? 'le dos « ' + DOS[id][0] + ' »' : 'le ciel « ' + CIELS[id].nom + ' »'; };
const TEXTE = { 1: 'Des adversaires étourdis.', 2: 'Ils jouent correctement.', 3: 'Ils comptent les cartes.', 4: 'Presque aucune erreur.' };
const enCours = () => { const v = J || lis('partie', {}).J; return v && !v.finie && v.comptee && v.classe; };
const V = {
  nouvelle: () => `<h2>Nouvelle partie</h2>
    <div class="seg" style="width:max-content">${[['manche', 'Manche rapide'], ['partie', 'Partie en 100 points']].map(([k, n]) => `<button data-cfg="format:${k}" ${pris(cfg.format === k)}>${n}</button>`).join('')}</div>
    <p class="note" style="margin-top:9px">${cfg.format === 'manche' ? 'Une seule manche. Le plus petit total gagne.' : 'Les manches s’enchaînent jusqu’à ce qu’un joueur atteigne 100 points. Le plus petit total gagne.'}</p>
    <div class="tete"><h3>Niveau</h3></div><div class="niveaux">${[1, 2, 3, 4].map(k => `<button class="option" data-cfg="niveau:${k}" ${pris(cfg.niveau === k)}><b>${nomNiv(k)}</b>${TEXTE[k]}</button>`).join('')}</div>
    <div class="tete"><h3>Adversaires, de un à trois</h3><button class="btn" data-do="hasard">Au hasard</button></div>
    <div class="figures">${Object.entries(E.FIGURES).map(([k, f]) => `<button data-fig="${k}" ${pris(cfg.figs.includes(k))} title="${f.texte}"><img alt="" src="${Art.portrait(k)}"><b>${f.nom}</b>${f.trait}</button>`).join('')}</div>
    <p class="note" style="margin-top:10px;min-height:3em">${cfg.figs.map(f => `${E.FIGURES[f].nom} : ${E.FIGURES[f].texte.charAt(0).toLowerCase() + E.FIGURES[f].texte.slice(1)}`).join(' ')}</p>
    ${enCours() ? '<p class="note">La partie en cours sera abandonnée et sa série de victoires repartira de zéro.</p>' : ''}
    <div class="pied"><button class="btn plein" data-do="distribue">Distribuer</button></div>`,
  jour: ({ y, m } = {}) => {
    const a = new Date(), t = jourStr(a); y ??= a.getFullYear(); m ??= a.getMonth(); const L = new Date(y, m + 1, 0).getDate(), deb = (new Date(y, m, 1).getDay() + 6) % 7, serie = serieJours(); let c = '';
    for (let i = 0; i < deb; i++) c += '<span></span>';
    for (let d = 1; d <= L; d++) { const s = jourStr(new Date(y, m, d)), f = stats.jours[s]; c += `<button data-jour="${s}" class="${s === t ? 'jour ' : ''}${f ? 'fait' : ''}" ${s > t ? 'disabled' : ''} aria-label="${d} ${MOIS[m]}${f ? ', gagné' : ''}" ${f ? `title="Gagné avec ${pts(f.s)}"` : ''}>${lune(new Date(y, m, d, 22))}${d}</button>`; }
    const pv = new Date(y, m - 1, 1), nx = new Date(y, m + 1, 1), nav = (d, l, x) => `<button class="btn" data-mois="${d.getFullYear()},${d.getMonth()}" ${x ? 'disabled' : ''}>${l}</button>`;
    return `<h2>Défi du jour</h2><p>Une manche contre trois adversaires, avec les mêmes cartes toute la journée. ${serie ? `Série en cours : ${serie} jour${serie > 1 ? 's' : ''}.` : 'Gagne celui d’aujourd’hui pour commencer une série.'}</p>
    <div class="ligne" style="border:0"><div>${nav(pv, 'Mois précédent')}</div><b>${MOIS[m]} ${y}</b><div>${nav(nx, 'Mois suivant', nx > a)}</div></div>
    <div class="mois">${['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'].map(x => `<span class="note">${x}</span>`).join('')}${c}</div>
    <div class="pied"><button class="btn plein" data-jour="${t}">Jouer le défi d’aujourd’hui</button></div>`;
  },
  stats: () => {
    const T = r => jouees(r) ? Math.round(gagnees(r) / jouees(r) * 100) + ' %' : '–', L = [['Manches rapides jouées', r => nb(r.mj)], ['Manches rapides gagnées', r => nb(r.mg)], ['Parties en 100 points jouées', r => nb(r.pj)], ['Parties en 100 points gagnées', r => nb(r.pg)], ['Taux de victoire', T], ['Série en cours', r => r.serie], ['Meilleure série', r => r.meilleure]];
    return `<h2>Statistiques</h2><table><thead><tr><th></th>${LIGNES.map(k => `<th>${nomNiv(k)}</th>`).join('')}</tr></thead><tbody>${L.map(([t, f]) => `<tr><th>${t}</th>${LIGNES.map(k => `<td>${f(stats[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <div class="tuiles"><div><b>${stats.basse === null ? '–' : nb(stats.basse)}</b>meilleure manche, en points</div><div><b>${nb(stats.colonnes)}</b>colonnes éclipsées</div><div><b>${nb(stats.fermees)}</b>manches terminées par toi</div><div><b>${nb(stats.doubles)}</b>fois où tes points ont doublé</div><div><b>${Object.keys(stats.jours).length}</b>défis du jour gagnés</div></div>
    <p class="note" style="margin-top:16px">Tout est enregistré dans ce navigateur, sur cet ordinateur.</p>`;
  },
  collection: () => `<h2>Collection</h2><h3 style="margin-top:0">Dos des cartes</h3><div class="gal">${Object.entries(DOS).map(([k, [n, c, f]]) => `<button data-set="dos:${k}" ${pris(cfg.dos === k)} ${f() ? '' : 'disabled'}>${vign('dos:' + k)}${f() ? n : c}</button>`).join('')}</div>
    <h3>Ciels</h3><div class="gal ciels">${Object.entries(FONDS).map(([k, [c, f]]) => `<button data-set="ciel:${k}" ${pris(cfg.ciel === k)} ${f() ? '' : 'disabled'}>${vign('ciel:' + k)}${f() ? CIELS[k].nom : c}</button>`).join('')}</div><p class="note" style="margin-top:16px">Chaque ciel a sa musique. Toutes s’écoutent dès maintenant dans les réglages.</p>`,
  reglages: () => `<h2>Réglages</h2><label class="ligne">Effets sonores<input type="range" min="0" max="100" value="${cfg.sons}" data-reg="sons"></label><label class="ligne">Musique<input type="range" min="0" max="100" value="${cfg.musique}" data-reg="musique"></label>
    <div class="morceaux" role="group" aria-label="Morceau">${[['tapis', 'Selon le ciel'], ...Object.entries(PIECES).filter(([, p]) => !p.reprise).map(([k, p]) => [k, p.nom])].map(([k, n]) => `<button data-morceau="${k}" ${pris(cfg.morceau === k)}>${n}</button>`).join('')}</div>
    <p class="note">Reprises de Syzygie</p><div class="morceaux" style="margin-top:6px" role="group" aria-label="Morceaux de Syzygie">${Object.entries(PIECES).filter(([, p]) => p.reprise).map(([k, p]) => `<button data-morceau="${k}" ${pris(cfg.morceau === k)}>${p.nom}</button>`).join('')}</div>
    <div class="ligne"><span>Vitesse des adversaires</span><div class="seg">${[[0, 'Posée'], [1, 'Vive'], [2, 'Très vive']].map(([k, n]) => `<button data-cfg="vitesse:${k}" ${pris(cfg.vitesse === k)}>${n}</button>`).join('')}</div></div>
    <label class="ligne"><span>Effets visuels réduits<br><span class="note">Coupe les étoiles filantes et les ondes, allège les gerbes.</span></span><input type="checkbox" data-reg="calme" ${cfg.calme ? 'checked' : ''}></label>`,
  regles: () => `<h2>Comment jouer</h2><p>Tu as douze cartes, en quatre colonnes de trois, faces cachées. Le but est d’avoir le plus petit total quand la manche s’arrête. Les cartes vont de −2 à 12.</p>
    <h3>À ton tour</h3><p>Prends la carte du dessus de la pioche, ou celle de la défausse.</p><p style="margin-top:7px">Une carte de la pioche se pose à la place d’une des tiennes, cachée ou non. Tu peux aussi la défausser : dans ce cas, tu retournes une de tes cartes cachées. Une carte prise dans la défausse doit être posée.</p>
    <h3>Éclipser une colonne</h3><p>Trois cartes identiques dans une colonne s’alignent et quittent ta grille : elles ne comptent plus. Même une colonne de −2 disparaît.</p>
    <h3>Fin de la manche</h3><p>Dès qu’un joueur n’a plus de carte cachée, les autres jouent un dernier tour. Tout se retourne, puis on compte. Si celui qui a terminé n’a pas, à lui seul, le plus petit total, ses points sont doublés.</p>
    <h3>Le ciel</h3><p>Chaque joueur a son astre, qui fait le tour du soleil au rythme de ses cartes découvertes. La lune avance avec le joueur le plus proche de finir. L’éclipse totale annonce le dernier tour.</p>
    <h3>Commandes</h3><p>Clique, ou fais glisser la carte où tu veux.</p><div class="touches" style="margin-top:8px"><span><kbd>P</kbd> piocher</span><span><kbd>D</kbd> défausse</span><span><kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd> choisir une carte</span><span><kbd>Entrée</kbd> poser ou retourner</span><span><kbd>N</kbd> nouvelle partie</span><span><kbd>M</kbd> couper le son</span></div>`,
  compte: () => {
    const b = J.bilan, P2 = J.format === 'partie', tot = P2 ? J.scores : b.points, ord = tot.map((_, j) => j).sort((x, y) => tot[x] - tot[y] || x - y), min = Math.min(...tot), prem = tot.map((x, j) => x === min ? j : -1).filter(j => j >= 0);
    const titre = b.fini ? b.gagne ? prem.length > 1 ? 'Victoire partagée' : J.jour ? 'Défi du jour gagné' : 'Tu gagnes' : `${nom(prem[0])} gagne` : `Fin de la manche ${J.manche}`;
    const dbl = b.double ? `<p>${b.fermeur ? `${nom(b.fermeur)} a terminé sans avoir, à lui seul, le plus petit total : ses points sont doublés.`.replace('à lui seul', /^L’Imp|^La /.test(nom(b.fermeur)) ? 'à elle seule' : 'à lui seul') : 'Tu as terminé sans avoir, à toi seul, le plus petit total : tes points sont doublés.'}</p>` : '';
    return `<h2>${titre}</h2>${dbl}<table class="compte" style="margin-top:12px"><thead><tr><th></th><th>${P2 ? 'Cette manche' : 'Points'}</th>${P2 ? '<th>Total</th>' : ''}</tr></thead><tbody>${ord.map(j => `<tr class="${tot[j] === min ? 'mene' : ''}"><th><span class="qui">${j ? `<img alt="" src="${Art.portrait(J.figs[j - 1])}">` : '<i></i>'}${nom(j)}</span></th><td>${b.double && j === b.fermeur ? `<span class="dbl">${Art.num(b.brut[j])} × 2 =</span> ` : ''}${Art.num(b.points[j])}</td>${P2 ? `<td>${Art.num(J.scores[j])}</td>` : ''}</tr>`).join('')}</tbody></table>
    ${(b.gains || []).map(k => `<div class="gain">${vign(k)}<span style="flex:1">Tu débloques ${nomDe(k)}.</span><button class="btn plein" style="font-size:16px;padding:8px 16px" data-set="${k}">Utiliser</button></div>`).join('')}
    <div class="pied">${b.fini ? `<button class="btn plein" data-do="continuer">Nouvelle partie</button><button class="btn filet" data-do="nouvelle">Changer d’adversaires</button><button class="btn filet" data-do="rejouer">Rejouer ces cartes</button>` : '<button class="btn plein" data-do="continuer">Manche suivante</button>'}<button class="btn" data-do="table">Voir la table</button></div>`;
  },
};
let vue = null;
function panneau(k, arg) { const haut = vue === k && dlg.open ? feuille.scrollTop : 0; vue = k; feuille.innerHTML = `<button class="btn fermer" data-do="fermer" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` + V[k](arg); if (!dlg.open) dlg.showModal(); feuille.querySelector('.pied .plein')?.focus({ preventScroll: true }); feuille.scrollTop = haut; }
// Une manche terminée garde toujours un chemin vers la suite, même panneau fermé.
dlg.addEventListener('close', () => { if (J?.bilan && S?.phase === 'compte' && !occupeDistribution()) avis(J.finie ? 'La partie est terminée.' : `Manche ${J.manche} terminée.`, [[J.finie ? 'Nouvelle partie' : 'Manche suivante', continuer], ['Voir les points', () => { avis(); panneau('compte'); }, 1]]); });
const occupeDistribution = () => !totaux[0].classList.contains('vu');
const FAIRE = {
  nouvelle: () => panneau('nouvelle'), jour: () => panneau('jour'), stats: () => panneau('stats'), collection: () => panneau('collection'), reglages: () => panneau('reglages'), regles: () => panneau('regles'),
  fermer: ferme, table: ferme, distribue: () => nouvelle(), continuer, rejouer, reprendre,
  hasard: () => { const F = Object.keys(E.FIGURES).sort(() => Math.random() - .5); cfg.figs = F.slice(0, Math.max(1, cfg.figs.length)); ecris('cfg', cfg); panneau('nouvelle'); },
};
document.addEventListener('click', e => {
  if (e.target === dlg) return ferme();
  const b = e.target.closest('button'); if (!b || b.disabled) return; Son.init(); const d = b.dataset;
  if (d.do) { FAIRE[d.do](); if (e.detail) b.blur(); }
  else if (d.jour) nouvelle({ jour: d.jour });
  else if (d.mois) { const [y, m] = d.mois.split(',').map(Number); panneau('jour', { y, m }); }
  else if (d.fig) { const F = cfg.figs, i = F.indexOf(d.fig); if (i >= 0) { if (F.length === 1) return Son.refus(); F.splice(i, 1); } else { if (F.length === 3) F.shift(); F.push(d.fig); } ecris('cfg', cfg); Son.pose(); panneau('nouvelle'); }
  else if (d.cfg) { const [k, v] = d.cfg.split(':'); cfg[k] = k === 'format' ? v : +v; ecris('cfg', cfg); Son.pose(); panneau(vue); }
  else if (d.morceau) { cfg.morceau = d.morceau; ecris('cfg', cfg); $$('[data-morceau]').forEach(x => x.setAttribute('aria-pressed', x === b)); Son.morceau(true); }
  else if (d.set) { const [k, v] = d.set.split(':'); cfg[k] = v; ecris('cfg', cfg); if (k === 'ciel') { Ciel.taille(); Son.morceau(); } else { delete faces.dos; habille(); } Son.pose(); if (vue === 'collection') panneau('collection'); else { b.textContent = 'Choisi'; b.disabled = true; } }
});
document.addEventListener('input', e => { const k = e.target.dataset.reg; if (!k) return; cfg[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; cfg.muet = null; ecris('cfg', cfg); Son.volumes(); });
document.addEventListener('change', e => { if (e.target.dataset.reg === 'sons') Son.pose(); });
document.addEventListener('keydown', e => {
  if (dlg.open || !$('#accueil').classList.contains('parti') || !J || !S || e.altKey || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(), bouton = document.activeElement?.closest('button');
  const fl = { arrowleft: -3, arrowright: 3, arrowup: -1, arrowdown: 1 }[k];
  if (fl) { e.preventDefault(); const g = S.g[MOI]; let i = curseur < 0 ? (fl > 0 ? -fl : 12) : curseur; for (let n = 0; n < 12; n++) { if (Math.abs(fl) === 1) i = curseur < 0 && !n ? 0 : (i / 3 | 0) * 3 + ((i % 3) + fl + 3) % 3; else i = (i + fl + 12) % 12; if (g.c[i] >= 0) break; if (Math.abs(fl) === 1) i = (i + 3) % 12; } if (g.c[i] >= 0) curseur = i; majTable(); }
  else if (k === 'enter' || k === ' ') { if (bouton) return; e.preventDefault(); Son.init(); if (curseur >= 0 && !e.repeat) geste({ z: 'case', i: curseur }); }
  else if (e.repeat) return;
  else if (k === 'p') { Son.init(); geste({ z: 'pile' }); } else if (k === 'd') { Son.init(); geste({ z: 'def' }); }
  else if (k === 'n') { e.preventDefault(); panneau('nouvelle'); }
  else if (k === 'm') { if (cfg.muet) { [cfg.sons, cfg.musique] = cfg.muet; cfg.muet = null; } else { cfg.muet = [cfg.sons, cfg.musique]; cfg.sons = cfg.musique = 0; } ecris('cfg', cfg); Son.volumes(); avis(cfg.muet ? 'Son coupé' : 'Son rétabli'); setTimeout(() => S.phase !== 'compte' && avis(), 1400); }
});
document.addEventListener('visibilitychange', () => { Son.dort(document.hidden); if (document.hidden) sauve(); });
addEventListener('pagehide', sauve);
addEventListener('resize', () => { mesure(); Ciel.taille(); Fx.taille(); if (S) dispose(); clearTimeout(retaille); retaille = setTimeout(habille, 250); });
document.addEventListener('contextmenu', e => { if (e.target.closest('#plateau')) e.preventDefault(); });

function reprendre() {
  const p = lis('partie', {}); if (!p.S) return; $('#accueil').classList.add('parti'); S = p.S; J = p.J; const t = ++tour; mesure(); majBarre(); occupe = true; dispose(() => .05 + Math.random() * .4); majTable(); Son.recycle();
  setTimeout(() => { if (t !== tour) return; if (S.phase === 'compte') { const b = J.bilan; totaux.forEach((e, j) => { if (j >= S.n) return; e.innerHTML = Art.num(b.brut[j]) + (b.double && j === b.fermeur ? '<small>× 2</small>' : ''); e.style.setProperty('--t', TEINTES[j]); e.classList.add('vu'); }); return panneau('compte'); }
    if (S.phase === 'init') return departs(t); suite(t); }, 900);
}
(function debut() {
  mesure(); Ciel.taille(); Fx.taille(); for (const c of cartes) range(c.id, M.pile[0], -M.ch, -1); habille();
  $('#embleme').innerHTML = `<svg viewBox="-60 -60 120 120"><defs><radialGradient id="eg"><stop offset=".45" stop-color="#ffe6a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffc765" stop-opacity="0"/></radialGradient><clipPath id="ec"><circle r="28.500"/></clipPath></defs><circle r="58" fill="url(#eg)"/><path d="${Art.rays(32, 30, 52, .05)}" fill="#e6bd68"/><path d="${Art.rays(16, 30, 41, .09, Math.PI / 16)}" fill="#fff0cf"/><circle r="28" fill="#ffdf94"/><g clip-path="url(#ec)"><circle class="lune" r="27.500" fill="#0b1228"/></g></svg>`;
  const p = lis('partie', {}); if (p.S && p.J && !p.J.finie) $('#reprise').innerHTML = '<button class="btn plein" data-do="reprendre">Reprendre la partie</button>';
  requestAnimationFrame(image);
})();
