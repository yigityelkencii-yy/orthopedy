/* Çocuk oranları: çocuk iskeleti açıkken bütün ağlar tek bir uzay dönüşümünden geçer; epifiz, fiz, bağ ve omurlar aynı dönüşümle taşındığı için birbirine göre yerleri korunur.
   Özgün ağlar saklanır, erişkine dönünce ve bir tip çizimi açılınca aynen geri gelir.
   Kaynak: femur ve tibia boyu Tachdjian Tablo 20.2, boy Tablo 20.1 ve Şekil 1.5C, gövde ve kolun boya oranı Şekil 1.3 (erkek ortalamaları; 12–13 yaş için iki yaşın ortalaması).
   en, uc (kemik genişliği), kafa ve yuz payları yaklaşıktır, kitapta ölçü olarak yoktur. */
'use strict';
const ORAN={6:{boy:116.3/175.9,femur:28.09/47.23,tibia:22.12/37.29,en:.645,uc:.75,kafa:.92,yuz:.80,pelvis:.95},
 12:{boy:152.9/175.9,femur:41.15/47.23,tibia:32.62/37.29,en:.855,uc:.93,kafa:.965,yuz:.91,pelvis:.98}};
const BACAK_C=new Set(['femur-basi','femur-boynu','intertrokanterik','subtrokanterik','femur-saft','distal-femur','patella','tibia-plato','tibia-saft','distal-tibia','fibula','malleol','talus','kalkaneus','orta-ayak','metatars','ayak-falanks']);
const KOL_C=new Set(['proksimal-humerus','humerus-saft','distal-humerus','radius-basi','radius-saft','distal-radius','olekranon','ulna-saft','distal-ulna','skafoid','karpal','metakarp','el-falanks']);
/* Dönüşüm (mm, sağ taraf; sol aynalanır). Eklem merkezleri zincirle taşınır: kalça → diz → ayak bileği, omuz → dirsek → el bileği. Taban sabittir. */
function oranKur(yas){
  const O=ORAN[yas], BOY=1640, S01=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }, KA=[-81.4,820,93], DZ=[-74,398,70], AB=[-76,76,60], OM=[-167,1322,74], DR=[-212,1046,62], EB=[-256,820,112], BAS=[0,1482,72], Z0=72;
  const ara=(T,y)=>{ if(y>=T[0][0]) return T[0][1]; for(let i=1;i<T.length;i++) if(y>=T[i][0]){ const [a,p]=T[i-1],[b,q]=T[i]; return q+(p-q)*S01((y-b)/(a-b)); } return T[T.length-1][1]; };
  const kalcaY=AB[1]*O.boy+(DZ[1]-AB[1])*O.tibia+(KA[1]-DZ[1])*O.femur, bas=(1638-BAS[1])*(O.kafa*.93+.07*O.yuz), t=(BOY*O.boy-kalcaY-bas)/(BAS[1]-KA[1]);
  const pel=t*O.pelvis, gx=y=>pel+(t-pel)*S01((y-960)/140), govde=(x,y,z)=>[x*gx(y),kalcaY+(y-KA[1])*t,Z0+(z-Z0)*t];
  const eks=(H,l,y)=>{ let i=0; while(i<l.length-2&&y<l[i+1][1]) i++; const a=l[i], b=l[i+1], k=Math.max(0,Math.min(1,(a[1]-y)/(a[1]-b[1]))); return [a[0]+(b[0]-a[0])*k,a[2]+(b[2]-a[2])*k]; };
  const zincir=(H,l,s)=>{ const o=[H]; for(let i=1;i<l.length;i++) o.push(o[i-1].map((v,e)=>v+(l[i][e]-l[i-1][e])*s[i-1])); return o; };
  const uzuv=(l,H,s,T,son)=>{ const L=zincir(H,l,s); return (x,y,z)=>{ const [ax,az]=eks(H,l,y), w=ara(T,y); let i=0; while(i<l.length-2&&y<l[i+1][1]) i++; const u=y>l[0][1]?null:y<l[l.length-1][1]?null:(l[i][1]-y)/(l[i][1]-l[i+1][1]);
    const c=u==null?(y>l[0][1]?L[0]:L[L.length-1]):L[i].map((v,e)=>v+(L[i+1][e]-v)*u), dy=u==null?(y>l[0][1]?(y-l[0][1])*T[0][1]:(y-l[l.length-1][1])*son):0; return [c[0]+(x-ax)*w,c[1]+dy,c[2]+(z-az)*w]; }; };
  const m=(O.en+O.uc)/2, bacak=uzuv([KA,DZ,AB],govde(...KA),[O.femur,O.tibia],[[822,t],[770,m],[690,O.en],[500,O.en],[430,O.uc],[372,O.uc],[290,O.en],[130,O.en],[84,m],[62,O.boy]],O.boy);
  const kol=uzuv([OM,DR,EB],govde(...OM),[O.boy,O.boy],[[1330,t*1.03],[1285,m],[1210,O.en],[1130,O.en],[1066,O.uc*.98],[1035,O.uc*.98],[985,O.en],[880,O.en],[834,O.uc*.96],[800,O.boy*1.02]],O.boy);
  const bp=govde(...BAS), yuz=O.yuz/O.kafa, GOZ=1556, kafa=(x,y,z)=>{ const w=S01((z-62)/42)*S01((GOZ+10-y)/30), X=x*O.kafa, Y=(y-BAS[1])*O.kafa, Z=(z-BAS[2])*O.kafa, g=(GOZ-BAS[1])*O.kafa; return [bp[0]+X*(1-(1-yuz)*.6*w),bp[1]+Y+(g-Y)*(1-yuz)*w*(y<GOZ?1:0),bp[2]+Z-(Z-12)*(1-yuz)*.6*w*(Z>12?1:0)]; };
  /* yumuşak doku ve kafa–boyun geçişi iki bölümü karıştırır */
  const kar=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w);
  const yumusak=(x,y,z)=>{ let p=y>BAS[1]-25?kar(govde(x,y,z),kafa(x,y,z),S01((y-BAS[1]+25)/30)):govde(x,y,z); const kw=y>1000?S01((-x-138)/34)*(y>1300?S01((1352-y)/40+.15):1):S01((-x-150)/40); if(kw) p=kar(p,kol(x,y,z),kw); else if(y<880){ const bw=y<760?1:S01((880-y)/110)*S01((-x-40)/50); if(bw) p=kar(p,bacak(x,y,z),bw); } return p; };
  const f=sinif=>{ const g={bacak,kol,govde,kafa,yumusak}[sinif]; return (x,y,z)=>{ const s=x>0?-1:1, r=g(x*s,y,z); r[0]*=s; return r; }; };
  return {bacak:f('bacak'),kol:f('kol'),govde:f('govde'),kafa:f('kafa'),yumusak:f('yumusak'),bas:bp,O,t,kalcaY};
}
const ORAN_F={}, oranF=y=>ORAN_F[y]=ORAN_F[y]||oranKur(y);
const oranSinif=u=>u.soft?'yumusak':BACAK_C.has(u.k)?'bacak':KOL_C.has(u.k)?'kol':u.k==='_kafa'?'kafa':'govde';
function oranAg(g,sinif,yas){ // yeni konum ve normal; öbür öznitelikler paylaşılır. Normal, dönüşümün yerel türevinden
  const F=oranF(yas)[sinif], P=g.attributes.position, N=g.attributes.normal, n=P.count, p=new Float32Array(n*3), q=new Int8Array(n*3), r=new THREE.BufferGeometry(), h=.5;
  for(let i=0;i<n;i++){ const x=P.getX(i)*1000,y=P.getY(i)*1000,z=P.getZ(i)*1000, a=F(x,y,z); p[i*3]=a[0]/1000; p[i*3+1]=a[1]/1000; p[i*3+2]=a[2]/1000;
    const X=F(x+h,y,z),Y=F(x,y+h,z),Z=F(x,y,z+h), A=[X[0]-a[0],X[1]-a[1],X[2]-a[2]],B=[Y[0]-a[0],Y[1]-a[1],Y[2]-a[2]],C=[Z[0]-a[0],Z[1]-a[1],Z[2]-a[2]], nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);
    const ux=(B[1]*C[2]-B[2]*C[1])*nx+(C[1]*A[2]-C[2]*A[1])*ny+(A[1]*B[2]-A[2]*B[1])*nz, uy=(B[2]*C[0]-B[0]*C[2])*nx+(C[2]*A[0]-C[0]*A[2])*ny+(A[2]*B[0]-A[0]*B[2])*nz, uz=(B[0]*C[1]-B[1]*C[0])*nx+(C[0]*A[1]-C[1]*A[0])*ny+(A[0]*B[1]-A[1]*B[0])*nz, l=127/(Math.hypot(ux,uy,uz)||1);
    q[i*3]=Math.round(ux*l); q[i*3+1]=Math.round(uy*l); q[i*3+2]=Math.round(uz*l); }
  for(const k in g.attributes) if(k!=='position'&&k!=='normal') r.setAttribute(k,g.attributes[k]);
  r.setAttribute('position',new THREE.BufferAttribute(p,3)); r.setAttribute('normal',new THREE.BufferAttribute(q,3,true)); r.setIndex(g.index); r.userData=g.userData; r.computeBoundingSphere(); r.computeBoundingBox(); return r;
}
/* yas: 0 erişkin, 6 ya da 12. Her ağ özgün hâlini userData.asil'de saklar; ikinci kez aynı yaşa geçiş hesap istemez */
COCUK.bicim=0; COCUK.boy=()=>COCUK.bicim?ORAN[COCUK.bicim].boy:1;
COCUK.bicimKoy=yas=>{
  const l=[...parts,...ctxMeshes,...COCUK.m]; let n=0;
  l.forEach(m=>{ const u=m.userData; if((u.oranYas||0)===yas) return; n++; const s=u.asil||(u.asil={g:m.geometry,k:u.kabaG||null,o:{}}); u.oranYas=yas;
    if(!yas){ m.geometry=s.g; if(s.k) u.kabaG=s.k; if(s.orta) u.orta=s.orta; return; }
    const o=s.o[yas]||(s.o[yas]={g:oranAg(s.g,oranSinif(u),yas),k:s.k?oranAg(s.k,oranSinif(u),yas):null}); m.geometry=o.g; if(o.k) u.kabaG=o.k;
    if(u.orta){ s.orta=s.orta||u.orta; const q=oranF(yas).yumusak(s.orta.x*1000,s.orta.y*1000,s.orta.z*1000); u.orta=new THREE.Vector3(...q).divideScalar(1000); } });
  if(COCUK.bicim!==yas){ COCUK.bicim=yas; const g=ACC.group; if(yas){ const F=oranF(yas), k=F.O.kafa; g.scale.setScalar(k); g.position.set(F.bas[0],F.bas[1]-1482*k,F.bas[2]-72*k).divideScalar(1000); } else { g.scale.setScalar(1); g.position.set(0,0,0); } n++; }
  if(n) ciz(true); return n;
};
/* yüzey inceltme çocuk iskeleti açıkken biterse sonuç özgün ağa yazılır */
COCUK.incelen=(m,yeni,eski)=>{ const s=m.userData.asil; if(!s) return false; s.g=yeni; s.k=eski; s.o={}; const y=m.userData.oranYas||0; if(!y){ m.geometry=yeni; m.userData.kabaG=eski; } else { m.userData.oranYas=-1; COCUK.bicimKoy(y); } return true; };
