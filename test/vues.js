// Captures de contrôle. node test/vues.js navigateur port dossier
const {ouvre,sl}=require('./pilote');const [,,nav,port,SP]=process.argv;
(async()=>{const A=await ouvre(nav,port,SP,70000),{js,but,shot}=A;await shot('accueil');await but('#accueil [data-do=nouvelle]');await sl(500);await js(`cfg.figs=['ermite','imperatrice','bateleur'];panneau('nouvelle')`);await sl(500);await shot('nouvelle');
await but('[data-do=distribue]');await sl(4200);await shot('depart');
await js(`cfg.vitesse=2;for(const i of [0,4])revele(i);const P={bruit:.5,duo:.9,compte:1,gene:0,elan:.4,clot:1,prud:1,pari:0};let n=0;while(n++<400&&S.tours<22){if(!occupe&&S.tour===0&&S.phase!=='fin')await agis(E.pense(S,P,Math.random));await new Promise(r=>setTimeout(r,60))}while(occupe)await new Promise(r=>setTimeout(r,60));await agis({t:'pioche'});return 1`);await sl(700);await shot('milieu');
console.log(await A.ips(1500));await A.size(1366,768);await js('dispatchEvent(new Event("resize"))');await sl(700);await shot('petit');console.log('erreurs',A.errs);await A.fin(0)})();
