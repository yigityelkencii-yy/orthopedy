/* Tipe özgü kırık motoru: bölge ağları tek kemik olarak birleştirilir, tanımlı düzlemlerle parçalara ayrılır, parçalar tanımlı yöne taşınır.
   Ölçüler sağ taraf için, iskelet koordinatında milimetredir (x mediale, y yukarı, z öne artar); sol taraf aynalanır.
   Kırık hatları ve tip tanımları js/tip-tanim.js içindedir. */
'use strict';
const TK={acik:null,soluk:new Set()};
const TKEMIK={femur:['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],tibia:['tibia-plato','tibia-saft','distal-tibia','malleol/0'],fibula:['fibula','malleol/1'],
  humerus:['proksimal-humerus','humerus-saft','distal-humerus'],radius:['radius-basi','radius-saft','distal-radius'],ulna:['olekranon','ulna-saft','distal-ulna'],klavikula:['klavikula'],patella:['patella'],metatars5:['metatars/4']};
const ONKOL=['radius-basi','radius-saft','distal-radius','olekranon','ulna-saft','distal-ulna','skafoid','karpal','metakarp','el-falanks'];
const tkAglar=(ad,taraf)=>(TKEMIK[ad]||[ad]).flatMap(k=>{ const [r,i]=k.split('/'), l=(byRegion[r]||[]).filter(m=>m.userData.side===taraf&&!m.userData.soft); return i==null?l:[l[+i]].filter(Boolean); });
/* sol kemiğin orta hatta göre kayması: aynalanan ölçüler sağdakine otursun */
function tkKayma(ms,ad){ const k=l=>{ let a=1e9,b=-1e9; l.forEach(m=>{ const x=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox); a=Math.min(a,x.min.x); b=Math.max(b,x.max.x); }); return (a+b)/2; }; return -k(ms)-k(tkAglar(ad,'R')); }

/* kapalı ağda yüz alanı vektörlerinin toplamı sıfırdır; kalan, kapanmamış alandır (m²) */
function acikAlan(t){ let X=0,Y=0,Z=0; for(let i=0;i<t.length;i+=3){ const a=t[i],b=t[i+1],c=t[i+2], p=b[0]-a[0],q=b[1]-a[1],r=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]; X+=q*z-r*y; Y+=r*x-p*z; Z+=p*y-q*x; } return Math.hypot(X,Y,Z)/2; }

class TKemik{
  constructor(ad,taraf){
    this.ad=ad; this.ms=tkAglar(ad,taraf); this.sol=taraf==='L'; this.kay=this.sol?tkKayma(this.ms,ad):0; this.hareket={}; this.n=0;
    const kaba_=this.ms.some(m=>!m.userData.kabaG); let t=[]; this.ms.forEach(m=>t=t.concat(corba(kaba_&&m.userData.kabaG||m.geometry)));
    if(this.sol){ const g=new Map(); t=t.map(v=>{ let q=g.get(v); if(!q){ q=v.slice(); q[0]=-v[0]-this.kay; q[3]=-v[3]; g.set(v,q); } return q; }); for(let i=0;i<t.length;i+=3) [t[i+1],t[i+2]]=[t[i+2],t[i+1]]; }
    /* bölge ağlarındaki gömülü gölge eklem yüzünde leke gibi durmasın */
    new Set(t).forEach(v=>{ for(let i=6;i<9;i++) v[i]=1-(1-v[i])*.4; }); this.ham=t; this.par=[{ad:'ana',t,sinir:[]}];
  }
  /* 'hedef' parçalarını nokta–normal düzlemiyle kes; normal yönündeki parça a, öteki b adını alır.
     s: dalga (mm), kor (korteks mm), kanal (diyafiz boşluğu), ince (kenar boyu mm).
     Kesit yüzü her seferinde bütün kemiğin kesitinden üretilir, sonra parçanın önceki sınırlarına kırpılır: açıklık kalmaz. */
  kes(hedef,nokta,normal,a,b,s){
    this.n++; const ilk=this.par; let en=null;
    /* düzlem bir ağ köşesine denk gelirse kesit eksik kalabilir: parça kapanmıyorsa düzlemi 0,02 mm kaydırıp yeniden kes */
    for(let i=0;i<5;i++){ this.par=ilk; this.kesBir(hedef,nokta,normal,a,b,s||{},i*.00002); const acik=this.par.reduce((q,p)=>ilk.includes(p)?q:Math.max(q,acikAlan(p.t)),0); if(!en||acik<en.acik) en={acik,par:this.par}; if(acik<1.5e-6) break; }
    this.par=en.par; return this;
  }
  kesBir(hedef,nokta,normal,a,b,s,kaydir){
    const H=[].concat(hedef), n=new THREE.Vector3(...normal).normalize(), P=nokta.map((v,i)=>v/1000+n.getComponent(i)*kaydir), [u,w]=dik(n), A=(s.dalga==null?.7:s.dalga)/1000, f0=this.n*1.7, e=(s.ince||1.6)/1000, y=[];
    const dal=(p,q)=>A*(.6*Math.sin(p*330+f0)*Math.cos(q*270+f0*2)+.3*Math.sin(p*760+q*610+f0)+.14*Math.sin(p*1900-q*1500+f0*3));
    const f=(x,yy,z)=>{ const X=x-P[0],Y=yy-P[1],Z=z-P[2]; return X*n.x+Y*n.y+Z*n.z+dal(X*u.x+Y*u.y+Z*u.z,X*w.x+Y*w.y+Z*w.z); }, yak=(x,yy,z)=>Math.abs(f(x,yy,z))<.0035;
    const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; this.par.forEach(p=>{ if(H.includes(p.ad)) for(const v of p.t) for(let i=0;i<3;i++){ if(v[i]<B[i]) B[i]=v[i]; if(v[i]>B[i+3]) B[i+3]=v[i]; } });
    const yuz=this.kesit(B,P,n,u,w,dal,f,yak,e,(s.kor||1.1)/1000,s.kanal?KES.KANAL:KES.SUNGER);
    const yon=(t,g)=>{ const o=new Array(t.length); for(let i=0;i<t.length;i+=3) for(let j=0;j<3;j++){ const v=t[i+(g>0?j:(3-j)%3)].slice(); v[3]=n.x*g; v[4]=n.y*g; v[5]=n.z*g; o[i+j]=v; } return o; };
    this.par.forEach(p=>{ if(!H.includes(p.ad)) return y.push(p);
      const k=kes({t:sikla(p.t,yak,e),s:[]},f,n); let kp=yuz; p.sinir.forEach(([g,q])=>{ if(kp.length){ const r=kes({t:kp,s:[]},g,n); kp=q>0?r.A.t:r.B.t; } });
      if(k.A.t.length) y.push({ad:a,t:k.A.t.concat(yon(kp,-1)),sinir:[...p.sinir,[f,1]]}); if(k.B.t.length) y.push({ad:b,t:k.B.t.concat(yon(kp,1)),sinir:[...p.sinir,[f,-1]]}); });
    this.par=y;
  }
  /* bütün kemiğin bu yüzeydeki kesiti: kenarda korteks, içte sünger ya da kanal; normali n yönünde üçgenler */
  kesit(B,P,n,u,w,dal,f,yak,e,kor,tur){
    const ic=(x,y,z,m)=>x>B[0]-m&&y>B[1]-m&&z>B[2]-m&&x<B[3]+m&&y<B[4]+m&&z<B[5]+m, k=kes({t:sikla(this.ham,(x,y,z)=>ic(x,y,z,.003)&&yak(x,y,z),e),s:[]},f,n); let T=[]; const hl=[];
    halkalar(k.yA).forEach(h=>{ const H=h.filter((v,i)=>!i||Math.hypot(v[0]-h[i-1][0],v[1]-h[i-1][1],v[2]-h[i-1][2])>2e-5); while(H.length>3&&Math.hypot(H[0][0]-H[H.length-1][0],H[0][1]-H[H.length-1][1],H[0][2]-H[H.length-1][2])<2e-5) H.pop(); if(H.length<4) return;
      const q=H.map(v=>{ const X=v[0]-P[0],Y=v[1]-P[1],Z=v[2]-P[2]; return new THREE.Vector2(X*u.x+Y*u.y+Z*u.z,X*w.x+Y*w.y+Z*w.z); }); hl.push({q,H,al:Math.abs(THREE.ShapeUtils.area(q)),de:[]}); });
    /* büyük halkanın içindeki halka, yüzey çukurunun kesiti yani deliktir; onun içindeki yeniden kemiktir */
    const icte=(p,q)=>{ let c=false; for(let i=0,j=q.length-1;i<q.length;j=i++) if((q[i].y>p.y)!==(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x) c=!c; return c; };
    hl.sort((a,b)=>b.al-a.al); hl.forEach((h,i)=>{ const dis=hl.slice(0,i).filter(g=>icte(h.q[0],g.q)); h.delik=dis.length%2===1; if(h.delik) dis[dis.length-1].de.push(h); });
    hl.filter(h=>!h.delik).forEach(h=>{ const hs=[h,...h.de], q=[].concat(...hs.map(x=>x.q)), H=[].concat(...hs.map(x=>x.H)), V=q.map((p,i)=>[p.x,p.y,0,H[i][0],H[i][1],H[i][2],1]); let t=[];
      THREE.ShapeUtils.triangulateShape(h.q,h.de.map(x=>x.q)).forEach(([a,b,c])=>{ const s=(q[b].x-q[a].x)*(q[c].y-q[a].y)-(q[b].y-q[a].y)*(q[c].x-q[a].x); t.push(...(s<0?[V[a],V[c],V[b]]:[V[a],V[b],V[c]])); });
      /* düzlemde sıklaştır: kenar bölmeleri kemik kenarında kalır, iç noktalar dalgalı yüzeye taşınır */
      const g=new Map(); let L=t.map(v=>{ let z=g.get(v); if(!z){ z=[v[0],v[1],0,0,0,0,0,0,0,0]; g.set(v,z); } return z; }); for(let i=0;i<3&&L.length;i++) for(const g of [1,-1]){ const s=P[i], a=[u.x,u.y,u.z][i], b=[w.x,w.y,w.z][i], m=g>0?B[i]-.001:B[i+3]+.001; L=kes({t:L,s:[]},(x,y)=>g*(s+a*x+b*y-m),n).A.t; }
      if(!L.length) return; L=sikla(L,()=>true,Math.max(e*1.25,.0016)); const yakin=[]; hs.forEach(({q,H})=>{ const N=q.length; for(let i=0,j=N-1;i<N;j=i++) if(ic(H[i][0],H[i][1],H[i][2],.006)||ic(H[j][0],H[j][1],H[j][2],.006)) yakin.push([q[j],q[i]]); });
      const og=new Map(); T=T.concat(L.map(v=>{ let z=og.get(v); if(z) return z; let d=1e9; for(const [a,b] of yakin){ const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((v[0]-a.x)*dx+(v[1]-a.y)*dy)/(dx*dx+dy*dy||1e-20))), m=(v[0]-a.x-t*dx)**2+(v[1]-a.y-t*dy)**2; if(m<d) d=m; } d=Math.sqrt(d);
        const h=-dal(v[0],v[1]); z=[P[0]+u.x*v[0]+w.x*v[1]+n.x*h,P[1]+u.y*v[0]+w.y*v[1]+n.y*h,P[2]+u.z*v[0]+w.z*v[1]+n.z*h,n.x,n.y,n.z,1,1,1,KES.KORTEKS+(tur-KES.KORTEKS)*Math.max(0,Math.min(1,d/kor*1.4-.4))]; og.set(v,z); return z; })); });
    return T;
  }
  /* düzlemlerle sınırlı bölge (blok): bütün düzlemlerin iç yüzünde kalan kısım 'yeni' adını alır, kalan 'hedef' adıyla sürer */
  blok(hedef,yeni,duz,s){ const g='_'+(++this.n); duz.forEach(([p,n],i)=>this.kes(i?g:hedef,p,n,g,hedef,s)); this.par.forEach(p=>{ if(p.ad===g) p.ad=yeni; }); return this; }
  /* parça hareketi: t öteleme (mm), eks+aci dönme (derece), mer dönme merkezi, uc:[kırık,uzak uç] uzak uca doğru sönme */
  oynat(ad,h){ this.hareket[ad]=h; return this; }
}
function tkKapat(){ if(fx&&fx.tk) healNow(); }
function tkBitti(){ TK.acik=null; TK.etiket=[]; TK.soluk=new Set(); applyLayers(); if(window.tipDurum) tipDurum(); }
/* tanımı kur ve göster. T: {kur(o), yon, odak:[x,y,z], cap, soluk} */
function tkGoster(T,taraf){
  healNow(); if(strike){ strike=null; hammer.g.visible=false; } clearEffects(); taraf=taraf==='L'?'L':'R';
  const mat=kemikMat({cift:true}), kok=new THREE.Group(), frags=[], ms=[], et=[], kemikler={}, tasinan=[], M=v=>new THREE.Vector3(v[0]/1000,v[1]/1000,v[2]/1000);
  const o={ kemik:ad=>kemikler[ad]=kemikler[ad]||new TKemik(ad,taraf), etiket:(ad,nokta,kemik,parca)=>et.push({ad,nokta:M(nokta),kemik,parca}), tasi:(ks,t,haric)=>tasinan.push({ks,t,haric:haric||[]}) };
  T.kur(o);
  Object.values(kemikler).forEach(K=>{ const g=new THREE.Group(); if(K.sol){ g.scale.x=-1; g.position.x=-K.kay; } kok.add(g); ms.push(...K.ms);
    const ad={}; K.par.forEach(p=>(ad[p.ad]=ad[p.ad]||[]).push(p.t)); K.g=g;
    Object.entries(ad).forEach(([a,l])=>{ const h=K.hareket[a]||{}, t=[].concat(...l), fg=geo(t), base=M(h.mer||[0,0,0]), piv=new THREE.Group(), me=new THREE.Mesh(fg,mat); me.castShadow=me.receiveShadow=true; piv.position.copy(base); me.position.copy(base).negate(); piv.add(me); g.add(piv);
      const fr={piv,fg,base,axis:new THREE.Vector3(...(h.eks||[0,0,1])).normalize(),ang:(h.aci||0)*Math.PI/180,trans:M(h.t||[0,0,0]),ad:a,K}; frags.push(fr);
      if(h.uc){ const A=M(h.uc[0]), B=M(h.uc[1]).sub(A), L=B.lengthSq(), P=fg.attributes.position.array, W=new Float32Array(P.length/3); for(let i=0;i<W.length;i++){ const s=((P[i*3]-A.x)*B.x+(P[i*3+1]-A.y)*B.y+(P[i*3+2]-A.z)*B.z)/L, q=1-Math.max(0,Math.min(1,(s-.12)/.88)); W[i]=q*q*(3-2*q); } fr.W=W; fr.P0=P.slice(); me.position.set(0,0,0); piv.position.set(0,0,0); } }); });
  const tm=[]; tasinan.forEach(x=>x.ks.forEach(k=>(byRegion[k]||[]).filter(m=>m.userData.side===taraf&&!m.userData.soft&&!ms.includes(m)).forEach(m=>tm.push({m,t:M(x.t).multiply(new THREE.Vector3(taraf==='L'?-1:1,1,1))}))));
  root.add(kok); fx={tk:T,mesh:ms[0],meshes:new Set(ms),mat,frags,kok,tm,t0:performance.now(),dir:1,p:0,name:T.ad}; ms.forEach(m=>m.visible=false); TK.acik=T;
  /* parça adları: taşınan parçanın üzerindeki noktayı izler */
  TK.etiket=et.map(e=>{ const K=kemikler[e.kemik]||Object.values(kemikler)[0], f=frags.find(x=>x.K===K&&x.ad===e.parca); return {ad:e.ad,capa:()=>{ const v=e.nokta.clone(); if(f&&fx&&fx.tk===T){ const p=fx.p; v.sub(f.base).applyAxisAngle(f.axis,f.ang*p).add(f.base).addScaledVector(f.trans,p); } if(K.sol) v.x=-v.x-K.kay; return v.add(rootBase); }}; });
  TK.soluk=new Set(T.soluk||[]); applyLayers();
  if(reduce) fx.p=1; poseFx(fx.p); ciz(true);
}
function tkOdak(T,taraf){ const L=taraf==='L', c=new THREE.Vector3(T.odak[0]/1000,T.odak[1]/1000,T.odak[2]/1000), d=new THREE.Vector3(...T.yon).normalize(); if(L){ c.x*=-1; d.x*=-1; } c.add(rootBase); const r=T.cap/1000; flyTo(c,c.clone().addScaledVector(d,Math.max(.12,uzaklik(r,r)+r*.3))); }
