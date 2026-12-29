const {E,manche}=require('./sim'),assert=require('assert');
assert.equal(E.VAL.length,150);assert.equal(E.VAL.reduce((a,b)=>a+b),760);
const val=v=>E.VAL.map((x,i)=>x===v?i:-1).filter(i=>i>=0);
// état fabriqué : mains[j] = 12 valeurs
function pose(mains,vis,pile,def){const S=E.donne(1,mains.length),pris=new Set(),tire=v=>{const i=val(v).find(i=>!pris.has(i));pris.add(i);return i};
 S.g=mains.map((m,j)=>({c:m.map(v=>v===null?-1:tire(v)),v:vis[j].slice()}));S.pile=pile.map(tire);S.def=def.map(tire);S.phase='choix';S.tour=0;return S}
const O=Array(12).fill(1),V=[5,5,1, 2,3,4, 6,7,8, 9,10,11],V2=[1,2,3,4,5,6,7,8,9,10,11,12];
{ // colonne éclipsée, défausse dans le bon ordre
 const vis=O.slice();vis[11]=0;const S=pose([V,V2],[vis,Array(12).fill(0)],[0,5],[3]);
 E.joue(S,{t:'pioche'});assert.equal(E.VAL[S.main],5);assert.equal(E.joue(S,{t:'retourne',i:11}),null);
 const ev=E.joue(S,{t:'pose',i:2});assert.deepEqual(ev.map(e=>e.e),['pose','eclipse']);assert.deepEqual(S.def.map(c=>E.VAL[c]),[3,1,5,5,5]);assert.equal(S.g[0].c[0],-1);assert.equal(S.tour,1);
 assert.equal(E.joue(S,{t:'pose',i:0}),null);assert.equal(E.joue(S,{t:'jette'}),null);
}
{ // la carte prise à la défausse doit être posée
 const S=pose([V,V2],[O.map((_,i)=>i<5?1:0),O.map(()=>0)],[0,5],[3]);E.joue(S,{t:'prend'});assert.equal(E.joue(S,{t:'jette'}),null);assert.ok(E.joue(S,{t:'pose',i:4}));
}
{ // fermeture, dernier tour, doublement
 const vis=O.slice();vis[0]=0;const S=pose([V,V.map(()=>1).map((_,i)=>[0,1,0][i%3])],[vis,O.map((_,i)=>i?1:0)],[12,12,12,12],[3]);
 E.joue(S,{t:'pioche'});E.joue(S,{t:'jette'});const ev=E.joue(S,{t:'retourne',i:0});assert.ok(ev.some(e=>e.e==='ferme'));assert.equal(S.phase,'choix');assert.equal(S.tour,1);
 E.joue(S,{t:'pioche'});E.joue(S,{t:'jette'});E.joue(S,{t:'retourne',i:0});assert.equal(S.phase,'fin');const b=E.bilan(S);assert.ok(b.double);assert.equal(b.points[0],2*b.brut[0]);assert.equal(b.points[1],4);
}
{ // un score négatif n'est jamais doublé
 const n=[-1,-1,0,-1,0,0,0,-1,0,0,0,-1],S=pose([n,[-2,-1,-2,-1,-2,-1,-2,-1,-2,0,0,-1]],[O,O],[1],[3]);S.fermeur=0;S.phase='fin';const b=E.bilan(S);assert.ok(!b.double);assert.equal(b.points[0],b.brut[0]);
}
{ // pioche vide : la défausse est remélangée sauf la carte du dessus
 const S=pose([V,V2],[O.map(()=>0),O.map(()=>0)],[],[1,2,3,4,0]);const ev=E.joue(S,{t:'pioche'});assert.equal(ev[0].e,'melange');assert.equal(S.pile.length,3);assert.deepEqual(S.def.map(c=>E.VAL[c]),[0]);
}
// conservation des cartes sur de vraies manches, reproductibilité
for(let s=0;s<250;s++){const n=2+s%3,P=Array.from({length:n},(_,j)=>E.profil(1+(s+j)%4,Object.keys(E.FIGURES)[(s+j)%6])),m=manche(P,s*31+7),S=m.S,t=[...S.pile,...S.def,...S.g.flatMap(g=>g.c.filter(c=>c>=0))];assert.equal(new Set(t).size,150);assert.equal(t.length,150);
 if(s<20)assert.deepEqual(manche(P,s*31+7).points,m.points)}
console.log('moteur : tout est bon');
