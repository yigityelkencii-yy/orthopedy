/* Bone deseninin yerleşimini üretir. Açık sitede (tarayıcı konsolu ya da page.evaluate) çalışır, BD_YER satırlarını döndürür.
   Büyük aletler önce, küçükler boşluklara; her aday, komşularına yüzey üzerindeki uzaklığa göre denenir. */
(tohum=7)=>{
  let t=tohum; const ras=()=>{ t=(t*1664525+1013904223)%4294967296; return t/4294967296; }, D=Math.PI/180;
  const nokta=Object.fromEntries(Object.entries(BD_ALET).map(([k,L])=>[k,L.flatMap(([, y])=>bdYol(y).flatMap(l=>l.p.filter((_,i)=>i%2===0)))]));
  const koy=(ad,az,el,don,olc)=>{ const T=bdYerlestir(ACC.yuz,az,el,don,olc), o=[]; for(const [x,y] of nokta[ad]){ const [a,e]=T(x,y); if(e<ACC.kenar(a)+.03) return null; o.push(ACC.yuz(a,e)); } return o; };
  const var_=[], sonuc=[];
  const uzak=(P,ad)=>{ let m=1; for(const q of var_){ const ay=q.ad===ad; if(P[0].distanceTo(q.P[0])>.115&&!ay) continue; if(ay){ const u=P[0].distanceTo(q.P[0]); if(P.length>60&&u<(ad==='kortikal'||ad==='spongioz'?.055:.1)) return 0; } for(const a of P) for(let i=0;i<q.P.length;i+=1){ const u=a.distanceToSquared(q.P[i]); if(u<m) m=u; } if(m<4e-6) return 0; } return Math.sqrt(m); };
  const yerlestir=(ad,olc,ara,deneme)=>{ let iyi=null; for(let k=0;k<deneme;k++){ const s=Math.sqrt(ras()), az=ras()*360-180, el=90-s*92, don=Math.round(ras()*360-180); if(el*D<ACC.kenar(az*D)) continue; const P=koy(ad,az,el,don,olc); if(!P) continue; const u=uzak(P,ad); if(u<ara) continue; if(!iyi||u<iyi.u) iyi={u,P,v:[ad,+az.toFixed(1),+el.toFixed(1),don,olc]}; }
    if(!iyi) return false; var_.push({ad,P:iyi.P}); sonuc.push(iyi.v); return true; };
  const buyuk=['protez','matkap','cekic','testere','fiksator','klemp','dhs','hohmann','plak','osteotom','civi'], orta=['spongioz','kortikal'];
  for(let tur=0;tur<5;tur++) for(const b of buyuk) yerlestir(b,.94,.0032,700);
  for(let tur=0;tur<9;tur++) for(const b of orta) yerlestir(b,.94,.0032,500);
  for(let tur=0;tur<22;tur++) yerlestir(tur%3?'bas':'pul',.94,.0036,300);
  return sonuc;
}
