/* İskeletin eklemleri. Merkezler ve eksenler atlasın veri/eklem-eksen.js dosyasındandır; diz, omuz kuşağı, önkol ve omurga
   hesabı atlasın js/hareket-tanim.js dosyasındakiyle aynıdır. Birim mm, açılar anatomik derece.
   DURUS.hesapla(p) → {bölüt: {q,t}}: her kemiğin dinlenme biçiminden dünyaya dönüşümü. */
'use strict';
window.DURUS=(()=>{
const E=window.EKLEM_EKSEN, V=THREE.Vector3, Q=THREE.Quaternion, RAD=Math.PI/180, X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
const v=new V(), I0={q:new Q(),t:new V()};
const don=(c,d,a,ek)=>{ const q=new Q().setFromAxisAngle(v.set(d[0],d[1],d[2]).normalize(),a*RAD), C=new V(c[0],c[1],c[2]), t=C.clone().sub(C.applyQuaternion(q)); if(ek) t.add(v.set(ek[0],ek[1],ek[2])); return {q,t}; };
const c2=(a,b)=>({q:a.q.clone().multiply(b.q),t:b.t.clone().applyQuaternion(a.q).add(a.t)}), carp=(...l)=>l.reduce(c2);
const uyg=(P,m)=>{ const o=new V(m[0],m[1],m[2]).applyQuaternion(P.q).add(P.t); return [o.x,o.y,o.z]; }, fark=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], ote=d=>({q:new Q(),t:new V(d[0],d[1],d[2])});
const lin=([x,y],a)=>{ let i=1; while(i<x.length-1&&x[i]<a) i++; const f=Math.max(0,Math.min(1,(a-x[i-1])/(x[i]-x[i-1]))); return y[i-1]+(y[i]-y[i-1])*f; };
const isr=s=>s==='R'?1:-1, oran=l=>{ const t=l.reduce((a,b)=>a+b); return l.map(x=>x/t); };
/* diz: tibianın geri kayması ve iç rotasyonu, patellanın oluktaki yolu birlikte */
function diz(s,t){ const e=E[s].diz, o=e.m.map((x,i)=>(x+e.l[i])/2), i=isr(s), tib=carp(don(o,e.d,t),don(e.m,Y,i*lin(E.diz.ir,t),[0,lin(E.diz.ky,t),0])), tt=uyg(tib,e.p1), b=lin([e.be.map((_,k)=>k*10),e.be],t), y=uyg(don([0,0,0],e.d,t+b),fark(e.p0,e.p1)); return {tib,pat:don(e.p0,e.d,.7*t,tt.map((x,k)=>x+y[k]-e.p0[k]))}; }
/* omuz kuşağı: skapula yukarı döner, klavikula ucunu izler */
function kusak(s,S){ const e=E[s], u=uyg(S,e.ak), q=new Q().setFromUnitVectors(new V(...fark(e.ak,e.sk)).normalize(),new V(...fark(u,e.sk)).normalize()), c=new V(...e.sk), K={q,t:c.clone().sub(c.clone().applyQuaternion(q))}; return {klav:K,skap:carp(ote(fark(uyg(K,e.ak),u)),S)}; }
function yukari(s,y){ const e=E[s], i=isr(s); return kusak(s,carp(ote(fark(uyg(don(e.sk,Z,-i*y*.5),e.ak),e.ak)),don(e.ak,e.skn,-i*y))); }
const BEL=['VL5','VL4','VL3','VL2','VL1','VT12'], BYN=['VC7','VC6','VC5','VC4','VC3','VC2','VC1','kafa'];
const PAY={bf:oran([20,18,16,15,14,9]),bl:oran([3,4,5,5,5,5]),br:oran([3,4,4,4,5,6]),yf:oran([11,12,13,14,12,11,10,13]),yl:oran([8,9,9,10,9,8,0,8]),yr:oran([8,8,8,8,7,6,45,0])};
const ORTA=[0,1,2].map(i=>(E.R.kalca[i]+E.L.kalca[i])/2);
const omur=(U,b,f,l,r)=>carp(U,don(E.omurga[b],Y,r),don(E.omurga[b],Z,l),don(E.omurga[b],X,f));
const yarim=(A,B,c)=>{ const q=A.q.clone().slerp(B.q,.5), a=uyg(A,c), b=uyg(B,c), m=new V((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2); return {q,t:m.sub(new V(...c).applyQuaternion(q))}; };
/* patella çıkığı (yaralanma sahnesi): patx/paty/patz oluktaki doğal yerinden femur ekseninde kayma (mm), pate/patf/patd patellanın kendi y, x, z ekseninde dönüşü; dayanak patellanın ortası */ const PATO={R:[-84,418,107],L:[84,418,107]};
/* parmak dinlenme bükümü: küçük parmağa doğru artar */
const KIV={2:[22,30,14],3:[28,36,18],4:[32,40,20],5:[34,40,20]};
/* ek (yaralanma sahneleri): kay[b] bölütün kendisini ve ondan sonrakileri kaydırır (çıkık, laksite), kir[b] yalnız ondan sonrakileri (kırığın distali);
   mt<n><taraf> metatarstır: kay ile kayarsa parmağı da gider. omuz[s] skapula ve kolu gövdeye göre taşır. Hepsi {q,t}, dinlenme koordinatında mm. p.q<parmak><eklem><taraf>: parmak eklemine ek büküm */
function hesapla(p,ek){
  const kay=ek&&ek.kay||{}, kir=ek&&ek.kir||{}, om=ek&&ek.omuz||{}, koy=(ad,M)=>W[ad]=kay[ad]?carp(M,kay[ad]):M, son=ad=>kir[ad]?carp(W[ad],kir[ad]):W[ad];
  const W={}, g=k=>p[k]||0, dn=1-(p.dn||0); /* dn=1: el atlasın dinlenme biçiminde */
  W.kok=carp(don(ORTA,Y,g('pr')),don(ORTA,Z,g('po')),don(ORTA,X,g('pt')));
  let U=W.kok; BEL.forEach((b,i)=>U=W[b]=omur(U,b,g('bf')*PAY.bf[i],g('bl')*PAY.bl[i],g('br')*PAY.br[i])); W.gogus=U;
  BYN.forEach((b,i)=>U=W[b]=omur(U,b,g('yf')*PAY.yf[i],g('yl')*PAY.yl[i],g('yr')*PAY.yr[i]));
  const SIRA=['kok',...BEL,'gogus',...BYN.slice(0,-1)], AD=['VL5','VL4','VL3','VL2','VL1','VT12','VT11']; [...AD,...BYN.slice(0,6)].forEach(b=>{ const u=b==='VT11'?'gogus':b, i=SIRA.indexOf(u), alt=b==='VC7'?'gogus':b==='VT11'?'VT12':SIRA[i-1]; W['d'+b]=yarim(W[alt],W[u],E.omurga[b]); });
  for(const s of ['R','L']){ const e=E[s], i=isr(s), k=n=>g(n+s), G=W.gogus;
    /* kol */
    const kal=Math.hypot(Math.max(0,k('oa')),Math.max(0,k('of'))), S=yukari(s,Math.max(0,kal-30)/3); const O=om[s]?carp(G,om[s]):G; koy('klav'+s,carp(G,S.klav)); W['skap'+s]=carp(O,S.skap);
    const h=carp(ote(fark(uyg(S.skap,e.gh),e.gh)),don(e.gh,Y,i*k('oy')),don(e.gh,Z,-i*k('oa')),don(e.gh,[-1,0,0],k('of')),don(e.gh,e.humd,-i*k('or'))); koy('hum'+s,carp(O,h));
    const u=koy('ulna'+s,carp(son('hum'+s),don(e.dirsek.c,e.dirsek.d,e.dirsek.sifir-k('di')))), r=W['rad'+s]=carp(u,don(e.onkol.c,e.onkol.d,-i*(k('pr')+85)));
    const b=e.bilek, R=E.R.bilek.rc, L=E.L.bilek.rc, rc=[(R[0]-L[0])/2*i,(R[1]+L[1])/2,(R[2]+L[2])/2], d=b.r.map(x=>x*i), ud=k('ud');
    W['kp'+s]=carp(son('rad'+s),don(rc,b.v,i*ud*.4),don(rc,d,k('ef')*2/3)); W['el'+s]=carp(W['kp'+s],don(b.kb,b.v,i*ud*.6),don(b.kb,d,k('ef')/3)); const el=W['el'+s], ac=(1-k('ac'))*dn;
    W['mk5'+s]=carp(el,don(e.kmk5.c,e.kmk5.f,5*ac)); const m1=W['mk1'+s]=carp(el,don(e.kmk.c,e.kmk.f,12*ac-6*dn+k('bk')),don(e.kmk.c,e.kmk.ab,14*ac-8*dn+k('ba')),don(e.kmk.c,e.kmk.d,i*12*ac));
    const p1=e.parmak[1]; koy('p11'+s,carp(m1,don(p1[0].c,p1[0].a,14*ac+(4-p1[0].sifir)*dn+k('q11')))); W['p13'+s]=carp(W['p11'+s],don(p1[1].c,p1[1].a,18*ac+(2-p1[1].sifir)*dn+k('q13')));
    for(const n of [2,3,4,5]){ let P=n===5?son('mk5'+s):el; const yel=(dn-ac)*({2:-7,3:0,4:6,5:13})[n]; e.parmak[n].forEach((f,j)=>{ const nn=new V(...f.a).cross(new V(...f.d)); P=W['p'+n+(j+1)+s]=carp(P,j?I0:don(f.c,[nn.x,nn.y,nn.z],i*yel),don(f.c,f.a,KIV[n][j]*ac+(3-f.sifir)*dn+k('q'+n+(j+1)))); }); }
    /* bacak: kalça fleksiyon, abduksiyon, iç rotasyon */
    const D=diz(s,Math.max(0,k('dz')-e.diz.sifir)), F=W['fem'+s]=carp(W.kok,don(e.kalca,Z,-i*k('ka')),don(e.kalca,Y,i*k('kr')),don(e.kalca,[-1,0,0],k('kf'))); koy('tib'+s,carp(F,D.tib)); W['pat'+s]=carp(F,D.pat); if(k('patx')||k('paty')||k('patz')||k('pate')||k('patf')||k('patd')) W['pat'+s]=carp(F,ote([k('patx'),k('paty'),k('patz')]),D.pat,don(PATO[s],Y,k('pate')),don(PATO[s],X,k('patf')),don(PATO[s],Z,k('patd')));
    koy('tal'+s,carp(W['tib'+s],don(e.abilek.c,e.abilek.d,-k('ab')))); const K=W['kalk'+s]=carp(W['tal'+s],don(e.subtalar.c,e.subtalar.d,i*k('st')));
    for(const n of [1,2,3,4,5]){ let P=koy('mt'+n+s,K); e.ayakp[n].forEach((f,j)=>{ P=W['a'+n+(n===1&&j===1?3:j+1)+s]=carp(P,don(f.c,e.ayakp[n][Math.min(j,1)].a,-(j?0:k('mt')))); }); } }
  return W; }
return {hesapla,uyg,carp,don,ote,E,ORTA};
})();
