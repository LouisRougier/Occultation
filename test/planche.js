const fs=require('fs'),A=new Function(fs.readFileSync(__dirname+'/../src/art.js','utf8')+';return Art')();
let h='<!doctype html><body style="background:#0c1a28;margin:10px"><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:8px">';
for(let v=-2;v<=12;v++)h+=`<img style="width:100%" src="${A.face(v)}">`;h+='</div><div style="display:grid;grid-template-columns:repeat(12,1fr);gap:8px;margin-top:8px">';
for(const b in A.BACKS)h+=`<img style="width:100%" src="${A.back(b)}">`;for(const p of ['ermite','chariot','imperatrice','lune','bateleur','empereur'])h+=`<img style="width:100%" src="${A.portrait(p)}">`;
h+='</div><div style="margin-top:8px">';for(let v=-2;v<=12;v++)h+=`<img style="width:56px;margin:2px" src="${A.face(v)}">`;for(const p of ['ermite','chariot','imperatrice','lune','bateleur','empereur'])h+=`<img style="width:56px;margin:2px" src="${A.portrait(p)}">`;
fs.writeFileSync(process.argv[2],h);
