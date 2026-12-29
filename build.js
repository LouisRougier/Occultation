const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
const ico="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1c2c5c"/><circle cx="16" cy="16" r="10" fill="#e6bd68"/><circle cx="18" cy="14.5" r="8.6" fill="#101a3d"/></svg>');
const h=`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Occultation</title><link rel="icon" href="${ico}">
<style>
${r('style.css')}</style></head><body>
${r('app.html')}<script id="moteur">
${r('engine.js')}</script>
<script>
'use strict';
${['store.js','art.js','sky.js','musique.js','audio.js','jeu.js','ui.js'].map(r).join('\n')}</script></body></html>`;
fs.writeFileSync(__dirname+'/Occultation.html',h);console.log((h.length/1024|0)+' Ko');
