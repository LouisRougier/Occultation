// Vraie souris, vrai clavier. node test/parcours.js navigateur port dossier souris|partie|reprise|formats
const {ouvre,sl}=require('./pilote');const [,,nav,port,SP,quoi]=process.argv;
(async()=>{const A=await ouvre(nav,port,SP,100000),{js,but,clic,glisse,key,shot}=A;let ko=0;const ok=(n,v,x='')=>{if(!v)ko++;console.log(nav,quoi,v?'ok  ':'KO  ',n,x===''?'':JSON.stringify(x))};
const att=async(c,ms=15000)=>{for(let i=0;i<ms/100;i++){if(await js(`return !!(${c})`))return true;await sl(100)}return false};
const calme=()=>att(`!occupe&&cartes.every(c=>c.cache||(!c.vole&&!c.prop&&Math.abs(c.vx)+Math.abs(c.vy)<20))`),L=i=>js(`return lieu(0,${i})`),pt=k=>js(`return M.${k}.slice(0,2)`);
const etat=()=>js(`return {ph:S.phase,t:S.tour,n:S.tours,main:S.main,v:S.g[0].v.reduce((a,b)=>a+b),d:S.def.length,p:S.pile.length,vides:S.g[0].c.filter(c=>c<0).length}`);
await js(`cfg.vitesse=${quoi==='souris'?2:3};cfg.niveau=1;ecris('cfg',cfg)`);
const HUM=`{bruit:.4,duo:.95,compte:1,gene:0,elan:.4,clot:1,prud:1,pari:0}`,finie=()=>js(`return S.phase==='compte'&&dlg.open`);
// joue à la souris le coup que choisirait un bon joueur
async function tourSouris(){if(await js(`return S.phase==='compte'||S.phase==='fin'`)){await sl(150);return true}if(!await att(`S.phase==='compte'||S.phase==='fin'||(!occupe&&cartes.every(c=>c.cache||(!c.vole&&!c.prop)))`))return false;const e=await etat();if(e.t!==0||e.ph==='fin'||e.ph==='compte')return true;const a=await js(`return E.pense(S,${HUM},Math.random)`);
 await clic(...(a.t==='pioche'?await pt('pile'):a.t==='prend'||a.t==='jette'?await pt('def'):await L(a.i)));await sl(60);const f=await etat();return f.ph!==e.ph||f.n!==e.n}
async function debut(){await att('!occupe');await clic(...await L(0));await sl(150);await clic(...await L(5));await att(`S.phase!=='init'`)}
if(quoi==='souris'){
 await but('#accueil [data-do=nouvelle]');await sl(400);ok('panneau',await js(`return dlg.open&&feuille.textContent.includes('Distribuer')`));
 for(const f of ['ermite','chariot'])await but(`[data-fig=${f}]`),await sl(80);ok('au moins un adversaire',await js(`return cfg.figs.length===1`));await but('[data-fig=lune]');await sl(80);await but('[data-fig=empereur]');await sl(80);await but('[data-fig=bateleur]');await sl(80);ok('trois au plus',await js(`return cfg.figs.length===3`),await js('return cfg.figs'));
 await but('[data-do=distribue]');ok('distribution',await att(`!occupe&&S.phase==='init'`));await calme();await clic(...await pt('pile'));ok('pioche refusée avant les deux cartes',(await etat()).ph==='init');
 await clic(...await L(0));await sl(80);await clic(...await L(0));ok('même carte refusée',await js('return E.ouvertes(S,0)===1'));await clic(...await L(5));ok('la manche démarre',await att(`S.phase==='choix'&&S.tour===0&&!occupe`,25000));await calme();
 let a=await etat();await clic(...await L(1));ok('grille inactive au choix',(await etat()).n===a.n&&(await etat()).ph==='choix');
 await clic(...await pt('pile'));await sl(500);let b=await etat();ok('clic pioche',b.ph==='main'&&b.main>=0&&b.p===a.p-1);await clic(...await pt('pile'));ok('une seule pioche',(await etat()).p===b.p);
 await clic(...await pt('def'));await sl(80);ok('défausser oblige à retourner',(await etat()).ph==='retourne');await clic(...await L(0));ok('pas une carte visible',(await etat()).ph==='retourne');await clic(...await L(8));ok('retourner',await js('return S.g[0].v[8]===1||S.g[0].c[8]<0'));
 const mien=()=>att(`S.phase==='choix'&&S.tour===0&&!occupe`,25000);await mien();await calme();
 a=await etat();const top=await js('return S.def.at(-1)');await glisse(...await pt('def'),...await L(3));await sl(120);ok('glisser la défausse sur la grille',await js(`return S.g[0].c.includes(${top})||S.g[0].c[3]<0`));
 await mien();await calme();await glisse(...await pt('pile'),...await pt('def'));await sl(150);ok('glisser la pioche sur la défausse',(await etat()).ph==='retourne',await etat());await clic(...await L(10));await mien();await calme();
 await glisse(...await pt('def'),20,800);await sl(400);ok('lâcher dans le vide garde la carte en main',(await etat()).ph==='prise');await calme();ok('elle revient à sa place',await js('const c=cartes[S.main];return Math.hypot(c.x-M.main[0],c.y-M.main[1])<4'));await glisse(...await pt('main'),...await L(6));ok('glisser depuis la main',await att('S.g[0].v[6]===1||S.g[0].c[6]<0',2000));
 await mien();await calme();await key('p');await sl(200);ok('clavier P',(await etat()).ph==='main');await key('d');await sl(150);ok('clavier D',(await etat()).ph==='retourne');
 const h=await js(`const g=S.g[0];return g.v.findIndex((v,i)=>!v&&g.c[i]>=0)`);await js(`curseur=${h};majTable()`);await key(' ');ok('Espace retourne la carte choisie',await att(`S.g[0].v[${h}]===1||S.g[0].c[${h}]<0`,2000));
 ok('aucun total affiché pendant la manche',await js(`return !document.querySelector('.total.vu')`));ok('images/s',true,await A.ips(1500));
}
if(quoi==='partie'){
 await js(`cfg.format='manche';cfg.figs=['imperatrice','bateleur','ermite'];nouvelle()`);await debut();let n=0,rate=0,photo=0;while(!await finie()&&n++<130){if(!await tourSouris())rate++;if(!photo&&await js(`return S.fermeur>=0&&S.phase!=='compte'`)){photo=1;await sl(600);await shot('dernier')}await sl(30)}
 ok('manche menée à son terme à la souris',await finie(),{n,rate});await sl(500);await shot('compte');ok('clics perdus',rate===0,rate);
 ok('scores justes',await js(`return J.bilan.brut.every((b,j)=>b===E.visibles(S,j))&&S.g.every((_,j)=>!E.cachees(S,j))`));ok('statistiques',await js(`return stats[1].mj===1&&stats.manches===1&&stats[1].mg===(J.bilan.gagne?1:0)`),await js('return stats[1]'));
 ok('150 cartes, sans doublon',await js(`return new Set([...S.pile,...S.def,...S.g.flatMap(g=>g.c.filter(c=>c>=0))]).size===150`));
 await key('Escape');await sl(400);ok('panneau fermé : la suite reste proposée',await js(`return document.querySelector('#avis').classList.contains('vu')&&document.querySelectorAll('#avis button').length===2`));await shot('table');await but('#avis button');ok('nouvelle manche',await att(`!occupe&&S.phase==='init'`));
}
if(quoi==='reprise'){
 await js(`cfg.format='partie';cfg.figs=['chariot','lune'];nouvelle()`);await debut();for(let i=0;i<9;i++)await tourSouris();await calme();const a=await js('return JSON.stringify([S.g,S.def,J.scores,J.manche])');await A.reload();ok('bouton Reprendre',await js(`return !!document.querySelector('[data-do=reprendre]')`));await shot('reprise');await but('[data-do=reprendre]');await sl(300);ok('même table',await js('return JSON.stringify([S.g,S.def,J.scores,J.manche])')===a);
 ok('la partie continue',await att(`!occupe&&S.tour===0`));await calme();await clic(...await pt('pile'));await sl(100);await A.reload();await but('[data-do=reprendre]');await sl(1500);ok('reprise carte en main',await js(`return S.phase==='main'&&S.main>=0&&!occupe`));
 let n=0;while(!await finie()&&n++<130){await tourSouris();await sl(20)}ok('fin de manche',await finie());const sc=await js('return J.scores');await A.reload();await but('[data-do=reprendre]');await sl(1500);ok('reprise sur le décompte',await finie()&&JSON.stringify(await js('return J.scores'))===JSON.stringify(sc),sc);
 await but('[data-do=continuer]');ok('manche 2',await att(`!occupe&&S.phase==='init'&&J.manche===2`));ok('le total est conservé',JSON.stringify(await js('return J.scores'))===JSON.stringify(sc));await shot('manche2');
}
if(quoi==='formats'){ // accéléré : parties entières, défi du jour, un contre un
 const vite=`const HUM=${HUM};const joueTout=async()=>{let n=0;while(n++<6000&&!(S.phase==='compte'&&dlg.open)){if(!occupe&&S.phase==='init')revele([0,5,9][E.ouvertes(S,0)]);else if(!occupe&&S.tour===0&&S.phase!=='compte')await agis(E.pense(S,HUM,Math.random));await new Promise(r=>setTimeout(r,8))}return n<6000};`;
 await js('cfg.calme=true');
 await js(`cfg.format='manche';cfg.figs=['empereur'];nouvelle()`);await sl(500);await shot('un');ok('un contre un',await js(vite+'return joueTout()'));
 await js(`nouvelle({jour:jourStr()})`);const c1=await js('return JSON.stringify([S.g.map(g=>g.c),J.figs,J.nj])');ok('défi du jour',await js(vite+'return joueTout()'));await js(`rejouer()`);ok('défi identique',c1===await js('return JSON.stringify([S.g.map(g=>g.c),J.figs,J.nj])'));
 await js(`cfg.format='partie';cfg.figs=['chariot','lune','ermite'];nouvelle({seed:5})`);let m=0;while(m++<4&&await js(vite+'return joueTout()')&&!await js('return J.finie'))await but('[data-do=continuer]'),await sl(200);const f=await js('return {m:J.manche,s:J.scores,f:J.finie}');ok('manches enchaînées',f.m>=3||f.f,f);await sl(300);await shot('partie');
}
ok('erreurs',!A.errs.length,A.errs);console.log(nav,quoi,ko+' échec(s)');await A.fin(ko?1:0)})();
