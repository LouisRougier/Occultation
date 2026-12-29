const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const lis = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem('occultation.' + k) || '{}') }; } catch { return { ...d }; } };
const ecris = (k, v) => { try { localStorage.setItem('occultation.' + k, JSON.stringify(v)); } catch { } };
const cfg = lis('cfg', { sons: 70, musique: 45, morceau: 'tapis', muet: null, dos: 'occultation', ciel: 'minuit', niveau: 1, format: 'manche', figs: ['ermite', 'chariot'], vitesse: 1, calme: matchMedia('(prefers-reduced-motion: reduce)').matches });
const vide = () => ({ mj: 0, mg: 0, pj: 0, pg: 0, serie: 0, meilleure: 0 }); // manches rapides et parties : jouées, gagnées
const LIGNES = [1, 2, 3, 4, 'j'];
const stats = (() => { const s = { jours: {}, colonnes: 0, manches: 0, basse: null, fermees: 0, doubles: 0, ...lis('stats', {}) }; for (const k of LIGNES) s[k] = { ...vide(), ...s[k] }; return s; })();
const jourStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function serieJours() { const d = new Date(); let n = 0; if (!stats.jours[jourStr(d)]?.jj) d.setDate(d.getDate() - 1); while (stats.jours[jourStr(d)]?.jj) { n++; d.setDate(d.getDate() - 1); } return n; }
const gagnees = r => r.mg + r.pg, jouees = r => r.mj + r.pj, victoires = () => LIGNES.reduce((a, k) => a + gagnees(stats[k]), 0);
const DOS = {
  occultation: ['Occultation', '', () => true], astrolabe: ['Astrolabe', '1 victoire', () => victoires() >= 1], constellation: ['Constellation', '15 colonnes éclipsées', () => stats.colonnes >= 15],
  meteores: ['Météores', '1 défi du jour gagné', () => Object.keys(stats.jours).length >= 1], oeil: ['Œil du ciel', '1 victoire en Difficile ou Expert', () => gagnees(stats[3]) + gagnees(stats[4]) >= 1], galaxie: ['Galaxie', 'Une manche à 5 points ou moins', () => stats.basse !== null && stats.basse <= 5],
};
const FONDS = {
  minuit: ['', () => true], lactee: ['2 victoires', () => victoires() >= 2], polaire: ['5 victoires', () => victoires() >= 5],
  noir: ['Une partie en 100 points gagnée', () => LIGNES.some(k => stats[k].pg > 0)], sables: ['10 victoires', () => victoires() >= 10],
};
const acquis = () => [...Object.keys(DOS).filter(k => DOS[k][2]()).map(k => 'dos:' + k), ...Object.keys(FONDS).filter(k => FONDS[k][1]()).map(k => 'ciel:' + k)];
if (!DOS[cfg.dos]?.[2]()) cfg.dos = 'occultation'; if (!FONDS[cfg.ciel]?.[1]()) cfg.ciel = 'minuit';
cfg.figs = cfg.figs.filter(f => Engine.FIGURES[f]).slice(0, 3); if (!cfg.figs.length) cfg.figs = ['ermite', 'chariot'];
