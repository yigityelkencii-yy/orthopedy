const fs=require('fs'),K='../../'; eval(fs.readFileSync(K+'js/iskelet-ac.js','utf8').replace("'use strict';",'')+';global.iskeletAc=iskeletAc');
const b=fs.readFileSync(K+'veri/iskelet.json'), ab=new ArrayBuffer(b.length); new Uint8Array(ab).set(b); const {D,ao}=iskeletAc(ab);
const o=[]; let v=0; for(const p of D.parts){ const q=new Uint16Array(D.buf,p.po,p.nv*3), P=Array.from(q,(x,i)=>x/65535*D.ext+D.min[i%3]), n=new Int8Array(D.buf,p.no,p.nv*3); o.push({k:p.r,s:p.s,l:p.l,P,N:[...n],I:[...new Uint16Array(D.buf,p.io,p.nf*3)],ao:[...ao.subarray(v,v+p.nv)]}); v+=p.nv; } fs.writeFileSync('ham.json',JSON.stringify(o)); console.log(o.length,v);
console.log(o.filter(x=>x.s!=='R'&&x.s!=='L').map(x=>[x.k,x.s,x.l,x.P.length/3].join('|')).join('\n'));
