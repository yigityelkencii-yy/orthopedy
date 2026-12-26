/* Tipe özgü kırık motoru: bölge ağları tek kemik olarak birleştirilir, tanımlı düzlemlerle parçalara ayrılır, parçalar tanımlı yöne taşınır.
   Ölçüler sağ taraf için, iskelet koordinatında milimetredir (x mediale, y yukarı, z öne artar); sol taraf aynalanır.
   Kırık hatları ve tip tanımları js/tip-tanim.js içindedir. */
'use strict';
const TK={acik:null,soluk:new Set(),gizle:new Set(),yalniz:null,perde:new Map()};
const TKEMIK={femur:['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur'],tibia:['tibia-plato','tibia-saft','distal-tibia','malleol/0'],fibula:['fibula','malleol/1'],
  humerus:['proksimal-humerus','humerus-saft','distal-humerus'],radius:['radius-basi','radius-saft','distal-radius'],ulna:['olekranon','ulna-saft','distal-ulna'],klavikula:['klavikula'],patella:['patella'],
  pelvis:['asetabulum','pelvis'],sakrum:['sakrum'],skapula:['skapula'],oksiput:['_oksiput'],C1:['ust-servikal/0'],C2:['ust-servikal/1'],
  talus:['talus'],kalkaneus:['kalkaneus'],navikuler:['orta-ayak/0'],kuneiform1:['orta-ayak/1'],kuneiform2:['orta-ayak/2'],kuneiform3:['orta-ayak/3'],kuboid:['orta-ayak/4'],skafoid:['skafoid']};
[1,2,3,4,5].forEach(i=>{ TKEMIK['metatars'+i]=['metatars/'+(i-1)]; TKEMIK['metakarp'+i]=['metakarp/'+(i-1)]; TKEMIK['elprok'+i]=['el-falanks/'+(i-1)]; TKEMIK['eldist'+i]=['el-falanks/'+(i+8)]; if(i>1) TKEMIK['elorta'+i]=['el-falanks/'+(i+3)]; });
for(let i=3;i<8;i++) TKEMIK['C'+i]=['subaksiyel-servikal/'+(i-3)]; for(let i=1;i<13;i++) TKEMIK['T'+i]=['torakal/'+(i-1)]; for(let i=1;i<6;i++) TKEMIK['L'+i]=['lomber/'+(i-1)];
const ONKOL=['radius-basi','radius-saft','distal-radius','olekranon','ulna-saft','distal-ulna','skafoid','karpal','metakarp','el-falanks'];
/* ayak ışınları: metatars ve parmak kemikleri */
const AYAKISIN=i=>['metatars/'+(i-1),...[[13,8],[1,5,9],[2,6,10],[3,7,11],[4,0,12]][i-1].map(j=>'ayak-falanks/'+j)];
/* kalçadan ayağa bütün bacak kemikleri: hemipelvisle ya da çıkan kalçayla birlikte taşınır */
const ALTEKS=['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella','tibia-plato','tibia-saft','distal-tibia','fibula','malleol','talus','kalkaneus','orta-ayak','metatars','ayak-falanks'];
/* bel omurları ve disklerin L1–L2'den L5–S1'e kadar olanları */
const BEL=['lomber',...[18,19,20,21,22].map(i=>'_disk/'+i)];
const orta_=s=>s!=='R'&&s!=='L';   // sakrum ve omurlar tektir, tarafı yoktur
/* sol listede kemik sırası sağdakiyle aynı olmayabilir (parmak kemikleri); sıra, aynalanan merkeze göre sağa eşlenir */
const tkSira={};
function solSira(r){ const l=s=>(byRegion[r]||[]).filter(m=>m.userData.side===s&&!m.userData.soft).map(m=>{ const g=m.geometry; if(!g.boundingBox) g.computeBoundingBox(); const c=g.boundingBox.getCenter(new THREE.Vector3()); if(s==='L') c.x*=-1; return {m,c}; }), L=l('L');
  return tkSira[r]=tkSira[r]||(L.length?l('R').map(a=>L.reduce((e,b)=>b.c.distanceTo(a.c)<e.c.distanceTo(a.c)?b:e).m):[]); }
const tkAglar=(ad,taraf)=>(TKEMIK[ad]||[ad]).flatMap(k=>{ const [r,i]=k.split('/'); if(r==='_oksiput') return [oksiputAg()]; if(k[0]==='_') return ctxMeshes.filter(m=>m.userData.k===r).filter((m,j)=>i==null||j===+i); const l=(byRegion[r]||[]).filter(m=>(m.userData.side===taraf||orta_(m.userData.side))&&!m.userData.soft); return i==null?l:[(taraf==='L'&&solSira(r)[+i])||l[+i]].filter(Boolean); });
/* sol kemiğin orta hatta göre kayması: aynalanan ölçüler sağdakine otursun */
function tkKayma(ms,ad){ const k=l=>{ let a=1e9,b=-1e9; l.forEach(m=>{ const x=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox); a=Math.min(a,x.min.x); b=Math.max(b,x.max.x); }); return (a+b)/2; }; return -k(ms)-k(tkAglar(ad,'R')); }

/* kapalı ağda yüz alanı vektörlerinin toplamı sıfırdır; kalan, kapanmamış alandır (m²) */
function acikAlan(t){ let X=0,Y=0,Z=0; for(let i=0;i<t.length;i+=3){ const a=t[i],b=t[i+1],c=t[i+2], p=b[0]-a[0],q=b[1]-a[1],r=b[2]-a[2],x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]; X+=q*z-r*y; Y+=r*x-p*z; Z+=p*y-q*x; } return Math.hypot(X,Y,Z)/2; }

const TK_ONBELLEK=9e5;
class TKemik{
  constructor(ad,taraf){
    this.ad=ad; this.ms=tkAglar(ad,taraf); this.sol=taraf==='L'; this.kay=this.sol?tkKayma(this.ms,ad):0; this.hareket={}; this.n=0;
    const kaba_=this.ms.some(m=>!m.userData.kabaG); let t=[]; this.ms.forEach(m=>t=t.concat(corba(kaba_&&m.userData.kabaG||m.geometry)));
    if(this.sol){ const g=new Map(); t=t.map(v=>{ let q=g.get(v); if(!q){ q=v.slice(); q[0]=-v[0]-this.kay; q[3]=-v[3]; g.set(v,q); } return q; }); for(let i=0;i<t.length;i+=3) [t[i+1],t[i+2]]=[t[i+2],t[i+1]]; }
    /* bölge ağlarındaki gömülü gölge eklem yüzünde leke gibi durmasın */
    new Set(t).forEach(v=>golgeAcik(v,.4)); this.ham=t; this.par=[{ad:'ana',t,sinir:[]}];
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
    const H=[].concat(hedef), n=new THREE.Vector3(...normal).normalize(), P=nokta.map((v,i)=>v/1000+n.getComponent(i)*kaydir), [u,w]=dik(n), A=(s.dalga==null?.7:s.dalga)/1000, f0=(s.faz||this.n)*1.7, e=(s.ince||1.6)/1000, y=[];
    const dal=(p,q)=>A*(.6*Math.sin(p*330+f0)*Math.cos(q*270+f0*2)+.3*Math.sin(p*760+q*610+f0)+.14*Math.sin(p*1900-q*1500+f0*3));
    const f=(x,yy,z)=>{ const X=x-P[0],Y=yy-P[1],Z=z-P[2]; return X*n.x+Y*n.y+Z*n.z+dal(X*u.x+Y*u.y+Z*u.z,X*w.x+Y*w.y+Z*w.z); }, pay=Math.abs(A)*1.041+1e-9, uzak=.0035+pay;
    f.duz=(x,yy,z)=>(x-P[0])*n.x+(yy-P[1])*n.y+(z-P[2])*n.z; f.pay=pay; const yak=(x,yy,z)=>Math.abs(f.duz(x,yy,z))<uzak&&Math.abs(f(x,yy,z))<.0035;
    const B=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; this.par.forEach(p=>{ if(H.includes(p.ad)) for(const v of p.t) for(let i=0;i<3;i++){ if(v[i]<B[i]) B[i]=v[i]; if(v[i]>B[i+3]) B[i+3]=v[i]; } });
    const yuz=this.kesit(B,P,n,u,w,dal,f,yak,e,(s.kor||1.1)/1000,s.skleroz?KES.KORTEKS:s.kanal?KES.KANAL:KES.SUNGER);
    const yon=(t,g)=>{ const o=new Array(t.length); for(let i=0;i<t.length;i+=3) for(let j=0;j<3;j++){ const v=t[i+(g>0?j:(3-j)%3)].slice(); v[3]=n.x*g; v[4]=n.y*g; v[5]=n.z*g; o[i+j]=v; } return o; };
    this.par.forEach(p=>{ if(!H.includes(p.ad)) return y.push(p);
      /* p.m: yüzey köşelerinin sayısı, sonrası kesit yüzleridir. p.sinir: parçanın yarı uzayları [f,±1] ya da dışında kaldığı blok {dis:[f…]} */
      const m=p.m==null?p.t.length:p.m, bol=t=>t.length?kes({t:sikla(t,yak,e),s:[]},f,n):{A:{t:[]},B:{t:[]}}, k=bol(p.t.slice(0,m)), c=bol(p.t.slice(m)); let kp=yuz; p.sinir.forEach(q=>{ if(!kp.length) return; if(q.dis){ const o=[]; let ic=kp; q.dis.forEach(g=>{ if(ic.length){ const r=kes({t:ic,s:[]},g,n); o.push(r.B.t); ic=r.A.t; } }); kp=[].concat(...o); } else { const r=kes({t:kp,s:[]},q[0],n); kp=q[1]>0?r.A.t:r.B.t; } });
      const ad_=q=>typeof q==='function'?q(p.ad):q; [[k.A.t,c.A.t,a,1],[k.B.t,c.B.t,b,-1]].forEach(([yz,ks,ad,q])=>{ if(yz.length||ks.length) y.push({ad:ad_(ad),kok:p.kok,m:yz.length,t:yz.concat(ks,yon(kp,-q)),sinir:[...p.sinir,[f,q]]}); }); });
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
      /* kenara uzaklık yalnız korteks kalınlığına kadar gerekir: kenar parçaları o boyda hücrelere dağıtılır, her nokta kendi hücresine bakar */
      const hb=kor*1.02, hz=new Map(), ha=v=>Math.floor(v/hb); yakin.forEach(s=>{ const [a,b]=s, x1=ha(Math.max(a.x,b.x)+hb), y0=ha(Math.min(a.y,b.y)-hb), y1=ha(Math.max(a.y,b.y)+hb); for(let x=ha(Math.min(a.x,b.x)-hb);x<=x1;x++) for(let y=y0;y<=y1;y++){ const k=x*65536+y, l=hz.get(k); l?l.push(s):hz.set(k,[s]); } });
      const og=new Map(); T=T.concat(L.map(v=>{ let z=og.get(v); if(z) return z; let d=1e9; const l=hz.get(ha(v[0])*65536+ha(v[1])); if(l) for(const [a,b] of l){ const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((v[0]-a.x)*dx+(v[1]-a.y)*dy)/(dx*dx+dy*dy||1e-20))), m=(v[0]-a.x-t*dx)**2+(v[1]-a.y-t*dy)**2; if(m<d) d=m; } d=Math.sqrt(d);
        const h=-dal(v[0],v[1]); z=[P[0]+u.x*v[0]+w.x*v[1]+n.x*h,P[1]+u.y*v[0]+w.y*v[1]+n.y*h,P[2]+u.z*v[0]+w.z*v[1]+n.z*h,n.x,n.y,n.z,1,1,1,KES.KORTEKS+(tur-KES.KORTEKS)*Math.max(0,Math.min(1,d/kor*1.4-.4))]; og.set(v,z); return z; })); });
    return T;
  }
  /* düzlemlerle sınırlı bölge (blok): bütün düzlemlerin iç yüzünde kalan kısım 'yeni' adını alır, kalan 'hedef' adıyla sürer */
  blok(hedef,yeni,duz,s){
    const g='_'+(++this.n), d='#'+g, kok=this.par.filter(p=>p.ad===hedef); kok.forEach((p,i)=>{ p.kok=i; p.m=p.t.length; });
    duz.forEach(([p,n,x],i)=>x&&x.ters?this.kes(i?g:hedef,p,n,d,g,{...s,...x}):this.kes(i?g:hedef,p,n,g,d,{...s,...x}));
    /* kalan kısım: yüzeyin blok dışında kalan bölümü ve bloğun kesit yüzlerinin tersi; ara düzlemlerin izi kalmaz */
    const y=this.par.filter(p=>p.ad!==g&&p.ad!==d); kok.forEach((K,i)=>{ const ic=this.par.filter(p=>p.ad===g&&p.kok===i), dis=this.par.filter(p=>p.ad===d&&p.kok===i); if(!ic.length){ K.m=null; y.push(K); return; }
      const t=[].concat(...dis.map(p=>p.t.slice(0,p.m)),...ic.map(p=>{ const k=p.t.slice(p.m), o=new Array(k.length); for(let j=0;j<k.length;j+=3) for(let q=0;q<3;q++){ const v=k[j+(3-q)%3].slice(); v[3]=-v[3]; v[4]=-v[4]; v[5]=-v[5]; o[j+q]=v; } return o; }));
      if(t.length) y.push({ad:hedef,t,sinir:[...K.sinir,{dis:ic[0].sinir.slice(-duz.length).map(q=>q[1]>0?q[0]:(x,y,z)=>-q[0](x,y,z))}]}); ic.forEach(p=>y.push({ad:yeni,t:p.t,sinir:p.sinir})); });
    this.par=y; return this;
  }
  /* birden çok tipte ortak olan hazırlık kesimleri (protez yatağı, pencere) taraf başına bir kez hesaplanır; yalnız son kullanılanlar tutulur (TK_ONBELLEK köşe), yoksa protez kayıtları gezilince bellek yüzlerce MB büyür */
  hazir(ad,fn){ const g=TKemik.onbellek=TKemik.onbellek||new Map(), k=this.ad+this.sol+(this.iz||'')+'|'+ad, kop=l=>l.map(p=>({...p,sinir:p.sinir.slice()})); this.iz=(this.iz||'')+'|'+ad; let h=g.get(k);
    if(h){ g.delete(k); g.set(k,h); this.ham=h.ham; this.par=kop(h.par); this.n=h.n; this.turler={...h.turler}; return this; } fn(); g.set(k,{ham:this.ham,par:kop(this.par),n:this.n,turler:{...this.turler}});
    let t=0; [...g.keys()].reverse().forEach(x=>{ const q=g.get(x); t+=q.ham.length+q.par.reduce((s,p)=>s+p.t.length,0); if(t>TK_ONBELLEK&&x!==k) g.delete(x); }); return this; }
  /* parçayı implant malzemesiyle göster: 'metal' ya da 'poli' (js/tip-protez.js) */
  malzeme(ad,tur){ (this.turler=this.turler||{})[ad]=tur; return this; }
  /* spiral hat: kemik, eksen noktası P'nin çevresinde mm başına k radyan burulur, fn içindeki düz kesimler yapılır, sonra burulma geri alınır.
     Düz kesim böylece korteksin bir yüzünde sarmal, karşı yüzünde boyuna yakın bir hatta dönüşür */
  burma(P,k,fn){ const p=P.map(v=>v/1000), bur=(w,q)=>{ const a=w*1000*(q[1]-p[1]), c=Math.cos(a), s=Math.sin(a), x=q[0]-p[0], z=q[2]-p[2]; return [p[0]+c*x+s*z,q[1],p[2]-s*x+c*z,c,s,x,z]; };
    const cev=w=>{ const g=new Map(), f=v=>{ let q=g.get(v); if(q) return q; const b=bur(w,v); q=v.slice(); q[0]=b[0]; q[2]=b[2]; q[3]=b[3]*v[3]+b[4]*v[5]; q[5]=-b[4]*v[3]+b[3]*v[5]; q[4]=v[4]+w*1000*(v[5]*b[5]-v[3]*b[6]); const l=Math.hypot(q[3],q[4],q[5])||1; q[3]/=l; q[4]/=l; q[5]/=l; g.set(v,q); return q; }; this.ham=this.ham.map(f); this.par.forEach(p=>p.t=p.t.map(f)); };
    const sar=(f,w)=>(x,y,z)=>{ const b=bur(w,[x,y,z]); return f(b[0],y,b[2]); }, sin=w=>this.par.forEach(p=>p.sinir=p.sinir.map(q=>q.dis?{dis:q.dis.map(f=>sar(f,w))}:[sar(q[0],w),q[1]]));
    cev(k); sin(-k); fn(this); cev(-k); sin(k); return this; }
  /* parçayı yarı saydam göster: önündeki kemik asıl hattı kapatıyorsa */
  saydam(ad){ (this.camlar=this.camlar||new Set()).add(ad); return this; }
  /* parçayı kaldır (kemik kaybı ya da hattın iki yüzü arasındaki ince boşluk) */
  sil(ad){ this.par=this.par.filter(p=>p.ad!==ad); return this; }
  /* tam olmayan hat: P noktasındaki dipten 'yon' yönüne açılan ince yarık; n hattın normali, ac açıklığın derecesi */
  yarik(hedef,P,n,yon,ac,s){ const r=ac*Math.PI/360, N=new THREE.Vector3(...n).normalize(), Y=new THREE.Vector3(...yon); Y.addScaledVector(N,-Y.dot(N)).normalize(); const d=q=>[N.x*Math.cos(r)+Y.x*q,N.y*Math.cos(r)+Y.y*q,N.z*Math.cos(r)+Y.z*q], faz=this.n+1; return this.blok(hedef,'_y',[[P,d(Math.sin(r)),{faz}],[P,d(-Math.sin(r)),{faz,ters:1}]],s).sil('_y'); }
  /* çevresi boydan boya görünen, yerinden oynamamış parça: blok ile yatağı arasında 'ara' mm boşluk bırakılır */
  yerinde(hedef,yeni,duz,ara,s){ this.blok(hedef,yeni,duz,s).blok(yeni,yeni+'#',duz.map(([p,n])=>{ const l=Math.hypot(...n); return [p.map((v,i)=>v+n[i]/l*ara),n]; }),s).sil(yeni); this.par.forEach(p=>{ if(p.ad===yeni+'#') p.ad=yeni; }); return this; }
  /* çok parçalı bölge: 'hedef' verilen düzlemlerle bölünür (parça adları ad+dizi), her parça 'mer'den dışa 'it' mm açılır, 'don' derece döner; t hepsine eklenir */
  parcala(hedef,ad,duz,h,s){
    const uy=new Set([hedef]); duz.forEach(([p,n],i)=>{ this.kes([...uy],p,n,q=>(q===hedef?ad:q)+'a',q=>(q===hedef?ad:q)+'b',s); uy.clear(); this.par.forEach(q=>{ if(q.ad.startsWith(ad)&&/^[ab]+$/.test(q.ad.slice(ad.length))) uy.add(q.ad); }); });
    const M=h.mer, g={}; this.par.forEach(p=>{ if(uy.has(p.ad)) (g[p.ad]=g[p.ad]||[]).push(p.t); });
    Object.keys(g).sort().forEach((a,i)=>{ const c=[0,0,0]; let N=0; g[a].forEach(l=>{ N+=l.length; for(const v of l) for(let j=0;j<3;j++) c[j]+=v[j]*1000; }); for(let j=0;j<3;j++) c[j]/=N; const d=c.map((v,j)=>(v-M[j])*((h.yon||[1,1,1])[j])), l=Math.hypot(...d)||1, k=(h.it||2)*(.75+.25*((i*7)%3)), T=h.t||[0,0,0], e=[d[1]*.4-d[2],d[2]*.5-d[0]*.3,d[0]-d[1]*.6];
      this.oynat(a,{t:d.map((v,j)=>v/l*k+T[j]),eks:Math.hypot(...e)<1e-6?[0,1,0]:e,aci:(h.don==null?7:h.don)*(i%2?-1:1)*(.7+.3*((i*5)%3)),mer:c}); });
    this.parcalar=Object.keys(g).sort(); return this;
  }
  /* yüzey işaretleri, ilk kesimden önce çağrılır. fiz: büyüme plağı düzeyini kıkırdak renginde bant olarak boyar (yüz, bandın iki kenarından bölünür); kallus: hattın çevresinde periost kalınlaşması */
  _bant(nokta,normal,w,is){ const n=new THREE.Vector3(...normal).normalize(), P=nokta.map(v=>v/1000), f=v=>(v[0]-P[0])*n.x+(v[1]-P[1])*n.y+(v[2]-P[2])*n.z, t=sikla(this.ham,(x,y,z)=>Math.abs(f([x,y,z]))<w*1.3,.0009).map(v=>v), g=new Map(); this.ham=t.map(v=>{ const k=v.slice(0,6).map(q=>Math.round(q*1e7)).join(); let z=g.get(k); if(!z){ z=v.slice(); is(z,f(v)); g.set(k,z); } return z; }); this.par=[{ad:'ana',t:this.ham,sinir:[]}]; return this; }
  fiz(nokta,normal,kal,sinir,renk){ const w=(kal||1.1)/1000, r=renk||[.42,.66,.86], n=new THREE.Vector3(...normal).normalize(), P=nokta.map(v=>v/1000), f=k=>(x,y,z)=>(x-P[0])*n.x+(y-P[1])*n.y+(z-P[2])*n.z-k, u=kes({t:this.ham,s:[]},f(w),n), a=kes({t:u.B.t,s:[]},f(-w),n), o=a.A.t.slice();
    for(let i=0;i<o.length;i+=3){ const m=[0,1,2].map(j=>(o[i][j]+o[i+1][j]+o[i+2][j])/.003); if(!sinir||sinir(...m)) for(let j=0;j<3;j++){ const v=o[i+j].slice(); v[8]+=kikPay(v); for(let q=0;q<3;q++) v[6+q]*=r[q]; o[i+j]=v; } } this.ham=u.A.t.concat(a.B.t,o); this.par=[{ad:'ana',t:this.ham,sinir:[]}]; return this; }
  kallus(nokta,normal,gen,kal){ const w=gen/1000; return this._bant(nokta,normal,w,(v,d)=>{ const q=Math.max(0,1-(d/w)**2), h=kal/1000*q*(1+.25*Math.sin(v[0]*900+v[1]*700)); v[0]+=v[3]*h; v[1]+=v[4]*h; v[2]+=v[5]*h; }); }
  /* geç dönem biçim bozukluğu (yanlış kaynama, çökme): d(x,y,z) mm cinsinden yer değiştirme alanıdır. Yüzey kesilmeden taşınır, normaller alanın türevinden yeniden bulunur; yer(x,y,z) sıklaştırılacak bölge */
  bicim(d,yer){ const g=new Map(), h=.3; this.ham=sikla(this.ham,(x,y,z)=>yer(x*1000,y*1000,z*1000),.0011).map(v=>{ let q=g.get(v); if(q) return q; q=v.slice(); g.set(v,q); const p=[v[0]*1000,v[1]*1000,v[2]*1000], a=d(...p); if(!a) return q;
      const F=[0,1,2].map(i=>{ const s=p.slice(), u=p.slice(); s[i]+=h; u[i]-=h; const b=d(...s)||[0,0,0], c=d(...u)||[0,0,0]; return b.map((w,j)=>(w-c[j])/(2*h)+(i===j?1:0)); }), X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], c=[X(F[1],F[2]),X(F[2],F[0]),X(F[0],F[1])], n=[0,1,2].map(j=>v[3]*c[0][j]+v[4]*c[1][j]+v[5]*c[2][j]), l=Math.hypot(...n)||1;
      for(let i=0;i<3;i++){ q[i]+=a[i]/1000; q[3+i]=n[i]/l; } return q; }); this.par=[{ad:'ana',t:this.ham,sinir:[]}]; return this; }
  /* parça hareketi: t öteleme (mm), eks+aci dönme (derece), mer dönme merkezi, uc:[kırık,uzak uç] uzak uca doğru sönme */
  oynat(ad,h){ this.hareket[ad]=h; return this; }
}
/* implant malzemeleri: metal, polietilen, çimento; 'bosluk' gevşek implantın çevresindeki radyolüsen hattın karşılığıdır */
const implantMat=(()=>{ const T={metal:[0x8f989f,.27,.88],poli:[0xdfe5e7,.42,0],cimento:[0xb9b2a6,.85,0],bosluk:[0x2c1a16,.95,0]}, g={}; const f=t=>g[t]=g[t]||new THREE.MeshStandardMaterial({color:hx(T[t][0]),roughness:T[t][1],metalness:T[t][2],side:t==='bosluk'?THREE.DoubleSide:THREE.FrontSide});
  /* hafif kipte yansıma yoktur: metal, boyası ve parlaklığıyla anlatılır */
  return t=>{ const m=f(t); if(t==='metal'){ const [c,r,k]=HAFIF?[0xb3bdc6,.3,.3]:T.metal; m.color.copy(hx(c)); m.roughness=r; m.metalness=k; } return m; }; })();
function tkKapat(){ if(fx&&fx.tk) healNow(); }
function tkBitti(){ TK.acik=null; TK.etiket=[]; TK.soluk=new Set(); TK.gizle=new Set(); TK.yalniz=null; TK.perde=new Map(); applyLayers(); if(window.tipDurum) tipDurum(); }
/* tanımı kur ve göster. T: {kur(o), yon, odak:[x,y,z], cap, soluk, gizle, yalniz}; yalniz verilirse kırılan kemik ve listedekiler dışında kemik görünmez */
function tkGoster(T,taraf){ if(typeof HRKA!=='undefined') HRKA.kapat(); const cy=COCUK.tipYas(T);   // çocuk tipinde yaş
  healNow(); vurusBirak(); clearEffects(); taraf=taraf==='L'?'L':'R';
  COCUK.bicimKoy(0);   // kırık her zaman erişkin kemikte kurulur; çocuk tipinde sonuç o yaşın oranlarına aktarılır (js/cocuk-tip.js)
  /* parçalar kapalı hacimdir, tek yüz yeter; çift yüz kemik kenarlarında noktalı koyu çizgi bırakır */
  const mat=kemikMat(), cam=kemikMat(), kok=new THREE.Group(), frags=[], ms=[], et=[], kemikler={}, tasinan=[], baglar=[], ekler=[], M=v=>new THREE.Vector3(v[0]/1000,v[1]/1000,v[2]/1000);
  cam.transparent=true; cam.opacity=.2; cam.depthWrite=false;
  /* kemik(ad,1) karşı tarafın kemiğidir; ölçüleri yine sağ taraf gibi verilir, etikette adı 'ad*' olur. tasi(…,1) karşı tarafın kemiklerini taşır */
  const oteki=taraf==='L'?'R':'L', o={ kemik:(ad,karsi)=>{ const k=ad+(karsi?'*':''); return kemikler[k]=kemikler[k]||(cy?COCUK.tkHazirla(new TKemik(ad,karsi?oteki:taraf),cy):new TKemik(ad,karsi?oteki:taraf)); }, etiket:(ad,nokta,kemik,parca)=>et.push({ad,nokta:M(nokta),kemik,parca}), tasi:(ks,t,don,karsi)=>tasinan.push({ks,t,don,karsi}),
    /* bağ: G sağ tarafın ızgarası (js/doku.js), a ve b uçların bağlı olduğu [kemik, parça]; uçlar o parçayla hareket eder. x: {kopuk: kopma yeri 0–1, bos: açıklık mm, ger: gerilmiş, renk} */
    bag:(G,a,b,x)=>baglar.push({G,a,b,...x}),
    /* implant: g sağ tarafın kapalı ağıdır (m). 'kemik'e bağlanır; h kendi hareketi, verilmezse 'parca' ile birlikte hareket eder */
    ekle:(g,kemik,parca,tur,h)=>ekler.push({g,kemik,parca,tur,h}) };
  T.kur(o); if(cy) COCUK.tkDonustur(kemikler,tasinan,et,cy);
  Object.values(kemikler).forEach(K=>{ const g=new THREE.Group(); if(K.sol){ g.scale.x=-1; g.position.x=-K.kay; } kok.add(g); ms.push(...K.ms);
    const ad={}; K.par.forEach(p=>(ad[p.ad]=ad[p.ad]||[]).push(p.t)); K.g=g;
    Object.entries(ad).forEach(([a,l])=>{ const h=K.hareket[a]||{}, t=[].concat(...l), fg=geo(t), base=M(h.mer||[0,0,0]), piv=new THREE.Group(), sd=K.camlar&&K.camlar.has(a), me=new THREE.Mesh(fg,K.turler&&K.turler[a]?implantMat(K.turler[a]):sd?cam:mat); me.castShadow=me.receiveShadow=!sd; if(sd) me.renderOrder=2; piv.position.copy(base); me.position.copy(base).negate(); piv.add(me); g.add(piv);
      const fr={piv,fg,base,axis:new THREE.Vector3(...(h.eks||[0,0,1])).normalize(),ang:(h.aci||0)*Math.PI/180,trans:M(h.t||[0,0,0]),ad:a,K}; frags.push(fr);
      if(h.uc){ const A=M(h.uc[0]), B=M(h.uc[1]).sub(A), L=B.lengthSq(), P=fg.attributes.position.array, W=new Float32Array(P.length/3); for(let i=0;i<W.length;i++){ const s=((P[i*3]-A.x)*B.x+(P[i*3+1]-A.y)*B.y+(P[i*3+2]-A.z)*B.z)/L, q=1-Math.max(0,Math.min(1,(s-.12)/.88)); W[i]=q*q*(3-2*q); } fr.W=W; fr.P0=P.slice(); me.position.set(0,0,0); piv.position.set(0,0,0); } });
    ekler.filter(x=>kemikler[x.kemik]===K).forEach((x,i)=>{ const h=x.h||K.hareket[x.parca]||{}, base=M(h.mer||[0,0,0]), piv=new THREE.Group(), me=new THREE.Mesh(x.g,implantMat(x.tur)); me.castShadow=x.tur!=='bosluk'; me.receiveShadow=true; piv.position.copy(base); me.position.copy(base).negate(); piv.add(me); g.add(piv);
      frags.push({piv,fg:x.g,base,axis:new THREE.Vector3(...(h.eks||[0,0,1])).normalize(),ang:(h.aci||0)*Math.PI/180,trans:M(h.t||[0,0,0]),ad:x.parca,K}); }); });
  const sg=taraf==='L'?-1:1, tm=[]; tasinan.forEach(x=>x.ks.forEach(k=>tkAglar(k,x.karsi?oteki:taraf).filter(m=>!ms.includes(m)).forEach(m=>{ const s=x.karsi?-sg:sg, y={m,t:M(x.t)}; y.t.x*=s; if(x.don){ y.ek=new THREE.Vector3(x.don.eks[0],x.don.eks[1]*s,x.don.eks[2]*s).normalize(); y.ang=x.don.aci*Math.PI/180; y.mer=M(x.don.mer); y.mer.x*=s; } tm.push(y); })));
  const hM=(u,e)=>{ const K=kemikler[u[0]], y=K?K.hareket[u[1]||'ana']:tasinan.find(x=>x.ks.some(k=>k===u[0]||(TKEMIK[u[0]]||[]).includes(k))), h=y&&(K?y:{t:y.t,...y.don}), m=new THREE.Matrix4(); if(!h) return m;
    const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...(h.eks||[0,0,1])).normalize(),(h.aci||0)*Math.PI/180*e), b=M(h.mer||[0,0,0]); return m.compose(b.clone().negate().applyQuaternion(q).add(b).addScaledVector(M(h.t||[0,0,0]),e),q,new THREE.Vector3(1,1,1)); };
  const bag=baglar.map((x,i)=>{ const g=new THREE.Group(), K=kemikler[x.b[0]]||kemikler[x.a[0]], m=dokuMat('bag',x.renk==null?COL_TIP.bag:x.renk); if(taraf==='L'){ g.scale.x=-1; g.position.x=K?-K.kay:0; } kok.add(g);
    const ekle_=ge=>{ const a=new THREE.Mesh(ge,m); a.castShadow=a.receiveShadow=true; g.add(a); return a; }, ger=x.ger&&((t)=>{ const k=.85*Math.exp(-Math.pow((t-.5)/.26,2)); return [1,1-.34*k,1-.66*k]; });
    if(x.kopuk!=null){ const u=kopukUclar(x.G,x.kopuk,x.bos||3,rastgele(77+i*31)).map(ekle_); u.forEach(a=>a.matrixAutoUpdate=false); return {m,ag:u,koy:e=>{ u[0].matrix.copy(hM(x.a,e)); u[1].matrix.copy(hM(x.b,e)); u.forEach(a=>a.matrixWorldNeedsUpdate=true); }}; }
    const a=ekle_(izgaraGeom(x.G,{nt:24,boya:ger||undefined})); return {m,ag:[a],koy:e=>{ a.geometry.dispose(); a.geometry=izgaraGeom(izgaraTasi(x.G,hM(x.a,e),hM(x.b,e)),{nt:24,boya:ger||undefined}); }}; });
  root.add(kok); fx={tk:T,mesh:ms[0],meshes:new Set(ms),mat,cam,bag,frags,kok,tm,yas:cy,t0:saat,dir:1,p:0,name:T.ad}; ms.forEach(m=>m.visible=false); TK.acik=T; if(cy) COCUK.tmEkle(tm);
  /* parça adları: taşınan parçanın üzerindeki noktayı izler */
  TK.etiket=et.map(e=>{ const ta=kemikler[e.kemik]?null:tm.find(x=>tkAglar(e.kemik,taraf).includes(x.m)); if(ta||!kemikler[e.kemik]&&TKEMIK[e.kemik]!==undefined||/\//.test(e.kemik||'')) return {ad:e.ad,capa:()=>{ const v=e.nokta.clone(); v.x*=sg; if(ta) v.applyQuaternion(ta.m.quaternion).add(ta.m.position); return v.add(rootBase); }};
    const K=kemikler[e.kemik]||Object.values(kemikler)[0], f=frags.find(x=>x.K===K&&x.ad===e.parca); return {ad:e.ad,capa:()=>{ const v=e.nokta.clone(); if(f&&fx&&fx.tk===T){ const p=fx.p; v.sub(f.base).applyAxisAngle(f.axis,f.ang*p).add(f.base).addScaledVector(f.trans,p); } if(K.sol) v.x=-v.x-K.kay; return v.add(rootBase); }}; });
  const ag=l=>new Set([].concat(...(l||[]).map(k=>/\//.test(k)?tkAglar(k,taraf):[k]))); TK.soluk=ag(T.soluk); TK.gizle=ag(T.gizle); TK.yalniz=T.yalniz?ag(T.yalniz):null; applyLayers();
  if(reduce) fx.p=1; poseFx(fx.p); ciz(true);
}
const tkGoz=T=>{ const y=COCUK.tipYas(T); return y?COCUK.tkGoz(T,y):{o:T.odak,cap:T.cap}; };   // bakılan nokta ve görüş çapı, mm
const tkBak=(T,taraf)=>{ const L=taraf==='L', c=new THREE.Vector3(...tkGoz(T).o).divideScalar(1000), d=new THREE.Vector3(...T.yon).normalize(); if(L){ c.x*=-1; d.x*=-1; } return {c:c.add(rootBase),d}; };
/* bakis: sahnedeki yön; verilmezse tipin kendi öğretici yönü */
function tkOdak(T,taraf,bakis){ const {c,d}=tkBak(T,taraf), r=tkGoz(T).cap/1000; flyTo(c,c.clone().addScaledVector(bakis||d,Math.max(.12,uzaklik(r,r)+r*.3))); }
/* tipin kendi yönü dışında bakılınca kırığın önüne giren kemikler silikleşir. Kol kırıklarında arkadaki gövde ve bacaklar da çekilir.
   Tipin kendi yönündeki görünüş tanımda verildiği gibi kalır; kırılan ya da tipte yer değiştiren kemiklere dokunulmaz */
const KOLDA=new Set(kemikOf(['humerus','onkol','el'])), _perde=new THREE.Raycaster();
function tkPerde(poz){
  const T=TK.acik; if(!T||!fx||fx.tk!==T||D.sayfa!=='kayit'&&D.sayfa!=='sinav') return; const yan=SELX.side==='L'?'L':'R', {c,d}=tkBak(T,yan), y=poz.clone().sub(c).normalize(), g=new Map();
  if(y.angleTo(d)>.2){ const hepsi=[...boneParts(),...ctxMeshes].filter(m=>!fx.meshes.has(m)&&!fx.tm.some(t=>t.m===m));
    if([...fx.meshes].every(m=>KOLDA.has(m.userData.k))) hepsi.forEach(m=>{ const u=m.userData; if(u.ctx||u.side!==yan||!KOL_K.has(u.k)&&u.k!=='klavikula'&&u.k!=='skapula'){ g.set(m,0); g.set(u.k,0); } });
    const a=new THREE.Vector3(0,1,0).cross(y); if(a.lengthSq()<1e-4) a.set(1,0,0); a.normalize(); const b=y.clone().cross(a), r=tkGoz(T).cap/1000, on=new Set(), l=hepsi.filter(m=>!g.has(m)); let kapali=0, n=0;
    [[0,1],[.16,5],[.3,8],[.5,9],[.72,10]].forEach(([k,N])=>{ if(k>.3&&kapali<n*.15) return; const aday=k>.3?l.filter(m=>!on.has(m)):l; for(let i=0;i<N;i++){ const w=i/N*Math.PI*2, p=c.clone().addScaledVector(a,Math.cos(w)*k*r).addScaledVector(b,Math.sin(w)*k*r), v=p.clone().sub(poz), u=v.length(); _perde.set(poz,v.normalize()); _perde.near=0; _perde.far=u-.004; const h=_perde.intersectObjects(aday,false); if(k<=.3){ n++; if(h.length) kapali++; } h.forEach(x=>on.add(x.object)); } });
    if(kapali>=n*.15) on.forEach(m=>{ g.set(m,.1); g.set(m.userData.k,.1); }); }
  const e=TK.perde; if(e.size===g.size&&[...g].every(([m,o])=>e.get(m)===o)) return; TK.perde=g; applyLayers();
}
controls.addEventListener('end',()=>tkPerde(camera.position));
