// Musique en jeu. node test/ambiance.js navigateur port dossier
const {ouvre,sl}=require('./pilote');const [,,nav,port,SP]=process.argv;
(async()=>{const A=await ouvre(nav,port,SP,90000),{js,but}=A;let ko=0;const ok=(n,v,x='')=>{if(!v)ko++;console.log(nav,v?'ok  ':'KO  ',n,x===''?'':JSON.stringify(x))};
const niv=ms=>js(`let s=0,n=0,m=0;const b=new Float32Array(32768),e=performance.now()+${ms};while(performance.now()<e){__an.getFloatTimeDomainData(b);for(const v of b){s+=v*v;n++;m=Math.max(m,Math.abs(v))}await new Promise(r=>setTimeout(r,350))}return [+(10*Math.log10(s/n+1e-12)).toFixed(1),+m.toFixed(2)]`);
ok('instruments prêts',await js('for(let i=0;i<90&&Banque.reste;i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,900));return Banque.reste===0'));ok('muet avant le premier geste',await js(`return !!window.__an&&__an.context.state==='suspended'`));
await but('#accueil [data-do=nouvelle]');await sl(400);await but('[data-do=distribue]');await sl(5000);ok('la pièce suit le ciel',await js(`return Son.zik.id==='minuit'`));const debut=await niv(2500);ok('niveau en jeu',debut[0]>-50&&debut[0]<-20,debut);
await js(`panneau('reglages')`);await sl(300);for(const k of ['lactee','polaire','noir','sables','aube']){await but(`[data-morceau=${k}]`);await sl(2600);const n=await niv(700);ok('morceau '+k,await js(`return Son.zik.id==='${k}'&&cfg.morceau==='${k}'`)&&n[0]>-50,n)}
await js(`ferme();cfg.ciel='noir';Son.morceau()`);ok('le choix prime sur le ciel',await js(`return Son.zik.id==='aube'`));await js(`cfg.morceau='tapis';Son.morceau()`);ok('retour au ciel',await js(`return Son.zik.id==='noir'`));await sl(2500);
await js(`revele(0);revele(5)`);await sl(300);await js(`S.fermeur=1`);await sl(6000);const t=await niv(3000);ok('dernier tour plus pressant',t[0]>debut[0]+1&&t[1]<.98,t);
await js(`tour++;S.phase='compte';J.finie=true;Son.victoire()`);const v=await niv(8000);ok('victoire non saturée',v[1]<.98,v);
await js(`Son.eclipse(12,true);Son.ferme();Son.defaite()`);const x=await niv(1500);ok('effets non saturés',x[1]<.98,x);
ok('retards',await js('return Son.zik.retards<3'),await js('return Son.zik.retards'));await js(`cfg.musique=0;Son.volumes()`);await sl(4500);const z=await niv(700);ok('volume 0 = silence',z[0]<-55,z);
ok('erreurs',!A.errs.length,A.errs);console.log(nav,ko+' échec(s)');await A.fin(0)})();
