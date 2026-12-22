/* Tipe özgü kırıklar: oksiput–C2, subaksiyel servikal omurga ve torakolomber bileşke. Ölçütler sitedeki kayıtlardan, hat ve kayma yönü 'kay' içindeki yayınlardandır.
   Kafatası gizlenir; kondil kırıklarında foramen magnum çevresi (js/kafa.js, oksiputAg) gösterilir. Transvers ve alar bağlar şematiktir. */
(()=>{
  const {X,Y,Z,NC,PM,RP,UW,kay}=TIPY, T=TIPLER, m3=(x,y,z)=>new THREE.Vector3(x/1000,y/1000,z/1000);
  const dsk=(a,b)=>Array.from({length:b-a+1},(_,i)=>'_disk/'+(a+i));
  const UST=['ust-servikal'], SV=['ust-servikal','subaksiyel-servikal',...dsk(0,4)], TL=['torakal','lomber',...dsk(6,22)], C1='ust-servikal/0', KEM={dalga:.55,ince:1.1,kor:.9};
  const et=(o,ad,p,k,parca)=>o.etiket(ad,p,k,parca);
  /* tam kat hat: iki paralel yüzey arasındaki 'g' mm'lik dilim çıkarılır; ek düzlemler hattın yerini sınırlar */
  const cat=(K,h,P,n,g,ek)=>{ const l=Math.hypot(...n), N=n.map(v=>v/l), faz=K.n+3; return K.blok(h,'_c',[[P.map((v,i)=>v-N[i]*g/2),N,{faz}],[P.map((v,i)=>v+N[i]*g/2),N,{faz,ters:1}],...(ek||[])],KEM).sil('_c'); };
  /* aynı katı hareket hem kesilen parçaya hem üstteki omurlara verilir */
  const don=h=>h.aci?{eks:h.eks,aci:h.aci,mer:h.mer}:undefined, tasi=(o,l,h)=>o.tasi(l,h.t||[0,0,0],don(h));
  /* üstteki kemikler: C1..C(n−1) ya da T1..; disk n: üst komşusu ile arasındaki disk (0 = C2–C3, 17 = T12–L1) */
  const ustC=n=>['ust-servikal/0','ust-servikal/1',...Array.from({length:n-3},(_,i)=>'subaksiyel-servikal/'+i),...dsk(0,n-3)], ustL1=['torakal',...dsk(6,17)], ustT12=[...Array.from({length:11},(_,i)=>'torakal/'+i),...dsk(6,16)];
  /* bağ şeridi: noktalar, yüz normali, en, kalınlık (mm) */
  const bant=(p,n,w,th)=>serit(p.map(q=>m3(...q)),p.map((_,i)=>new THREE.Vector3(...(n[i]||n[0]))),p.map((_,i)=>(w[i]||w[0])/1000),p.map(()=>th/1000));
  let talG=null, alarG={}; const tal=()=>talG=talG||bant([[-10,1479.5,87.6],[-7.6,1479.5,84.6],[-4.4,1479.5,82.4],[0,1479.5,81.6],[4.4,1479.5,82.4],[7.6,1479.5,84.6],[10,1479.5,87.6]],[[-.75,0,-.66],[-.6,0,-.8],[-.3,0,-.95],[0,0,-1],[.3,0,-.95],[.6,0,-.8],[.75,0,-.66]],[5.5,6.5,8,9,8,6.5,5.5],1.8);
  const alar=s=>alarG[s]=alarG[s]||bant([[s*3.9,1486.4,86.4],[s*6,1487.6,86],[s*8.2,1488.9,85.6],[s*10.6,1490.2,85.2]],[[0,.4,.9]],[4.6],2.6);
  const alarlar=(o,x)=>[-1,1].forEach(s=>o.bag(alar(s),['C2',(x&&x['d'+s])||'ana'],['oksiput',(x&&x[s])||'ana'],{kopuk:x&&x.kopuk||null,bos:2.4,ger:x&&x.ger}));

  /* ---------- dens (Anderson–D’Alonzo, Grauer) ---------- */
  const DO={odak:[0,1474,84],yon:[-.25,.16,1],cap:60,yalniz:UST,soluk:[C1]}, DY={...DO,odak:[0,1472,82],yon:[-1,.14,.22],cap:62};
  const dens=(g,f)=>({...g,kur:o=>f(o.kemik('C2'),o)}), DYAN=[[[-6.3,1480,90],[1,0,0]],[[6.3,1480,90],[-1,0,0]]], dkes=(K,p,n)=>K.blok('ana','dens',[[p,n],...DYAN],KEM);
  const dcik=(K,o,h)=>{ K.oynat('dens',h); tasi(o,[C1],h); }, ON=[0,1478.2,95], AR=[0,1477.6,84];
  T['Anderson–D’Alonzo odontoid kırıkları (Grauer tip II alt grupları)']={tip:{
    'Tip I':dens({...DO,odak:[0,1484,86],cap:46},(K,o)=>{ K.kes('ana',[-1,1486.4,89],[-.5,.866,0],'uc','ana',{...KEM,dalga:.4}).oynat('uc',{t:[-1.7,2,0],eks:Z,aci:10,mer:[-2,1488,89]}); const ok=o.kemik('oksiput'); ok.saydam('ana'); alarlar(o,{'d-1':'uc'}); et(o,'Dens ucu avülsiyonu',[-1.5,1489,91],'C2','uc'); et(o,'Alar bağ',[7.5,1488.6,88],'C2','ana'); }),
    'Tip II':dens(DO,(K,o)=>{ dkes(K,[0,1478.4,90],[.05,1,.02]); dcik(K,o,{t:[1.6,.8,-.4],eks:Z,aci:-7,mer:[0,1478,90]}); et(o,'Dens tabanından geçen hat',[0,1480,95],'C2','dens'); }),
    'IIA (Grauer)':dens(DY,(K,o)=>{ dkes(K,[0,1478.4,90],[0,1,.02]); dcik(K,o,{t:[0,.7,0]}); et(o,'Transvers, kayma yok',[0,1480,95],'C2','dens'); }),
    'IIB (Grauer)':{alt:[{ad:'Önden yukarı – arkadan aşağı',...dens(DY,(K,o)=>{ dkes(K,[0,1479.6,90],[0,.9,-.44]); dcik(K,o,{t:[0,-1.1,-4],eks:X,aci:-7,mer:[0,1479,88]}); et(o,'Anterosuperior uç',[0,1482,96],'C2','ana'); et(o,'Posteroinferior uç',[0,1477,84],'C2','dens'); })},
      {ad:'Transvers, deplase',...dens(DY,(K,o)=>{ dkes(K,[0,1478.6,90],[0,1,.02]); dcik(K,o,{t:[0,.4,-4.2],eks:X,aci:-6,mer:[0,1479,88]}); et(o,'Transvers hat, deplase dens',[0,1482,95],'C2','dens'); })}]},
    'IIC (Grauer)':{alt:[{ad:'Önden aşağı – arkadan yukarı',...dens(DY,(K,o)=>{ dkes(K,[0,1478.6,90],[0,.9,.44]); dcik(K,o,{t:[0,-1.1,3.8],eks:X,aci:7,mer:[0,1479,92]}); et(o,'Anteroinferior uç',[0,1476.5,96],'C2','dens'); et(o,'Posterosuperior uç',[0,1481,84],'C2','ana'); })},
      {ad:'Belirgin kominüsyon',...dens({...DY,yon:[-.75,.14,.8]},(K,o)=>{ dkes(K,[0,1481.4,90],[0,1,.05]).blok('ana','tab',[[[0,1476.6,90],[0,1,-.05]],...DYAN],KEM).parcala('tab','p',[[[-.5,1479,90],[.8,.2,.5]],[[0,1479,88.5],[-.35,.3,.9]],[[0,1479,91.5],[.5,-.7,.5]]],{mer:[0,1479,89.5],it:1.7,don:11},{...KEM,dalga:.35}); dcik(K,o,{t:[0,.9,-1.4],eks:X,aci:-5,mer:[0,1482,89]}); et(o,'Tabanda parçalanma',[-3,1479,95],'C2',K.parcalar[0]); })}]},
    'Tip III':dens(DO,(K,o)=>{ K.blok('ana','dens',[[[0,1466.6,90],[.03,1,.1]],[[-13.5,1478,90],[.8,.6,0]],[[13.5,1478,90],[-.8,.6,0]]],KEM); dcik(K,o,{t:[.7,1.1,2.4],eks:[1,0,-.25],aci:7,mer:[0,1468,92]}); et(o,'Hat C2 gövdesine iner',[1,1468.5,98],'C2','dens'); })}};

  /* ---------- C2 travmatik spondilolistezis (Levine–Edwards) ---------- */
  const HY={odak:[0,1464,79],yon:[-1,.2,.12],cap:82,yalniz:SV}, PD=[[0,1466,75.6],[.05,.2,.98]], PO=[[0,1465,76],[.05,.6,.8]];
  const hang=(p,on,ark,ek,g)=>({...HY,...g,kur:o=>{ const K=o.kemik('C2').kes('ana',...p,'on','arka',KEM); K.oynat('on',on); tasi(o,[C1],on); if(ark) K.oynat('arka',ark); ek.forEach(e=>et(o,...e)); }});
  const PIV=[0,1457,97];
  T['Levine–Edwards C2 travmatik spondilolistezisi (hangman kırığı)']={tip:{
    'Tip I':hang(PD,{t:[0,0,1.7]},null,[['Pars kırığı, açılanma yok',[-19,1466,76],'C2','on'],['C2–C3 diski sağlam',[-9,1456,95],'_disk/0']]),
    'Tip II':hang(PD,{t:[0,.6,4.6],eks:X,aci:13,mer:PIV},{t:[0,-.4,-.8],eks:X,aci:-4,mer:[0,1455,70]},[['Öne kayma ve fleksiyon açılanması',[-8,1466,97],'C2','on'],['C2–C3 diski yırtık',[-9,1458,88],'_disk/0']]),
    'Tip IIA':hang(PO,{t:[0,.4,.8],eks:X,aci:23,mer:PIV},{t:[0,-.3,-.5],eks:X,aci:-3,mer:[0,1455,70]},[['Ağır açılanma, kayma çok az',[-8,1466,97],'C2','on'],['Disk aralığı arkadan açılır',[-9,1458,86],'_disk/0']]),
    'Tip III':{alt:[{ad:'İki taraflı faset çıkığı',...hang(PD,{t:[0,1.4,10.4],eks:X,aci:15,mer:PIV},{t:[0,3.4,12.5],eks:X,aci:14,mer:[0,1455,70]},[['C2 alt faseti C3 üst fasetin önünde',[-21,1454,72],'C2','arka'],['C2 gövdesi önde',[-8,1466,97],'C2','on']])},
      {ad:'Tek taraflı faset çıkığı',...hang(PD,{t:[0,1,5.4],eks:X,aci:13,mer:PIV},{t:[0,3,5.6],eks:[.5,.86,.1],aci:17,mer:[14,1455,72]},[['Sağ C2–C3 faseti çıkık',[-21,1454,72],'C2','arka'],['C2 gövdesi önde',[-8,1466,97],'C2','on']])}]}}};

  /* ---------- atlas (Gehweiler) ve transvers bağ (Dickman) ---------- */
  const AT={odak:[0,1480,79],yon:[0,1,-.42],cap:92,yalniz:UST}, atl=(f,g)=>({...AT,...g,kur:o=>f(o.kemik('C1'),o)}), talB=(o,a,b,x)=>o.bag(tal(),['C1',a],['C1',b],x||{});
  const patla=(K,d,arka,on)=>{ K.kes('ana',[0,1478,69.5],[.1,0,-1],'arka','ana',KEM).blok('ana','on',[[[-8.6,1480,97],[1,0,.12]],[[9.2,1480,97],[-1,0,.12]],[[0,1480,90.5],[0,0,1]]],KEM).kes('ana',[0,1480,80],[-1,0,0],'sag','sol',KEM); K.oynat('sag',{t:[-d,0,0]}).oynat('sol',{t:[d,0,0]}).oynat('arka',{t:[0,-.4,-arka]}).oynat('on',{t:[0,0,on]}); };
  T['Gehweiler atlas (C1) kırıkları ve transvers ligament']={tip:{
    'Tip I':atl((K,o)=>{ cat(K,'ana',[-5.6,1480,97],[1,0,-.45],2,[[[0,1480,90],[0,0,1]]]); talB(o,'ana','ana'); et(o,'Anterior ark kırığı',[-5.6,1484,98],'C1','ana'); }),
    'Tip II':atl((K,o)=>{ K.kes('ana',[0,1478,69.5],[.1,0,-1],'arka','ana',KEM).oynat('arka',{t:[0,-.6,-2.8]}); talB(o,'ana','ana'); et(o,'Posterior ark, iki yanda hat',[0,1482,57],'C1','arka'); }),
    'Tip III':{alt:[{ad:'IIIa: TAL sağlam',...atl((K,o)=>{ patla(K,1.4,2.2,1.4); talB(o,'sag','sol'); et(o,'Transvers bağ sağlam',[0,1483,82],'C1','ana'); et(o,'Ön arkta iki hat',[0,1484,99],'C1','on'); et(o,'Arka arkta iki hat',[0,1482,57],'C1','arka'); })},
      {ad:'IIIb: TAL rüptürü',...atl((K,o)=>{ patla(K,4.6,4.4,2.6); talB(o,'sag','sol',{kopuk:.42,bos:3}); et(o,'Transvers bağ kopuk',[0,1483,82],'C1','ana'); et(o,'Lateral kitleler dışa kaymış',[-18,1489,84],'C1','sag'); },{cap:108})}]},
    'Tip IV':atl((K,o)=>{ K.kes('ana',[-18.5,1480,85.5],[-.87,0,.49],'lat','ana',KEM).oynat('lat',{t:[-2.4,-1.6,.9],eks:Z,aci:-4,mer:[-18,1476,85]}); talB(o,'ana','ana'); et(o,'Lateral kitleden geçen hat',[-20,1489,89],'C1','lat'); }),
    'Tip V':atl((K,o)=>{ K.kes('ana',[-30.4,1480,84],[-1,.1,.05],'ucu','ana',KEM).oynat('ucu',{t:[-2.2,-1.4,-.4]}); talB(o,'ana','ana'); et(o,'Transvers çıkıntı',[-38,1483,85],'C1','ucu'); }),
    'TAL (Dickman)':{alt:[{ad:'Tip I: bağın kendisi yırtık',...atl((K,o)=>{ K.oynat('ana',{t:[0,0,4.5]}); talB(o,'ana','ana',{kopuk:.4,bos:7}); et(o,'Transvers bağ kopuk',[-6.5,1483,84],'C1','ana'); et(o,'Atlas öne kaymış, atlantodental aralık artmış',[0,1484,98],'C1','ana'); },{cap:76})},
      {ad:'Tip II: tüberkül avülsiyonu',...atl((K,o)=>{ K.blok('ana','tub',[[[-12.4,1480,87],[1,0,0]],[[-5,1480,87],[-1,0,0]],[[-10,1476,87],[0,1,0]],[[-10,1482.8,87],[0,-1,0]],[[-10,1480,84],[0,0,1]],[[-10,1480,91.4],[0,0,-1]]],KEM).oynat('tub',{t:[3.4,0,-1.2],eks:Y,aci:16,mer:[-10,1480,87]}); talB(o,'tub','ana'); et(o,'Kopan tüberkül',[-10.5,1483,87],'C1','tub'); et(o,'Bağ sağlam',[2,1483,82],'C1','ana'); },{cap:70})}]}}};

  /* ---------- oksipital kondil (Anderson–Montesano) ve atlanto-oksipital dissosiyasyon (Traynelis) ---------- */
  const OA={odak:[-8,1491,82],yon:[-.12,-1,.42],cap:84,yalniz:[]}, OY={odak:[0,1488,84],yon:[-1,.06,.2],cap:112,yalniz:UST};
  const KA=[.53,0,.848], KB=[.848,0,-.53], KM=(a,b,y)=>[-16.6+KA[0]*a+KB[0]*b,y,85.4+KA[2]*a+KB[2]*b], eksi=v=>v.map(q=>-q);
  const oks=(g,f)=>({...g,kur:o=>f(o.kemik('oksiput'),o)}), kondil=(K,ad,a0,a1,b0,b1,y)=>K.blok('ana',ad,[[KM(0,0,y),[0,-1,0]],[KM(a0,0,1490),KA],[KM(a1,0,1490),eksi(KA)],[KM(0,b0,1490),KB],[KM(0,b1,1490),eksi(KB)]],{...KEM,dalga:.4});
  const cikik=(g,t,ad,kop)=>oks({...OY,...g},(K,o)=>{ K.oynat('ana',{t}); o.kemik('C2'); alarlar(o,{kopuk:.55}); et(o,ad,[-26,1494,84],'oksiput','ana'); et(o,'Atlas',[-40,1478,84],'C1'); et(o,'Baziyon',[0,1498,89],'oksiput','ana'); });
  T['Anderson–Montesano oksipital kondil ve Traynelis atlanto-oksipital dissosiyasyon']={not:'Kafatası gizlenir, yalnız foramen magnum çevresi gösterilir. Kondiller modelde yoktu; atlasın üst eklem yüzlerine oturtularak eklendi.',tip:{
    'AM Tip I':oks(OA,(K,o)=>{ kondil(K,'kon',-11.4,11.4,-6,6,1493.4).parcala('kon','p',[[KM(0,.5,1490),[.93,.1,-.36]],[KM(3,0,1490),[.25,.2,.95]],[KM(-4,0,1490),[-.5,.2,.85]]],{mer:KM(0,0,1494),it:1,don:5,yon:[1,.5,1],t:[0,.7,0]},{...KEM,dalga:.35}); et(o,'Kondilde parçalı impaksiyon',KM(0,0,1486),'oksiput',K.parcalar[0]); }),
    'AM Tip II':oks(OA,(K,o)=>{ cat(K,'ana',KM(-1,0,1492),[.42,.05,.9],1,[[[-5,1492,84],[-1,0,0]]]); et(o,'Taban kırığı kondile uzanır',[-26,1492,89],'oksiput','ana'); }),
    'AM Tip III':oks({odak:[0,1486,86],yon:[-.12,-.06,1],cap:66,yalniz:UST,soluk:[C1]},(K,o)=>{ kondil(K,'fr',-5,6,1.8,7,1493.6).oynat('fr',{t:[2.4,-3.2,.6],eks:Z,aci:-16,mer:KM(0,4,1490)}); o.kemik('C2'); alarlar(o,{[-1]:'fr'}); et(o,'Kondilden kopan parça',KM(1,4.4,1489),'oksiput','fr'); et(o,'Alar bağ',[7.5,1488.6,88],'C2','ana'); }),
    'Traynelis Tip I':cikik({},[0,3.2,10.5],'Kondil öne kaymış'),'Traynelis Tip II':cikik({yon:[-.8,.05,.62]},[0,9.5,0],'Kondil atlastan yukarı ayrılmış'),'Traynelis Tip III':cikik({},[0,3.4,-10],'Kondil arkaya kaymış')}};

  /* ---------- gövde çökmesi, patlaması ve gergi bandı yaralanmaları: C5 (subaksiyel) ve L1 (torakolomber) ---------- */
  const yum=(a,b,v)=>{ const q=Math.max(0,Math.min(1,(v-a)/(b-a))); return q*q*(3-2*q); };
  /* x0–x1 yana, za–zb arkaya doğru sönme; yL, yU alt ve üst son plak yüksekliği */
  const C5={x0:12.5,x1:16.5,za:81.5,zb:86,z1:96.5,yL:z=>1412.6-(z-83)*.22,yU:()=>1424.6}, L1={x0:30,x1:40,za:66,zb:76,z1:109,yL:z=>1052+(z-74)*.23,yU:z=>1077+(z-68)*.2};
  /* yüzey kesilmeden çöker: önde 'on', arka duvarda 'ark' mm; 'tas' ön kenarın dışa taşması; ust: yalnız üst yarı çöker */
  const cokert=(K,G,on,ark,tas,ust)=>K.bicim((x,y,z)=>{ const m=(1-yum(G.x0,G.x1,Math.abs(x)))*yum(G.za,G.zb,z); if(m<=0) return null; const a=G.yL(z), q=Math.max(0,Math.min(1.25,(y-a)/(G.yU(z)-a))), s=ust?q*q:q, h=ark+(on-ark)*Math.max(0,Math.min(1.1,(z-G.zb)/(G.z1-G.zb))); return [0,-h*s*m,tas*Math.max(0,4*q*(1-q))*yum((G.zb+G.z1)/2,G.z1,z)*m]; },(x,y,z)=>Math.abs(x)<G.x1&&z>G.za-1&&y>G.yL(z)-3);
  /* yarık (js/tip-kirik.js) ile aynı, ek sınır düzlemleriyle */
  const catlak=(K,h,P,n,yon,ac,ek)=>{ const r=ac*Math.PI/360, N=new THREE.Vector3(...n).normalize(), U=new THREE.Vector3(...yon); U.addScaledVector(N,-U.dot(N)).normalize(); const q=s=>[0,1,2].map(i=>N.getComponent(i)*Math.cos(r)+U.getComponent(i)*s), faz=K.n+1; return K.blok(h,'_y',[[P,q(Math.sin(r)),{faz}],[P,q(-Math.sin(r)),{faz,ters:1}],...(ek||[])],KEM).sil('_y'); };
  const yan=(w,y)=>[[[-w,y,90],[1,0,0]],[[w,y,90],[-1,0,0]]];
  const OY5={odak:[-4,1414,74],yon:[-1,.2,.42],cap:76,yalniz:SV}, FY={odak:[-8,1412,73],yon:[-1,.14,.02],cap:66,yalniz:SV}, UY={odak:[0,1420,78],yon:[0,1,-.12],cap:68,yalniz:SV,gizle:ustC(5)}, UO={...UY,odak:[0,1417,82],yon:[-.62,.72,1],cap:58};
  /* interspinöz ve anterior longitudinal bağ */
  const G_={}; const isC=()=>G_.c=G_.c||levha([[45,1410.4],[50,1412.8],[55,1414.1],[60,1414.6],[65,1417.4]].map(([z,y])=>m3(0,y,z)),[[41,1403.2],[47,1405.6],[53,1407.9],[59,1409.6],[64,1411]].map(([z,y])=>m3(0,y,z)),.0022,new THREE.Vector3(1,0,0));
  const isL=()=>G_.l=G_.l||levha([[29,1064.5],[34,1068.4],[39,1070.7],[44,1072],[49,1073.9]].map(([z,y])=>m3(0,y,z)),[[32,1045.7],[38,1048],[44,1051.4],[50,1058],[55,1060.8]].map(([z,y])=>m3(0,y,z)),.0026,new THREE.Vector3(1,0,0));
  const onB=()=>G_.o=G_.o||bant([[0,1420,96.9],[0,1416,97.4],[0,1411.5,97.6],[0,1408,97.3],[0,1404,96.6],[0,1399.5,95.7]],[[0,0,1]],[12.5],1.3);
  /* C5 ve üstü h ile oynar */
  const seg=(g,h,f,ek)=>({...FY,...g,kur:o=>{ const K=o.kemik('C5'); if(f) f(K,o); K.oynat('ana',h); tasi(o,ustC(5),h); (ek||[]).forEach(e=>et(o,...e)); }});
  const komp=(g)=>({...OY5,...g,kur:o=>{ const K=o.kemik('C5'); cokert(K,C5,3.6,0,1.1,0); catlak(K,'ana',[1,1417.6,89.5],[.06,1,-.12],[0,0,1],11,yan(13,1417)); catlak(K,'ana',[-2,1420.6,91],[.8,.5,.1],[-.2,.5,.8],8,yan(13,1417)); tasi(o,ustC(5),{t:[0,-.2,0],eks:X,aci:10,mer:[0,1424.5,84]}); et(o,'Ön yükseklik azalmış',[-7,1419,95],'C5','ana'); et(o,'Arka duvar sağlam',[-13.5,1421,82],'C5','ana'); }});
  /* üst: yalnız üst yarı; tam: iki son plak birlikte */
  const patC=(K,tam)=>{ cokert(K,C5,3.2,1.6,.8,!tam); K.blok('ana','gov',[...yan(13,1417),[[0,1417,82],[0,0,1]],...(tam?[]:[[[0,1416.2,90],[.04,1,-.06]]])],KEM).blok('gov','kan',[[[0,1417,88.4],[.06,0,-1]],...yan(7.6,1417),...(tam?[[[0,1414.6,86],[0,1,0]]]:[])],KEM);
    K.parcala('gov','p',[[[.8,1417,90],[1,.08,.12]],[[-5,1417,91],[.55,.1,.83]],...(tam?[[[3,1416,91],[-.3,.9,.3]]]:[])],{mer:[0,1417,88],it:1.5,don:5,yon:[1,.35,1]},KEM).oynat('kan',{t:[0,-.4,-4.4],eks:X,aci:-9,mer:[0,1418,86]}); };
  const pat=(g,tam,adlar)=>({...OY5,...g,kur:o=>{ const K=o.kemik('C5'); patC(K,tam); tasi(o,ustC(5),{t:[0,-1.7,0],eks:X,aci:5,mer:[0,1424.5,84]}); adlar.forEach(e=>et(o,...e)); }});
  const KANAL=['Kanala taşan arka duvar parçası',[0,1423,84],'C5','kan'], GOVD=['Gövde parçaları yanlara ayrılmış',[-9,1423,92],'C5','pa'];
  const PER={t:[0,.3,5.2],eks:X,aci:7,mer:[0,1410,92]}, SUB={t:[0,.2,2.4],eks:X,aci:9,mer:[0,1410,94]}, CIK={t:[0,.6,8.8],eks:X,aci:11,mer:[0,1411,88]}, FLX={t:[0,.4,.6],eks:X,aci:15,mer:[0,1409.5,95]}, EXT={t:[0,.6,-.4],eks:X,aci:-13,mer:[0,1414,72]};
  const isk=(o,k,x)=>o.bag(isC(),['C5','ana'],['C6','ana'],{kopuk:k||null,bos:3,...x}), FE=['C6 üst faset ucu',[-20,1415,75],'C6'];
  const perche=g=>seg(g,PER,(K,o)=>isk(o,.5),[['C5 alt faseti C6 üst fasetin tepesinde',[-21,1416,70],'C5','ana'],FE]), cikC=g=>seg(g,CIK,(K,o)=>isk(o,.45),[['C5 alt faseti öne geçmiş (kilitli)',[-21,1416,70],'C5','ana'],['Öne translasyon',[0,1418,97],'C5','ana']]);
  const hipx=g=>seg({...OY5,yon:[-1,.08,.5],...g},EXT,(K,o)=>o.bag(onB(),['C5','ana'],['C6','ana'],{kopuk:.52,bos:3}),[['Anterior longitudinal bağ kopuk',[-4,1410,98],'C5','ana'],['Disk aralığı önden açılmış',[-8,1406.5,95],'_disk/3']]);
  const tear=g=>({...FY,...g,yon:[-1,.12,.3],kur:o=>{ const K=o.kemik('C5'), h={t:[0,.4,-3.6],eks:X,aci:7,mer:[0,1412,86]}; K.blok('ana','dam',[[[0,1414.2,91.6],[0,-.78,.62]],...yan(13.4,1414)],KEM).oynat('dam',{t:[0,-.4,1],eks:X,aci:4,mer:[0,1412,94]}).oynat('ana',h); tasi(o,ustC(5),h); isk(o,.5); et(o,'Anteroinferior gözyaşı parçası',[-5,1412,96.5],'C5','dam'); et(o,'Gövde kanala doğru kaymış',[-13,1421,86],'C5','ana'); }});
  T['SLIC – Subaksiyel servikal yaralanma sınıflaması ve skoru']={not:'Yalnız morfoloji bileşeni gösterilir; disko-ligamentöz kompleks ve nörolojik durum ayrıca puanlanır.',tip:{Morfoloji:{alt:[{ad:'Kompresyon (1)',...komp()},{ad:'Patlama (2)',...pat(UY,1,[KANAL,GOVD])},{ad:'Distraksiyon: faset perche (3)',...perche()},{ad:'Distraksiyon: hiperekstansiyon (3)',...hipx()},{ad:'Translasyon: faset çıkığı (4)',...cikC()},{ad:'Translasyon: gözyaşı kırığı (4)',...tear()}]}}};

  /* AO Spine: faset yaralanmaları C6 üst eklem çıkıntısı ve lateral kitlesinde */
  const FA={odak:[-14,1409,75],yon:[-1,.22,.1],cap:52,yalniz:SV}, fas=(f,g)=>({...FA,...g,kur:o=>f(o.kemik('C6'),o)}), FX=[[[-13.6,1410,74],[-1,0,-.1]],[[-20,1410,68.4],[0,0,1]],[[-20,1410,83],[0,0,-1]]];
  const GER=[[[0,1412.2,45],[0,-.93,.37]],[[0,1421.5,66],[0,-1,-.12]]];
  T['AO Spine subaksiyel servikal sınıflama (faset ve modifikatörlerle)']={not:'N (nörolojik durum) ve M (modifikatör) kodları kırık hattı tanımlamadığından gösterilmez.',tip:{
    'A0–A4':{alt:[{ad:'A0: spinöz çıkıntı',odak:[0,1394,60],yon:[-1,.16,.05],cap:92,yalniz:SV,kur:o=>{ const K=o.kemik('C7').kes('ana',[0,1390,43],[0,.25,-1],'uc','ana',KEM).oynat('uc',{t:[0,-3.6,-2.6],eks:X,aci:-6,mer:[0,1390,40]}); et(o,'C7 spinöz çıkıntı kırığı',[0,1391,33],'C7','uc'); }},
      {ad:'A1: tek son plak',...komp()},{ad:'A2: iki son plak (split)',...OY5,kur:o=>{ const K=o.kemik('C5').blok('ana','on',[[[0,1417,90],[.05,.04,1]],...yan(13,1417)],KEM).oynat('on',{t:[0,-.3,2.8],eks:X,aci:3,mer:[0,1411,92]}); et(o,'Koronal ayrılma iki son plağı da keser',[-5,1423,95],'C5','on'); et(o,'Arka duvar sağlam',[-13.5,1421,82],'C5','ana'); }},
      {ad:'A3: inkomplet patlama',...pat(UO,0,[KANAL,['Üst son plak kırık, alt yarı sağlam',[-9,1423,92],'C5','pa']])},{ad:'A4: komplet patlama',...pat(UO,1,[KANAL,['İki son plak da kırık',[-9,1423,92],'C5','pa']])}]},
    'B1–B3':{alt:[{ad:'B1: kemikten geçen',...FY,kur:o=>{ const K=o.kemik('C5'), h={eks:X,aci:12,mer:[0,1418,95]}; K.blok('ana','alt',GER,KEM).oynat('ana',h); tasi(o,ustC(5),h); et(o,'Hat spinöz çıkıntı, lamina ve gövdeden geçer',[-3,1417,56],'C5','ana'); }},
      {ad:'B2: kapsüloligamentöz',...seg({},FLX,(K,o)=>isk(o,.5),[['İnterspinöz bağ kopuk',[0,1412,52],'C5','ana'],['Faset eklemi açılmış',[-22,1415,72],'C5','ana']])},{ad:'B3: hiperekstansiyon',...hipx()}]},
    C:cikC(),
    'F1–F4 (faset)':{alt:[{ad:'F1: küçük, deplase değil',...fas((K,o)=>{ K.blok('ana','f',[[[-20,1412.3,75],[0,1,.25]],...FX],KEM).oynat('f',{t:[-.1,.6,.3]}); et(o,'C6 üst faset ucunda küçük parça',[-22,1414,76],'C6','f'); })},
      {ad:'F2: büyük ya da deplase',...fas((K,o)=>{ K.blok('ana','f',[[[-20,1408,75],[0,1,.35]],...FX],KEM).oynat('f',{t:[-1.4,1.8,2.8],eks:X,aci:15,mer:[-20,1411,76]}); et(o,'Lateral kitlenin >%40’ı, deplase',[-23,1412,77],'C6','f'); })},
      {ad:'F3: floating lateral mass',...fas((K,o)=>{ K.blok('ana','lk',[[[-12.8,1406,76],[-1,0,-.12]],[[-18,1406,83.4],[-.1,0,-1]]],KEM).oynat('lk',{t:[-2.2,.3,.8],eks:X,aci:15,mer:[-19,1407,75]}); et(o,'Pedikül hattı',[-15,1409,80],'C6','lk'); et(o,'Lamina hattı',[-14,1407,67],'C6','lk'); },{yon:[-.6,1,-.28],cap:66,odak:[-8,1408,76],gizle:ustC(6)})},
      {ad:'F4: sublukse',...seg(FA,SUB,(K,o)=>isk(o,null,{ger:1}),[['Faset yüzleri kısmen ayrılmış',[-21,1416,70],'C5','ana'],FE])},{ad:'F4: perched',...perche(FA)},{ad:'F4: çıkık',...cikC(FA)}]}}};

  /* ---------- torakolomber: T12–L1 ---------- */
  const TY={odak:[0,1078,70],yon:[-1,.14,.36],cap:122,yalniz:TL}, tl=(f,g)=>({...TY,...g,kur:o=>f(o.kemik('L1'),o)}), ustT=(o,h,d)=>{ o.kemik('T12').oynat('ana',h); tasi(o,d?ustT12.concat('_disk/17'):ustT12,h); }, isT=(o,b)=>o.bag(isL(),['T12','ana'],['L1',b||'ana'],{kopuk:.5,bos:5});
  const patL=(K)=>{ cokert(K,L1,6.5,3.4,1.6,1); K.blok('ana','gov',[[[0,1066,72],[0,0,1]],[[0,1063.5,90],[.05,1,-.16]]],KEM).blok('gov','kan',[[[0,1070,83],[.05,0,-1]],...yan(10.4,1070)],KEM).parcala('gov','p',[[[1,1070,90],[1,.05,.1]],[[-10,1070,92],[.6,.1,.8]],[[9,1070,95],[-.5,.1,.86]]],{mer:[0,1068,88],it:2.6,don:4,yon:[1,.3,1]},KEM).oynat('kan',{t:[0,-.6,-8],eks:X,aci:-10,mer:[0,1070,78]}); };
  T['TLICS: torakolomber yaralanma sınıflaması ve şiddet skoru']={hucre:true,not:'Yalnız morfoloji satırları gösterilir; nörolojik durum ve posterior ligamentöz kompleks ayrıca puanlanır.',tip:{
    Kompresyon:tl((K,o)=>{ cokert(K,L1,8.5,0,2.4,0); catlak(K,'ana',[1,1069,90],[.05,1,-.2],[0,0,1],9); catlak(K,'ana',[-6,1073,94],[.75,.6,.1],[-.2,.5,.8],7,[[[0,1066,100],[0,1,0]]]); ustT(o,{t:[0,-.4,0],eks:X,aci:11,mer:[0,1077,72]},1); et(o,'Ön yükseklik azalmış',[-9,1072,107],'L1','ana'); et(o,'Arka duvar sağlam',[-19,1068,70],'L1','ana'); }),
    Burst:{alt:[{ad:'Yandan',...tl((K,o)=>{ patL(K); ustT(o,{t:[0,-3.6,0],eks:X,aci:5,mer:[0,1077,72]},1); et(o,'Üst son plak ve arka duvar kırık',[-18,1074,88],'L1','pa'); })},
      {ad:'Üstten, T12 gizli',...tl((K,o)=>{ patL(K); et(o,'Kanala taşan arka duvar parçası',[0,1075,72],'L1','kan'); et(o,'Gövde parçaları',[-10,1078,98],'L1','pa'); },{odak:[0,1070,74],yon:[0,1,-.22],cap:100,gizle:ustL1})}]},
    'Translasyon/rotasyon':tl((K,o)=>{ const h={t:[2,1.6,13],eks:[.35,.94,0],aci:11,mer:[0,1088,82]}; K.blok('ana','sap',[[[-14,1066.5,60],[0,1,.1]],[[-14,1068,66.4],[0,0,-1]],[[-8,1068,60],[-1,0,0]]],KEM).oynat('sap',{t:[-2,2,6],eks:X,aci:18,mer:[-14,1068,60]}); ustT(o,h); isT(o); et(o,'T12 öne kaymış ve dönmüş',[-15,1098,98],'T12','ana'); et(o,'L1 üst eklem çıkıntısı kırığı',[-14,1073,60],'L1','sap'); }),
    Distraksiyon:{alt:[{ad:'Bağlardan geçen',...tl((K,o)=>{ const h={t:[0,1.2,.4],eks:X,aci:15,mer:[0,1091,99]}; ustT(o,h); isT(o); et(o,'İnterspinöz bağ kopuk',[0,1066,38],'T12','ana'); et(o,'Faset eklemi açılmış',[-13,1070,50],'T12','ana'); })},
      {ad:'Kemikten geçen (Chance)',...tl((K,o)=>{ const h={eks:X,aci:13,mer:[0,1068.5,107]}; K.blok('ana','alt',[[[0,1038,36],[0,-.707,.707]],[[0,1066,64],[0,-1,.05]]],KEM).oynat('ana',h); ustT(o,h,1); et(o,'Spinöz çıkıntı',[0,1043,40],'L1','ana'); et(o,'Pedikül ve gövde',[-19,1068,76],'L1','ana'); })}]}}};

  kay({'Anderson–D’Alonzo odontoid kırıkları (Grauer tip II alt grupları)':[['Dens kırıkları, derleme ve Grauer tablosu',PM+'PMC5518434'],['Dens kırığı alt tipleri, Tablo 1',PM+'PMC9838683/table/TAB1'],['Grauer ve ark. 2005: tip II’nin alt grupları','https://pubmed.ncbi.nlm.nih.gov/15749611']],
    'Levine–Edwards C2 travmatik spondilolistezisi (hangman kırığı)':[['Radiopaedia: Levine–Edwards, çizimler','https://radiopaedia.org/cases/levine-and-edwards-classification-of-hangman-fractures-diagrams'],['Hangman kırıkları, sınıflama ve tablo',PM+'PMC4836940'],['UW: hangman (Effendi) sınıflaması',UW+'3-spine/effendi-classification-of-hangmans-c2-fracture/']],
    'Gehweiler atlas (C1) kırıkları ve transvers ligament':[['Radiopaedia: Gehweiler sınıflaması',RP+'86947'],['Atlas kırıkları, AO Spine Almanya önerileri',PM+'PMC6130103'],['Dickman: transvers bağ yaralanmaları','https://pubmed.ncbi.nlm.nih.gov/8747950'],['Transvers bağ boyu, anatomik ölçüm','https://pubmed.ncbi.nlm.nih.gov/8586911']],
    'Anderson–Montesano oksipital kondil ve Traynelis atlanto-oksipital dissosiyasyon':[['Radiopaedia: Anderson–Montesano',RP+'anderson-and-montesano-classification-of-occipital-condyle-fractures'],['Radiopaedia: Traynelis',RP+'traynelis-classification-of-atlanto-occipital-dislocations'],['Oksipital kondil kırıkları, derleme',PM+'PMC8337992'],['Alar bağ anatomisi',PM+'PMC3535240']],
    'SLIC – Subaksiyel servikal yaralanma sınıflaması ve skoru':[['Vaccaro ve ark. 2007: SLIC','https://pubmed.ncbi.nlm.nih.gov/17906580'],['SLIC, tablo',PM+'PMC7491911/table/T2'],['UW: SLIC morfolojisi',UW+'3-spine/subaxial-cervical-spine-injury-classification-slic/'],['Fleksiyon gözyaşı kırığı, 45 olgu (AJNR 1988)','https://www.ajnr.org/content/9/6/1221']],
    'AO Spine subaksiyel servikal sınıflama (faset ve modifikatörlerle)':[['AO Surgery Reference: subaksiyel sınıflama','https://surgeryreference.aofoundation.org/spine/trauma/subaxial-cervical/further-reading/classification'],['Vaccaro ve ark.: AOSpine subaksiyel sistem','https://pubmed.ncbi.nlm.nih.gov/25716661/'],['AO Spine sınıflama posteri','https://int.aofoundation.org/spine/-/media/project/aocd/aospine/documents/aos_injury_classification_systems_poster_subaxial.pdf']],
    'TLICS: torakolomber yaralanma sınıflaması ve şiddet skoru':[['Vaccaro ve ark. 2005: TLICS','https://pubmed.ncbi.nlm.nih.gov/16227897'],['Radiopaedia: TLICS',RP+'thoracolumbar-injury-classification-and-severity-score-tlics-1'],['Radiology Assistant: TLICS','https://radiologyassistant.nl/neuroradiology/spine/tlics-classification'],['RadioGraphics 2013: TLICS görüntüleme','https://pubs.rsna.org/doi/epdf/10.1148/rg.337135018']]});
})();
