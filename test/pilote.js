// Pilote commun : Edge (CDP) et Firefox (WebDriver BiDi), profil jetable, vraie souris et vrai clavier.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const HOOK=`(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d===this.context.destination){const n=window.__an||(window.__an=this.context.createAnalyser());n.fftSize=32768;c.call(this,n)}return c.call(this,d,...r)}})()`;
exports.sl=sl;
exports.ouvre=async(nav,port,SP,limite=85000)=>{
 const ff=nav==='firefox',prof=`${SP}/${nav}${port}_${Date.now()}`;fs.mkdirSync(prof,{recursive:true});
 const exe=(ff?['C:/Program Files/Mozilla Firefox/firefox.exe']:['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe']).find(fs.existsSync);
 const pr=spawn(exe,ff?['--headless','--no-remote','--profile',prof,'--remote-debugging-port='+port,'about:blank']:['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+prof,'--no-first-run','about:blank'],{stdio:'ignore'});
 let ws,id=0,ctx;const W=new Map(),errs=[];
 const cd=(method,params={})=>new Promise((ok,ko)=>{W.set(++id,m=>m.error&&ff?ko(Error(method+' '+m.message)):ok(m.result));ws.send(JSON.stringify({id,method,params}))});
 const fin=async c=>{try{await Promise.race([cd(ff?'browser.close':'Browser.close'),sl(2000)])}catch{}pr.kill();process.exit(c)};
 setTimeout(()=>{console.log(nav,'DÉLAI DÉPASSÉ');fin(1)},limite);
 process.on('unhandledRejection',e=>{console.log(nav,e);fin(1)});
 const branche=async u=>{ws=new WebSocket(u);await new Promise((a,b)=>{ws.onopen=a;ws.onerror=b});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&W.has(m.id)){W.get(m.id)(m);W.delete(m.id)}
  if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description);if(m.method==='log.entryAdded'&&m.params.level==='error')errs.push(m.params.text)}};
 for(let i=0;;i++){await sl(400);try{if(ff)await branche(`ws://127.0.0.1:${port}/session`);else await branche((await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page').webSocketDebuggerUrl);break}catch(e){if(i>90)throw e}}
 const url='file:///'+path.resolve(__dirname,'../Occultation.html').replace(/\\/g,'/');const A={nav,errs,fin};
 if(ff){
  await cd('session.new',{capabilities:{}});ctx=(await cd('browsingContext.getTree')).contexts[0].context;await cd('session.subscribe',{events:['log.entryAdded']});
  await cd('script.addPreloadScript',{functionDeclaration:`()=>{${HOOK}}`});
  A.js=async x=>{const r=await cd('script.evaluate',{expression:`(async()=>JSON.stringify(await(async()=>{${x}})()))()`,target:{context:ctx},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text+' :: '+x.slice(0,90));return r.result.value===undefined?undefined:JSON.parse(r.result.value)};
  A.size=(width,height)=>cd('browsingContext.setViewport',{context:ctx,viewport:{width,height}});
  A.shot=async n=>fs.writeFileSync(`${SP}/${nav}_${n}.png`,Buffer.from((await cd('browsingContext.captureScreenshot',{context:ctx})).data,'base64'));
  const act=a=>cd('input.performActions',{context:ctx,actions:a});const mv=(x,y)=>({type:'pointerMove',x:Math.round(x),y:Math.round(y)});
  const sour=l=>act([{type:'pointer',id:'m',parameters:{pointerType:'mouse'},actions:l}]);
  A.clic=(x,y)=>sour([mv(x,y),{type:'pointerDown',button:0},{type:'pointerUp',button:0}]);
  A.glisse=(x,y,X,Y)=>{const l=[mv(x,y),{type:'pointerDown',button:0}];for(let i=1;i<=4;i++)l.push({...mv(x+(X-x)*i/4,y+(Y-y)*i/4),duration:12});l.push({type:'pointerUp',button:0});return sour(l)};
  A.key=(k,ctrl)=>{const v=k==='Escape'?'\uE00C':k,l=[{type:'keyDown',value:v},{type:'keyUp',value:v}];return act([{type:'key',id:'k',actions:ctrl?[{type:'keyDown',value:'\uE009'},...l,{type:'keyUp',value:'\uE009'}]:l}])};
  A.reload=async()=>{await cd('browsingContext.reload',{context:ctx,wait:'complete'});await sl(1300)};await A.size(1600,900);
  await cd('browsingContext.navigate',{context:ctx,url,wait:'complete'});
 }else{
  await cd('Runtime.enable');await cd('Page.enable');await cd('Page.addScriptToEvaluateOnNewDocument',{source:HOOK});
  A.js=async x=>{const r=await cd('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description+' :: '+x.slice(0,90));return r.result.value};
  A.size=(width,height)=>cd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  A.shot=async n=>fs.writeFileSync(`${SP}/${nav}_${n}.png`,Buffer.from((await cd('Page.captureScreenshot')).data,'base64'));
  const M=(type,x,y,b=1)=>cd('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:b,clickCount:1});
  A.clic=async(x,y)=>{await M('mouseMoved',x,y,0);await M('mousePressed',x,y);await M('mouseReleased',x,y,0)};
  A.glisse=async(x,y,X,Y)=>{await M('mousePressed',x,y);for(let i=1;i<=4;i++){await M('mouseMoved',x+(X-x)*i/4,y+(Y-y)*i/4);await sl(12)}await M('mouseReleased',X,Y,0)};
  A.key=async(k,ctrl)=>{const p={key:k,code:k===' '?'Space':k==='Escape'?k:'Key'+k.toUpperCase(),windowsVirtualKeyCode:k==='Escape'?27:k.toUpperCase().charCodeAt(0),modifiers:ctrl?2:0};await cd('Input.dispatchKeyEvent',{type:'keyDown',...p,...(ctrl||k==='Escape'?{}:{text:k})});await cd('Input.dispatchKeyEvent',{type:'keyUp',...p})};
  A.reload=async()=>{await cd('Page.reload');await sl(1500)};await A.size(1600,900);await cd('Page.navigate',{url});
 }
 await sl(1300);A.but=async s=>{const p=await A.js(`const r=$(${JSON.stringify(s)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`);await A.clic(...p)};
 A.ips=ms=>A.js(`const L=[];let p=performance.now(),e=p+${ms};await new Promise(r=>{const f=n=>{L.push(n-p);p=n;n<e?requestAnimationFrame(f):r()};requestAnimationFrame(f)});L.sort((a,b)=>a-b);return Math.round(L.length/${ms}*1000)+' img/s, p95 '+L[L.length*.95|0].toFixed(0)+'ms'`);
 return A};
