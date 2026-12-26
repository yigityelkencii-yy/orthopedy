/* Kas hareketi motoru: seçilen kas kasılınca kemikler kitaptaki eklem ekseninde döner; kas karnı kısalıp kalınlaşır, tendon boyu değişmez.
   Dinlenme biçimi hiç bozulmaz: kemikler yalnız konum/dönme alır, yumuşak dokuların özgün köşeleri saklanır ve kapanınca aynen geri yazılır.
   Bölüt: birlikte hareket eden kemikler. Yeni bir ağın (damar gibi) hareket etmesi için ek bir şey gerekmez: SOFT listesinde, userData.side ve
   userData.k ile durması yeter; köşeleri en yakın kemiklere göre bölütlere dağıtılır. Eklem ve kas tanımları js/hareket-tanim.js, eksenler veri/eklem-eksen.js. */
'use strict';
const HRK={bolut:{},eklem:{},kas:{},acik:null,yolOzel:{},gorunum:{}};
(()=>{
const V=THREE.Vector3, Q=THREE.Quaternion, ORNEK=260, AD=32;
const v1=new V(), v2=new V(), v3=new V(), q1=new Q();
/* ---------- bölütler: kemik ağı → bölüt adı, bölüt ağacı ---------- */
const kemikler=()=>[...parts.filter(m=>!m.userData.soft),...ctxMeshes];
let ata=null, agac=null, nokta={}, ara={}; const dis=[];
function kurAgac(){ if(ata) return; ata=HRK.ata; agac={}; let dn=0; kemikler().forEach(m=>{ if(m.userData.k==='_disk'){ dis.push(m); return; } const b=HRK.bolutOf(m.userData)||'kok'; (agac[b]=agac[b]||[]).push(m); }); }
const kabaG=m=>m.userData.kabaG||m.geometry;
function ornekler(b){ if(nokta[b]) return nokta[b]; const o=[]; let n=0; (agac[b]||[]).forEach(m=>n+=kabaG(m).attributes.position.count); const ad=Math.max(1,n/ORNEK); let k=0;
  (agac[b]||[]).forEach(m=>{ const p=kabaG(m).attributes.position; for(let i=0;i<p.count;i++) if(++k>=ad){ k-=ad; o.push(p.getX(i),p.getY(i),p.getZ(i)); } }); return nokta[b]=Float32Array.from(o); }
const arama=b=>ara[b]||(ara[b]=agac[b]?yuzeyArama(agac[b]):()=>null);
const yolu=b=>{ const l=[]; for(let x=b;x;x=ata[x]) l.unshift(x); return l; };

/* ---------- duruş: katı dönüşüm {q,t}; x' = q·x + t ---------- */
const birim=()=>({q:new Q(),t:new V()});
const carp=(a,b)=>({q:a.q.clone().multiply(b.q),t:b.t.clone().applyQuaternion(a.q).add(a.t)});
const uyg=(P,x,o)=>o.copy(x).applyQuaternion(P.q).add(P.t);
/* c'den geçen d ekseninde a derece; ek: sonradan eklenen öteleme (mm) */
HRK.don=(c,d,a,ek)=>{ const q=new Q().setFromAxisAngle(v1.set(...d).normalize(),a*Math.PI/180), C=v2.set(...c).multiplyScalar(.001), t=C.clone().applyQuaternion(q).negate().add(C); if(ek) t.add(v1.set(...ek).multiplyScalar(.001)); return {q,t}; };
HRK.carp=(...l)=>l.reduce(carp); HRK.uyg=(P,mm)=>{ const o=uyg(P,new V(...mm).multiplyScalar(.001),new V()); return [o.x*1000,o.y*1000,o.z*1000]; };
/* iki duruş arasında f kadar yol: pay noktası doğrusal, dönme küresel ilerler */
function arasi(A,B,c,f,o){ const s=f*f*(3-2*f), q=q1.copy(A.q).slerp(B.q,s); uyg(A,c,v1); uyg(B,c,v2); v1.lerp(v2,s); o.q=q.clone(); v2.copy(c).applyQuaternion(q); o.t=v1.clone().sub(v2); return o; }
const yazM=(P,A,i)=>{ const {x,y,z,w}=P.q, t=P.t; A[i]=1-2*(y*y+z*z); A[i+1]=2*(x*y-z*w); A[i+2]=2*(x*z+y*w); A[i+3]=t.x; A[i+4]=2*(x*y+z*w); A[i+5]=1-2*(x*x+z*z); A[i+6]=2*(y*z-x*w); A[i+7]=t.y; A[i+8]=2*(x*z-y*w); A[i+9]=2*(y*z+x*w); A[i+10]=1-2*(x*x+y*y); A[i+11]=t.z; };

/* ---------- hareket hazırlığı: oynayan eklemlere göre kollar ---------- */
/* hareket H: {oynar:[bölüt…] (atasına göre dönenler), taraf, durus(aci) → {bölüt: duruş (dünya)}, pay:{bölüt:[mm]}, R:{bölüt: serbest yarıçap mm}} */
function kollar(H){ // oynayan bölütlerin kökten yaprağa yolları
  const o=new Set(H.oynar), don=o=>o, ust=b=>{ for(let x=ata[b];x;x=ata[x]) if(o.has(x)) return x; return null; }, yap=H.oynar.filter(b=>!H.oynar.some(x=>x!==b&&yolu(x).includes(b)));
  return yap.map(y=>{ const l=[y]; while(ust(l[0])) l.unshift(ust(l[0])); return ['*',...l]; }); }
const grupOf=(H,b)=>{ for(let x=b;x;x=ata[x]) if(H.oynarS.has(x)) return x; return '*'; };
/* grubun yakındaki kemik noktaları */
function grupNokta(H,g){ const k=H.id+g; if(H.gn[k]) return H.gn[k]; const l=[]; if(g==='*'){ const y=new Set(); H.kol.forEach(K=>{ let x=ata[K[1]]; for(let i=0;x&&i<4;i++,x=ata[x]) y.add(x); }); (H.yakin||[]).forEach(b=>y.add(b)); Object.keys(agac).forEach(b=>{ if(y.has(b)||y.has(ata[b])&&!H.oynarS.has(b)&&grupOf(H,b)==='*') l.push(ornekler(b)); }); }
  else Object.keys(agac).forEach(b=>{ if(grupOf(H,b)===g) l.push(ornekler(b)); });
  const n=l.reduce((s,a)=>s+a.length,0), o=new Float32Array(n); let i=0; l.forEach(a=>{ o.set(a,i); i+=a.length; }); return H.gn[k]=boydan(o); }
/* noktalar y'ye göre sıralı: aynı yükseklikten iki yana gidilir, yalnız y farkı bulunan uzaklığı aşınca durulur (sonuç bütün noktalara bakmakla aynı) */
function boydan(P){ const n=P.length/3, s=Uint32Array.from({length:n},(_,i)=>i).sort((a,b)=>P[a*3+1]-P[b*3+1]), o=new Float32Array(P.length); for(let i=0;i<n;i++) for(let e=0;e<3;e++) o[i*3+e]=P[s[i]*3+e]; return o; }
function enYakin2(P,x,y,z){ const L=P.length; let d=1e9, a=0, b=L/3; while(a<b){ const m=(a+b)>>1; if(P[m*3+1]<y) a=m+1; else b=m; }
  for(let i=a*3;i<L;i+=3){ const v=P[i+1]-y, k=v*v; if(k>=d) break; const u=P[i]-x,w=P[i+2]-z,e=u*u+k+w*w; if(e<d) d=e; }
  for(let i=a*3-3;i>=0;i-=3){ const v=P[i+1]-y, k=v*v; if(k>=d) break; const u=P[i]-x,w=P[i+2]-z,e=u*u+k+w*w; if(e<d) d=e; } return d; }

/* ---------- ağ hazırlığı ---------- */
const kume=(u)=>{ const g=GK[(SID[u.k]||{}).grup]; return ['omuz','humerus','onkol','el'].includes(g)?'ust':['kalca','uyluk','diz','bacak','ayak','ayakkas'].includes(g)?'alt':'govde'; };
function komsular(I,n){ const K=Array.from({length:n},()=>new Set()); for(let i=0;i<I.length;i+=3){ const a=I[i],b=I[i+1],c=I[i+2]; K[a].add(b).add(c); K[b].add(a).add(c); K[c].add(a).add(b); } return K.map(s=>Int32Array.from(s)); }
/* aynı yerdeki köşeler (boru dikişi, uç kapağı) tek köşe sayılır */
function kaynak(P,n){ const M=new Map(), r=new Int32Array(n); for(let i=0;i<n;i++){ const k=Math.round(P[i*3]*2e5)*4194304+Math.round(P[i*3+1]*2e5), z=Math.round(P[i*3+2]*2e5); let m=M.get(k); if(!m) M.set(k,m=new Map()); const j=m.get(z); if(j==null){ m.set(z,i); r[i]=i; } else r[i]=j; } return r; }
function asilAl(m){ const g=m.geometry, a=g.attributes.position; if(a.asil) return a.asil; return a.asil={P:a.array.slice(),N:g.attributes.normal.array.slice(),n:a.count}; }
/* birlik: tek kasın ayrı ağları (gastroknemius başları ile Aşil gibi) birlikte hesaplanır; kopuk parçalar en yakın köşelerinden bağlanır */
function birlikAl(m){ const a=m.geometry.attributes.position; if(a.birlik) return a.birlik; const u=m.userData, K=HRK.kas[u.k], ek=K&&K.birlik||[]; let ms=[m]; const seg=K&&K.parca||(()=>true);
  if(K) SOFT.forEach(x=>{ const y=x.userData; if(x!==m&&y.side===u.side&&(y.k===u.k&&seg(u,y)||ek.includes(y.k)&&(!K.parcaAd||K.parcaAd.test(y.bolum||y.label)))&&!ms.some(z=>z.geometry.attributes.position===x.geometry.attributes.position)) ms.push(x); });
  let n=0; const W={ms,of:[],on:{},ayri:!!(K&&K.ayri)}; ms.forEach(x=>{ W.of.push(n); n+=x.geometry.attributes.position.count; }); W.n=n; if(ms.length===1){ W.P=asilAl(m).P; } else { W.P=new Float32Array(n*3); ms.forEach((x,i)=>W.P.set(asilAl(x).P,W.of[i]*3)); }
  W.lz=new Float32Array(n).fill(1); const I=[]; ms.forEach((x,i)=>{ const l=x.geometry.attributes.lif, o=W.of[i]; if(l) for(let j=0;j<l.count;j++) W.lz[o+j]=l.getZ(j); const ix=(x.geometry.userData.sik||x.geometry.index).array; for(let j=0;j<ix.length;j++) I.push(ix[j]+o); });
  W.kay=kaynak(W.P,n); const km=()=>komsular(I.map(i=>W.kay[i]),n); if(K) W.kom=bagla(km(),W); else Object.defineProperty(W,'kom',{get(){ return W.km||(W.km=km()); }}); ms.forEach(x=>{ if(ms.length===1||!ek.length||x===m||HRK.kas[x.userData.k]===K) x.geometry.attributes.position.birlik=W; }); a.birlik=W; return W; }
function bagla(kom,W){ const {P,kay,n}=W, c=new Int32Array(n).fill(-1), L=[]; for(let i=0;i<n;i++){ if(kay[i]!==i||c[i]>=0) continue; const y=[i], id=L.length; c[i]=id; for(let q=0;q<y.length;q++) kom[y[q]].forEach(j=>{ if(c[j]<0){ c[j]=id; y.push(j); } }); L.push(y); }
  W.ada=c; W.adaS=L.length; for(let i=0;i<n;i++) if(kay[i]!==i) c[i]=c[kay[i]]; if(L.length<2||W.ayri) return kom; const ana=L.map((l,i)=>i).sort((a,b)=>L[b].length-L[a].length), K=kom.map(x=>Array.from(x)), bag=new Set([ana[0]]); const kalan=ana.slice(1);
  /* her parçanın bağlanmış parçalara en yakın köşe çifti saklanır; yeni parça bağlanınca yalnız ona bakılır. en[k]=[uzaklık², i sırası, i, j] */
  const en=[], bak=(k,b)=>{ const A=L[k], B=L[b]; let e=en[k]||[1e9,0,0,0], d=e[0], q=e[1], I=e[2], J=e[3]; for(let u=0;u<A.length;u++){ const i=A[u], x=P[i*3], y=P[i*3+1], z=P[i*3+2]; for(let v=0;v<B.length;v++){ const j=B[v]*3, dx=x-P[j], D0=dx*dx; if(D0>d) continue; const dy=y-P[j+1], dz=z-P[j+2], D_=D0+dy*dy+dz*dz; if(D_<d||D_===d&&u<q){ d=D_; q=u; I=i; J=B[v]; } } } en[k]=[d,q,I,J]; };
  kalan.forEach(k=>bak(k,ana[0]));
  while(kalan.length){ const k=kalan.reduce((a,b)=>en[b][0]<en[a][0]?b:a), es=Math.max(9e-6,en[k][0]*1.5); for(const i of L[k]){ const x=P[i*3], y=P[i*3+1], z=P[i*3+2]; bag.forEach(b=>{ const B=L[b]; for(let v=0;v<B.length;v++){ const j=B[v], dx=x-P[j*3], D0=dx*dx; if(D0>es) continue; const dy=y-P[j*3+1], dz=z-P[j*3+2]; if(D0+dy*dy+dz*dz<=es&&K[i].length<16&&K[j].length<16){ K[i].push(j); K[j].push(i); } } }); } bag.add(k); kalan.splice(kalan.indexOf(k),1); kalan.forEach(x=>bak(x,k)); } return K.map(x=>Int32Array.from(x)); }
/* köşelerin dağılımı H'ye göre saklanır: {kati: grup} ya da {b,s,...} */
function hazirla(m,H){
  const u=m.userData, W=birlikAl(m), on=W.on; if(on[H.id]) return on[H.id];
  const kaydet=x=>on[H.id]=x, kati=g=>kaydet({kati:g}), taraf=u.side;
  if(H.taraf&&taraf!=='M'&&taraf!==H.taraf&&/^[RL]$/.test(taraf)) return kati('*'); if(H.kume&&kume(u)!==H.kume&&kume(u)!=='govde') return kati('*');
  const {P,n,kay}=W, K0=HRK.kas[u.k], K=K0&&K0.tekduze?null:K0, G=u.izgara; let kol=H.kol; const oz=HRK.yolOzel[u.k]; if(oz) kol=[oz.map(b=>grupOf(H,HRK.yan_(b,taraf))).filter((x,i,l)=>x!==l[i-1])];
  else kol=kol.map(k=>k.filter(b=>!(HRK.yan||[]).includes(b))).filter((k,i,l)=>k.length>1&&l.findIndex(x=>String(x)===String(k))===i); if(!kol.length||kol.every(k=>k.length<2)) return kati(kol.length?kol[0][0]:'*');
  /* kasın iki ucu aynı grupta ise ve arada başka grup yoksa katı gider */
  if(K){ const s=new Set([...K.b,...K.s,...(K.ara||[])].map(b=>grupOf(H,HRK.yan_(b,taraf)))); if(s.size===1) return kati([...s][0]); if(!oz) kol=kol.filter(k=>[...s].some(x=>x!=='*'&&k.includes(x))||!k.length); if(!kol.length) return kati('*');
    /* atlanabilen ara bölüt: gövdeden doğrudan humerusa giden kas skapulaya uğramaz */
    kol=kol.map(k=>k.filter(b=>s.has(b)||!(H.atla||[]).includes(b)||b==='*'&&!(H.atla||[]).includes('*'))); { const y=Math.max(...kol.map(k=>Math.max(...k.map((b,i)=>s.has(b)?i:0)))); kol=kol.map(k=>k.slice(0,Math.max(2,y+1))); const z=Math.min(...kol.map(k=>k.findIndex(b=>s.has(b))).filter(i=>i>=0)); kol=kol.map(k=>k.slice(z)).filter(k=>k.length>1); if(!kol.length) return kati('*'); } }
  const S=new Float32Array(n), B=new Uint8Array(n), sabit=new Uint8Array(n), sabD=new Float32Array(n), hucre=n>1500?new Map():null; let top=0; const kb_=!K0&&H.kolB&&kume(u)==='ust'?H.kolB:null;
  for(let i=0;i<n;i++){ if(kay[i]!==i){ S[i]=S[kay[i]]; B[i]=B[kay[i]]; continue; } const x=P[i*3],y=P[i*3+1],z=P[i*3+2]; let hk; if(hucre){ hk=Math.round(x*333)+','+Math.round(y*333)+','+Math.round(z*333); const h=hucre.get(hk); if(h){ S[i]=h[0]; B[i]=h[1]; continue; } }
    const D={}, uz=g=>D[g]!=null?D[g]:(D[g]=enYakin2(grupNokta(H,g),x,y,z)); let b=0; if(kol.length>1){ let e=1e9; kol.forEach((k,j)=>{ const ilk=k.findIndex((g,a)=>kol.some(o=>o!==k&&o[a]!==g)); let d=1e9; for(let a=Math.max(1,ilk);a<k.length;a++) d=Math.min(d,uz(k[a])); if(d<e){ e=d; b=j; } }); }
    const k=kol[b]; let s=0; for(let e=1;e<k.length;e++){ let dp=1e9,dd=1e9; for(let a=0;a<k.length;a++){ const d=uz(k[a]); if(a<e) dp=Math.min(dp,d); else dd=Math.min(dd,d); } let w=(1/(dd+1e-7))/(1/(dd+1e-7)+1/(dp+1e-7)); w=Math.max(0,Math.min(1,(w-.1)/.8));
      const c=H.payM[k[e]], R=(H.R&&H.R[k[e]]||70)*.001, r=Math.hypot(x-c.x,y-c.y,z-c.z), sb=Math.max(0,Math.min(1,(r-R*.8)/(R*.45))); w+=((w>.5?1:0)-w)*sb; if(kb_&&e<=k.indexOf(kb_.g)){ const q=(x-kb_.c.x)*kb_.d.x+(y-kb_.c.y)*kb_.d.y+(z-kb_.c.z)*kb_.d.z, f=Math.max(0,Math.min(1,(q-.005)/.06)); if(f&&uz(kb_.g)<.0025) w=Math.max(w,f*f*(3-2*f)); } s+=w; }
    S[i]=s; B[i]=b; if(hucre) hucre.set(hk,[s,b]); }
  if(G&&!K){ const lf=m.geometry.attributes.lif, L=G.L; let u0=0,u1=0,c0=0,c1=0; for(let i=0;i<n;i++){ const t=lf.getY(i)/L; if(t<.06){ u0+=S[i]; c0++; } else if(t>.94){ u1+=S[i]; c1++; } } const a=Math.round(u0/c0), b=Math.round(u1/c1); if(a===b) return kati(kol[B[0]][a]); for(let i=0;i<n;i++) S[i]=a+(b-a)*Math.max(0,Math.min(1,lf.getY(i)/L)); return bitir(); }
  { let a=1e9,b=-1e9; for(let i=0;i<n;i++){ a=Math.min(a,S[i]); b=Math.max(b,S[i]); } if(!K&&b-a<.004) return bitir(); }
  const kom=W.kom;
  if(K){ const kb=[...K.b.map(b=>[b,0]),...[...K.s,...(K.ara||[])].map(b=>[b,1])];
    kb.forEach(([b0,uc])=>{ const b=HRK.yan_(b0,taraf), g=grupOf(H,b), f=arama(b); for(let i=0;i<n;i++){ if(kay[i]!==i) continue; const j=kol[B[i]].indexOf(g); if(j<0) continue; if(uc===0&&K.sinir&&!K.sinir(P[i*3]*1000,P[i*3+1]*1000,P[i*3+2]*1000)||uc===1&&K.sinirS&&!K.sinirS(P[i*3]*1000,P[i*3+1]*1000,P[i*3+2]*1000)) continue; const r=f(P[i*3],P[i*3+1],P[i*3+2]); if(r&&r.u<((uc?K.ucS:K.ucB)||.0045)){ if(sabit[i]&&Math.abs(S[i]-j)>.01&&uc===1&&sabit[i]===1&&!K.ucS&&!(K.yakinK&&r.u<sabD[i])) continue; S[i]=j; sabit[i]=1+uc; sabD[i]=r.u; } } }); }
  /* yayma: serbest bölgede komşu ortalaması, tutunma yerleri sabit */
  const al=K?(H.yay||.12):.04, S0=S.slice(), tur=K?160:60; for(let t=0;t<tur;t++) for(let i=0;i<n;i++){ if(sabit[i]||kay[i]!==i) continue; const l=kom[i]; if(!l.length) continue; let q=0,c=0; for(let j=0;j<l.length;j++) if(B[l[j]]===B[i]||S[l[j]]<1){ q+=S[l[j]]; c++; } if(c) S[i]=(q/c+al*S0[i])/(1+al); }
  for(let i=0;i<n;i++) if(kay[i]!==i) S[i]=S[kay[i]];
  return bitir();
  function bitir(){ let mn=1e9,mx=-1e9; for(let i=0;i<n;i++){ mn=Math.min(mn,S[i]); mx=Math.max(mx,S[i]); } if(mx-mn<.004&&kol.length===1&&Math.abs(mx-Math.round(mx))<.01) return kati(kol[0][Math.round(mx)]);
    const o={kol,S,B,n,kay}; if(K){ if(W.ayri){ o.ada=W.ada; for(let q=0;q<W.adaS;q++) kasYolu(m,W,o,W.kom,K,q); if(o.hl&&!o.hl.some(Boolean)) o.r=null; } else kasYolu(m,W,o,W.kom,K,0); } else if(K0) dilim(m,W,o); return kaydet(o); }
}
/* çok parçalı sırt ve boyun kasları: omurları izler; boy oranı yükseklik dilimlerinin orta noktalarından hesaplanır */
function dilim(m,W,o){ const D=12; o.dn=D; o.dl=new Uint8Array(o.n); o.d0={}; W.ms.forEach((x,q)=>{ const of=W.of[q], n=x.geometry.attributes.position.count, P=W.P; let a=1e9,b=-1e9; for(let i=of;i<of+n;i++){ a=Math.min(a,P[i*3+1]); b=Math.max(b,P[i*3+1]); } for(let i=of;i<of+n;i++) o.dl[i]=Math.min(D-1,(P[i*3+1]-a)/(b-a)*D|0); o.d0[of]=dilimBoy(o,P,of,n,of); }); }
function dilimBoy(o,Y,of,n,ys){ const D=o.dn,c=new Float64Array(D*4); for(let i=0;i<n;i++){ const h=o.dl[of+i]*4, k=(ys+i)*3; c[h]+=Y[k]; c[h+1]+=Y[k+1]; c[h+2]+=Y[k+2]; c[h+3]++; } let t=0,q=null; for(let h=0;h<D;h++){ if(!c[h*4+3]) continue; const v=[0,1,2].map(e=>c[h*4+e]/c[h*4+3]); if(q) t+=Math.hypot(v[0]-q[0],v[1]-q[1],v[2]-q[2]); q=v; } return t; }
/* kasın boyuna düzeni: τ (0 başlangıç, 1 sonlanma), halkalar, tendon payı, yapışıklık */
const NH=40;
function kasYolu(m,W,o,kom,K,ada){
  const {n,kay,S}=o, P=W.P, lz=W.lz, tau=new Float32Array(n), bagli=new Int8Array(n).fill(-1), var1=i=>!o.ada||o.ada[i]===ada; let orta=0;
  const u=m.userData, f=(l)=>l.map(b=>arama(HRK.yan_(b,u.side))), fb=f(K.b), fs=f(K.s); let vb=0,vs=0; const du=(F,i)=>{ let d=1; F.forEach(g=>{ const r=g(P[i*3],P[i*3+1],P[i*3+2]); if(r&&r.u<d) d=r.u; }); return d; }, db=new Float32Array(n), ds=new Float32Array(n); let mb=1,ms=1;
  for(let i=0;i<n;i++){ if(!var1(i)) continue; if(kay[i]!==i){ db[i]=db[kay[i]]; ds[i]=ds[kay[i]]; continue; } db[i]=K.sinir&&!K.sinir(P[i*3]*1000,P[i*3+1]*1000,P[i*3+2]*1000)?1:du(fb,i); ds[i]=K.sinirS&&!K.sinirS(P[i*3]*1000,P[i*3+1]*1000,P[i*3+2]*1000)?1:du(fs,i); mb=Math.min(mb,db[i]); ms=Math.min(ms,ds[i]); }
  for(let i=0;i<n;i++){ if(!var1(i)) continue; const x=db[i]<Math.max(.004,K.ucB||0,mb+.002), y=ds[i]<Math.max(.004,ms+.002); if(y&&(!x||ds[i]<db[i])) bagli[i]=1, vs++; else if(x) bagli[i]=0, vb++; }
  if(!vb||!vs){ if(o.ada) (o.hl=o.hl||[])[ada]=null; return; } /* ortak kemik (femurdan patellaya inen vastuslar): sonlanma öncelikli */
  for(let i=0;i<n;i++) tau[i]=bagli[i]===1?1:bagli[i]===0?0:.5;
  for(let t=0;t<260;t++) for(let j=0;j<n;j++){ const i=t&1?n-1-j:j; if(bagli[i]>=0||kay[i]!==i||!var1(i)) continue; const l=kom[i]; if(!l.length) continue; let q=0; for(let e=0;e<l.length;e++) q+=tau[l[e]]; const y=q/l.length; tau[i]+=(y-tau[i])*1.6; }
  for(let i=0;i<n;i++){ if(kay[i]!==i) tau[i]=tau[kay[i]]; tau[i]=Math.max(0,Math.min(1,tau[i])); }
  /* halka merkezleri eşit köşe payına göre değil boyuna eşit aralıkla: τ önce sıraya, sonra yola çevrilir */
  const C=new Float64Array(NH*3), Sh=new Float64Array(NH), Kr=new Float64Array(NH), w=new Float64Array(NH); let r=tau;
  const topla=()=>{ C.fill(0); Sh.fill(0); Kr.fill(0); w.fill(0); for(let i=0;i<n;i++){ if(!var1(i)) continue; const x=r[i]*(NH-1); for(let h=Math.max(0,Math.floor(x)-1);h<=Math.min(NH-1,Math.floor(x)+2);h++){ const g=Math.exp(-((x-h)**2)/.9); w[h]+=g; for(let e=0;e<3;e++) C[h*3+e]+=g*P[i*3+e]; Sh[h]+=g*S[i]; Kr[h]+=g*(lz[i]>0?1:0); } }
    for(let h=0;h<NH;h++){ if(w[h]<1e-3){ w[h]=0; continue; } for(let e=0;e<3;e++) C[h*3+e]/=w[h]; Sh[h]/=w[h]; Kr[h]/=w[h]; } for(let h=0;h<NH;h++) if(!w[h]){ let a=h-1,b=h+1; while(b<NH&&!w[b]) b++; while(a>=0&&!w[a]) a--; const A1=a>=0?a:b,B1=b<NH?b:a,t=A1===B1?0:(h-A1)/(B1-A1); for(let e=0;e<3;e++) C[h*3+e]=C[A1*3+e]+(C[B1*3+e]-C[A1*3+e])*t; Sh[h]=Sh[A1]+(Sh[B1]-Sh[A1])*t; Kr[h]=Kr[A1]+(Kr[B1]-Kr[A1])*t; w[h]=-1; } };
  topla(); { const L=[0]; for(let h=1;h<NH;h++) L.push(L[h-1]+Math.hypot(C[h*3]-C[h*3-3],C[h*3+1]-C[h*3-2],C[h*3+2]-C[h*3-1])); const T=L[NH-1]||1, y=new Float32Array(n); for(let i=0;i<n;i++){ const x=Math.min(NH-1.001,tau[i]*(NH-1)), h=x|0; y[i]=(L[h]+(L[h+1]-L[h])*(x-h))/T; } r=y; topla(); }
  for(let t=0;t<3;t++){ const y=Kr.slice(); for(let h=1;h<NH-1;h++) Kr[h]=(y[h-1]+2*y[h]+y[h+1])/4; const z=C.slice(); for(let h=1;h<NH-1;h++) for(let e=0;e<3;e++) C[h*3+e]=(z[h*3-3+e]+2*z[h*3+e]+z[h*3+3+e])/4; }
  const yap=Float32Array.from(bagli,b=>b>=0?1:0); for(let t=0;t<7;t++) for(let i=0;i<n;i++){ const l=kom[i]; if(bagli[i]>=0||!l.length) continue; let q=0; for(let e=0;e<l.length;e++) q+=yap[l[e]]; yap[i]=q/l.length*.93; } for(let i=0;i<n;i++) if(kay[i]!==i) yap[i]=yap[kay[i]];
  { let d=9; for(let i=0;i<n;i++) if(var1(i)){ const x=Math.abs(r[i]-.95); if(x<d){ d=x; orta=i; } } }
  o.ara=K.ara; o.hl=o.hl||[]; o.hl[ada]={C,Sh,Kr,orta,yer:new Float64Array(NH),kb:new Float64Array(NH),DC:new Float64Array(NH*3)}; if(!o.r){ o.r=new Float32Array(n); o.yap=new Float32Array(n); } for(let i=0;i<n;i++) if(var1(i)){ o.r[i]=r[i]; o.yap[i]=yap[i]; } }
/* kalınlık: her köşenin karşı yüzeyi; kemiğe bakan yüz yerinde kalır */
function kalinlik(m){ const A=asilAl(m); if(A.kal) return A.kal; const P=A.P,N=A.N,n=A.n,I=m.geometry.index.array, kal=new Float32Array(n*3), kay=kaynak(P,n), kom=komsular(Array.from(I,i=>kay[i]),n), K=HRK.kas[m.userData.k], F=[...new Set([...K.b,...K.s,...(K.dayan||[])])].map(b=>arama(HRK.yan_(b,m.userData.side))), kem=(x,y,z)=>{ let d=.02; F.forEach(f=>{ const r=f(x,y,z); if(r&&r.u<d) d=r.u; }); return d; };
  for(let i=0;i<n;i++){ if(kay[i]!==i) continue; const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1, dx=-N[i*3]/l,dy=-N[i*3+1]/l,dz=-N[i*3+2]/l, x=P[i*3]+dx*2e-4,y=P[i*3+1]+dy*2e-4,z=P[i*3+2]+dz*2e-4; let en=.05;
    for(let t=0;t<I.length;t+=3){ const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3, e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2], px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x, det=e1x*px+e1y*py+e1z*pz; if(Math.abs(det)<1e-14) continue; const f=1/det, sx=x-P[a],sy=y-P[a+1],sz=z-P[a+2], uu=f*(sx*px+sy*py+sz*pz); if(uu<0||uu>1) continue; const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x, vv=f*(dx*qx+dy*qy+dz*qz); if(vv<0||uu+vv>1) continue; const d=f*(e2x*qx+e2y*qy+e2z*qz); if(d>1e-4&&d<en) en=d; }
    if(en>=.05) continue; const d0=kem(P[i*3],P[i*3+1],P[i*3+2]), d1=kem(P[i*3]+dx*en,P[i*3+1]+dy*en,P[i*3+2]+dz*en), pay=Math.max(0,Math.min(1,.5+(d0-d1)/Math.max(.004,en)*.8)); kal[i*3]=-dx*en*pay; kal[i*3+1]=-dy*en*pay; kal[i*3+2]=-dz*en*pay; }
  for(let t=0;t<14;t++){ const y=kal.slice(); for(let i=0;i<n;i++){ const l=kom[i]; if(!l.length) continue; for(let e=0;e<3;e++){ let q=0; for(let j=0;j<l.length;j++) q+=y[l[j]*3+e]; kal[i*3+e]=.5*y[i*3+e]+.5*q/l.length; } } }
  for(let i=0;i<n;i++) if(kay[i]!==i) for(let e=0;e<3;e++) kal[i*3+e]=kal[kay[i]*3+e]; return A.kal=kal; }

/* ---------- kare: duruşa göre ağları taşı ---------- */
const KT={}; function tablo(H,kol){ const k=String(kol); if(KT[k]&&KT[k].no===H.no) return KT[k].T; const n=kol.length-1, T=KT[k]?KT[k].T:new Float64Array((n*AD+1)*12), o=birim(); for(let e=0;e<n;e++) for(let i=0;i<=AD;i++){ if(i===AD&&e<n-1) continue; arasi(H.P[kol[e]],H.P[kol[e+1]],H.payM[kol[e+1]],i/AD,o); yazM(o,T,(e*AD+i)*12); } KT[k]={no:H.no,T}; return T; }
const GENIS=new THREE.Sphere(new V(0,.9,0),3); /* hareket sürerken dokunma sınırı dinlenme biçimine göre kalmasın */
const M=new Float64Array(12); function oku(T,s,son){ let x=s*AD; if(x<0) x=0; if(x>son) x=son; const i=Math.min(son-1,x|0), f=x-i, a=i*12; for(let e=0;e<12;e++) M[e]=T[a+e]+(T[a+12+e]-T[a+e])*f; }
function katiKoy(m,P){ m.quaternion.copy(P.q); m.position.copy(P.t); }
/* bükülen eklemin iç yanındaki kas kirişe çekilir: halka ancak eksenden uzaklaşıyorsa komşularının ortasına kayar (kemiğe doğru değil) */
function gerdir(H,o){ const {c,d,R}=H.ger, {C,DC}=o; DC.set(C1); let a=-1,b=-1; for(let h=0;h<NH;h++){ const x=Math.hypot(C[h*3]-c.x,C[h*3+1]-c.y,C[h*3+2]-c.z); if(x<R){ if(a<0) a=h; b=h; } } if(a<0||b-a<1){ DC.fill(0); return; } a=Math.max(1,a); b=Math.min(NH-2,b); const uz=i=>{ const x=C1[i]-c.x,y=C1[i+1]-c.y,z=C1[i+2]-c.z,k=x*d.x+y*d.y+z*d.z; return Math.hypot(x-k*d.x,y-k*d.y,z-k*d.z); };
  for(let t=0;t<60;t++) for(let j=a;j<=b;j++){ const i=(t&1?a+b-j:j)*3, e=uz(i), x=C1[i],y=C1[i+1],z=C1[i+2]; for(let k=0;k<3;k++) C1[i+k]=.5*(C1[i-3+k]+C1[i+3+k]); if(uz(i)<e){ C1[i]=x; C1[i+1]=y; C1[i+2]=z; } }
  for(let i=0;i<NH*3;i++){ DC[i]=(C1[i]-DC[i])*.8; C1[i]=C1[i]-DC[i]*.25; } }
/* gövdeden humerusa giden kas (latissimus, pektoralis major) göğüs kafesine sarılı kalır, dışarı kabarmaz: halka çekilir ama gövde ekseninden dinlenmedeki uzaklığının altına inmez */
/* deltoidin arka lifleri: kol kalkarken humerus başının arkasından gergin geçer, altına sarkmaz; dinlenmede etkisizdir */
function basSar(c,P,A,o,pay){ const {C,DC}=o; if(!o.bm){ o.bm=1; for(let h=0;h<NH;h++) o.bm=Math.min(o.bm,Math.hypot(C[h*3]-c.x,C[h*3+1]-c.y,C[h*3+2]-c.z)); } const o_=C1.slice(); DC.set(C1); const g=uyg(P,c,new V()), a=2*Math.acos(Math.min(1,Math.abs(P.q.dot(A.q))))/.9, w=pay*(a>=1?1:a*a*(3-2*a));
  for(let t=0;t<120;t++) for(let j=1;j<NH-1;j++){ const i=(t&1?NH-1-j:j)*3; for(let k=0;k<3;k++) C1[i+k]=.5*(C1[i-3+k]+C1[i+3+k]); const x=C1[i]-g.x,y=C1[i+1]-g.y,z=C1[i+2]-g.z,r=Math.hypot(x,y,z); if(r<o.bm){ const f=o.bm/(r||1); C1[i]=g.x+x*f; C1[i+1]=g.y+y*f; C1[i+2]=g.z+z*f; } } for(let i=0;i<NH*3;i++){ DC[i]=(C1[i]-DC[i])*w; C1[i]=o_[i]+DC[i]; } }
function sar(g,o){ if(!o.sr){ const y=C1.slice(); C1.set(o.C); o.sr=new Float64Array(NH*3); sar(g,o); o.sr=o.DC.slice(); C1.set(y); } const {C,DC}=o; DC.set(C1); const u=(A,i)=>Math.hypot(A[i]-g[0],A[i+2]-g[1]); for(let t=0;t<90;t++) for(let j=1;j<NH-1;j++){ const i=(t&1?NH-1-j:j)*3; for(let k=0;k<3;k++) C1[i+k]=.5*(C1[i-3+k]+C1[i+3+k]); const r=u(C1,i), m=u(C,i)*.98; if(r<m){ const f=m/(r||1); C1[i]=g[0]+(C1[i]-g[0])*f; C1[i+2]=g[1]+(C1[i+2]-g[1])*f; } } for(let i=0;i<NH*3;i++){ C1[i]-=o.sr[i]; DC[i]=C1[i]-DC[i]; } }
const S1=new Float64Array(NH), L1=new Float64Array(NH), L0=new Float64Array(NH), C1=new Float64Array(NH*3);
function agKoy(m,H){
  const o=hazirla(m,H), g=m.geometry, a=g.attributes.position; if(!H.agK.has(m)) H.agK.add(m); m.frustumCulled=false;
  if(o.kati){ if(a.oynak){ geriYaz(m); } katiKoy(m,H.P[o.kati]); return; } m.position.set(0,0,0); m.quaternion.set(0,0,0,1); if(a.hrkNo===H.no) return; a.hrkNo=H.no; if(!a.oynak){ a.oynak=true; if(!g.boundingSphere) g.computeBoundingSphere(); a.kure=g.boundingSphere; g.boundingSphere=GENIS; }
  const A=a.asil,P=A.P,N=A.N,Y=a.array,Z=g.attributes.normal.array, nb=Z instanceof Float32Array?1:127, T=o.kol.map(k=>tablo(H,k)), sn=o.kol.map(k=>(k.length-1)*AD), {S,B}=o, n=A.n, W=a.birlik, of=W.of[W.ms.findIndex(x=>x.geometry.attributes.position===a)];
  const kas=!!o.r, sarK=kas&&H.gov&&o.kol.length===1&&o.kol[0][0]==='*'&&/^hum/.test(o.kol[0][o.kol[0].length-1]), basK=kas&&H.gov&&/^omuz(Abd|Fle)/.test(H.id)&&(HRK.kas[m.userData.k].basSar||(()=>false))(m.userData)&&/^hum/.test(o.kol[0][o.kol[0].length-1]), ger=sarK||basK||kas&&H.ger&&!o.ara&&(!H.gerK||H.gerK.includes(m.userData.k)); let kal=null, hu=0, fu=0;
  if(kas){ let ot=0,om=0,oa=0; o.hl.forEach(hl=>{ if(!hl) return; const {C,Sh,Kr,yer,kb}=hl, t0=T[o.B[hl.orta]], s0=sn[o.B[hl.orta]]; let ten=0,kar=0,top=0;
    for(let h=0;h<NH;h++){ oku(t0,Sh[h],s0); const x=C[h*3],y=C[h*3+1],z=C[h*3+2]; C1[h*3]=M[0]*x+M[1]*y+M[2]*z+M[3]; C1[h*3+1]=M[4]*x+M[5]*y+M[6]*z+M[7]; C1[h*3+2]=M[8]*x+M[9]*y+M[10]*z+M[11]; }
    if(basK){ const kb=o.kol[0][o.kol[0].length-1]; basSar(H.payM[kb],H.P[kb],H.P[o.kol[0][o.kol[0].length-2]],hl,/Abd/.test(H.id)?1:.5); } else if(sarK) sar(H.gov,hl); else if(ger) gerdir(H,hl);
    for(let h=0;h<NH;h++){ const x=C[h*3],y=C[h*3+1],z=C[h*3+2]; if(h){ L0[h]=Math.hypot(x-C[h*3-3],y-C[h*3-2],z-C[h*3-1]); L1[h]=L1[h-1]+Math.hypot(C1[h*3]-C1[h*3-3],C1[h*3+1]-C1[h*3-2],C1[h*3+2]-C1[h*3-1]); const k=(Kr[h]+Kr[h-1])/2; ten+=L0[h]*(1-k); kar+=L0[h]*k; } else { L0[0]=L1[0]=0; } }
    { /* boy değişimi: kaldıraç kolu × dönme; bükülen eklemde (gerdir) yolun kendisi ölçülür */ const kl=o.kol[B[hl.orta]]; let D=0; for(let e=1;e<kl.length;e++){ const A_=H.P[kl[e-1]], c=H.payM[kl[e]]; q1.copy(A_.q).conjugate().multiply(H.P[kl[e]].q); if(q1.w<0){ q1.x*=-1; q1.y*=-1; q1.z*=-1; q1.w*=-1; } const sa=Math.hypot(q1.x,q1.y,q1.z); if(sa<1e-6) continue; const te=2*Math.atan2(sa,q1.w)/sa, dx=q1.x*te,dy=q1.y*te,dz=q1.z*te, g=x=>Math.max(0,Math.min(1,x-e+1));
        for(let h=1;h<NH;h++){ const ds=g(Sh[h])-g(Sh[h-1]); if(!ds) continue; const i=h*3, tx=C[i]-C[i-3],ty=C[i+1]-C[i-2],tz=C[i+2]-C[i-1], l=Math.hypot(tx,ty,tz)||1, px=(C[i]+C[i-3])/2-c.x,py=(C[i+1]+C[i-2])/2-c.y,pz=(C[i+2]+C[i-1])/2-c.z; D+=ds*((dy*pz-dz*py)*tx+(dz*px-dx*pz)*ty+(dx*py-dy*px)*tz)/l; } } hl.mom=1+D/(ten+kar); }
    top=L1[NH-1]; hl.oran=top/(ten+kar); /* seçilen kasta kitaptaki eylem yönüyle uyuşan ölçü (secKas), ötekilerde: gerilen eklemde yol, öbürlerinde kaldıraç kolu */
    const sc=H.kas===m.userData.k&&H.olc&&H.olc[a.uuid_]; let or=sc?(sc.o==='mom'?hl.mom:hl.oran)-sc.ek*(H.t||0):ger?hl.oran:hl.mom; hl.top=(ten+kar)*or; const k=kar>.004?(hl.top-ten)/kar:or, kk=Math.max(.42,Math.min(2.1,k)), duz=(ten+kar*kk)/top; hl.k=k; ot+=hl.oran; om+=hl.mom; oa++;
    let q=0,j=1; for(let h=0;h<NH;h++){ if(h){ const c=(Kr[h]+Kr[h-1])/2; q+=L0[h]*(1-c+c*kk)/duz; } while(j<NH-1&&L1[j]<q) j++; const d=L1[j]-L1[j-1]; yer[h]=h===NH-1?NH-1:Math.max(0,Math.min(NH-1,j-1+(d>1e-9?(q-L1[j-1])/d:0))); kb[h]=Math.pow(kk,-.72*Kr[h])-1; } });
    o.oran=ot/oa; o.mom=om/oa;
    if(m.userData.k===H.kas||a.asil.kal||HRK.hepKal) kal=kalinlik(m); }
  for(let i=0;i<n;i++){ let x=P[i*3],y=P[i*3+1],z=P[i*3+2],s=S[of+i];
    const hl=kas?o.hl[o.ada?o.ada[of+i]:0]:null; if(hl){ const {C,Sh,yer,kb}=hl; const p=o.r[of+i]*(NH-1), h=Math.min(NH-2,p|0), f=p-h, u=yer[h]+(yer[h+1]-yer[h])*f, h2=hu=Math.min(NH-2,u|0), f2=fu=u-h2, w=1-o.yap[of+i]; if(w>.001){ x+=w*(C[h2*3]+(C[h2*3+3]-C[h2*3])*f2-C[h*3]-(C[h*3+3]-C[h*3])*f); y+=w*(C[h2*3+1]+(C[h2*3+4]-C[h2*3+1])*f2-C[h*3+1]-(C[h*3+4]-C[h*3+1])*f); z+=w*(C[h2*3+2]+(C[h2*3+5]-C[h2*3+2])*f2-C[h*3+2]-(C[h*3+5]-C[h*3+2])*f); s+=w*(Sh[h2]+(Sh[h2+1]-Sh[h2])*f2-Sh[h]-(Sh[h+1]-Sh[h])*f); }
      if(kal){ const b=(kb[h]+(kb[h+1]-kb[h])*f)*(1-.6*o.yap[of+i]); x+=kal[i*3]*b; y+=kal[i*3+1]*b; z+=kal[i*3+2]*b; } }
    { const b=B[of+i]; oku(T[b],s,sn[b]); } Y[i*3]=M[0]*x+M[1]*y+M[2]*z+M[3]; Y[i*3+1]=M[4]*x+M[5]*y+M[6]*z+M[7]; Y[i*3+2]=M[8]*x+M[9]*y+M[10]*z+M[11];
    if(ger&&hl){ const w=1-o.yap[of+i], DC=hl.DC; for(let e=0;e<3;e++) Y[i*3+e]+=w*(DC[hu*3+e]+(DC[hu*3+3+e]-DC[hu*3+e])*fu); }
    const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2]; Z[i*3]=M[0]*nx+M[1]*ny+M[2]*nz; Z[i*3+1]=M[4]*nx+M[5]*ny+M[6]*nz; Z[i*3+2]=M[8]*nx+M[9]*ny+M[10]*nz; }
  if(o.dl){ const k=o.k=o.oran=dilimBoy(o,Y,of,n,0)/o.d0[of], b=Math.pow(k,-.72)-1; if(m.userData.k===H.kas) kal=kalinlik(m); if(kal) for(let i=0;i<n;i++){ const bb=B[of+i]; oku(T[bb],S[of+i],sn[bb]); const x=kal[i*3]*b,y=kal[i*3+1]*b,z=kal[i*3+2]*b; Y[i*3]+=M[0]*x+M[1]*y+M[2]*z; Y[i*3+1]+=M[4]*x+M[5]*y+M[6]*z; Y[i*3+2]+=M[8]*x+M[9]*y+M[10]*z; } }
  if(kas){ let b=0; o.kol.forEach(k=>{ for(let i=1;i<k.length;i++) b=Math.max(b,2*Math.acos(Math.min(1,Math.abs(H.P[k[i-1]].q.dot(H.P[k[i]].q))))); }); yumusat(m,o,W,of,n,Y,Z,Math.min(1,b/.9)); }
  a.needsUpdate=true; g.attributes.normal.needsUpdate=true; }
/* bükülme yerinde köşe kalmasın: eklemi geçen bölümde yüzey komşularına yaklaştırılır, sonra normaller yeniden hesaplanır */
function yumusat(m,o,W,of,n,Y,Z,bk){ const kay=W.kay, kom=W.kom; let L=(o.yumL||{})[of]; if(!L){ L={i:[],w:[],T:null}; for(let i=0;i<n;i++){ const g=of+i; if(kay[g]!==g) continue; const f=o.S[g]-Math.floor(o.S[g]), w=Math.min(1,6*f*(1-f))*(1-o.yap[g])**.5; if(w>.03&&kom[g].length){ L.i.push(i); L.w.push(w*.6); } } L.T=new Float32Array(L.i.length*3); L.of=of; (o.yumL=o.yumL||{})[of]=L; }
  for(let t=0;t<10;t++){ for(let q=0;q<L.i.length;q++){ const i=L.i[q], l=kom[of+i], w=L.w[q]*bk; let x=0,y=0,z=0,c=0; for(let j=0;j<l.length;j++){ const k=l[j]-of; if(k<0||k>=n) continue; x+=Y[k*3]; y+=Y[k*3+1]; z+=Y[k*3+2]; c++; } if(!c) c=1; L.T[q*3]=Y[i*3]+w*(x/c-Y[i*3]); L.T[q*3+1]=Y[i*3+1]+w*(y/c-Y[i*3+1]); L.T[q*3+2]=Y[i*3+2]+w*(z/c-Y[i*3+2]); } for(let q=0;q<L.i.length;q++){ const i=L.i[q]*3; Y[i]=L.T[q*3]; Y[i+1]=L.T[q*3+1]; Y[i+2]=L.T[q*3+2]; } }
  const I=m.geometry.index.array; Z.fill(0); for(let i=0;i<n;i++){ const k=kay[of+i]-of; if(k!==i&&k>=0){ Y[i*3]=Y[k*3]; Y[i*3+1]=Y[k*3+1]; Y[i*3+2]=Y[k*3+2]; } }
  for(let t=0;t<I.length;t+=3){ const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3, ux=Y[b]-Y[a],uy=Y[b+1]-Y[a+1],uz=Y[b+2]-Y[a+2],vx=Y[c]-Y[a],vy=Y[c+1]-Y[a+1],vz=Y[c+2]-Y[a+2], nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx; [I[t],I[t+1],I[t+2]].forEach(e=>{ let k=kay[of+e]-of; if(k<0||k>=n) k=e; Z[k*3]+=nx*1e6; Z[k*3+1]+=ny*1e6; Z[k*3+2]+=nz*1e6; }); }
  for(let i=0;i<n;i++){ let k=kay[of+i]-of; if(k<0||k>=n) k=i; if(k===i){ const l=Math.hypot(Z[i*3],Z[i*3+1],Z[i*3+2])||1; Z[i*3]/=l; Z[i*3+1]/=l; Z[i*3+2]/=l; } else { Z[i*3]=Z[k*3]; Z[i*3+1]=Z[k*3+1]; Z[i*3+2]=Z[k*3+2]; } } }
function geriYaz(m){ const a=m.geometry.attributes.position; if(!a.oynak) return; a.array.set(a.asil.P); m.geometry.attributes.normal.array.set(a.asil.N); a.needsUpdate=true; m.geometry.attributes.normal.needsUpdate=true; a.oynak=false; a.hrkNo=-1; m.geometry.boundingSphere=a.kure; }

/* ---------- dışa açılan ---------- */
let no=0;
HRK.kur=(H)=>{ // hareketi aç
  kurAgac(); if(HRK.acik===H) return H; HRK.kapat(); H.oynarS=new Set(H.oynar); H.gn=H.gn||{}; H.kol=H.kol||kollar(H); H.payM={}; H.oynar.forEach(b=>H.payM[b]=new V(...H.pay[b]).multiplyScalar(.001)); H.agK=new Set(); if(H.gerek&&!H.ger){ const g=H.gerek; H.ger={c:new V(...g.c).multiplyScalar(.001),d:new V(...g.d).normalize(),R:g.R*.001}; } if(H.kolboyu&&!H.kolB){ const g=H.kolboyu; H.kolB={g:g.g+H.taraf,c:new V(...g.c).multiplyScalar(.001),d:new V(...g.d).normalize()}; } HRK.acik=H; boruSik(); return H; };
HRK.koy=(aci)=>{ const H=HRK.acik; if(!H) return; H.aci=aci; H.no=++no; const d=H.durus(aci); H.P={'*':birim()}; H.oynar.forEach(b=>H.P[b]=d[b]);
  Object.keys(agac).forEach(b=>{ const g=grupOf(H,b); if(g!=='*') agac[b].forEach(m=>{ H.agK.add(m); m.frustumCulled=false; katiKoy(m,H.P[g]); }); });
  /* disk iki komşu omurun ortasında gider */
  if(H.orta) dis.forEach((m,i)=>{ const x=HRK.diskler[dis.length-1-i]; if(!x) return; const a=grupOf(H,x.alt),b=grupOf(H,x.ust); H.agK.add(m); m.frustumCulled=false; if(a===b) katiKoy(m,H.P[a]); else katiKoy(m,arasi(H.P[a],H.P[b],v3.set(...x.c).multiplyScalar(.001),.5,birim())); });
  if(typeof ACC!=='undefined'&&ACC.group){ const g=grupOf(H,'kafa'); if(g!=='*') katiKoy(ACC.group,H.P[g]); } HRK.yumusak(); };
HRK.yumusak=()=>{ const H=HRK.acik; if(!H||!H.P) return; SOFT.forEach(m=>{ if(m.visible) agKoy(m,H); }); ciz(true); };
HRK.kapat=()=>{ const H=HRK.acik; if(!H) return; HRK.acik=null; boruSik(); H.agK.forEach(m=>{ m.position.set(0,0,0); m.quaternion.set(0,0,0,1); m.frustumCulled=true; if(m.userData.soft) geriYaz(m); }); H.agK.clear(); if(typeof ACC!=='undefined'&&ACC.group&&H.orta){ ACC.group.position.set(0,0,0); ACC.group.quaternion.set(0,0,0,1); } H.P=null; ciz(true); };
/* seçilen kas: iki uç duruşta hangi ölçü kısalma veriyorsa o alınır; ikisi de %6'dan az kısaltıyorsa fark eklenir (görünen kısalma temsilîdir) */
HRK.secKas=(k,a0,a1)=>{ const H=HRK.acik; H.kas=k; H.olc=null; H.t=0; const ms=SOFT.filter(m=>m.visible&&m.userData.k===k&&m.userData.side===H.taraf||m.userData.k===k&&!H.taraf&&m.visible), al=()=>ms.map(m=>{ const b=HRK.bilgi(m)||{}; return [b.oran,b.mom]; }); if(!ms.length) return; HRK.koy(a0); const x=al(); HRK.koy(a1); const y=al(), olc={}; ms.forEach((m,i)=>{ if(x[i][0]==null) return; const g=x[i][0]-y[i][0], q=x[i][1]-y[i][1], o=q>g?'mom':'yol', f=Math.max(g,q); const a=m.geometry.attributes.position; a.uuid_=a.uuid_||'a'+(++no); olc[a.uuid_]={o,ek:f<-.03?0:Math.max(0,.06-f),f}; }); H.olc=olc; ms.forEach(m=>m.geometry.attributes.position.hrkNo=-1); };
HRK.bilgi=m=>{ const w=m.geometry.attributes.position.birlik; return w&&w.on[HRK.acik.id]; };
HRK.kemikleri=b=>(kurAgac(),agac[b]||[]); HRK.arama=b=>(kurAgac(),arama(b)); HRK.grup=b=>grupOf(HRK.acik,b);
})();
