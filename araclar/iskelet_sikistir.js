/* veri/iskelet.js + veri/iskelet-golge.js → veri/iskelet.json (kayıpsız). Çalıştırma: node araclar/iskelet_sikistir.js
   Kaynak dosyalar değişince yeniden çalıştırılır. Sonunda js/iskelet-ac.js ile açıp kaynakla bayt bayt karşılaştırır; fark varsa yazmaz.
   Köşe ya da üçgen sırasını değiştiren bir yöntem kullanmayın: bağlar ve kırıklar kayar. */
'use strict';
const fs=require('fs'), path=require('path'), vm=require('vm'), zlib=require('zlib'), KOK=path.join(__dirname,'..'), oku=f=>fs.readFileSync(path.join(KOK,f),'utf8');
const W={}; vm.runInNewContext(oku('veri/iskelet.js')+oku('veri/iskelet-golge.js'),{window:W});
const D=W.ISKELET, coz=s=>new Uint8Array(Buffer.from(s,'base64')), ab=coz(D.b64).buffer, ao=coz(W.ISKELET_GOLGE);
if(D.parts.some(p=>p.i32)) throw new Error('32 bit üçgen listesi desteklenmiyor');
const zz=d=>{ d=(d<<16)>>16; return ((d<<1)^(d>>15))&65535; }, zz8=d=>{ d=(d<<24)>>24; return ((d<<1)^(d>>7))&255; };
const kod=[], kA=[], kU=[], P=[[],[],[]], N=[[],[],[]], G=[]; let v0=0;
for(const p of D.parts){
  const q=new Uint16Array(ab,p.po,p.nv*3), n=new Int8Array(ab,p.no,p.nv*3), ix=new Uint16Array(ab,p.io,p.nf*3), F=[];
  const yaz=d=>{ d=zz(d); kA.push(d&255); kU.push(d>>8); };
  const kom=Array.from({length:p.nv},()=>[]), ko=(a,b)=>{ if(a>b) kom[a].push(b); else kom[b].push(a); };
  for(let t=0;t<ix.length;t+=3){
    const u=[ix[t],ix[t+1],ix[t+2]]; ko(u[0],u[1]); ko(u[1],u[2]); ko(u[0],u[2]); let b=-1, e=0, r=0;
    for(e=0;e<F.length&&b<0;e++) for(r=0;r<3;r++) if(u[r]===F[e][0]&&u[(r+1)%3]===F[e][1]){ b=e*3+r; yaz(u[(r+2)%3]-F[e][1]); break; }
    if(b>=0) kod.push(b); else { kod.push(255); let v=t?ix[t-3]:0; for(const x of u){ yaz(x-v); v=x; } }
    for(let k=0;k<3;k++) F.unshift([u[(k+1)%3],u[k]]); while(F.length>60) F.pop(); }
  for(let i=0;i<p.nv;i++){ const w=kom[i], ort=(a,c,m,s)=>w.length?Math.round(w.reduce((t,x)=>t+a[s+x*m+c],0)/w.length):i?a[s+(i-1)*m+c]:0;
    for(let c=0;c<3;c++){ P[c].push(zz(q[i*3+c]-ort(q,c,3,0))); N[c].push(zz8(n[i*3+c]-ort(n,c,3,0))); } G.push(zz8(ao[v0+i]-ort(ao,0,1,v0))); }
  v0+=p.nv; }
const {b64,parts,...bas}=D, basl=Buffer.from(JSON.stringify({...bas,T:kA.length,parts:parts.map(({po,no,io,...x})=>x)})), boy=Buffer.alloc(4); boy.writeUInt32LE(basl.length);
const p=P.flat(), cikti=Buffer.concat([boy,basl,...[kod,kA,kU,p.map(x=>x&255),p.map(x=>x>>8),N.flat(),G].map(x=>Buffer.from(x))]);
/* doğrulama */
const S=vm.runInNewContext(oku('js/iskelet-ac.js')+';iskeletAc',{TextDecoder})(new Uint8Array(cikti).buffer);
if(!Buffer.from(S.ao).equals(Buffer.from(ao))) throw new Error('gölge farklı');
D.parts.forEach((a,i)=>{ const b=S.D.parts[i]; for(const [k,n] of [['po',a.nv*6],['no',a.nv*3],['io',a.nf*6]]) if(!Buffer.from(ab,a[k],n).equals(Buffer.from(S.D.buf,b[k],n))) throw new Error('parça '+i+' '+k+' farklı'); for(const k in a) if(!/^[pni]o$/.test(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k])) throw new Error('parça '+i+' '+k); });
fs.writeFileSync(path.join(KOK,'veri/iskelet.json'),cikti); console.log('bire bir aynı;',D.parts.length,'parça,',cikti.length,'bayt, gzip',zlib.gzipSync(cikti,{level:6}).length);
