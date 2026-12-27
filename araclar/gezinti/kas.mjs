/* Spor sahnelerinin kasları: atlasın kas ağlarını (veri/kalca-anatomi.js, veri/bacak-anatomi.js) okur, her köşeyi en çok üç bölüte bağlar: gezinti/kas-bacak.json ve gezinti/kas-kol.json
     node araclar/gezinti/kas.mjs
   Ağların biçimi ve üçgenleri değişmez. Bağ: kas eklemi geçerken payı bir bölütten ötekine yumuşakça devreder; eklem merkezleri veri/eklem-eksen.js'ten. */
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import zlib from 'zlib'; import {fileURLToPath} from 'url';
const KOK=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'), oku=f=>fs.readFileSync(path.join(KOK,f),'utf8'), w={}; w.window=w; w.atob=atob; vm.createContext(w);
for(const f of ['veri/eklem-eksen.js','veri/kalca-anatomi.js','veri/bacak-anatomi.js','veri/omuz-anatomi.js']) vm.runInContext(oku(f),w);
{ const s=oku('js/anatomi-model.js'), a=s.indexOf('function modelAc'), b=s.indexOf('/* lif yönü'); vm.runInContext(s.slice(a,b),w); }
const E=w.EKLEM_EKSEN, BOL=['kok','fem','pat','tib','kalk'] /* kolda: skap, hum, ulna, rad */, SM=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
/* k: [ad, bağ türü] */
const KAS=[['ks-gluteus-maksimus','kalca'],['ks-gluteus-medius','kalca'],['ks-rektus-femoris','rektus'],['ks-vastus-lateralis','vastus'],['ks-vastus-intermedius','vastus'],['ks-vastus-medialis','vastus'],['ks-biseps-femoris-uzun','ham'],['ks-biseps-femoris-kisa','kisa'],['ks-semitendinosus','ham'],['ks-semimembranosus','ham'],['ks-gastroknemius','gas'],['ks-soleus','sol'],['ks-tibialis-anterior','ta'],['ks-biseps-uzun','bis'],['ks-biseps-kisa','bis'],['ks-triseps-uzun','tri'],['ks-triseps-lateral','triy'],['ks-triseps-medial','triy']];
const parcalar=[...w.KALCA_ANATOMI.kas,...w.BACAK_ANATOMI.kas,...w.OMUZ_ANATOMI.kas], B=[], kayit=[]; let nv=0,nf=0;
for(const [id,tur] of KAS) for(const s of ['R','L']) for(const p of parcalar.filter(x=>x.id===id&&x.s===s)){ const m=w.modelAc(p), e=E[s], P=m.P, n=m.nv, i=s==='R'?1:-1, h=e.kalca, d=e.diz.m.map((x,k)=>(x+e.diz.l[k])/2), a=e.abilek.c, pt=e.diz.p0, bag=new Uint8Array(n*5), ten=new Uint8Array(n);
  /* kalçada: ilyum/sakrumdan femura, başlangıç–yapışma doğrultusunda */ let yu=-1e9, ya=1e9; for(let k=0;k<n;k++){ yu=Math.max(yu,P[k*3+1]); ya=Math.min(ya,P[k*3+1]); }
  for(let k=0;k<n;k++){ const x=P[k*3],y=P[k*3+1],z=P[k*3+2]; ten[k]=m.ten(k)?(m.kas(k)?128:255):0; let g=[0,0,0,0,0];
    if(tur==='kalca'){ const dis=(h[0]-x)*i, t=SM(h[1]+(id==='ks-gluteus-medius'?62:70),h[1]-(id==='ks-gluteus-medius'?12:40),y-Math.max(-20,Math.min(60,dis))*.55); g=[1-t,t,0,0,0]; }
    else if(tur==='ham'){ const u=SM(h[1]-45,h[1]-190,y), v=SM(d[1]+95,d[1]-25,y); g=[1-u,u*(1-v),0,u*v,0]; }
    else if(tur==='kisa'){ const v=SM(d[1]+85,d[1]-20,y); g=[0,1-v,0,v,0]; }
    else if(tur==='rektus'){ const u=SM(h[1]+30,h[1]-110,y), v=SM(pt[1]+150,pt[1]+50,y); g=[1-u,u*(1-v),u*v,0,0]; if(y<pt[1]-3){ const q=SM(pt[1]-3,pt[1]-33,y); g=[0,0,1-q,q,0]; } }
    else if(tur==='vastus'){ const v=SM(pt[1]+140,pt[1]+45,y)*SM(-60,-15,z-pt[2]); g=[0,1-v,v,0,0]; if(y<pt[1]-3){ const q=SM(pt[1]-3,pt[1]-33,y); g=[0,0,1-q,q,0]; } }
    else if(tur==='gas'){ const v=SM(d[1]+18,d[1]-75,y), t=SM(a[1]+70,a[1]-12,y); g=[0,1-v,0,v*(1-t),v*t]; }
    else if(tur==='sol'||tur==='ta'){ const t=SM(a[1]+(tur==='ta'?45:70),a[1]-(tur==='ta'?25:12),y); g=[0,0,0,1-t,t]; }
    else { /* kol */ const gh=e.gh, dk=e.dirsek.c, u=tur==='triy'?1:SM(gh[1]+15,gh[1]-70,y), v=tur==='bis'?SM(dk[1]+45,dk[1]-25,y):SM(dk[1]+50,dk[1]+2,y); g=tur==='bis'?[1-u,u*(1-v),0,u*v,0]:[1-u,u*(1-v),u*v,0,0]; }
    let kal=255; const sira=g.map((q,j)=>[q,j]).sort((q,r)=>r[0]-q[0]); sira.slice(1).forEach(([q,j])=>{ bag[k*5+j]=Math.round(q*255); kal-=bag[k*5+j]; }); bag[k*5+sira[0][1]]=kal; }
  /* sol taraf aynalanmış olabilir: yüzler dışa baksın */ { let v=0; const I=m.I; for(let t=0;t<I.length;t+=3){ const [A,B_,C]=[I[t]*3,I[t+1]*3,I[t+2]*3], q=k=>[P[k]-P[0],P[k+1]-P[1],P[k+2]-P[2]], a1=q(A),b1=q(B_),c1=q(C); v+=a1[0]*(b1[1]*c1[2]-b1[2]*c1[1])-a1[1]*(b1[0]*c1[2]-b1[2]*c1[0])+a1[2]*(b1[0]*c1[1]-b1[1]*c1[0]); } if(v<0) for(let t=0;t<I.length;t+=3){ const x=I[t+1]; I[t+1]=I[t+2]; I[t+2]=x; } }
  /* etiketin tutunacağı nokta: karnın ortasına en yakın köşe */ let c=[0,0,0],nk=0; for(let k=0;k<n;k++) if(!ten[k]){ nk++; for(let q=0;q<3;q++) c[q]+=P[k*3+q]; } c=c.map(x=>x/nk);
  kayit.push({id,s,kol:/bis|tri/.test(tur)&&!/femoris/.test(id)?1:0,nv:n,nf:m.I.length/3,mn:p.mn,ad:p.ad,yu:+yu.toFixed(1),ya:+ya.toFixed(1),c:c.map(x=>+x.toFixed(1))}); const Q=new Uint16Array(n*3); for(let k=0;k<n*3;k++) Q[k]=Math.round((P[k]-p.mn[k%3])/p.ad); B.push([Q,m.I,bag,ten]); nv+=n; nf+=m.I.length/3; }
for(const [dosya,kol] of [['kas-bacak',0],['kas-kol',1]]){ const sec=kayit.map((k,i)=>i).filter(i=>kayit[i].kol===kol);
const bas=Buffer.from(JSON.stringify({lisans:'Kas ağları: Z-Anatomy (https://www.z-anatomy.com), CC BY-SA 4.0; iskelete oturtuldu, sadeleştirildi',bol:BOL,kas:sec.map(i=>kayit[i])})), by=Buffer.alloc(4); by.writeUInt32LE(bas.length);
const cik=Buffer.concat([by,bas,...sec.map(i=>B[i]).flatMap(([Q,I,b,t])=>[[Q,I].map(x=>{ /* fark + alt/üst bayt */ const o=x===Q?3:1, u=new Uint16Array(x.length); for(let k=0;k<x.length;k++){ const f=((x[k]-(k>=o?x[k-o]:0))<<16)>>16; u[k]=((f<<1)^(f>>15))&65535; } const r=Buffer.alloc(u.length*2); for(let k=0;k<u.length;k++){ r[k]=u[k]&255; r[k+u.length]=u[k]>>8; } return r; }),Buffer.from(b),Buffer.from(t)].flat())]);
fs.writeFileSync(path.join(KOK,'gezinti',dosya+'.json'),cik); console.log(dosya,cik.length,'gzip',zlib.gzipSync(cik).length); }
console.log(kayit.map(k=>k.id.slice(3)+k.s+' '+k.nf+' '+k.ya+'..'+k.yu).join('\n'),'\n',nf,'üçgen',nv,'köşe');
