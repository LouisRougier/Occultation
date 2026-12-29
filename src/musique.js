// Musique : cinq pièces écrites pour Occultation, une par ciel, et les cinq de Syzygie en reprise.
// Boîte à musique, harpe, verre et chœur sont calculés au premier usage : aucun fichier audio.
// Mesures séparées par « | ». Accord : basse puis voix. Mélodie : note:durée, en temps de la pièce.
const PIECES = {
  minuit: { nom: 'Douze portes', bpm: 72, temps: 4, soliste: 'boite', harpe: 'vague', gamme: [64, [0, 3, 5, 7, 10]], gloire: [55, 'B'],
    A: ['E2 G3 B3 E4|C2 G3 B3 E4|G2 G3 B3 D4|D2 F#3 A3 D4|A2 G3 C4 E4|E2 G3 B3 E4|F#2 A3 C4 E4|B1 F#3 A3 D#4',
      'B5:1.5 E6:.5 G6:1 F#6:1|E6:3 B5:1|D6:1.5 B5:.5 G5:1 B5:1|A5:3 F#5:1|C6:1.5 E6:.5 A6:1 G6:1|G6:1.5 F#6:.5 E6:2|C6:1 E6:1 A5:1 C6:1|B5:3 r:1'],
    B: ['C2 G3 C4 E4|D2 A3 D4 F#4|B1 F#3 B3 D4|E2 G3 B3 E4|A2 A3 C4 E4|D2 F#3 A3 C4|G2 G3 B3 D4|B1 F#3 A3 D#4',
      'G5:1 C6:1 E6:2|D6:1.5 E6:.5 F#6:2|F#6:1 D6:1 B5:2|G5:1 B5:1 E6:2|C6:1.5 B5:.5 A5:1 E6:1|D6:1 C6:1 A5:1 F#5:1|G5:2 B5:1 D6:1|D#6:2 F#6:1 B5:1'] },
  lactee: { nom: 'La rivière blanche', bpm: 104, vol: .93, temps: 3, soliste: 'celesta', harpe: 'valse', gamme: [63, [0, 2, 4, 7, 9]], gloire: [51, 'A'],
    A: ['Eb2 G3 Bb3 Eb4|Eb2 G3 Bb3 D4|C2 G3 C4 Eb4|C2 G3 Bb3 Eb4|Ab2 Ab3 C4 Eb4|Ab2 G3 C4 Eb4|Bb1 F3 Bb3 D4|Bb1 Ab3 Bb3 D4|Eb2 G3 Bb3 Eb4|G2 F3 B3 D4|C2 G3 C4 Eb4|Bb1 G3 C4 Eb4|Ab2 Ab3 C4 Eb4|F2 Ab3 C4 F4|Bb1 Ab3 Bb3 D4|Eb2 G3 Bb3 Eb4',
      'G5:2 Bb5:1|Bb5:1 D6:1 Bb5:1|Eb6:2 D6:1|C6:3|C6:1 Eb6:1 Ab6:1|G6:2 Eb6:1|F6:2 D6:1|Bb5:3|G5:2 Bb5:1|F6:1 D6:1 B5:1|Eb6:2 G6:1|Eb6:1 C6:1 G5:1|Ab5:1 C6:1 Eb6:1|F6:2 C6:1|D6:1 C6:1 Bb5:1|Eb6:3'],
    B: ['C2 G3 C4 Eb4|G2 G3 Bb3 D4|Ab2 Ab3 C4 Eb4|Eb2 G3 Bb3 Eb4|F2 Ab3 C4 F4|C2 G3 C4 Eb4|Ab2 Ab3 C4 Eb4|Bb1 F3 Bb3 D4',
      'Eb6:1 G6:1 Eb6:1|D6:2 Bb5:1|C6:1 Eb6:1 C6:1|Bb5:3|Ab5:1 C6:1 F6:1|Eb6:2 C6:1|Ab5:1 Bb5:1 C6:1|D6:3'] },
  polaire: { nom: 'Veille de glace', bpm: 48, vol: 1.2, temps: 4, soliste: 'verre', harpe: 'goutte', gamme: [60, [0, 2, 4, 7, 9]], gloire: [48, 'B'],
    A: ['A1 G3 C4 E4|F2 A3 C4 E4|C2 G3 C4 E4|G2 G3 B3 D4|D2 F3 A3 D4|A1 G3 C4 E4|F2 F3 A3 C4|G2 G3 C4 D4',
      'E6:3 C6:1|A5:3 C6:1|G5:2 E6:2|D6:4|F6:3 E6:1|E6:2 C6:2|A5:2 C6:1 A5:1|G5:3 r:1'],
    B: ['F2 A3 C4 F4|G2 G3 B3 D4|E2 G3 B3 E4|A1 A3 C4 E4|D2 F3 A3 D4|E2 G3 B3 D4|F2 A3 C4 E4|G2 G3 B3 D4',
      'C6:2 F6:2|D6:3 B5:1|G6:2 E6:2|C6:4|D6:2 F6:2|E6:3 D6:1|C6:2 A5:2|B5:3 r:1'] },
  noir: { nom: 'La couronne', bpm: 100, vol: .93, temps: 3, soliste: 'boite', harpe: 'valse', gamme: [62, [0, 2, 4, 7, 9]], gloire: [50, 'B'],
    A: ['B1 F#3 B3 D4|B1 F#3 B3 D4|E2 G3 B3 E4|E2 G3 B3 E4|F#2 E3 A#3 C#4|F#2 E3 A#3 C#4|B1 F#3 B3 D4|A1 F#3 B3 D4|G2 G3 B3 D4|G2 G3 B3 D4|D2 F#3 A3 D4|D2 F#3 A3 D4|C#2 G3 B3 E4|F#2 E3 A#3 C#4|B1 F#3 B3 D4|B1 F#3 B3 D4',
      'F#5:1 B5:1 D6:1|F#6:2 E6:1|G6:1 F#6:1 E6:1|B5:3|C#6:1 A#5:1 C#6:1|E6:2 F#6:1|D6:2 C#6:1|B5:3|D6:1 G6:1 F#6:1|D6:2 B5:1|A5:1 D6:1 F#6:1|A6:3|G6:1 E6:1 C#6:1|A#5:2 C#6:1|B5:3|r:3'],
    B: ['G2 G3 B3 D4|A2 A3 C#4 E4|F#2 A3 C#4 F#4|B1 F#3 B3 D4|E2 G3 B3 E4|A2 G3 C#4 E4|D2 F#3 A3 D4|F#2 E3 A#3 C#4',
      'B5:1 D6:1 G6:1|E6:2 C#6:1|A5:1 C#6:1 F#6:1|D6:3|G6:1 E6:1 B5:1|C#6:2 E6:1|F#6:2 D6:1|C#6:3'] },
  sables: { nom: 'Caravane d’étoiles', bpm: 184, vol: .82, temps: 6, soliste: 'boite', harpe: 'ronde', gamme: [60, [0, 3, 5, 7, 10]], gloire: [51, 'B'],
    A: ['G2 G3 B3 D4|G2 G3 B3 D4|Ab2 Ab3 C4 Eb4|Ab2 Ab3 C4 Eb4|G2 G3 B3 D4|G2 F3 B3 D4|F2 Ab3 C4 F4|G2 G3 B3 D4|C2 G3 C4 Eb4|C2 G3 C4 Eb4|Ab2 Ab3 C4 Eb4|Ab2 Ab3 C4 Eb4|F2 Ab3 C4 F4|F2 Ab3 C4 Eb4|G2 G3 B3 D4|G2 F3 B3 D4',
      'D6:3 B5:2 D6:1|G5:2 B5:1 D6:3|Eb6:2 D6:1 C6:3|Ab5:2 C6:1 Eb6:3|D6:3 B5:2 G5:1|B5:2 D6:1 F6:3|F6:2 Eb6:1 C6:3|B5:5 r:1|G6:3 Eb6:2 D6:1|C6:2 D6:1 Eb6:3|Eb6:2 F6:1 Eb6:3|C6:2 Eb6:1 Ab6:3|Ab6:2 F6:1 C6:3|F6:2 Eb6:1 C6:3|D6:2 B5:1 G5:3|B5:5 r:1'],
    B: ['Eb2 G3 Bb3 Eb4|Bb1 F3 Bb3 D4|C2 G3 C4 Eb4|G2 G3 Bb3 D4|Ab2 Ab3 C4 Eb4|Eb2 G3 Bb3 Eb4|F2 Ab3 C4 F4|G2 G3 B3 D4',
      'G6:3 Eb6:2 Bb5:1|F6:3 D6:3|Eb6:2 D6:1 C6:3|D6:3 Bb5:3|C6:2 Eb6:1 Ab6:3|G6:3 Eb6:3|F6:2 Eb6:1 C6:3|D6:3 B5:3'] },
  encre: { reprise: 1, nom: 'L’Astrolabe', bpm: 64, temps: 4, soliste: 'boite', harpe: 'vague', gamme: [62, [0, 2, 4, 7, 9]], gloire: [50, 'A'],
    A: ['D2 A3 D4 E4 F#4|C#2 A3 B3 C#4 E4|B1 F#3 A3 B3 D4|F#2 A3 C#4 E4|G2 G3 A3 B3 D4|F#2 A3 D4 F#4|E2 G3 B3 D4 E4|A2 G3 A3 D4 E4',
      'F#5:2 A5:1 D6:1|C#6:3 A5:1|B5:2 D6:1 F#6:1|E6:3 r:1|D6:1.5 B5:.5 G5:1 B5:1|A5:2 F#5:2|G5:1 B5:1 E6:1 D6:1|E6:3 r:1'],
    B: ['G2 G3 A3 B3 D4|G#2 G#3 B3 E4|F#2 A3 C#4 E4|B1 F#3 B3 D4|E2 G3 B3 D4|F#2 A3 C#4 E4|G2 G3 A3 B3 D4|A2 A3 C#4 E4',
      'B5:1.5 A5:.5 G5:1 B5:1|G#5:2 B5:1 E6:1|C#6:3 A5:1|D6:1 C#6:1 B5:1 F#5:1|G5:1.5 A5:.5 B5:1 D6:1|C#6:2 E6:2|D6:1 B5:1 G5:1 F#5:1|E5:1 A5:1 C#6:2'] },
  aurore: { reprise: 1, nom: 'Voiles du Nord', bpm: 46, vol: 1.2, temps: 4, soliste: 'verre', harpe: 'goutte', gamme: [67, [0, 2, 4, 7, 9]], gloire: [55, 'B'],
    A: ['E2 G3 B3 D4 F#4|C2 G3 B3 E4|B1 G3 A3 B3 D4|D2 F#3 A3 D4 E4|A1 G3 C4 E4|E2 G3 B3 E4|C2 E3 G3 B3 D4|D2 G3 A3 D4',
      'B5:3 D6:1|E6:3 D6:1|B5:2 G5:2|A5:4|C6:3 B5:1|G5:2 B5:2|E6:2 D6:1 B5:1|A5:3 r:1'],
    B: ['C2 G3 C4 E4|D2 F#3 A3 D4|B1 F#3 A3 D4|E2 G3 B3 E4|A1 G3 C4 E4|B1 F#3 A3 D4|C2 G3 B3 E4|D2 F#3 A3 D4',
      'G5:2 E6:2|F#6:3 E6:1|D6:2 B5:2|B5:4|C6:2 E6:2|D6:3 B5:1|B5:2 G5:2|A5:4'] },
  braise: { reprise: 1, nom: 'Valse du crépuscule', bpm: 92, vol: .93, temps: 3, soliste: 'boite', harpe: 'valse', gamme: [62, [0, 2, 3, 5, 7]], gloire: [53, 'B'],
    A: ['D2 A3 D4 F4|D2 A3 D4 F4|G2 Bb3 D4 G4|G2 Bb3 D4 G4|A2 G3 C#4 E4|E2 G3 C#4 E4|D2 A3 D4 F4|C2 A3 D4 F4|Bb1 Bb3 D4 F4|A1 A3 C4 F4|G2 Bb3 D4 G4|F2 A3 D4 F4|E2 G3 Bb3 D4|A2 G3 C#4 E4|D2 A3 D4 F4|D2 A3 D4 F4',
      'A5:2 D6:1|F6:1.5 E6:.5 D6:1|D6:2 Bb5:1|G5:3|C#6:2 E6:1|G6:1.5 F6:.5 E6:1|F6:2 D6:1|A5:3|D6:2 F6:1|C6:2 A5:1|Bb5:1 A5:1 G5:1|A5:3|Bb5:2 G5:1|A5:1 C#6:1 E6:1|D6:3|r:3'],
    B: ['F2 A3 C4 F4|E2 G3 C4 E4|D2 A3 D4 F4|Bb1 Bb3 D4 F4|G2 Bb3 D4 G4|C2 G3 Bb3 E4|A2 G3 C#4 E4|A2 G3 C#4 E4',
      'C6:2 A5:1|G5:2 C6:1|D6:1 E6:1 F6:1|D6:3|Bb5:2 D6:1|E6:2 D6:1|C#6:2 E6:1|A5:3'] },
  corail: { reprise: 1, nom: 'Carillons de corail', bpm: 200, vol: .8, temps: 6, soliste: 'celesta', harpe: 'ronde', gamme: [66, [0, 3, 5, 7, 10]], gloire: [57, 'B'],
    A: ['F#2 A3 C#4 E4|F#2 A3 C#4 E4|D2 A3 D4 F#4|D2 A3 D4 F#4|A2 A3 C#4 E4|A2 A3 C#4 E4|G#2 G#3 B3 E4|E2 G#3 B3 E4|F#2 A3 C#4 E4|F#2 A3 C#4 E4|D2 A3 D4 F#4|D2 A3 D4 F#4|B1 F#3 B3 D4|C#2 G#3 C#4 E4|D2 A3 D4 F#4|E2 G#3 B3 E4',
      'C#6:3 A5:2 B5:1|C#6:2 E6:1 F#6:3|F#6:3 D6:2 E6:1|F#6:2 E6:1 D6:3|E6:3 C#6:2 B5:1|E6:2 A6:1 E6:3|B5:3 G#5:2 B5:1|E6:5 r:1|C#6:3 A5:2 B5:1|C#6:2 E6:1 F#6:3|A6:3 F#6:2 E6:1|D6:2 E6:1 F#6:3|D6:3 B5:2 C#6:1|E6:2 C#6:1 G#5:3|F#5:2 A5:1 D6:3|E6:3 r:3'],
    B: ['B1 F#3 B3 D4|C#2 G#3 C#4 E4|D2 A3 D4 F#4|E2 G#3 B3 E4|B1 F#3 B3 D4|C#2 G#3 C#4 E4|D2 A3 D4 F#4|E2 A3 B3 E4',
      'B5:2 D6:1 F#6:3|E6:2 C#6:1 G#5:3|A5:2 D6:1 F#6:3|G#6:3 E6:3|F#6:2 D6:1 B5:3|C#6:2 E6:1 G#6:3|A6:3 F#6:3|E6:6'] },
  aube: { reprise: 1, nom: 'Premier matin', bpm: 72, temps: 4, soliste: 'celesta', harpe: 'vague', gamme: [65, [0, 2, 4, 7, 9]], gloire: [53, 'A'],
    A: ['F2 A3 C4 F4 G4|E2 G3 C4 E4|D2 A3 C4 F4|Bb1 F3 Bb3 D4|G2 G3 Bb3 D4 F4|A2 A3 C4 F4|Bb1 F3 Bb3 D4|C2 G3 C4 D4',
      'C5:1 F5:1 A5:1 C6:1|G5:3 C5:1|A5:1 F5:1 A5:1 D6:1|D6:1.5 C6:.5 Bb5:1 F5:1|Bb5:1 D6:1 F6:2|C6:3 A5:1|D6:1 F6:1 D6:1 Bb5:1|C6:3 r:1'],
    B: ['Bb1 F3 Bb3 D4|C2 G3 C4 E4|A2 G3 C4 E4|D2 A3 D4 F4|G2 G3 Bb3 D4 F4|C2 G3 Bb3 E4|F2 A3 C4 F4|F2 A3 C4 F4',
      'D6:2 F6:2|E6:2 G6:1 E6:1|C6:2 E6:2|D6:3 A5:1|Bb5:1 C6:1 D6:1 F6:1|E6:3 C6:1|A5:1 C6:1 F6:2|F6:3 r:1'] },
};
const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
for (const p of Object.values(PIECES)) for (const k of 'AB') p[k] = {
  acc: p[k][0].split('|').map(a => a.split(' ').map(midi)),
  mel: p[k][1].split('|').map(b => { let t = 0; return b.split(' ').map(x => { const [n, d] = x.split(':'), o = { t, d: +d, m: n === 'r' ? 0 : midi(n) }; t += +d; return o; }).filter(o => o.m); }),
};

/* ---------- instruments ---------- */
// Frappés : [rapport, amplitude, amortissement en s] ; tenus : harmoniques élargies par FFT, en boucle sans couture.
const FRAPPES = {
  boite: { bases: [74, 86], dur: 2.8, att: .001, bruit: .1, p: [[1, 1, .8], [2, .2, .6], [3.01, .13, .4], [6.27, .32, .16], [11.4, .08, .05]] },
  celesta: { bases: [74, 86], dur: 2.6, att: .003, bruit: .03, p: [[1, 1, .7], [2, .18, .5], [4, .3, .3], [10, .06, .08]] },
  carillon: { bases: [81], dur: 4.5, att: .002, bruit: 0, p: [[1, .6, 1.4], [1.003, .5, 1.5], [2.002, .22, .9], [2.76, .12, .5], [5.4, .06, .2]] },
  harpe: { bases: [48, 60, 72], dur: 3.2, att: .002, bruit: .04, p: Array.from({ length: 12 }, (_, i) => [i + 1, Math.abs(Math.sin((i + 1) * .9)) / Math.pow(i + 1, 1.25), .95 / (1 + i * .5)]) },
  basse: { bases: [36], dur: 4.5, att: .02, bruit: 0, p: [[1, 1, 1.5], [2, .4, 1], [3, .14, .6], [4, .05, .4]] },
};
const TENUS = {
  nappe: { base: 57, large: 26, h: n => 1 / Math.pow(n, 1.7), n: 14 },
  choeur: { base: 62, large: 20, h: (n, f) => (Math.exp(-(((f - 620) / 260) ** 2)) + .5 * Math.exp(-(((f - 1080) / 260) ** 2)) + .14 * Math.exp(-(((f - 2600) / 500) ** 2)) + .12) / Math.pow(n, .6), n: 18 },
  verre: { base: 79, large: 7, h: n => [0, 1, .16, .1, .03][n] || 0, n: 4 },
};
function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  const C = new Float64Array(n / 2), D = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) { C[i] = Math.cos(6.283185307179586 * i / n); D[i] = Math.sin(6.283185307179586 * i / n); }
  for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, s = n / l; for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const c = C[k * s], d = D[k * s], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
function norme(b, cible) { let m = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) m = Math.max(m, Math.abs(v)); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= cible / m; } return b; }
function frappe(ac, I, base) {
  const sr = ac.sampleRate, L = sr * I.dur | 0, b = ac.createBuffer(1, L, sr), d = b.getChannelData(0), f = hz(base);
  for (const [r, a, tau] of I.p) { if (f * r > 15000) continue; const w = 6.283185307179586 * f * r / sr, k = Math.exp(-1 / (tau * sr)), c = Math.cos(w) * k, s = Math.sin(w) * k; let x = 0, y = a; const n = Math.min(L, tau * sr * 8 | 0); for (let i = 0; i < n; i++) { d[i] += x; const X = x * c + y * s; y = y * c - x * s; x = X; } }
  if (I.bruit) for (let i = 0; i < sr * .012; i++) d[i] += (Math.random() * 2 - 1) * I.bruit * Math.exp(-i / (sr * .003));
  const A = I.att * sr | 0; for (let i = 0; i < A; i++) d[i] *= i / A; for (let i = 0; i < 2000; i++) d[L - 1 - i] *= i / 2000;
  return norme(b, .9);
}
function tenu(ac, I) {
  const N = 1 << 17, sr = ac.sampleRate, re = new Float64Array(N), im = new Float64Array(N), f = hz(I.base);
  for (let n = 1; n <= I.n; n++) {
    const c = f * n, w = (Math.pow(2, I.large / 1200) - 1) * c, a = I.h(n, c) / Math.sqrt(w); if (!a || c > 14000) continue;
    for (let k = Math.max(1, (c - 4 * w) * N / sr | 0), z = (c + 4 * w) * N / sr | 0; k <= z; k++) { const g = a * Math.exp(-(((k * sr / N - c) / w) ** 2)); for (const q of [k, N - k]) { const p = Math.random() * 6.2832; re[q] += g * Math.cos(p); im[q] += g * Math.sin(p); } }
  }
  fft(re, im); const b = ac.createBuffer(2, N, sr), l = b.getChannelData(0), r = b.getChannelData(1); for (let i = 0; i < N; i++) { l[i] = re[i]; r[i] = im[i]; } return norme(b, .9);
}

// Les instruments se calculent en tâche de fond au chargement ; à défaut, à la première note.
const Banque = (() => {
  const b = {}, ac = { sampleRate: 44100, createBuffer: (numberOfChannels, length, sampleRate) => new AudioBuffer({ numberOfChannels, length, sampleRate }) };
  const son = (k, m) => { const I = FRAPPES[k]; if (!I) return [b[k] ||= tenu(ac, TENUS[k]), TENUS[k].base]; const n = I.bases.reduce((a, c) => Math.abs(c - m) < Math.abs(a - m) ? c : a); return [b[k + n] ||= frappe(ac, I, n), n]; };
  const file = [...Object.keys(TENUS).map(k => [k, 0]), ...Object.entries(FRAPPES).flatMap(([k, I]) => I.bases.map(n => [k, n]))];
  const suite = () => { const f = file.shift(); if (f) { son(...f); setTimeout(suite, 40); } }; setTimeout(suite, 500);
  return { son, get reste() { return file.length; } };
})();

/* ---------- interprète ---------- */
// etat() rend { p : avancement 0..1, tendu : dernier tour, finie } ; programme(t) écrit les notes jusqu'à l'instant t.
function Musique(ac, sortie, etat, alea = Math.random) {
const B = {}, son = Banque.son;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.value = 6000; lp.connect(sortie);
  // salle : queue longue qui s'assourdit
  const L = ac.sampleRate * 3.6 | 0, ir = ac.createBuffer(2, L, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 900; i < L; i++) { const u = i / L; y += (Math.random() * 2 - 1 - y) * (.75 - .65 * u); d[i] = y * Math.exp(-5.2 * u) * Math.min(1, (i - 900) / 700); } }
  const salle = ac.createConvolver(); salle.buffer = ir; const retour = ac.createGain(); retour.gain.value = .6; salle.connect(retour); retour.connect(lp);
  // une couche = un volume, avec son envoi vers la salle
  for (const [k, envoi] of [['nappe', .3], ['solo', .5], ['harpe', .4], ['basse', .08], ['carillon', .8], ['choeur', .6]]) { const g = B[k] = ac.createGain(), e = ac.createGain(); g.gain.value = 0; e.gain.value = envoi; g.connect(e); e.connect(salle); g.connect(lp); }
  let id = null, P, scene = null, prochain = 0, mes = 0, sec = null, tour = 0, marche = 1, retards = 0, dernier = '', choeur = false, tendu = false;
  const pif = l => l[alea() * l.length | 0], doux = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  function note(couche, k, m, t, dur, vol, pan = 0) {
    const [b, base] = son(k, m), s = ac.createBufferSource(), g = ac.createGain(), T = Math.max(0, t); s.buffer = b; s.playbackRate.value = Math.pow(2, (m - base) / 12);
    let q = g; if (pan && ac.createStereoPanner) { q = ac.createStereoPanner(); q.pan.value = pan; g.connect(q); } q.connect(scene[couche]);
    if (TENUS[k]) { const a = k === 'verre' ? .35 : Math.min(2.2, dur * .45), r = k === 'verre' ? 1.1 : a * 1.3; s.loop = true; g.gain.value = 0; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(vol, T + a); g.gain.setValueAtTime(vol, T + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0, T + Math.max(a, dur) + r); s.start(T, alea() * 2); s.stop(T + Math.max(a, dur) + r + .05); }
    else { g.gain.value = vol; s.connect(g); s.start(T); return; }
    s.connect(g);
  }
  function lance(nom, { dans = .15, theme = null } = {}) {
    const t = ac.currentTime; if (scene) { const v = scene; for (const g of Object.values(v)) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .45); } setTimeout(() => Object.values(v).forEach(g => g.disconnect()), 4000); }
    scene = {}; for (const k in B) { scene[k] = ac.createGain(); scene[k].connect(B[k]); }
    id = nom; P = PIECES[nom]; dernier = ''; prochain = t + dans; tour = theme === 'B' ? 1 : 0; section(theme ? { th: theme, chante: 1 } : { th: 'A', chante: 0, n: P.temps === 4 ? 2 : 4 });
  }
  // Forme : le thème passe, puis la pièce respire. Chaque retour est réinstrumenté.
  function section(f) {
    if (!f) { const chante = !sec.chante; f = { th: chante ? 'AB'[tour % 2] : pif('AAB'), chante, n: chante ? undefined : 8 }; }
    const bis = tour > 1; if (f.chante) tour++; sec = { ...f, n: Math.min(f.n || 99, P[f.th].acc.length), voix: bis ? pif([P.soliste, P.soliste, 'celesta', 'boite']) : P.soliste, trous: bis ? pif([0, 0, .18]) : 0, double: bis && alea() < .4, motif: pif([P.harpe, P.harpe, P.harpe === 'valse' ? 'valse' : 'goutte']) }; mes = 0;
  }
  function mesure(t, tps) {
    const N = P.temps, [bas, ...v] = P[sec.th].acc[mes], duree = N * tps, h = x => t + x * tps + (alea() - .5) * .014, vel = () => .85 + alea() * .3;
    v.forEach((m, i) => note('nappe', 'nappe', m, t, duree, .13, (i / (v.length - 1) - .5) * .5));
    if (choeur) v.slice(-3).forEach((m, i) => note('choeur', 'choeur', m + (i ? 0 : 12), t, duree, .1, (i - 1) * .4));
    note('basse', 'basse', bas < 35 ? bas + 12 : bas, h(0), 0, .2); if (N === 4 && duree < 4.5 && alea() < .4) note('basse', 'basse', (bas < 35 ? bas + 12 : bas) + 12, h(2.5), 0, .09);
    const e = [...v, ...v.map(m => m + 12)].sort((a, b) => a - b), H = (x, i, g = 1) => note('harpe', 'harpe', e[Math.min(e.length - 1, i)], h(x), 0, .3 * g * vel(), -.35 + .7 * i / e.length);
    if (sec.motif === 'vague') [0, 1, 2, 3, 4, 3, 2, 1].forEach((i, k) => (k || alea() < .7) && H(k / 2, i + (mes % 2 && k > 3 ? 1 : 0), k % 4 ? .75 : 1));
    else if (sec.motif === 'valse') { [1, 2].forEach(x => [1, 2].forEach(i => H(x + i * .02, i, .7))); if (alea() < .35) H(2.5, 4, .6); }
    else if (sec.motif === 'ronde') [0, 2, 1, 3, 2, 4].forEach((i, k) => H(k, i + (mes % 4 === 3 ? 1 : 0), k % 3 ? .7 : 1));
    else [0, 1, 2, 3].forEach(k => alea() < .6 && H(k * N / 4 + (N === 4 && alea() < .3 ? .5 : 0), 2 + (alea() * 4 | 0), .85));
    if (tendu) { // dernier tour : un pouls à la basse, et la harpe qui insiste sur une seule note
      const r = bas < 35 ? bas + 12 : bas, pasB = N === 6 ? 3 : 1, haut = v[v.length - 1] + 12; for (let x = pasB; x < N; x += pasB) note('basse', 'basse', x % (2 * pasB) ? r : r + 12, h(x), 0, .13);
      for (let x = 0; x < N; x += N === 6 ? 1 : .5) note('harpe', 'harpe', haut, h(x), 0, (x % (N === 6 ? 3 : 1) ? .1 : .17) * vel(), .4);
    }
    const mel = P[sec.th].mel[mes];
    if (sec.chante) for (const n of mel) {
      if (n.t && alea() < sec.trous) continue; const fort = n.t ? .82 : 1; note('solo', sec.voix, n.m, h(n.t), n.d * tps, (sec.voix === 'verre' ? .2 : .34) * fort * vel(), .08);
      if (sec.double) note('solo', 'celesta', n.m - 12, h(n.t) + .02, n.d * tps, .14 * fort, -.15);
      if (!n.t && mes % 2 === 0) note('carillon', 'carillon', n.m + (n.m < 84 ? 12 : 0), h(N / 2), 0, .11, .5);
    } else if (mes % 2 && alea() < .6) { // écho d'une bribe du thème, ramenée sur l'accord
      const cl = v.map(m => m % 12), s = mel.slice(0, 2 + (alea() * 2 | 0)); for (const n of s) { let m = n.m; while (!cl.includes(m % 12)) m--; note(alea() < .5 ? 'solo' : 'carillon', 'carillon', m, h(n.t), 0, .15 * vel(), alea() - .5); }
    } else if (alea() < .5) note('carillon', 'carillon', pif(v) + 24, h(pif([1, 2])), 0, .12, alea() - .5);
  }
  function dose(e, t, vite) { // les couches suivent la partie
    const s = [e.p.toFixed(2), e.tendu, e.finie].join(); if (s === dernier) return; dernier = s; const p = e.finie ? 1 : e.p; tendu = !!e.tendu;
    const G = { nappe: tendu ? .75 : .9, solo: tendu ? .8 : 1, harpe: tendu ? 1.05 : .4 + .6 * doux(0, .35, p), basse: tendu ? 1.1 : .25 + .75 * doux(.1, .5, p), carillon: tendu ? .5 : .35 + .65 * doux(.3, .7, p), choeur: tendu ? .8 : doux(.55, .95, p) };
    choeur = G.choeur > 0; for (const k in G) { G[k] *= P.vol || 1; }
    for (const k in G) vite ? B[k].gain.setValueAtTime(G[k], t) : B[k].gain.setTargetAtTime(G[k], t, 1.6);
    const f = tendu ? 7600 : 4200 + 7000 * p; vite ? lp.frequency.setValueAtTime(f, t) : lp.frequency.setTargetAtTime(f, t, .8); marche = tendu ? 1.14 : 1; // au dernier tour, le ressort se resserre
  }
  return {
    lance, get id() { return id; }, get retards() { return retards; }, get section() { return sec && { ...sec, mes }; },
    programme(jusqua) {
      const t = ac.currentTime; dose(etat(), t, t === 0); if (prochain < t) { prochain = t + .1; retards++; }
      while (prochain < jusqua) {
        const fin = mes === sec.n - 1, tps = 60 / P.bpm / marche * (fin && sec.chante ? 1.06 : 1); mesure(prochain, tps); prochain += P.temps * tps; if (++mes >= sec.n) section();
      }
    },
  };
}
