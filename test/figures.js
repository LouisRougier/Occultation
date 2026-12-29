// Part des manches gagnées par figure, tables de 4 à niveau égal. node test/figures.js niveau manches
const {E,manche}=require('./sim');const niv=+process.argv[2],N=+process.argv[3],F=Object.keys(E.FIGURES),g={},j={},r=E.rng(niv*991+77);F.forEach(f=>g[f]=j[f]=0);let db=0,t=0;
for(let s=0;s<N;s++){const f=F.slice().sort(()=>r()-.5).slice(0,4),m=manche(f.map(x=>E.profil(niv,x)),s*7793+niv*31+900001),mi=Math.min(...m.points);const q=m.points.filter(p=>p===mi).length;f.forEach((x,k)=>{j[x]++;if(m.points[k]===mi)g[x]+=1/q});db+=m.double;t+=m.tours/4}
console.log(E.NIVEAUX[niv].nom.padEnd(9),F.map(f=>f+' '+(100*g[f]/j[f]).toFixed(1)).join('  '),' doublés',(100*db/N).toFixed(0)+'%',' tours',(t/N).toFixed(1));
