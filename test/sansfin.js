// Aucune manche ne doit tourner en rond, même face à un joueur qui refuse de terminer. node test/sansfin.js adversaires manches
const {E,manche}=require('./sim');const n=+process.argv[2],N=+process.argv[3],F=Object.keys(E.FIGURES);let ko=0,max=0,te=0;
const tetu={bruit:.5,duo:.95,compte:1,gene:0,elan:-3,clot:-20,prud:3,pari:0};
for(let s=0;s<N;s++){const h=s%2?E.profil(4,F[s%6]):tetu;try{const m=manche([h,...Array.from({length:n},(_,k)=>E.profil(4,F[(s+k*2+1)%6]))],s*61+5);const t=m.tours/(n+1);max=Math.max(max,t)}catch(e){ko++;if(h===tetu)te++}}
console.log(n+' adv',N,'manches, sans fin :',ko,'(têtu',te+')','tours max',max.toFixed(0));
