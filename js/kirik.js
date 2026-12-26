/* Kırık canlandırması (şematik; fizik hesabı değil): çekiç vurur, kemik gerçek bir kesit yüzeyinden ayrılır.
   Diyafiz: korteks kalınlığında kabuk ve boş medüller kanal. Metafiz, kısa ve yassı kemikler ile klavikula: süngerimsi dolu kesit.
   Pelvis ve skapulada kırık hattı vurulan yerden, kemik levhasına dik geçer. */
'use strict';
const FX_NAMES={hinge:'açılanmış kırık',spiral:'spiral kırık',wedge:'kelebek parçalı kırık',comm:'çok parçalı kırık',split:'ayrışmış kırık'};
let fx=null, lastVariant=null, strike=null, shakeT=-1e9, shakeAmp=0, shakeSure=150, kirikAcik=true, sound=true;
const debris=[], KES={DIS:0,KORTEKS:1,SUNGER:2,KANAL:3};

/* üçgen çorbası: köşe başına 10 sayı (konum, normal, renk, kesit türü) */
function corba(g){ const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,ix=g.index.array,K=new Array(p.count),o=new Array(ix.length);
  for(let j=0;j<p.count;j++){ const x=n.getX(j),y=n.getY(j),z=n.getZ(j),l=Math.hypot(x,y,z)||1; K[j]=[p.getX(j),p.getY(j),p.getZ(j),x/l,y/l,z/l,c?c.getX(j):1,c?c.getY(j):1,c?c.getZ(j):1,0]; }
  for(let i=0;i<ix.length;i++) o[i]=K[ix[i]]; return o; }
const orta=(a,b,t)=>{ const r=new Array(10); for(let i=0;i<10;i++) r[i]=a[i]+(b[i]-a[i])*t; return r; };
/* kırık hattı yakınında kenar ölçütüyle uyumlu bölme (komşu üçgenler arasında açıklık kalmaz) */
function sikla(s,yakin,e){
  const e2=e*e, uz=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2, bol=(a,b)=>uz(a,b)>e2&&yakin((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  for(let tur=0;tur<5;tur++){ const o=[]; let n=0;
    for(let i=0;i<s.length;i+=3){ const a=s[i],b=s[i+1],c=s[i+2], x=bol(a,b),y=bol(b,c),z=bol(c,a), k=x+y+z;
      if(!k){ o.push(a,b,c); continue; } n++; const p=x&&orta(a,b,.5), q=y&&orta(b,c,.5), r=z&&orta(c,a,.5);
      if(k===3) o.push(a,p,r,p,b,q,r,q,c,p,q,r);
      else if(k===1){ if(x) o.push(a,p,c,p,b,c); else if(y) o.push(b,q,a,q,c,a); else o.push(c,r,b,r,a,b); }
      else { if(!x) o.push(c,r,q,r,a,b,r,b,q); else if(!y) o.push(a,p,r,p,b,c,p,c,r); else o.push(b,q,p,q,c,a,q,a,p); } }
    s=o; if(!n||s.length>150000) break; }
  return s;
}
/* normali (nx,ny,nz) tarafına bakacak sarımla üçgen ekle */
function ucg(L,a,b,c,nx,ny,nz){ const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  if((uy*vz-uz*vy)*nx+(uz*vx-ux*vz)*ny+(ux*vy-uy*vx)*nz<0) L.push(a,c,b); else L.push(a,b,c); }
const kose=(x,y,z,n,k)=>[x,y,z,n[0],n[1],n[2],1,1,1,k];

/* f=0 yüzeyinden kes. Parça: {t: üçgenler, s: kesik kenarlar {a,b,d}} ; d parçadan dışa bakan yön */
function kes(par,f,n){
  const A_=[],B_=[],sA=[],sB=[], F=v=>f(v[0],v[1],v[2]), s=par.t, D=f.duz, pay=f.pay;
  for(let i=0;i<s.length;i+=3){
    if(D){ const a=s[i],b=s[i+1],c=s[i+2], x=D(a[0],a[1],a[2]); if(x>pay){ if(D(b[0],b[1],b[2])>pay&&D(c[0],c[1],c[2])>pay){ A_.push(a,b,c); continue; } } else if(x<-pay&&D(b[0],b[1],b[2])<-pay&&D(c[0],c[1],c[2])<-pay){ B_.push(a,b,c); continue; } } // f.duz: dalgasız düzlem, f.pay: dalganın en büyüğü; uzaktaki üçgende dalga hesaplanmaz
    const v=[s[i],s[i+1],s[i+2]], d=v.map(F), p=d.map(x=>x>=0);
    if(p[0]&&p[1]&&p[2]){ A_.push(...v); continue; } if(!p[0]&&!p[1]&&!p[2]){ B_.push(...v); continue; }
    const k=p[0]!==p[1]&&p[0]!==p[2]?0:p[1]!==p[0]&&p[1]!==p[2]?1:2, a=v[k],b=v[(k+1)%3],c=v[(k+2)%3], da=d[k],db=d[(k+1)%3],dc=d[(k+2)%3];
    const x=orta(a,b,da/(da-db)), y=orta(a,c,da/(da-dc)), tek=p[k]?A_:B_, cift=p[k]?B_:A_; tek.push(a,x,y); cift.push(x,b,c,x,c,y);
    sA.push({a:x,b:y,d:[-n.x,-n.y,-n.z]}); sB.push({a:x,b:y,d:[n.x,n.y,n.z]}); }
  const yA=sA.slice(), yB=sB.slice();
  par.s.forEach(e=>{ const da=F(e.a),db=F(e.b); if(da>=0&&db>=0) sA.push(e); else if(da<0&&db<0) sB.push(e);
    else { const m=orta(e.a,e.b,da/(da-db)), p={a:e.a,b:m,d:e.d}, q={a:m,b:e.b,d:e.d}; if(da>=0){ sA.push(p); sB.push(q); } else { sB.push(p); sA.push(q); } } });
  return {A:{t:A_,s:sA},B:{t:B_,s:sB},yA,yB};
}
/* kesik kenarları uç uca ekleyip halkalara çevir */
function halkalar(seg){
  const an=v=>Math.round(v[0]*4e5)+'_'+Math.round(v[1]*4e5)+'_'+Math.round(v[2]*4e5), m=new Map(), kul=new Uint8Array(seg.length), out=[];
  seg.forEach((s,i)=>[s.a,s.b].forEach((v,j)=>{ const k=an(v); (m.get(k)||m.set(k,[]).get(k)).push([i,j]); }));
  const yuru=v=>{ const h=[]; for(;;){ const n=(m.get(an(v))||[]).find(([j])=>!kul[j]); if(!n) return h; kul[n[0]]=1; v=n[1]?seg[n[0]].a:seg[n[0]].b; h.push(v); } };
  seg.forEach((s,i)=>{ if(kul[i]) return; kul[i]=1; const ileri=yuru(s.b), geri=yuru(s.a); const h=[...geri.reverse(),s.a,s.b,...ileri]; if(h.length>5) out.push(h); });
  return out;
}
/* süngerimsi dolu kesit: korteks bandı + iç yüz (Earcut) */
function kapak(L,seg,d,u,w,kor,tur=KES.SUNGER){
  halkalar(seg).forEach(h=>{
    const ayni=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<4e-6, H=h.filter((v,i)=>!i||!ayni(v,h[i-1])); while(H.length>1&&ayni(H[0],H[H.length-1])) H.pop(); const N=H.length; if(N<4) return;
    const q=H.map(v=>[v[0]*u.x+v[1]*u.y+v[2]*u.z,v[0]*w.x+v[1]*w.y+v[2]*w.z]); let al=0,cx=0,cy=0; q.forEach((p,i)=>{ const r=q[(i+1)%N]; al+=p[0]*r[1]-r[0]*p[1]; cx+=p[0]/N; cy+=p[1]/N; }); const yn=al>0?1:-1, k=Math.min(kor,Math.sqrt(Math.abs(al)/2/Math.PI)*.3);
    const ic=q.map((p,i)=>{ const a=q[(i+N-1)%N],b=q[(i+1)%N]; let x=-(b[1]-a[1])*yn,y=(b[0]-a[0])*yn; const l=Math.hypot(x,y)||1; return [p[0]+x/l*k,p[1]+y/l*k,x/l*k,y/l*k]; });
    const D=d, dis=H.map(v=>kose(v[0],v[1],v[2],D,KES.KORTEKS)), I=H.map((v,i)=>[v[0]+u.x*ic[i][2]+w.x*ic[i][3],v[1]+u.y*ic[i][2]+w.y*ic[i][3],v[2]+u.z*ic[i][2]+w.z*ic[i][3]]);
    const ik=I.map(v=>kose(v[0],v[1],v[2],D,KES.KORTEKS)), is=I.map(v=>kose(v[0],v[1],v[2],D,tur));
    for(let i=0;i<N;i++){ const j=(i+1)%N; ucg(L,dis[i],dis[j],ik[j],D[0],D[1],D[2]); ucg(L,dis[i],ik[j],ik[i],D[0],D[1],D[2]); }
    THREE.ShapeUtils.triangulateShape(ic.map(p=>new THREE.Vector2(p[0],p[1])),[]).forEach(([a,b,c])=>ucg(L,is[a],is[b],is[c],D[0],D[1],D[2])); });
}
/* diyafiz: dış yüz + içe ötelenmiş kanal duvarı + kesik kenarda korteks kalınlığı */
function kabuk(p,kal,yakin){
  const L=p.t.slice(), ic=(v,k)=>[v[0]-v[3]*kal,v[1]-v[4]*kal,v[2]-v[5]*kal,-v[3],-v[4],-v[5],1,1,1,k], s=p.t;
  for(let i=0;i<s.length;i+=3) if(yakin(s[i])||yakin(s[i+1])||yakin(s[i+2])) L.push(ic(s[i],3),ic(s[i+2],3),ic(s[i+1],3));
  p.s.forEach(({a,b,d})=>{ const A=kose(a[0],a[1],a[2],d,1),B=kose(b[0],b[1],b[2],d,1),a2=ic(a,1),b2=ic(b,1), A2=kose(a2[0],a2[1],a2[2],d,1),B2=kose(b2[0],b2[1],b2[2],d,1); ucg(L,A,B,B2,d[0],d[1],d[2]); ucg(L,A,B2,A2,d[0],d[1],d[2]); });
  return L;
}
const dik=nn=>{ const a=Math.abs(nn.x)<.8?V3(1,0,0):V3(0,1,0), uu=a.addScaledVector(nn,-a.dot(nn)).normalize(); return [uu,nn.clone().cross(uu)]; };
function geo(s){ const n=s.length,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n);
  for(let i=0;i<n;i++){ const v=s[i]; for(let k=0;k<3;k++){ P[i*3+k]=v[k]; N[i*3+k]=v[3+k]; C[i*3+k]=v[6+k]; } K[i]=v[9]; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('kes',new THREE.BufferAttribute(K,1)); g.computeBoundingSphere(); return g; }

/* yassı kemik (pelvis, skapula): kırık hattı vurulan noktadan geçer, levhaya dik iner; rastgele yönler içinde en dar kesiti veren seçilir */
const YASSI=new Set(['pelvis','skapula']);
function yassiDuzlem(mesh,point){
  const g=mesh.geometry, P=g.attributes.position, Nn=g.attributes.normal, N=P.count, t=new THREE.Vector3(), q=new THREE.Vector3(); let b=0,bd=1e9;
  for(let i=0;i<N;i++){ const d=t.fromBufferAttribute(P,i).distanceToSquared(point); if(d<bd){ bd=d; b=i; } }
  const h=new THREE.Vector3().fromBufferAttribute(P,b), ref=new THREE.Vector3().fromBufferAttribute(Nn,b).normalize(), nn=ref.clone(); for(let i=0;i<N;i++) if(t.fromBufferAttribute(P,i).distanceToSquared(h)<1.44e-4){ q.fromBufferAttribute(Nn,i).normalize(); const k=q.dot(ref); nn.addScaledVector(q,k); }
  nn.normalize(); const e1=new THREE.Vector3(0,1,0).addScaledVector(nn,-nn.y); if(e1.lengthSq()<.05) e1.set(1,0,0).addScaledVector(nn,-nn.x); e1.normalize(); const e2=nn.clone().cross(e1); let iyi=null,ip=1e9;
  for(let k=0;k<14;k++){ const f=Math.random()*Math.PI, n=e1.clone().multiplyScalar(Math.cos(f)).addScaledVector(e2,Math.sin(f)); let us=0,ke=0; for(let i=0;i<N;i+=2){ const s=t.fromBufferAttribute(P,i).sub(h).dot(n); if(s>0) us++; if(Math.abs(s)<.003) ke++; }
    const o=us/(N/2), p=ke*(o<.1||o>.9?6:1); if(p<ip){ ip=p; iyi=n; } }
  return {n:iyi,nn,h};
}
/* hesap çekiç kalkarken yapılır (kirikKur), vuruş anında yalnız gösterilir (fracture) */
function kirikKur(mesh,point,tur){
  const yassi=YASSI.has(mesh.userData.k)?yassiDuzlem(mesh,point):null;
  const g=mesh.geometry, pos=g.attributes.position, ax=mesh.userData.axis, rnd=()=>Math.random()*2-1, V=()=>new THREE.Vector3(), tmp=V(), R=g.boundingSphere.radius, N=pos.count;
  let o=point.clone(), ust=0; for(let i=0;i<N;i++) if(tmp.fromBufferAttribute(pos,i).sub(o).dot(ax)>0) ust++;
  if(ust/N<.15||ust/N>.85) o=g.boundingSphere.center.clone();
  let lo=0,hi=0; const sv=new Float32Array(N); for(let i=0;i<N;i++){ const s=tmp.fromBufferAttribute(pos,i).sub(o).dot(ax); sv[i]=s; if(s>hi) hi=s; if(s<lo) lo=s; }
  const slab=Math.max(.003,.16*(hi-lo)), cs=V(); let cn=0; for(let i=0;i<N;i++) if(Math.abs(sv[i])<slab){ cs.add(tmp.fromBufferAttribute(pos,i)); cn++; } cs.multiplyScalar(1/Math.max(1,cn));
  const oc=cs.clone().addScaledVector(ax,tmp.copy(o).sub(cs).dot(ax)); let rT=0;
  for(let i=0;i<N;i++) if(Math.abs(sv[i])<slab){ tmp.fromBufferAttribute(pos,i).sub(oc); rT+=tmp.addScaledVector(ax,-tmp.dot(ax)).length(); } rT=yassi?.014:Math.max(.002,rT/Math.max(1,cn)); if(yassi){ o=point.clone(); oc.copy(yassi.h).addScaledVector(yassi.nn,-.002); }
  const uzun=!yassi&&(hi-lo)/(2*rT)>2.4, dolu=!uzun||mesh.userData.k==='klavikula', pool=uzun?['hinge','spiral','wedge','comm']:mesh.userData.k==='pelvis'?['split']:['split','comm'];
  let vr; do{ vr=pool[Math.floor(Math.random()*pool.length)]; }while(vr===lastVariant&&pool.length>1); if(pool.includes(tur)) vr=tur; lastVariant=vr;
  const tilt={hinge:.05+Math.random()*.55,spiral:.05,wedge:.1,comm:.18,split:.15+Math.random()*.4}[vr], n=yassi?yassi.n:ax.clone().add(V().set(rnd(),rnd(),rnd()).multiplyScalar(tilt)).normalize();
  let u=V(); do{ u.set(rnd(),rnd(),rnd()); u.addScaledVector(n,-u.dot(n)); }while(u.lengthSq()<.01); u.normalize(); if(yassi) u=yassi.nn.clone().cross(n).normalize(); const w=n.clone().cross(u);
  let dmax=0,dmin=0; for(let i=0;i<N;i++){ const s=tmp.fromBufferAttribute(pos,i).sub(oc).dot(n); if(s>dmax) dmax=s; if(s<dmin) dmin=s; }
  const gap=yassi?.0085:Math.max(.0035,Math.min(.014,R*.1)), amp=Math.min(rT*.22,.003), p1=Math.random()*6.28, p2=Math.random()*6.28, p3=Math.random()*6.28, turn=Math.random()<.5?1:-1, hS=Math.min(.3*(dmax-dmin),2.2*rT);
  const ic=(x,y,z)=>{ const a=x-oc.x,b=y-oc.y,c=z-oc.z; return [a*n.x+b*n.y+c*n.z,a*u.x+b*u.y+c*u.z,a*w.x+b*w.y+c*w.z]; };
  /* kırık hattı pürüzü: çevre açısına bağlı, merkeze doğru söner (kesit yüzü kendi üstüne katlanmasın) */
  const jag=yassi?a=>.0034*Math.sin(a*105+p1)+.0015*Math.sin(a*290+p2)+.0005*Math.sin(a*820+p3):(a,b)=>{ const t=Math.atan2(b,a); return amp*Math.min(1,Math.hypot(a,b)/rT*1.4)*(.62*Math.sin(t*2+p1)+.28*Math.sin(t*5+p2)+.10*Math.sin(t*13+p3)); };
  const sar=a=>{ const t=a/Math.PI; return Math.abs(t)<.8?t/.8:Math.sign(t)*(1-Math.abs(t))/.2; };       // sarmal + kısa dik kenar, sürekli
  const F={ duz:(x,y,z)=>{ const [s,a,b]=ic(x,y,z); return s+jag(a,b); },
    spiral:(x,y,z)=>{ const [s,a,b]=ic(x,y,z); return s-turn*hS*sar(Math.atan2(b,a))+jag(a,b)*.4; },
    kama:q=>(x,y,z)=>{ const [s,a,b]=ic(x,y,z), h=Math.max(0,b/rT+.3)*rT*.8; return q*s-h-.0001+jag(a,b)*.3; },
    kat:(q,d)=>(x,y,z)=>{ const [s,a,b]=ic(x,y,z); return q*s-d-(q>0?a:b)*.45+jag(q*a,b); } };
  const uy=vr==='comm'?1.5*rT:vr==='spiral'?hS*1.15:vr==='wedge'?rT*1.3:rT*.6;
  const s0={t:sikla(corba(g),(x,y,z)=>Math.abs(ic(x,y,z)[0])<uy+rT*.6,Math.max(rT/5.5,.0011)),s:[]};
  const ayir=(par,f,nn)=>{ const k=kes(par,f,nn); if(dolu&&k.A.t.length&&k.B.t.length){ const [a,b]=dik(nn), kor=Math.min(.0011,rT*.12); kapak(k.A.t,k.yA,[-nn.x,-nn.y,-nn.z],a,b,kor); kapak(k.B.t,k.yB,[nn.x,nn.y,nn.z],a,b,kor); } return k; };
  let prox,dist,ara=[];
  if(yassi){ const k=ayir(s0,F.duz,n); prox=k.A; dist=k.B;   // ikinci tür: ana hatta dik inen kol (T biçimi)
    if(vr==='comm'){ const d0=rnd()*.006, yo=u.clone(), m=ayir(k.B,(x,y,z)=>{ const [s,a]=ic(x,y,z); return a-d0+.0022*Math.sin(s*130+p2)+.0008*Math.sin(s*420+p1); },yo); dist=m.A; ara=[m.B]; }
  } else if(vr==='wedge'||vr==='comm'){ const q=vr==='wedge'?[F.kama(1),F.kama(-1)]:[F.kat(1,rT*.95),F.kat(-1,rT*.95)];
    const k1=ayir(s0,q[0],n); prox=k1.A; const k2=ayir(k1.B,q[1],n.clone().negate()); dist=k2.A; ara=[k2.B];
    if(vr==='comm') for(let c=0;c<(dolu?2:3);c++){ const ac=c*(dolu?1.45:1.05)+p1, yo=u.clone().multiplyScalar(Math.cos(ac)).addScaledVector(w,Math.sin(ac)).addScaledVector(n,rnd()*.45).normalize(), d0=rnd()*rT*.22, y=[];
      ara.forEach(a=>{ const k=ayir(a,(x,yy,z)=>(x-oc.x)*yo.x+(yy-oc.y)*yo.y+(z-oc.z)*yo.z-d0,yo); [k.A,k.B].forEach(t=>t.t.length&&y.push(t)); }); ara=y; }
  } else { const k=ayir(s0,vr==='spiral'?F.spiral:F.duz,n); prox=k.A; dist=k.B; }
  const mat=kemikMat({cift:true}), frags=[], zero=V(), kal=Math.min(.34*rT,.0062), yak=v=>Math.abs(ic(v[0],v[1],v[2])[0])<uy+rT*3.2;
  const mk=(par,base,axis,ang,trans,uc)=>{ if(!par.t.length) return; const fg=geo(dolu?par.t:kabuk(par,kal,yak)), piv=new THREE.Group(), me=new THREE.Mesh(fg,mat); me.castShadow=me.receiveShadow=true; piv.position.copy(base); me.position.copy(base).negate(); piv.add(me); const fr={piv,fg,base:base.clone(),axis,ang,trans:trans||zero}; frags.push(fr); if(uc) bukum(fr,uc); };
  /* ana parça komşu kemikle birleştiği uçta sabit kalır, açılanma kırık hattına doğru artar */
  const bukum=(fr,sg)=>{ const P=fr.fg.attributes.position.array, ext=Math.abs(sg>0?dmax:dmin), W=new Float32Array(P.length/3); for(let i=0;i<W.length;i++){ const s=ic(P[i*3],P[i*3+1],P[i*3+2])[0]*sg, t=Math.max(0,Math.min(1,(ext-s)/(ext*.4))); W[i]=t*t*(3-2*t); } fr.W=W; fr.P0=P.slice(); };
  const big=Math.random()<.5?1:-1;
  [1,-1].forEach((sg,i)=>{ const L=i?dist:prox, ext=Math.max(.002,Math.abs(sg>0?dmax:dmin)), far=oc.clone().addScaledVector(n,sg>0?dmax:dmin);
    if(yassi) mk(L,far,yassi.nn,0,n.clone().multiplyScalar(sg*gap*.42).addScaledVector(yassi.nn,sg*gap*.22).addScaledVector(u,i&&ara.length?gap*.4:0),sg);
    else if(vr==='hinge') mk(L,far,u,sg*Math.min(.3,gap*(sg===big?1.3:.45)/ext),null,sg);
    else if(vr==='spiral') mk(L,oc,n,sg*turn*(.1+Math.random()*.06),n.clone().multiplyScalar(sg*gap*.34).addScaledVector(u,sg*gap*.12),sg);
    else if(vr==='wedge') mk(L,far,u,sg*Math.min(.24,gap*.9/ext),null,sg);
    else if(vr==='comm') mk(L,far,u,sg*Math.min(.2,gap*.6/ext),null,sg);
    else mk(L,oc,u,sg*.1,n.clone().multiplyScalar(sg*gap*.6).addScaledVector(w,sg*gap*.3)); });
  const rax=()=>V().set(rnd(),rnd(),rnd()).normalize();
  if(yassi){ ara.forEach(a=>mk(a,oc.clone().addScaledVector(n,dmin),yassi.nn,0,n.clone().multiplyScalar(-gap*.42).addScaledVector(yassi.nn,-gap*.1).addScaledVector(u,-gap*.4),-1)); ara=[]; }
  ara.forEach(a=>{ if(!a.t.length) return; const c=V(); a.t.forEach(v=>{c.x+=v[0];c.y+=v[1];c.z+=v[2]}); c.multiplyScalar(1/a.t.length); const d=c.clone().sub(oc); d.addScaledVector(n,-.6*d.dot(n)); if(d.lengthSq()<1e-10) d.copy(w); d.normalize();
    mk(a,c,rax(),rnd()*.3,d.multiplyScalar(gap*(vr==='wedge'?1.5:.55+Math.random()*.6))); });
  return {fx:{mesh,mat,frags,t0:0,dir:1,p:0,name:FX_NAMES[vr]},sac:[o,oc,R,rT]};
}
function fracture(mesh,point,hazir,A){
  const h=hazir||kirikKur(mesh,point); healNow(); fx=h.fx; fx.t0=saat; fx.sav=A&&A.sav||.18; fx.frags.forEach(f=>root.add(f.piv)); mesh.visible=false;
  if(!reduce) kirintiSac(...h.sac,A&&A.kirinti); poseFx(reduce?1:0); ciz(true);
}
/* vuruş anında saçılan küçük kemik kırıntıları */
const kirintiGeo=(()=>{ const g=new THREE.TetrahedronGeometry(1,0); g.scale(1,.55,.8); return g; })(), kirintiMat=new THREE.MeshStandardMaterial({color:hx(0xefe2c6),roughness:.7,metalness:0,flatShading:true});
function kirintiSac(o,oc,R,rT,M=34){
  const im=new THREE.InstancedMesh(kirintiGeo,kirintiMat,M), rnd=()=>Math.random()*2-1, dis=o.clone().sub(oc).normalize(), l=[]; im.frustumCulled=false;
  for(let i=0;i<M;i++) l.push({p:o.clone(),v:new THREE.Vector3(rnd(),rnd()+.5,rnd()).addScaledVector(dis,.9).multiplyScalar((.06+Math.random()*.2)*(M>34?1.7:1)*Math.min(1.3,R*14)),e:new THREE.Euler(rnd()*3,rnd()*3,rnd()*3),w:rnd()*14,b:Math.min(.0017,rT*.12)*(.35+Math.random()*Math.random()*1.1)});
  root.add(im); debris.push({im,l,t0:saat,son:saat});
}
const _d=new THREE.Vector3(), _q=new THREE.Quaternion(), _b=new THREE.Vector3();
function poseFx(p){ if(!fx) return; const e=1-Math.pow(1-p,4)+Math.sin(p*Math.PI)*(fx.sav||.18); fx.frags.forEach(f=>{
  if(!f.W){ f.piv.position.copy(f.base).addScaledVector(f.trans,e); f.piv.quaternion.setFromAxisAngle(f.axis,f.ang*e); return; }
  const at=f.fg.attributes.position, P=at.array, P0=f.P0; _b.copy(f.base); for(let i=0;i<f.W.length;i++){ const w=f.W[i]; if(!w) continue; const j=i*3; { _d.set(P0[j],P0[j+1],P0[j+2]).sub(_b).applyQuaternion(_q.setFromAxisAngle(f.axis,f.ang*e*w)).add(_b).addScaledVector(f.trans,e*w); } P[j]=_d.x; P[j+1]=_d.y; P[j+2]=_d.z; } at.needsUpdate=true; });
  if(fx.tm) fx.tm.forEach(x=>{ if(!x.ang) return x.m.position.copy(x.t).multiplyScalar(e); x.m.quaternion.setFromAxisAngle(x.ek,x.ang*e); x.m.position.copy(x.mer).negate().applyQuaternion(x.m.quaternion).add(x.mer).addScaledVector(x.t,e); });
  if(fx.bag) fx.bag.forEach(b=>b.koy(e)); }
function healNow(){ if(!fx) return; const {kok,tm,meshes,mesh,tk}=fx; fx.frags.forEach(f=>{ if(!kok) root.remove(f.piv); f.fg.dispose(); }); if(kok) root.remove(kok); if(tm) tm.forEach(x=>{ x.m.position.set(0,0,0); x.m.quaternion.set(0,0,0,1); }); fx.mat.dispose(); if(fx.cam) fx.cam.dispose(); if(fx.bag) fx.bag.forEach(b=>{ b.m.dispose(); b.ag.forEach(a=>a.geometry.dispose()); }); fx=null; (meshes||[mesh]).forEach(m=>m.visible=m.material.opacity>.01&&!m.userData.lhHide); if(tk) tkBitti(); ciz(true); }
function heal(){ if(strike&&!strike.fired) vurusBirak(); if(!fx) return; note(''); if(reduce) return healNow(); if(fx.dir<0) return; fx.dir=-1; fx.t0=saat; }
function fxTick(now){
  if(fx){ if(fx.dir>0){ if(fx.p<1){ fx.p=Math.min(1,(now-fx.t0)/(fx.tk?900:520)); poseFx(fx.p); ciz(true); } } else { const p=1-Math.min(1,(now-fx.t0)/420); poseFx(p*p*fx.p); ciz(true); if(p<=0) healNow(); } }
  for(let i=debris.length-1;i>=0;i--){ const d=debris[i], t=(now-d.t0)/1000, dt=Math.min(.05,Math.max(0,now-d.son)/1000); d.son=now; ciz();
    if(t>.95){ root.remove(d.im); d.im.dispose(); debris.splice(i,1); ciz(true); continue; }
    const m=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(), k=t<.6?1:Math.max(0,1-(t-.6)/.35);
    d.l.forEach((c,j)=>{ c.v.y-=1.7*dt; c.p.addScaledVector(c.v,dt); c.e.x+=c.w*dt; c.e.z+=c.w*.7*dt; im4(m,c,q,s,k); d.im.setMatrixAt(j,m); }); d.im.instanceMatrix.needsUpdate=true; }
}
const im4=(m,c,q,s,k)=>m.compose(c.p,q.setFromEuler(c.e),s.setScalar(c.b*k));
/* ortopedik çekiç: pahlı çelik baş, boyunlu sap, yivli tutamak */
const hammer=(()=>{
  const celik=new THREE.MeshStandardMaterial({color:hx(0xc9d2d4),metalness:.35,roughness:.28,transparent:true}), tut=new THREE.MeshStandardMaterial({color:hx(0x27433f),metalness:0,roughness:.6,transparent:true});
  const P=a=>a.map(([x,y])=>new THREE.Vector2(x,y));
  const bas=new THREE.Mesh(new THREE.LatheGeometry(P([[0,-.2],[.098,-.2],[.112,-.186],[.112,-.09],[.094,-.07],[.094,.07],[.112,.09],[.112,.186],[.098,.2],[0,.2]]),40),celik); bas.rotation.z=Math.PI/2; bas.position.y=1;
  const sap=new THREE.Mesh(new THREE.LatheGeometry(P([[.03,.34],[.026,.5],[.024,.8],[.036,.94]]),20),celik);
  const yv=[[0,0],[.044,.004],[.052,.02]]; for(let i=0;i<9;i++) yv.push([.05,.04+i*.034],[.043,.057+i*.034]); yv.push([.046,.35],[.03,.38]);
  const tm=new THREE.Mesh(new THREE.LatheGeometry(P(yv),24),tut);
  const arm=new THREE.Group(); arm.add(bas,sap,tm); arm.children.forEach(m=>m.castShadow=true); const g=new THREE.Group(); g.add(arm); g.visible=false; return {g,arm,mats:[celik,tut]};
})();
root.add(hammer.g);
const T_WIND=240, T_HIT=390, T_END=780;
/* vuruş aletleri. vur, son: ms; sars: sarsıntı payı; tur: varsa yeğlenen kırık türü. Yıldırım ve patlama: js/alet.js */
const ALET={cekic:{vur:T_HIT,son:T_END,sars:.008,sarsSure:150,gizle(){ hammer.g.visible=false; },
  kur(s,bak){
    const F=bak.clone().normalize(), Rv=new THREE.Vector3(0,1,0).cross(F); if(Rv.lengthSq()<1e-6) Rv.set(1,0,0); Rv.normalize(); const U=F.clone().cross(Rv);
    const side=Math.random()<.5?1:-1, X=Rv.multiplyScalar(side), Z=F.multiplyScalar(side), L=s.dist*.17, th=s.th=.35+Math.random()*.8;
    hammer.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,U,Z)); hammer.g.scale.setScalar(L);
    hammer.g.position.copy(s.point).addScaledVector(X,(.2*Math.cos(th)+Math.sin(th))*L).addScaledVector(U,(.2*Math.sin(th)-Math.cos(th))*L); },
  ciz(s,t){ const th=s.th; let a, op=1; hammer.g.visible=true;
    if(t<T_WIND){ const p=t/T_WIND; a=th-.7-.45*(1-Math.pow(1-p,2)); op=Math.min(1,t/90); }
    else if(t<T_HIT){ const p=(t-T_WIND)/(T_HIT-T_WIND); a=th-1.15*(1-Math.pow(p,2.6)); }
    else { const p=Math.min(1,(t-T_HIT)/160); a=th-.35*(1-Math.pow(1-p,2)); op=1-Math.max(0,(t-T_HIT-120)/(T_END-T_HIT-120)); }
    hammer.arm.rotation.z=a; hammer.mats.forEach(m=>m.opacity=Math.max(0,op)); }}};
let alet='cekic';
function vurusBirak(){ if(!strike) return; strike.A.gizle(); strike=null; ciz(true); }
function startStrike(mesh,point,viewDir,dist){ if(typeof HRKA!=='undefined') HRKA.kapat();
  if(LH.active||!kirikAcik||mesh.userData.soft) return; heal();
  if(reduce){ fracture(mesh,point); crack(); return; }
  vurusBirak(); const A=ALET[alet];
  strike={A,t0:saat+(camTween?camTween.ms*.72:0),mesh,point,fired:false,dist,hazir:kirikKur(mesh,point,A.tur)}; A.kur(strike,viewDir); ciz(true);   // kamera yaklaşınca vurur
}
function strikeTick(now){
  const sdt=now-shakeT; if(sdt<shakeSure){ const k=shakeAmp*(1-sdt/shakeSure); root.position.set(rootBase.x+(Math.random()-.5)*k,rootBase.y+(Math.random()-.5)*k,rootBase.z); ciz(); } else if(shakeT>0){ root.position.copy(rootBase); shakeT=-1e9; ciz(); }
  if(!strike) return; ciz(true); const t=now-strike.t0, A=strike.A; if(t<0) return;
  if(t>=A.vur&&!strike.fired){ strike.fired=true; fracture(strike.mesh,strike.point,strike.hazir,A); strike.hazir=null; crack(); if(A.patlat) A.patlat(strike); if(A.ses) A.ses(); shakeT=now; shakeAmp=strike.dist*A.sars; shakeSure=A.sarsSure; if(window.kirikBildir) kirikBildir(fx.name); }
  if(t>=A.son) vurusBirak(); else A.ciz(strike,t);
}
/* kısa sentez ses */
let actx=null;
function audioReady(){ if(!sound||!kirikAcik) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume(); }catch(e){} }
function crack(){
  if(!sound||!actx) return;
  try{ const sr=actx.sampleRate, len=Math.floor(sr*.18), buf=actx.createBuffer(1,len,sr), d=buf.getChannelData(0), per=Math.floor(sr*(.014+Math.random()*.012));
    for(let i=0;i<len;i++){ const t=i/len; d[i]=(Math.random()*2-1)*Math.pow(1-t,5)*(i%per<sr*.004?1:.35); }
    const src=actx.createBufferSource(); src.buffer=buf; const f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1700+Math.random()*900; f.Q.value=.8; const gn=actx.createGain(); gn.gain.value=.32; src.connect(f); f.connect(gn); gn.connect(actx.destination); src.start();
    const os=actx.createOscillator(), og=actx.createGain(), t0=actx.currentTime; os.frequency.setValueAtTime(150,t0); os.frequency.exponentialRampToValueAtTime(55,t0+.12); og.gain.setValueAtTime(.35,t0); og.gain.exponentialRampToValueAtTime(.001,t0+.16); os.connect(og); og.connect(actx.destination); os.start(t0); os.stop(t0+.17); }catch(e){}
}
