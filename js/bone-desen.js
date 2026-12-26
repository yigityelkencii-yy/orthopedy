/* Bonenin ortopedik alet deseni. Çizimler özgündür: üretici modeli, marka ya da hazır desen kopyası değildir.
   Aletler tek bir dokuya açılışta bir kez çizilir. Her nokta bonenin yüzeyine taşınarak çizildiği için tepede uzama, arkada ek yeri olmaz. */
'use strict';
const BD_RENK={kumas:'#101113',cizgi:'#d2c9b4',metal:'#69747c',sap:'#ad6230',kemik:'#a3977a'};   // sahne ışığı renkleri açar: siyah kumaş bu yüzden tam siyah değil
const BD_EN=1.56;               // dokunun kenarı: tepeden bu kadar açı (radyan) uzağa yeter
const bdUv=(az,el)=>{ const r=(Math.PI/2-el)/BD_EN/2; return [.5+r*Math.sin(az),.5+r*Math.cos(az)]; };

/* ---- alet çizimleri: mm, x uzun eksen. [tür, yol, kalınlık]
   m metal, a sap, b kemik, k delik (kumaş rengi), i ince çizgi, M/A kalın çizgi biçiminde metal/sap ---- */
const BD_ALET=(()=>{
  const ku=(x,y,w,h,r)=>`M${x+r},${y} L${x+w-r},${y} Q${x+w},${y} ${x+w},${y+r} L${x+w},${y+h-r} Q${x+w},${y+h} ${x+w-r},${y+h} L${x+r},${y+h} Q${x},${y+h} ${x},${y+h-r} L${x},${y+r} Q${x},${y} ${x+r},${y} Z`;
  const el=(x,y,a,b)=>{ const p=[]; for(let i=0;i<20;i++){ const f=i*Math.PI/10; p.push((x+a*Math.cos(f)).toFixed(2)+','+(y+(b||a)*Math.sin(f)).toFixed(2)); } return 'M'+p.join(' L')+' Z'; };
  const cz=(x,y,x2,y2)=>`M${x},${y} L${x2},${y2}`;
  /* dişli gövde: x0'dan x1'e, çekirdek c, diş d yarıçapı, adım h; uç x0'da */
  const dis=(x0,x1,c,d,h,uc)=>{ const n=Math.round((x1-x0)/h), u=[`M${x0-uc},0`], a=[]; for(let i=0;i<n;i++){ const x=x0+i*h, k=i?1:.75; u.push(`L${x},${-c}`,`L${x+h*.5},${-d*k}`); a.unshift(`L${x+h},${d*k}`,`L${x+h*.5},${c}`); } return u.join(' ')+` L${x1},${-c} L${x1},${c} `+a.join(' ')+' Z'; };
  const adim=(x0,x1,h,f)=>{ const o=[]; for(let x=x0;x<=x1+1e-6;x+=h) o.push(f(x)); return o; };
  const altigen=(x,y,r)=>'M'+[0,1,2,3,4,5].map(i=>(x+r*Math.cos(i*Math.PI/3)).toFixed(2)+','+(y+r*Math.sin(i*Math.PI/3)).toFixed(2)).join(' L')+' Z';
  return {
    cekic:[['m',ku(-9,-1.9,9,3.8,.4)],['a',ku(-2,-3,26,6,2.8)],...[4,8,12,16,20].map(x=>['i',cz(x,-1.5,x,1.5)]),['m',ku(-22,-10,13,20,2)],['i',cz(-21.6,-6.6,-9.4,-6.6)],['i',cz(-21.6,6.6,-9.4,6.6)]],
    osteotom:[['m','M-25,-4 L-4,-3.6 C1,-3.4 2,-1.7 6,-1.6 L6,1.6 C2,1.7 1,3.4 -4,3.6 L-25,4 Z'],['i',cz(-21.6,-3.7,-21.6,3.7)],['a',ku(5,-3,15,6,1.4)],['i',cz(7.5,-1,17.5,-1)],['i',cz(7.5,1,17.5,1)],['m',ku(20,-4,3.4,8,1.2)]],
    testere:[['m','M-9,-4.4 L-24,-5.2 L-26,-4.2 L-24.4,-3.1 L-26,-2 L-24.4,-.9 L-26,.2 L-24.4,1.3 L-26,2.4 L-24,3.4 L-9,2.4 Z'],['k',ku(-19,-2,7,2,1)],['a','M4,2 L13,2 L15.5,15 L6,15 Z'],['m',ku(3,14,16,6.4,1.8)],['m','M-6,-7 L14,-7 Q18,-7 18,-3 L18,0 Q18,4 14,4 L-6,4 Z'],['m',ku(-10,-6,5,9,1.4)],['k','M1.2,4.4 L4.6,4.4 L5.2,8.6 Q2,8.2 1.2,4.4 Z'],['i',cz(9,-4,15,-4)],['i',cz(9,-1.6,15,-1.6)]],
    matkap:[['m','M-13,-3.6 L-25,-3.6 L-27.4,-2.5 L-25,-1.4 L-13,-1.4 Z'],...[-23.5,-20.8,-18.1,-15.4].map(x=>['i',cz(x-.7,-1.4,x+.9,-3.6)]),['m','M-14,-4.6 L-7,-6.8 L-7,1.8 L-14,-.4 Z'],['i',cz(-10.5,-5.4,-10.5,.4)],['a','M5,2 L13.5,2 L17.5,18 Q17.6,20.4 15,20.4 L10.4,20.4 Q8.4,20.4 7.8,18 Z'],['m','M-7,-8 L10,-8 C16,-8 18.5,-5.5 18.5,-2.5 C18.5,1 16,3.2 11,3.2 L-7,3.2 Z'],['k',ku(1.6,3.6,3.2,2.6,.9)],['k',ku(2.4,7,3.2,2.6,.9)],['i',cz(-3,-7.6,-3,2.8)],['i',el(11,-2.4,2)]],
    klemp:[['M','M-21.2,-3.2 L-19.4,-.9 M-21.2,3.2 L-19.4,.9',.5],['M','M-21.4,-3.6 C-22.6,-8 -17,-10.6 -11,-9.2 C-5,-7.8 -1.4,-3.6 2,0 C6,3.6 9,5.2 15.5,5.6',2.1],['M','M-21.4,3.6 C-22.6,8 -17,10.6 -11,9.2 C-5,7.8 -1.4,3.6 2,0 C6,-3.6 9,-5.2 15.5,-5.6',2.1],['c',el(20,6.4,4.4,3.5),1.9],['c',el(20,-6.4,4.4,3.5),1.9],['i','M13.2,-4.6 L13.2,-1.2 M13.2,4.6 L13.2,1.2 M12,-1 L14.4,-1 M12,1 L14.4,1'],['m',el(2,0,2.3)],['i',el(2,0,.8)]],
    plak:[['m','M-22,-3.9 L-18,-3.9 Q-16.2,-2.9 -14.4,-3.9 L-10.4,-3.9 Q-8.6,-2.9 -6.8,-3.9 L-2.8,-3.9 Q0,-3.2 2.8,-3.9 L6.8,-3.9 Q8.6,-2.9 10.4,-3.9 L14.4,-3.9 Q16.2,-2.9 18,-3.9 L22,-3.9 Q25.6,-3.6 25.6,0 Q25.6,3.6 22,3.9 L18,3.9 Q16.2,2.9 14.4,3.9 L10.4,3.9 Q8.6,2.9 6.8,3.9 L2.8,3.9 Q0,3.2 -2.8,3.9 L-6.8,3.9 Q-8.6,2.9 -10.4,3.9 L-14.4,3.9 Q-16.2,2.9 -18,3.9 L-22,3.9 Q-25.6,3.6 -25.6,0 Q-25.6,-3.6 -22,-3.9 Z'],...[-20.4,-12.4,-4.7,4.7,12.4,20.4].map(x=>['k',el(x,0,2.5,1.65)])],
    kortikal:[['m',dis(-15,10,1.35,2.15,1.7,.7)],...adim(-14.2,8.6,1.7,x=>['i',cz(x-.2,1.2,x+.5,-1.2)]),['m','M10,-1.6 L12,-3.8 Q15.6,-3.4 15.6,0 Q15.6,3.4 12,3.8 L10,1.6 Z'],['i',cz(13.2,-1.3,15.4,-1.3)],['i',cz(13.2,1.3,15.4,1.3)]],
    spongioz:[['m',ku(-3,-1.4,15,2.8,.3)],['m',dis(-17,-2.8,1.3,3.4,2.85,2.6)],...adim(-14.6,-4,2.85,x=>['i',cz(x-.9,2,x+.9,-2)]),['m',ku(10.6,-4.8,1.8,9.6,.8)],['m','M12.4,-3.8 Q16.8,-3.4 16.8,0 Q16.8,3.4 12.4,3.8 Z'],['i',cz(14.4,-1.3,16.6,-1.3)],['i',cz(14.4,1.3,16.6,1.3)]],
    civi:[['M','M-28,3.4 Q-4,-4.6 20,-1.2',3.6],['M','M17,-1.7 L28,.3',5],['k',el(-25,2.4,.95)],['k',el(-20.4,1,.95)],['k','M18.4,-2.6 L20,-2.7 L23.4,1 L21.8,1 Z'],['i',cz(27,-2.2,26.2,2.2)]],
    hohmann:[['m','M-26,0 Q-22,-1.3 -18.6,-1.7 C-16,-2.2 -16.6,-6 -12.6,-6.2 L-6,-6.2 C-1,-6 -1,-3.2 4,-3.2 L20,-3.2 Q25,-3.2 25,0 Q25,3.2 20,3.2 L4,3.2 C-1,3.2 -1,6 -6,6.2 L-12.6,6.2 C-16.6,6 -16,2.2 -18.6,1.7 Q-22,1.3 -26,0 Z'],['k',el(20.4,0,1.7)],['k',ku(6,-1.1,9,2.2,1.1)],['i','M-12.6,-3.4 C-9,-3.6 -7,-3 -3,-1.4'],['i','M-12.6,3.4 C-9,3.6 -7,3 -3,1.4']],
    fiksator:[['b','M-25,4.2 L-3,4.2 L-.8,6.4 L-3.2,8.4 L-1.6,10.6 L-25,10.6 Q-23.6,7.4 -25,4.2 Z'],['b','M25,4.2 L-.2,4.2 L1.8,6.4 L-.6,8.4 L1.2,10.6 L25,10.6 Q23.6,7.4 25,4.2 Z'],...[-19,-9.5,9.5,19].map(x=>['M',cz(x,-12.4,x,9),1.1]),['M',cz(-25,-7,25,-7),2.6],...[-19,-9.5,9.5,19].map(x=>['a',ku(x-2.5,-9.6,5,5.2,1.2)])],
    protez:[['m','M-19.6,.2 Q-20,-1.7 -17.6,-1.9 C-6,-2.5 4,-4 12.4,-6.5 C15.4,-7.2 17.2,-5.4 16.2,-3.2 L11.4,5 C7.4,2.9 -2,2.4 -18,2.1 Q-19.4,2 -19.6,.2 Z'],...[[9,-3.6],[11.8,-4.2],[8,-1],[10.8,-1.4],[13.2,-2.2],[9.8,1]].map(q=>['i',el(q[0],q[1],.35)]),['M','M14.6,-.2 L20,5.6',2.8],['m','M29.94,.97 A Z'],['m',el(21.4,7.2,5.2)],['i','M18.4,5.8 Q19.2,4 21,3.6']],
    dhs:[['M',cz(-3,-4.5,9.5,8),1.5],['m','@dis'],['M',cz(-2,-3.5,4.8,3.3),4],...[-9,-15,-21].flatMap(x=>[['M',cz(x,-4,x,8.4),1.3],...[0,2,4,6].map(y=>['i',cz(x-1.2,y,x+1.2,y+.8)])]),['m',ku(-26,-7.4,26,4.2,1.8)],...[-9,-15,-21].map(x=>['m',ku(x-1.8,-8.6,3.6,1.8,.6)])],
    bas:[['m',el(0,0,3.6)],['k',altigen(0,0,1.8)]],
    pul:[['m',el(0,0,2.5)],['k',el(0,0,1)]]
  }; })();
{ // asetabular kap (yarım halka) ve kayan vidanın dişleri: eksene göre döndürülür
  const c=[21.4,7.2], y=Math.atan2(5.8,7.8), d=[], i=[]; for(let k=0;k<=14;k++){ const f=y-1.5+3*k/14; d.push([c[0]+9*Math.cos(f),c[1]+9*Math.sin(f)]); i.unshift([c[0]+6.3*Math.cos(f),c[1]+6.3*Math.sin(f)]); }
  const s=l=>l.map(p=>p.map(v=>v.toFixed(2)).join(',')).join(' L'); BD_ALET.protez.find(p=>/A Z/.test(p[1]))[1]='M'+s([...d,...i])+' Z';
  const v=[], w=[], q=Math.SQRT1_2, don=(a,b)=>[9.5+(a-b)*q,8+(a+b)*q]; for(let k=0;k<4;k++){ v.push(don(k*2.4,-1.3),don(k*2.4+1.2,-3)); w.unshift(don(k*2.4+1.2,1.3),don(k*2.4,3)); } BD_ALET.dhs.find(p=>p[1]==='@dis')[1]='M'+s([...v,don(10.8,0),...w])+' Z';
}

/* yol → en çok 1,2 mm'lik düz parçalar */
const bdYol=(()=>{ const bel=new Map(); return y=>{ if(bel.has(y)) return bel.get(y); const o=[]; let l=null,p=[0,0];
  const cizgi=q=>{ const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.2)); for(let i=1;i<=n;i++) l.p.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]); p=q; };
  for(const m of y.matchAll(/([MLQCZ])([^MLQCZ]*)/g)){ const s=(m[2].match(/-?[\d.]+/g)||[]).map(Number);
    if(m[1]==='M'){ p=[s[0],s[1]]; o.push(l={p:[p],kapali:false}); } else if(m[1]==='L') cizgi([s[0],s[1]]); else if(m[1]==='Z'){ cizgi(l.p[0]); l.kapali=true; }
    else { const K=[p,[s[0],s[1]],[s[2],s[3]]]; if(m[1]==='C') K.push([s[4],s[5]]); const n=Math.max(3,Math.ceil(K.slice(1).reduce((t,q,i)=>t+Math.hypot(q[0]-K[i][0],q[1]-K[i][1]),0)/1.2));
      for(let i=1;i<=n;i++){ let q=K; const t=i/n; while(q.length>1) q=q.slice(1).map((b,j)=>[q[j][0]+(b[0]-q[j][0])*t,q[j][1]+(b[1]-q[j][1])*t]); l.p.push(q[0]); } p=K[K.length-1]; } }
  bel.set(y,o); return o; }; })();

/* yerleşim: alet, azimut°, yükseklik°, dönüş°, ölçek (.claude/denemeler/bone-yerlesim.js, tohum 13; klempin ağzına düşen iki pul çıkarıldı) */
const BD_YER=[['protez',-162.7,54.5,-57,0.94],['matkap',174.4,46.8,-102,0.94],['cekic',-173.1,31.1,37,0.94],['testere',-151.7,71.3,-153,0.94],['fiksator',-86,66,-125,0.94],['klemp',141,45.7,-5,0.94],['dhs',-113.3,39.3,-115,0.94],['hohmann',-135.4,48.8,-54,0.94],['plak',137.8,56.7,14,0.94],['osteotom',117.6,34.1,-162,0.94],['civi',176.2,23.5,125,0.94],['protez',-29.5,57.7,94,0.94],['matkap',20.4,60.6,96,0.94],['cekic',96.3,41,-110,0.94],['testere',165.7,15.8,2,0.94],['fiksator',-145.6,24.1,119,0.94],['klemp',-99.4,32.5,23,0.94],['dhs',124.6,23.1,-166,0.94],['hohmann',68.5,44.2,-24,0.94],['plak',-162,18.8,-53,0.94],['osteotom',-55.2,40.3,21,0.94],['civi',-81.3,49,19,0.94],['civi',91.8,66.3,-2,0.94],['spongioz',146.4,24.6,70,0.94],['kortikal',-175,7.2,9,0.94],['spongioz',129.2,71.5,121,0.94],['kortikal',83,61.1,22,0.94],['kortikal',-143.5,38.2,121,0.94],['spongioz',-3.4,49.7,18,0.94],['kortikal',151.4,10.9,-7,0.94],['kortikal',-47.2,85.3,-16,0.94],['spongioz',-124.3,22.4,-17,0.94],['kortikal',111,20.5,-18,0.94],['pul',-178.4,11.4,173,0.94],['bas',159.7,22.1,-127,0.94],['pul',101.9,35.7,-179,0.94],['bas',-132.8,65.4,-34,0.94],['bas',-129.7,17.6,-55,0.94],['pul',-169,12.9,-105,0.94],['bas',135.7,82.9,-24,0.94],['bas',-118.9,51.1,-99,0.94],['pul',142.8,27.4,-8,0.94],['bas',61.4,73.7,-31,0.94],['bas',-56.9,57.5,-179,0.94],['pul',-120.6,30.6,139,0.94],['bas',173.4,33.7,136,0.94],['bas',-117.8,65.7,-10,0.94],['pul',169,66,-144,0.94],['bas',70.1,35.9,-145,0.94],['bas',4.1,44.2,-18,0.94],['pul',-172.2,21.9,159,0.94],['bas',81.4,47.3,-77,0.94],['pul',-132.5,29.1,82,0.94]];

/* yuz(az,el) → bone yüzeyindeki nokta (m, bone merkezine göre). Dönen işlev alet çizimindeki mm noktasını [az,el]'e taşır */
function bdYerlestir(yuz,az,el,don,olc){
  const d=Math.PI/180, e=.02, o=yuz(az*d,el*d), n0=o.clone().normalize(), a=V3(Math.cos(az*d),0,-Math.sin(az*d)), b=n0.clone().cross(a); if(b.y<0) b.negate();
  let n=yuz(az*d,Math.min(1.57,el*d+e)).sub(yuz(az*d,el*d-e)).cross(a).normalize(); if(n.dot(n0)<0) n.negate(); a.addScaledVector(n,-a.dot(n)).normalize(); b.copy(n).cross(a);
  const c=Math.cos(don*d)*olc/1000, s=Math.sin(don*d)*olc/1000, R=o.length();
  return (x,y)=>{ let u=x*c+y*s, v=x*s-y*c; const r=Math.hypot(u,v), k=r>1e-6?Math.tan(r/R)*R/r:1; u*=k; v*=k; const p=o.clone().addScaledVector(a,u).addScaledVector(b,v).normalize(); return [Math.atan2(p.x,p.z),Math.asin(Math.max(-1,Math.min(1,p.y)))]; };
}
function boneDeseni(yuz,boy){
  const cv=document.createElement('canvas'); cv.width=cv.height=boy; const x=cv.getContext('2d'), K=BD_RENK; x.fillStyle=K.kumas; x.fillRect(0,0,boy,boy); x.lineJoin=x.lineCap='round';
  for(const [ad,az,el,don,olc] of BD_YER){ const T=bdYerlestir(yuz,az,el,don,olc), P=(a,b)=>{ const q=bdUv(...T(a,b)); return [q[0]*boy,(1-q[1])*boy]; };
    const o=P(0,0), i=P(1,0), j=P(0,1), J=[i[0]-o[0],i[1]-o[1],j[0]-o[0],j[1]-o[1]];   // yerel mm → piksel: çizgi kalınlığı yüzeyde her yönde aynı kalır
    const kalem=(w,r)=>{ x.save(); x.transform(...J,0,0); x.lineWidth=w; x.strokeStyle=r; x.stroke(); x.restore(); };
    for(const [t,yol,w] of BD_ALET[ad]){ x.beginPath(); for(const l of bdYol(yol)){ l.p.forEach((q,n)=>{ const p=P(q[0],q[1]); n?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]); }); if(l.kapali) x.closePath(); }
      const c=.95/olc; if(t==='i') kalem(.55/olc,K.cizgi); else if(t==='M'||t==='A'||t==='c'){ kalem(w+c*1.7,K.cizgi); kalem(w-c*.1,t==='A'?K.sap:K.metal); }
      else { x.fillStyle=t==='m'?K.metal:t==='a'?K.sap:t==='b'?K.kemik:K.kumas; x.fill(); kalem(t==='k'?c*.75:c,K.cizgi); } } }
  return cv;
}
