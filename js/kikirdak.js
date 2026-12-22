/* İskeletin bağlayıcı kıkırdakları: kostal kıkırdaklar, omurlar arası diskler, simfizis pubis.
   Taranmış veri değildir: uçları, yönü ve kesiti komşu kemik ağından okunur, aradaki gövde şematik olarak doldurulur. Seçilemez; kemik ağına dokunulmaz.
   Kaburga 1 manubriuma, 2 sternal açıya, 3–7 korpusa ulaşır; 8–10 bir üstteki kıkırdağa tutunur; 11–12 serbest biter. */
'use strict';
const KIK=[hx(0xd9dcd0),hx(0xc3cbc3)];
function kikMat(){ return new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:0}); }
function kikEkle(P,C,I,ana,u){
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  const m=new THREE.Mesh(g,kikMat()); m.castShadow=m.receiveShadow=true; m.userData=Object.assign({side:'M',ctx:true,ana},u); root.add(m); ctxMeshes.push(m); return m;
}
/* eliptik kesitli boru: yol noktaları, her noktada [uzun yarıçap, kısa yarıçap], uzun eksenin yönü */
function kikBoru(P,C,I,yol,ek,yon,uc){
  const NA=16, n=yol.length, ilk=P.length/3; let w=yon[0].clone();
  yol.forEach((p,i)=>{ const t=yol[Math.min(n-1,i+1)].clone().sub(yol[Math.max(0,i-1)]).normalize(); const h=yon[0].clone().lerp(yon[1],i/(n-1)); w=h.addScaledVector(t,-h.dot(t)).normalize(); const k=w.clone().cross(t), s=ek(i/(n-1)), g=uc(i/(n-1)), r=KIK[1].clone().lerp(KIK[0],g);
    for(let a=0;a<NA;a++){ const f=2*Math.PI*a/NA, q=p.clone().addScaledVector(w,Math.cos(f)*s[0]).addScaledVector(k,Math.sin(f)*s[1]); P.push(q.x,q.y,q.z); C.push(r.r*g,r.g*g,r.b*g); } });
  for(let i=0;i<n-1;i++) for(let a=0;a<NA;a++){ const p=ilk+i*NA+a,q=ilk+i*NA+(a+1)%NA; I.push(p,p+NA,q,q,p+NA,q+NA); }
  [0,n-1].forEach(i=>{ const m=P.length/3, p=yol[i]; P.push(p.x,p.y,p.z); C.push(KIK[1].r*.7,KIK[1].g*.7,KIK[1].b*.7); for(let a=0;a<NA;a++){ const x=ilk+i*NA+a,y=ilk+i*NA+(a+1)%NA; i?I.push(x,m,y):I.push(x,y,m); } });
}
/* ön kaburga uçları (mm, kemik ağından); 11 ve 12'de serbest uç */
const KABURGA={R:[[-45,1338,131],[-44,1294,162],[-51,1262,172],[-66,1235,187],[-79,1202,196],[-88,1173,193],[-109,1137,180],[-115,1100,163],[-122,1068,136],[-124,1038,121]],
  L:[[43,1338,131],[42,1295,162],[49,1262,172],[64,1235,187],[77,1201,197],[88,1170,194],[107,1136,180],[113,1100,163],[120,1068,136],[121,1039,121]]};
const CENTIK=[1322,1298,1272,1250,1231,1214,1199];   // sternum yan kenarında çentik yükseklikleri: aşağı indikçe sıklaşır
function kostalKur(){
  const G=ctxMeshes.find(m=>m.userData.k==='_gogus'); if(!G) return; const V=vertsOf(G), st=V.filter(v=>Math.abs(v.x)<.03&&v.z>.12), P=[],C=[],I=[];
  for(const s in KABURGA){ const yn=s==='R'?-1:1; let once=null;
    KABURGA[s].forEach((u,i)=>{ const e=V3(...u).multiplyScalar(.001), yk=V.filter(v=>v.distanceTo(e)<.009), ge=V.filter(v=>{ const d=v.distanceTo(e); return d>.014&&d<.024; }), a=cen(yk), T=a.clone().sub(cen(ge)).normalize();
      // kesit: T'ye dik düzlemde en geniş yön
      let W=null,wm=0,dar=0; const dik=V3(0,1,0).addScaledVector(T,-T.y).normalize(), yan_=dik.clone().cross(T); for(let k=0;k<18;k++){ const f=Math.PI*k/18, d=dik.clone().multiplyScalar(Math.cos(f)).addScaledVector(yan_,Math.sin(f)), q=yk.map(v=>v.clone().sub(a).dot(d)), g=(Math.max(...q)-Math.min(...q))/2; if(g>wm){ wm=g; W=d; } }
      { const k=W.clone().cross(T), q=yk.map(v=>v.clone().sub(a).dot(k)); dar=(Math.max(...q)-Math.min(...q))/2; } if(W.y<0) W.negate(); wm=Math.min(.0072,Math.max(.0045,wm)); dar=Math.min(.0048,Math.max(.0032,dar));
      const p0=a.clone().addScaledVector(T,-.002); let p1,t1,w1,r1=[.0052,.0042];
      if(i<7){ const y=CENTIK[i]/1000, b=st.filter(v=>Math.abs(v.y-y)<.0045), k=argmax(b,v=>v.x*yn), z=cen(b.filter(v=>v.x*yn>k.x*yn-.006)).z; p1=V3(k.x-yn*.002,y,z); t1=V3(-yn,i<2?.12:Math.min(.75,.1+.13*(i-1)),i<1?.45:.12).normalize(); w1=V3(0,1,0); if(i===6) r1=[.0045,.004]; }
      else { const q=once[Math.round(once.length*(i===7?.52:.42))], q2=once[Math.round(once.length*(i===7?.6:.5))]; t1=q2.clone().sub(q).normalize(); p1=q.clone().addScaledVector(V3(0,-1,0),.0035); w1=V3(0,1,0); r1=[.0032,.003]; }
      const L=p0.distanceTo(p1), k0=i<2?.3:.42, c0=p0.clone().addScaledVector(T,L*k0), c1=p1.clone().addScaledVector(t1,-L*(i<2?.3:.42)), eg=new THREE.CubicBezierCurve3(p0,c0,c1,p1), yol=eg.getSpacedPoints(30);
      kikBoru(P,C,I,yol,t=>[wm+(r1[0]-wm)*t,dar+(r1[1]-dar)*t],[W,w1],t=>.72+.28*Math.min(1,Math.min(t,1-t)*9)); once=yol; });
  }
  kikEkle(P,C,I,G,{k:'_gogus',label:G.userData.label});
}
function diskKur(){
  const om=[...(byRegion['ust-servikal']||[]),...(byRegion['subaksiyel-servikal']||[]),...(byRegion['torakal']||[]),...(byRegion['lomber']||[])].slice(1), sk=(byRegion.sakrum||[])[0]; if(om.length!==23||!sk) return; om.push(sk);
  const V=om.map(vertsOf), olc=i=>i<6?[17+i*1.4,15.5+i*.35]:i<18?[24+(i-6)*1.5,17+(i-6)*1.25]:[43+(i-18)*1.6,34];   // omur gövdesinin yaklaşık [genişlik, ön-arka] ölçüsü, mm; i=0 C2. Arka elemanların diske karışmasını önler
  // gövde merkezi: ön yüzden ön-arka yarıçap kadar geride
  const mer=V.map((v,i)=>{ const [w,d]=olc(Math.min(i,22)), y=v.reduce((a,q)=>a+q.y,0)/v.length, on=v.filter(q=>Math.abs(q.x+.0006)<w/2000), yM=Math.max(...on.map(q=>q.y)), zM=Math.max(...on.filter(q=>i<23||q.y>yM-.03).map(q=>q.z)), b=on.filter(q=>q.z>zM-d/1000&&(i<23||q.y>yM-.03)); return V3(cen(b).x,i===0?y-.004:cen(b).y,zM-d/2000); });
  for(let i=0;i<23;i++){ const U=V[i],Lw=V[i+1],[w,d]=olc(i), W=w/2000,Dd=d/2000, a=mer[i].clone().sub(mer[i+1]); a.x=0; a.normalize(); const ong=V3(1,0,0).cross(a).normalize(), yan=V3(1,0,0), o=mer[i].clone().lerp(mer[i+1],.5), NA=36;
    const izd=v=>{ const q=v.clone().sub(o); return [q.dot(yan),q.dot(ong),q.dot(a)]; }, H=mer[i].distanceTo(mer[i+1])/2, ic=q=>(q[0]/(W*1.12))**2+(q[1]/(Dd*1.12))**2<1;
    const Ua=U.map(izd).filter(q=>ic(q)&&q[2]>-H*.9&&q[2]<H), La=Lw.map(izd).filter(q=>ic(q)&&q[2]<H*.9&&q[2]>-H); if(Ua.length<8||La.length<8) continue;
    // her yönde kenar yarıçapı ve uç plağın yüksekliği
    const hal=(Q,isa)=>{ const R=[],Z=[]; for(let k=0;k<NA;k++){ const f=2*Math.PI*k/NA,c=Math.sin(f),s=Math.cos(f), yk=Q.filter(q=>{ const r=Math.hypot(q[0],q[1]); return r>W*.55&&(q[0]*c+q[1]*s)/r>.94; }); if(!yk.length){ R.push(null); Z.push(null); continue; }
        const z=isa>0?Math.min(...yk.map(q=>q[2])):Math.max(...yk.map(q=>q[2])), y2=yk.filter(q=>Math.abs(q[2]-z)<.0045), r=Math.max(...y2.map(q=>Math.hypot(q[0],q[1]))); R.push(r); Z.push(z); }
      for(let k=0;k<NA;k++) if(R[k]==null){ let j=1; while(j<NA&&R[(k+j)%NA]==null) j++; R[k]=R[(k+j)%NA]||W; Z[k]=Z[(k+j)%NA]||0; } for(let t=0;t<4;t++) [R,Z].forEach(A=>{ const q=A.slice(); for(let k=0;k<NA;k++) A[k]=(q[(k+NA-1)%NA]+2*q[k]+q[(k+1)%NA])/4; }); return [R,Z]; };
    const [Ru,Zu]=hal(Ua,1),[Rl,Zl]=hal(La,-1), P=[],C=[],I=[], HL=[[.72,1,.0012,.45],[.97,1,.0006,.6],[1.01,.72,0,.85],[1.035,0,0,1],[1.01,-.72,0,.85],[.97,-1,-.0006,.6],[.72,-1,-.0012,.45]];
    HL.forEach(([k,t,ek,g])=>{ for(let j=0;j<NA;j++){ const f=2*Math.PI*j/NA, zu=Math.max(Zu[j],Zl[j]+.0008), zl=Zl[j], s=(t+1)/2, r=(Rl[j]+(Ru[j]-Rl[j])*s)*k, z=zl+(zu-zl)*s+ek, p=o.clone().addScaledVector(yan,Math.sin(f)*r).addScaledVector(ong,Math.cos(f)*r).addScaledVector(a,z), c=KIK[1].clone().lerp(KIK[0],g); P.push(p.x,p.y,p.z); C.push(c.r*g,c.g*g,c.b*g); } });
    for(let h=0;h<HL.length-1;h++) for(let j=0;j<NA;j++){ const p=h*NA+j,q=h*NA+(j+1)%NA; I.push(p,p+NA,q,q,p+NA,q+NA); }
    kikEkle(P,C,I,om[i],{k:'_disk',label:'Disk',kem:true}); }
}
function simfizKur(){
  const R=(byRegion.pelvis||[]).find(m=>m.userData.side==='R'), L=(byRegion.pelvis||[]).find(m=>m.userData.side==='L'); if(!R||!L) return;
  const yuz=(m,yn)=>{ const v=vertsOf(m), x=argmax(v,q=>-q.x*yn).x*yn, y=v.filter(q=>q.x*yn<x+.0055); return y; }, A=yuz(R,-1),B=yuz(L,1), ca=cen(A),cb=cen(B), c=ca.clone().lerp(cb,.5);
  // yüzün uzun ekseni y–z düzleminde
  const E=[...A,...B]; let em=null,eg=0; for(let k=0;k<36;k++){ const f=Math.PI*k/36,d=V3(0,Math.cos(f),Math.sin(f)),q=E.map(v=>v.clone().sub(c).dot(d)),g=Math.max(...q)-Math.min(...q); if(g>eg){ eg=g; em=d; } }
  const kd=V3(1,0,0).cross(em).normalize(), q=E.map(v=>v.clone().sub(c).dot(kd)), dar=(Math.max(...q)-Math.min(...q))/2, P=[],C=[],I=[], NA=28, HX=[[-1.3,.84],[-1,.88],[-.5,.87],[0,.85],[.5,.87],[1,.88],[1.3,.84]], yr=Math.abs(cb.x-ca.x)/2;
  HX.forEach(([t,k])=>{ for(let j=0;j<NA;j++){ const f=2*Math.PI*j/NA, p=c.clone().add(V3(t*yr,0,0)).addScaledVector(em,Math.cos(f)*eg/2*k).addScaledVector(kd,Math.sin(f)*dar*k), g=1-.35*Math.abs(t)**3, r=KIK[1].clone().lerp(KIK[0],g); P.push(p.x,p.y,p.z); C.push(r.r*g,r.g*g,r.b*g); } });
  const yon=V3(1,0,0).dot(em.clone().cross(kd))>0; for(let h=0;h<HX.length-1;h++) for(let j=0;j<NA;j++){ const a=h*NA+j,b=h*NA+(j+1)%NA; yon?I.push(a,b,a+NA,b,b+NA,a+NA):I.push(a,a+NA,b,b,a+NA,b+NA); }
  kikEkle(P,C,I,R,{k:'_simfiz',label:'Simfizis pubis',kem:true});
}
function kikirdakKur(){ kostalKur(); diskKur(); simfizKur(); }
