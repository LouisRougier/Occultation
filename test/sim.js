// Simulateur commun : joue des manches entières entre profils.
const fs=require('fs'),path=require('path');
const E=new Function(fs.readFileSync(path.join(__dirname,'../src/engine.js'),'utf8')+';return Engine')();
function manche(P,seed,premier=-1){const S=E.donne(seed,P.length,premier),r=E.rng(seed^0x5bd1e995);
 P.forEach((_,j)=>E.depart(S,r).forEach(i=>E.revele(S,j,i)));const t0=S.tour;let g=0,ecl=0;
 while(S.phase!=='fin'){const a=E.pense(S,P[S.tour],r),ev=E.joue(S,a);if(!ev)throw Error('coup interdit '+JSON.stringify(a)+S.phase);for(const e of ev)if(e.e==='eclipse')ecl++;
  if(++g>3000)throw Error('manche sans fin')}
 const b=E.bilan(S);return{...b,tours:S.tours,prem:t0,ecl:ecl+b.ev.filter(e=>e.e==='eclipse').length,S}}
function partie(P,seed,lim=100){const T=P.map(()=>0);let k=0,pr=-1;while(Math.max(...T)<lim){const m=manche(P,seed+k*7919,pr);m.points.forEach((x,j)=>T[j]+=x);pr=m.fermeur;k++;if(k>80)throw Error('partie sans fin')}return{T,k}}
module.exports={E,manche,partie};
