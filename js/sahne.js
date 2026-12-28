/* 3B sahne: iskelet, malzeme, ışık, kamera, seçim ve katmanlar. Geometri veri/iskelet.json'dan (js/iskelet-ac.js) olduğu gibi okunur. */
'use strict';
const hx=h=>new THREE.Color(h).convertSRGBToLinear();
const sahneEl=$('sahne'), canvas=$('gl');
const kaba=matchMedia('(pointer: coarse)').matches;
/* WebGL yoksa sayfa yine çalışır: yalnız 3B sahne kapalı kalır, içerik arama ve dizinden okunur */
let webgl=true; const renderer=(()=>{ try{ return new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'}); }catch(e){ webgl=false; return {shadowMap:{},setPixelRatio(){},setSize(){},render(){}}; } })();
/* 3B modelin hâli: 'yukleniyor', 'hazir', 'hata' (inmedi, yeniden denenebilir), 'yok' (tarayıcı WebGL açamıyor). body.modelsiz iken modele bağlı düğme ve bölümler (.uc3) gizlenir (css/atlas.css) */
let modelHal=webgl?'yukleniyor':'yok'; const modelVar=()=>modelHal!=='yok'&&modelHal!=='hata', modelHalKoy=h=>{ modelHal=h; document.body.dataset.model=h; document.body.classList.toggle('modelsiz',!modelVar()); }; modelHalKoy(modelHal);
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=.9;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap; renderer.shadowMap.autoUpdate=false;
renderer.localClippingEnabled=true; if(renderer.debug) renderer.debug.checkShaderErrors=false;   // hata sorgusu ilk çizimi bekletir
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(26,1,.02,30);
const controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true; controls.dampingFactor=.09; controls.minDistance=.1; controls.maxDistance=7; controls.rotateSpeed=.75; controls.zoomSpeed=.8;

/* ışık düzeni bakışla birlikte döner: ana ışık hep sol üst önden, kenar ışığı arkadan */
const anaIsik=new THREE.DirectionalLight(0xfff0de,1.75), dolgu=new THREE.DirectionalLight(0xbfe0e6,.08), kenar=new THREE.DirectionalLight(0xd6e6ff,.55), gokIsik=new THREE.HemisphereLight(0xf1f4f6,0x6f665c,1.15);   // gokIsik: yalnız hafif kipte; öbüründe yerini ortam ışığı alır (js/yuzey.js)
anaIsik.castShadow=true; { const n=kaba?1024:2048; anaIsik.shadow.mapSize.set(n,n); anaIsik.shadow.radius=4; anaIsik.shadow.normalBias=.0016; anaIsik.shadow.bias=-.0004; }
scene.add(anaIsik,anaIsik.target,dolgu,dolgu.target,kenar,kenar.target,gokIsik);
const root=new THREE.Group(); scene.add(root);
const rootBase=new THREE.Vector3();
const BONE=0xe8dcc0, VURGU=hx(0x6a35e0);
const parts=[], ctxMeshes=[], byRegion={};
const COCUK={m:[],k:new Set(),g:null,bicim:0,acik:()=>false,esle(){},tik:()=>false,bicimKoy(){},incelen:()=>false,onEsle(){},tipYas:()=>0,zorla:0};   // çocuk iskeleti: js/cocuk.js

/* kemik malzemesi: köşe gölgesi (AO) + gözenek ve leke dokusu (js/yuzey.js) + işaret kalemi moru vurgu.
   kes özniteliği kırık yüzeylerini ayırır: 1 korteks kesiti, 2 süngerimsi kemik, 3 medüller kanal */
const GURULTU=`
float kH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float kN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(kH(i),kH(i+vec3(1,0,0)),f.x),mix(kH(i+vec3(0,1,0)),kH(i+vec3(1,1,0)),f.x),f.y),mix(mix(kH(i+vec3(0,0,1)),kH(i+vec3(1,0,1)),f.x),mix(kH(i+vec3(0,1,1)),kH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float kF(vec3 p){return .55*kN(p)+.3*kN(p*2.3)+.15*kN(p*5.1);}
`;
/* tutunma alanları: kemik yüzeyine boyanan şeritler (a.xyz–b.xyz, a.w yarıçap, b.w tür) */
const TUT_BOS=Array.from({length:10},()=>new THREE.Vector4()), TUT_RENK={value:[new THREE.Color(),new THREE.Color(),hx(0x7c1c14)]};
function kemikShader(sh){
  const uT=this.userData.uT; sh.uniforms.uTn=uT.n; sh.uniforms.uTa=uT.a; sh.uniforms.uTb=uT.b; sh.uniforms.uTr=TUT_RENK; sh.uniforms.uKem=YUZEY.kem; sh.uniforms.uBone=YUZEY.bone;
  sh.uniforms.uV=this.userData.uV; sh.uniforms.uVR={value:VURGU};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float kes;varying vec3 vK,vKn;varying float vKes;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=position;vKn=normal;vKes=kes;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vK,vKn;varying float vKes;uniform float uV;uniform vec3 uVR;uniform int uTn;uniform vec4 uTa[10],uTb[10];uniform vec3 uTr[3];'+GURULTU+UC)
   .replace('#include <color_fragment>',GOLGE_OKU+`
    vec3 kw=pow(abs(normalize(vKn)),vec3(5.)), g1=vec3(0.), g2=vec3(0.), g3=vec3(0.); kw/=kw.x+kw.y+kw.z+1e-6; float pz;
    vec4 t1=vec4(.5,.5,.02,.5), t0=t1, t2=vec4(.5,.5,0.,.5); float so_=smoothstep(.35,.75,opacity);   // saydam bağlam kemiğinde doku okunmaz
    if(so_>0.){ ${HAFIF?'t1=mix(t1,uc3(vK*15.,kw,g1),so_); t1.w=.5+(t1.w-.5)*.6; t0=t1; g1*=1.5*so_;':'t1=mix(t1,uc3(vK*22.,kw,g1),so_); t0=mix(t0,uc3(vK*7.,kw,g3),so_); t2=mix(t2,uc3(vK*71.,kw,g2),so_); g1*=so_; g2*=so_; g3*=so_;'} }
    vec3 kc=mix(vec3(.45,.325,.185),vec3(.655,.54,.375),smoothstep(.18,.78,.6*t0.w+.4*t1.w)); kc*=.93+.14*t2.w; kc=mix(kc,vec3(.24,.085,.045),clamp(max(t1.z*.2,t2.z*.08),0.,1.)*.78);
    float kk=vKes>.5?0.:smoothstep(.30,.62,kik_+(t1.w-.5)*.14), kay=smoothstep(.10,.38,kik_)*(1.-kk)*(1.-step(.5,vKes)); ao_=mix(ao_,.42+.58*ao_,kk);
    kc=mix(kc,vec3(.66,.44,.29),kay*.4); kc=mix(vec3(.36,.17,.075),kc,smoothstep(.05,.8,ao_)); kc=mix(kc,mix(vec3(.30,.31,.31),mix(vec3(.50,.565,.575),vec3(.60,.645,.63),t0.w),smoothstep(.05,.8,ao_)),kk);
    diffuseColor.rgb*=kc*tnt/uBone; pz=mix(.56+.16*t1.w,.24+.08*t1.w,kk);
    if(vKes>.5){ pz=.7; if(vKes>2.5) diffuseColor.rgb=mix(vec3(.15,.032,.02),vec3(.28,.078,.04),kN(vK*420.));
    else if(vKes>1.5) diffuseColor.rgb=mix(vec3(.27,.045,.024),vec3(.62,.37,.23),smoothstep(.38,.66,.65*kN(vK*1500.)+.35*kN(vK*3100.)));
    else diffuseColor.rgb=vec3(.74,.60,.41)*(.92+.1*kN(vK*900.)); }
    diffuseColor.rgb=mix(diffuseColor.rgb,uVR*(.25+1.*dot(diffuseColor.rgb,vec3(.33))),uV);
    if(uTn>0){ vec3 td=vec3(1.);
      for(int i=0;i<10;i++){ if(i>=uTn) break; vec3 pa=vK-uTa[i].xyz,ba=uTb[i].xyz-uTa[i].xyz; float d=length(pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-10),0.,1.))-uTa[i].w; if(uTb[i].w<1.5) td.x=min(td.x,d); else if(uTb[i].w<2.5) td.y=min(td.y,d); else td.z=min(td.z,d); }
      td+=(kN(vK*900.)-.5)*.0008; vec3 ic=1.-smoothstep(vec3(-.0003),vec3(.0003),td), kn=mix(vec3(.55,.55,.85),vec3(1.),smoothstep(vec3(-.0011),vec3(-.0006),td)); float ay=.4+.9*dot(diffuseColor.rgb,vec3(.33));
      diffuseColor.rgb=mix(mix(mix(diffuseColor.rgb,uTr[0]*ay,ic.x*kn.x),uTr[1]*ay,ic.y*kn.y),uTr[2]*ay,ic.z*kn.z); diffuseColor.a=mix(diffuseColor.a,1.,max(ic.x,max(ic.y,ic.z))*.92); }`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=pz;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(vKes<.5){ vec3 g=(g1*.7+g2*.42*smoothstep(.0011,.0002,fwidth(vK.x)+fwidth(vK.y)+fwidth(vK.z))+g3*.55)*.95*mix(1.,.1,kk), gn=normalMatrix*g; normal=normalize(normal-(gn-dot(gn,normal)*normal)); }
    else if(vKes<2.5) normal=normalize(normal+(vec3(kN(vK*1900.),kN(vK*1900.+19.),kN(vK*1900.+37.))-.5)*(vKes>1.5?.8:.22));`)
   .replace('#include <aomap_fragment>',GOLGE_ISIK)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(vKes>2.5?.08:vKes>1.5?.12:vKes>.5?.16:0.)+vec3(.05,.055,.052)*kk*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);');
}
function kemikMat(o){
  o=o||{}; const m=new THREE.MeshStandardMaterial({color:hx(o.renk||BONE),roughness:.62,metalness:0,vertexColors:true,emissive:0x000000,side:o.cift?THREE.DoubleSide:THREE.FrontSide});
  m.userData.uV={value:0}; m.userData.uT={n:{value:0},a:{value:TUT_BOS},b:{value:TUT_BOS}}; m.onBeforeCompile=kemikShader; m.customProgramCacheKey=()=>'kemik'+kipAd(); m.extensions={derivatives:true}; return m;
}
function decode(D,golge){
  const ac=s=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; };
  const buf=D.buf||ac(D.b64).buffer, ao=typeof golge==='string'?ac(golge):golge||null; let o=0;
  const koyu=hx(0x6d4426);
  const kik=window.EKLEM_YUZU?eklemAc(window.EKLEM_YUZU,ac):null; window.EKLEM_YUZU=null;
  D.parts.forEach(p=>{
    const q=new Uint16Array(buf,p.po,p.nv*3), pos=new Float32Array(p.nv*3), col=new Float32Array(p.nv*3);
    for(let i=0;i<q.length;i++) pos[i]=(q[i]/65535*D.ext+D.min[i%3])*.001;
    for(let i=0;i<p.nv;i++){ const a=ao?ao[o+i]/255:1, t=Math.pow(Math.min(1,a*1.12),1.25); col[i*3]=koyu.r*.55+(1-koyu.r*.55)*t; col[i*3+1]=koyu.g*.5+(1-koyu.g*.5)*t; col[i*3+2]=koyu.b*.5+(1-koyu.b*.5)*t-(kik?kik[o+i]/5:0); }   // kıkırdak payı mavi kanaldan düşülür (js/yuzey.js KIK_OKU)
    o+=p.nv;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(buf,p.no,p.nv*3),3,true));
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.setIndex(new THREE.BufferAttribute(p.i32?new Uint32Array(buf,p.io,p.nf*3):new Uint16Array(buf,p.io,p.nf*3),1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    const ctx=p.r[0]==='_', m=new THREE.Mesh(g,kemikMat()); m.castShadow=m.receiveShadow=true;
    m.userData={k:p.r,side:p.s,label:p.l,axis:new THREE.Vector3(...p.ax).normalize(),ctx};
    root.add(m);
    if(ctx) ctxMeshes.push(m); else { parts.push(m); (byRegion[p.r]=byRegion[p.r]||[]).push(m); }
  });
  const box=new THREE.Box3().setFromObject(root), c=box.getCenter(new THREE.Vector3());
  root.position.copy(c).negate(); rootBase.copy(root.position); root.updateMatrixWorld(true);
  // ayak altı temas gölgesi
  const cv=document.createElement('canvas'); cv.width=cv.height=256; const x=cv.getContext('2d'), gr=x.createRadialGradient(128,128,0,128,128,128);
  gr.addColorStop(0,'rgba(6,28,28,.55)'); gr.addColorStop(.45,'rgba(6,28,28,.22)'); gr.addColorStop(1,'rgba(6,28,28,0)'); x.fillStyle=gr; x.fillRect(0,0,256,256);
  zemin=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,toneMapped:false}));
  zemin.rotation.x=-Math.PI/2; zemin.position.set(0,box.min.y-c.y-.004,.03); scene.add(zemin);
}
let zemin=null;

/* ---------- çizim yalnız gerektiğinde ---------- */
let kirli=4, golgeKirli=true;
const ciz=(golge)=>{ kirli=Math.max(kirli,3); if(golge) golgeKirli=true; };
controls.addEventListener('change',()=>ciz());
/* canlandırma saati (ms): gerçek zamanla yürür, tek seferlik uzun bir iş araya girerse o süreyi atlamaz; hareket sıçramadan kaldığı yerden sürer */
let saat=performance.now(), sonKare=0, ortKare=16.7, adim=1;
/* k: 60 Hz'te kare başına yaklaşma payı; 30, 90, 120 Hz ekranda da aynı sürede biter */
const yum=k=>1-Math.pow(1-k,adim);
function saatTik(now){ const g=sonKare?Math.max(0,now-sonKare):16.7, d=g>Math.max(50,ortKare*2.5)?ortKare:g; sonKare=now; ortKare+=(Math.min(g,250)-ortKare)*.2; saat+=d; adim=d/16.667; return g; }

/* ---------- akıcılık: hareket sürerken kare yetişmiyorsa çözünürlük ve gölge sıklığı düşer, durunca görüntü tam çözünürlükte yeniden çizilir ---------- */
const SEVIYE=[{k:1,g:kaba?2:1},{k:.7,g:kaba?3:2},{k:.5,g:3}];
let sev=0, kal=0, tuvalOran=0, tuvalW=0, tuvalH=0, sevKilit=false, sevOnce=0, sonHareket=0; const sureler=[];
/* geri yükselme: sevBekle kadar ölçüm üst üste yeterliyse bir üst seviye denenir; bekleme her denemede ikiye katlanır, böylece yavaş cihazda kalite sürekli gidip gelmez */
let sevIyi=0, sevBekle=4, sevDene=false;
const ekranOran=()=>Math.min(devicePixelRatio||1,2);
function tuvalAyar(w,h){ const o=ekranOran()*SEVIYE[kal].k; if(o!==tuvalOran){ tuvalOran=o; renderer.setPixelRatio(o); } if(w!==tuvalW||h!==tuvalH){ tuvalW=w; tuvalH=h; renderer.setSize(w,h,false); } }
function kaliteKoy(s){ if(s!==kal){ kal=s; tuvalAyar(W,H); } }
function sevOlc(g){ // g: hareketli iki kare arasındaki süre
  if(sevKilit&&!sev||g>250||incelen&&incelen.length) return; sureler.push(g); if(sureler.length<16) return;
  const o=sureler.sort((a,b)=>a-b)[8]; sureler.length=0;
  if(sevDene){ sevDene=false; if(o>22){ sev++; return; } sevKilit=false; }   // yükseltme denemesi: yetişmediyse eski seviyeye dön
  if(sevOnce&&o>sevOnce*.9){ sev--; sevOnce=0; sevKilit=true; return; }   // düşürmek işe yaramadı: ekran ya da güç tasarrufu sınırı, tam kaliteye dön
  sevOnce=0; if(o<=22){ if(sev&&++sevIyi>=sevBekle){ sevIyi=0; sevBekle=Math.min(64,sevBekle*2); sevDene=true; sev--; } return; }
  if(sev===SEVIYE.length-1&&o>34&&window.kipYavas) kipYavas();
  sevIyi=0; if(!sevKilit&&sev<SEVIYE.length-1&&ekranOran()*SEVIYE[sev+1].k>=.7){ sevOnce=o; sev++; }
}
canvas.addEventListener('webglcontextrestored',()=>{ sonKonum.setScalar(1e9); ciz(true); }); addEventListener('visibilitychange',()=>{ if(!document.hidden) ciz(true); });

/* ---------- görüş alanı: sayfa açıkken model boş kalan alana ortalanır ---------- */
const kay={x:0,y:0,hx:0,hy:0}; let W=1,H=1, bos={x:0,y:0,w:1,h:1};
function bosAlan(){
  const r=sahneEl.getBoundingClientRect(), a=document.body.dataset.sayfa==='acik';
  let x=0,y=0,w=r.width,h=r.height;
  if(a){ if(dar()) h=Math.max(120,r.height*.42); else w=Math.max(240,r.width-$('olcu').offsetWidth); } // panelin son ölçüsü: geçiş sürerken ölçülen boy ya da en yanıltır
  else if((dar()||alcak())&&document.body.dataset.sayfa==='kapali') h=Math.max(120,$('serit').offsetTop-4); // ana sayfada bölge şeridi altta yer kaplar
  return {x,y,w,h};
}
/* telefon düzeni mi (css/atlas.css telefon koşulu; yatay telefon masaüstü düzenini kullanır). Yalnız boyut değişince ölçülür: her karede okunursa tarayıcı sayfayı yeniden dizer */
let darMi; const dar=()=>darMi, darOlc=()=>{ darMi=innerWidth<560||innerWidth<860&&innerHeight>520; }; darOlc(); addEventListener('resize',darOlc,true);
const alcak=()=>!dar()&&innerHeight<600;   // alçak geniş ekran: ana sayfada etiketler sığmaz, bölgeler telefondaki gibi altta şerittir
function resize(anlik){
  const r=sahneEl.getBoundingClientRect(); W=Math.max(1,r.width); H=Math.max(1,r.height);
  tuvalAyar(W,H); camera.aspect=W/H; bos=bosAlan();
  kay.hx=(W-bos.w)/2; kay.hy=(H-bos.h)/2; if(anlik||reduce){ kay.x=kay.hx; kay.y=kay.hy; }
  olcek={dar:dar(),u:uzaklik(.62,1.8)}; uygulaKay(); ciz();
}
let olcek=null;
function uygulaKay(){ camera.setViewOffset(W,H,kay.x,kay.y,W,H); camera.updateProjectionMatrix(); }
/* telefon çevrilince boş alan değişir: kamera uzaklığı aynı oranda ayarlanır */
addEventListener('resize',()=>{ const o=olcek; sevKilit=false; sevOnce=0; resize(true); if(o&&o.dar!==olcek.dar&&!camTween) camera.position.sub(controls.target).multiplyScalar(olcek.u/o.u).add(controls.target); });

/* ---------- kamera hareketi: hedef çevresinde yay çizerek ---------- */
let camTween=null; const camHist=[];
function flyTo(target,pos,ms,kaydetme){
  if(!kaydetme){ camHist.push({t:controls.target.clone(),p:camera.position.clone()}); if(camHist.length>30) camHist.shift(); }
  const o0=camera.position.clone().sub(controls.target), o1=pos.clone().sub(target), q=new THREE.Quaternion().setFromUnitVectors(o0.clone().normalize(),o1.clone().normalize());
  const aci=o0.angleTo(o1);
  camTween={t0:saat,ms:reduce?0:(ms||620+aci*260),fromT:controls.target.clone(),toT:target.clone(),d0:o0.clone().normalize(),r0:o0.length(),r1:o1.length(),q,s:new THREE.Spherical().setFromVector3(o0),e:new THREE.Spherical().setFromVector3(o1)};
  let dt=camTween.e.theta-camTween.s.theta; dt=Math.atan2(Math.sin(dt),Math.cos(dt)); camTween.dt=dt; ciz(); if(TK.acik) tkPerde(pos); if(KALCA.has(sahneBolge)&&cekBak()) applyLayers();
}
const _s=new THREE.Spherical();
function camTik(now){
  if(!camTween) return; const c=camTween, p=c.ms?Math.max(0,Math.min(1,(now-c.t0)/c.ms)):1, e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
  controls.target.lerpVectors(c.fromT,c.toT,e);
  const s=_s.set(Math.exp(Math.log(c.r0)+(Math.log(c.r1)-Math.log(c.r0))*e),c.s.phi+(c.e.phi-c.s.phi)*e,c.s.theta+c.dt*e); s.makeSafe();
  camera.position.setFromSpherical(s).add(controls.target); if(p>=1) camTween=null; ciz();
}
/* boş alana sığdırma uzaklığı */
function uzaklik(genislik,yukseklik){ const t=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)), b=bosAlan(); return Math.max(yukseklik/2/(t*b.h/H),genislik/2/(t*b.w/H)); }
const VIEWS={on:[0,0,1],arka:[0,0,-1],sag:[-1,0,0],sol:[1,0,0]};
let bakis='on';
function setView(name){ const b=dar()?.62:1.02, k=COCUK.boy?COCUK.boy():1, d=uzaklik(b,1.8)*(.4+.6*k), t=new THREE.Vector3(0,-(1-k)*.62,0); bakis=name; flyTo(t,t.clone().addScaledVector(new THREE.Vector3(...VIEWS[name]),d)); }
/* yapı başına en öğretici bakış yönü (sağ taraf için; sol tarafta x aynalanır). −x = sağ lateral */
const YON={klavikula:[-.1,.3,1],skapula:[-.3,.12,-1],'proksimal-humerus':[-.4,.12,1],'humerus-saft':[-.35,.02,1],'distal-humerus':[-.1,.02,1],'radius-basi':[-.6,.1,1],olekranon:[-.45,.12,-1],
 'radius-saft':[-.35,0,1],'ulna-saft':[.2,0,1],'distal-radius':[-.1,0,1],'distal-ulna':[.1,0,1],skafoid:[-.1,0,1],karpal:[0,0,1],metakarp:[0,0,1],'el-falanks':[0,0,1],
 pelvis:[-.12,.12,1],sakrum:[.12,.1,-1],asetabulum:[-1,-.1,.5],'femur-basi':[-.25,.1,1],'femur-boynu':[-.25,0,1],intertrokanterik:[-.45,0,1],subtrokanterik:[-.45,0,1],
 'femur-saft':[-.3,0,1],'distal-femur':[-.3,.1,1],patella:[.05,0,1],'tibia-plato':[-.3,.5,1],'tibia-saft':[-.2,0,1],'distal-tibia':[-.15,.05,1],fibula:[-.8,0,.7],malleol:[-.12,.12,1],
 talus:[-.7,.35,.8],kalkaneus:[-1,.08,.1],'orta-ayak':[-.35,1,.6],metatars:[-.15,1,.65],'ayak-falanks':[-.1,1,.75],'ust-servikal':[.7,.1,.7],'subaksiyel-servikal':[.85,.05,.55],torakal:[.75,.02,-.7],lomber:[.85,.02,.55],
 'diz-ocb':[-.15,.12,1],'diz-acb':[.2,.1,-1],'diz-mkb':[1,.08,.45],'diz-lkb':[-1,.08,.35],'diz-med-menisk':[.35,.9,1],'diz-lat-menisk':[-.35,.9,1],'diz-patellar-tendon':[-.3,.05,1],'diz-kuadriseps':[-.35,.05,1],
 'omz-rotator-manset':[-.7,.5,-.7],'omz-supraspinatus':[-.35,.9,-.65],'omz-infraspinatus':[-.35,.1,-1],'omz-teres-minor':[-.45,-.02,-1],'omz-subskapularis':[.35,0,1],'omz-deltoid':[-1,.15,.5],'omz-biseps-uzun':[-.3,.1,1],'omz-kk-bag':[-.05,.05,1],'omz-ak-bag':[-.3,.7,.8],'omz-ka-bag':[-.7,.4,.8],
 'ayb-sindesmoz':[-.4,.08,1],'ayb-aitfl':[-.45,.06,1],'ayb-dfas':[-.45,.06,1],'ayb-pitfl':[-.3,.08,-1],'ayb-tl':[-.3,.08,-1],'ayb-iol':[-.3,.05,1],'ayb-atfl':[-.85,.12,.65],'ayb-cfl':[-1,.02,-.05],'ayb-ptfl':[-.5,.05,-1],
 'ayb-spring':[1,-.1,.35],'ayb-deltoid':[1,.06,.25],'ayb-deltoid-yuzeyel':[1,.06,.25],'ayb-deltoid-derin':[1,.06,.05],'ayb-dl-tn':[1,.1,.45],'ayb-dl-ts':[1,.05,.35],'ayb-dl-tc':[1,.05,.15],'ayb-dl-spt':[1,.1,-.45],'ayb-dl-dat':[1,.1,.45],'ayb-dl-dpt':[1,.1,-.35]};
const YON_BOLGE={omuz:[-.35,.15,1],dirsek:[-.3,0,1],onkol:[-.2,0,1],'el-bilegi':[0,0,1],omurga:[.55,.02,.85],pelvis:[-.1,.08,1],'proksimal-femur':[-.25,.02,1],diz:[-.2,.05,1],kruris:[-.25,0,1],'ayak-bilegi':[-.15,.08,1],tarsal:[-.7,.45,.8]};
const taraflilar=(k,side)=>{ const a=byRegion[k]||[]; const t=a.filter(m=>m.userData.side===side); return t.length?t:a; };
function kutu(ms){ const b=new THREE.Box3(), t=new THREE.Box3(); ms.forEach(m=>{ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); b.union(t.copy(m.geometry.boundingBox)); }); return b.translate(rootBase); }
function odakla(ms,yon,side,pay){
  if(!ms.length) return; const b=kutu(ms), c=b.getCenter(new THREE.Vector3()), s=b.getSize(new THREE.Vector3());
  const d=new THREE.Vector3(...(yon||[0,0,1])); if(side==='L') d.x*=-1; d.normalize();
  // bakış düzlemindeki izdüşüm boyu
  const sag=new THREE.Vector3(0,1,0).cross(d).normalize(), ust=d.clone().cross(sag); const iz=v=>Math.abs(v.x)*s.x+Math.abs(v.y)*s.y+Math.abs(v.z)*s.z;
  const p=pay||1.55; flyTo(c,c.clone().addScaledVector(d,Math.max(.2,uzaklik(iz(sag)*p+.03,iz(ust)*p+.03)+iz(d)/2)));
}
function focusRegion(k,side){ odakla(taraflilar(k,side||'R'),YON[k],side,['radius-saft','ulna-saft','humerus-saft','femur-saft','tibia-saft','fibula','torakal'].includes(k)?1.25:SID[k]?{omuz:1.3,humerus:1.25,onkol:1.2,el:1.5,kalca:1.3,uyluk:1.2,bacak:1.2,ayakkas:1.4,diz:1.75,omurga:1.3,govde:1.2}[GK[SID[k].grup]]||2:1.75); }
function focusBolge(id,side){ const b=BOLGE[id]; if(!b||id==='genel') return setView('on'); odakla(b.k.flatMap(k=>id==='pelvis'?byRegion[k]:taraflilar(k,side||'R')),YON_BOLGE[id],side,1.22); }

/* ---------- katmanlar ve seçim ---------- */
const LAY={kemik:true,kas:false,tendon:false,bag:false,menisk:false,sinir:false,arter:false,ven:false,deltoid:false,bolge:{diz:false,omuz:false,humerus:false,onkol:false,el:false,kalca:false,uyluk:false,bacak:false,ayak:false,ayakkas:false,omurga:false,govde:false},govde:true,aksesuar:true,tutunma:true,opacity:1,kesit:'yok'};
const SELX={k:null,side:null,mode:'yok'};      // mode: yok | saydam | izole
const LHH={active:false,hidden:new Set()};
const boneParts=()=>parts.filter(m=>!m.userData.soft);
const clipPlane=new THREE.Plane(new THREE.Vector3(1,0,0),0);
const matchSel=u=>SELX.k&&u.side===SELX.side&&(u.k===SELX.k||anc(u.k).includes(SELX.k)||!!SELX.ek&&SELX.ek.has(u.k));
function selBones(){ const S=SID[SELX.k]; if(!S) return null; const ks=new Set();
  [SELX.k,...desc(SELX.k)].forEach(id=>{ const an=(SID[id]||{}).anatomi; (an&&an.kemikler||[]).forEach(b=>ks.add(b)); });
  if(!ks.size) (SAHNE_B[SAHNE_OF[SELX.k]]||[]).concat(GK[S.grup]==='diz'?['fibula']:[]).forEach(b=>ks.add(b)); return ks; }
/* göğüs kafesine tutunan kaslar seçiliyken kafes opak kalır */
const GOGUS_KAS=new Set(['ks-pektoralis-major','ks-pektoralis-minor','ks-serratus-anterior','ks-subklavius','ks-latissimus-dorsi','ks-trapezius','ks-iliokostalis','ks-serratus-posterior-superior','ks-serratus-posterior-inferior','ks-interkostal-eksterna','ks-interkostal-interna','ks-eksternal-oblik','ks-rektus-abdominis']);
const GOVDE_ACAN=new Set(['omuz','omurga']);
function saydamlik(mt,op){ mt.transparent=op<.999; mt.opacity=op; mt.depthWrite=op>.6; }
function matAyar(m,op,sec){ const u=m.userData; if(u.model) m.material=ortakMat(u.katman,op,sec); else { saydamlik(m.material,op); if(sec!=null&&m.material.userData.uSec) m.material.userData.uSec.value=sec?.4:0; } m.castShadow=op>.6; }
/* bölgeye yakından yandan bakarken görüşü kapatanlar çekilir: bacakta karşı bacak, kalça ve bacakta bakılan yandaki kol. Önden, arkadan ve uzaktan bakınca yerlerinde dururlar:
   kullanıcı oradan öteki tarafa dokunabilsin. Tip ve Lauge–Hansen modeli açıkken, sınavda, çalışmada ve karşılaştırmada hepsi çekilir (o görünüşler buna göre ayarlı) */
const CEK={bacak:false,R:false,L:false}, _ck=new THREE.Vector3();
function cekBak(){ // değiştiyse true; kamera uçuyorsa varacağı yere göre
  if(camTween) _ck.setFromSpherical(camTween.e); else _ck.copy(camera.position).sub(controls.target); const hep=!!TK.acik||LHH.active||!!window.ikiliCizim||!!(EK.sayfa[D.sayfa]||{}).kilit, d=_ck.length(), yan=_ck.x/(d||1), pay=on=>on?-.05:0; let fark=false;
  const koy=(k,v)=>{ if(CEK[k]!==v){ CEK[k]=v; fark=true; } }, yakin=d<1.6;
  koy('bacak',hep||yakin&&Math.abs(yan)>.45+pay(CEK.bacak)); koy('R',hep||yakin&&-yan>.32+pay(CEK.R)); koy('L',hep||yakin&&yan>.32+pay(CEK.L)); return fark; }
const kemikOf=ids=>ids.flatMap(i=>SAHNE_B[i]);
const BACAK=new Set(['diz','kruris','ayak']), KALCA=new Set(['pelvis',...BACAK]);
const BACAK_K=new Set(['femur-basi','femur-boynu','intertrokanterik','subtrokanterik',...kemikOf([...BACAK])]), KOL_K=new Set(['proksimal-humerus',...kemikOf(['humerus','onkol','el'])]);
const cekilen=u=>(CEK.bacak&&BACAK.has(sahneBolge)&&u.side===(D.taraf==='L'?'R':'L')&&BACAK_K.has(u.k))||(CEK[u.side]&&KALCA.has(sahneBolge)&&KOL_K.has(u.k));
/* kemikleri çekilen kol ve bacağın kas ve sinirleri de çekilir */
const cekilenDoku=(u,g)=>!!u.model&&(CEK.bacak&&BACAK.has(sahneBolge)&&u.side===(D.taraf==='L'?'R':'L')&&(!!SAHNE_K[g]||g==='diz')&&g!=='govde'||CEK[u.side]&&KALCA.has(sahneBolge)&&(g==='humerus'||g==='onkol'||g==='el'));
function applyLayers(){
  cekBak(); COCUK.onEsle(); const karsi_=SELX.side==='L'?'R':'L', yl=TK.yalniz;
  const sb=SELX.mode==='izole'?selBones():null, fade=SELX.mode==='saydam'&&SELX.k&&SID[SELX.k];
  const ck=COCUK.acik(); boneParts().forEach(m=>{ const u=m.userData; let vis=LAY.kemik, op=LAY.opacity;
    if(sb){ vis=vis&&sb.has(u.k)&&u.side===SELX.side; op=Math.min(op,.6); }
    if(fade) op=Math.min(op,.3);
    if(TK.soluk.has('*'+u.k)||(TK.soluk.has(u.k)||TK.soluk.has(m))&&u.side!==(SELX.side==='L'?'R':'L')) op=Math.min(op,.2);
    u.hop=vis&&!u.lhHide&&!cekilen(u)&&!TK.gizle.has('*'+u.k)&&!(yl&&(u.side===karsi_||!yl.has(u.k)&&!yl.has(m)))&&!((TK.gizle.has(u.k)||TK.gizle.has(m))&&u.side!==(SELX.side==='L'?'R':'L'))&&!(TK.acik&&TK.acik.karsi&&u.side===(SELX.side==='L'?'R':'L')&&(KOL_K.has(u.k)||TK.acik.karsi>1&&(u.k==='skapula'||u.k==='klavikula')))?op:0; if(u.lhAyak) u.hop=1; if(u.lhHide){ m.material.opacity=0; m.visible=false; } if(TK.perde.has(m)) u.hop=Math.min(u.hop,TK.perde.get(m)); u.hopE=u.hop; if(ck&&COCUK.k.has(u.k)) u.hop=0; });   // lhAyak: Lauge–Hansen modelinin ayağı, kırık parçaları gibi katmanlardan etkilenmez. hopE: çocuk iskeleti açıkken yerine geçen parçanın izlediği değer
  const gh=!GOGUS_KAS.has(SELX.k)&&!(LAY.kas&&LAY.bolge.govde&&!fade)&&(GOVDE_ACAN.has(sahneBolge)||fade)||sb;
  ctxMeshes.forEach(m=>{ const u=m.userData; u.hop=sb||TK.gizle.has(u.k)||TK.gizle.has(m)||yl&&!yl.has(u.k)&&!yl.has(m)||!(u.kem?LAY.kemik:LAY.govde)?0:(gh||TK.soluk.has('_gogus'))&&(u.k==='_gogus'||!gh&&u.k==='_disk')?.13:Math.min(u.kem&&fade?.3:1,LAY.opacity); if(TK.perde.has(m)) u.hop=Math.min(u.hop,TK.perde.get(m)); });
  SOFT.forEach(m=>{ const u=m.userData, S=SID[u.k]||{}, g=GK[S.grup], sel=matchSel(u), kom=!sel&&damarKomsu(u);
    let vis=!!LAY[u.katman]&&(u.bg?u.bg.some(x=>LAY.bolge[x]):!g||LAY.bolge[g])&&(!S.yuzeyel||LAY.deltoid);
    if(sb) vis=sel; else if(sel||kom) vis=true; else if(vis&&cekilenDoku(u,g)) vis=false;
    if(EFX.hidden.has(m)||LHH.active||TK.gizle.has(u.k)||u.es&&(u.es.visible||EFX.hidden.has(u.es))) vis=false;
    m.visible=vis; matAyar(m,kom?.42:fade&&!sel?.16:u.dusuk&&!sel?.4:1,sel); m.renderOrder=m.material.transparent?3:1; });
  ACC.group.visible=!!LAY.aksesuar&&LAY.govde&&!sb&&!yl&&!TK.gizle.has('_kafa')&&!TK.perde.has('_kafa'); boneAyar(LAY.opacity,LAY.kesit!=='yok');
  showFootprints(SELX.k,SELX.side,LAY.tutunma&&!!SELX.k&&!LHH.active);
  kesitUygula(); ciz(true); if(window.katmanEsle) katmanEsle(); if(typeof modelIste==='function') modelIste(); COCUK.esle(); if(typeof HRKA!=='undefined'&&HRK.acik) HRK.yumusak();
}
let kesitVar=false;
function kesitUygula(){ const on=LAY.kesit!=='yok'; if(!on&&!kesitVar) return;
  if(on){ const n=LAY.kesit==='sagittal'?new THREE.Vector3(1,0,0):((KNEE.R||KNEE.L||{}).A||new THREE.Vector3(0,0,1)).clone(); if(LAY.kesit==='koronal') n.negate(); clipPlane.setFromNormalAndCoplanarPoint(n,controls.target.clone()); }
  if(on!==kesitVar) [...boneParts(),...ctxMeshes].forEach(m=>{ m.material.clippingPlanes=on?[clipPlane]:null; m.material.side=on?THREE.DoubleSide:THREE.FrontSide; m.material.needsUpdate=true; }); kesitVar=on; }

/* ---------- vurgu ---------- */
let sahneBolge=null, hover={k:null,side:null}, sel={k:null,side:null};
function setHover(k,side){ if(hover.k===k&&hover.side===side) return; hover={k,side:side||null}; ciz(); if(window.etiketVurgu) etiketVurgu(k); }
function vurguTik(){
  let devam=false; const y1=reduce?1:yum(.22), y2=yum(.2), bl=hover.k&&hover.k[0]==='@'?BOLGE[hover.k.slice(1)]:null;
  parts.forEach(m=>{ const u=m.userData; if(u.soft) return; const v=m.material.userData.uV; if(!v) return;
    const h=bl?bl.k.includes(u.k):hover.k===u.k&&(!hover.side||hover.side===u.side), s=sel.k===u.k&&(!sel.side||sel.side===u.side);
    const t=h?.72:s&&!fx?.68:0, d=t-v.value; if(Math.abs(d)>.004){ v.value+=d*y1; devam=true; } else v.value=t; });
  const solma=m=>{ const u=m.userData, t=u.hop==null?1:u.hop, d=t-m.material.opacity; if(d){ matAyar(m,Math.abs(d)>.01&&!reduce?m.material.opacity+d*y2:t); if(u.ctx) m.renderOrder=m.material.transparent?2:0; devam=golgeKirli=true; } m.visible=m.material.opacity>.01&&!u.lhHide&&!(fx&&(fx.mesh===m||fx.meshes&&fx.meshes.has(m))); };
  parts.forEach(m=>{ if(!m.userData.soft) solma(m); }); ctxMeshes.forEach(solma); if(COCUK.tik(y1)) devam=true;
  if(devam) ciz();
}
const ray=new THREE.Raycaster(), ndc=new THREE.Vector2();
function pick(ev){
  const r=canvas.getBoundingClientRect(); ndc.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(ndc,camera);
  let hits=ray.intersectObjects([...parts,...ctxMeshes].filter(m=>m.visible&&(m.userData.soft||m.userData.hop!==0)&&(!m.userData.ctx||m.material.opacity>.9)).concat(COCUK.g&&COCUK.g.visible?COCUK.m.filter(m=>m.visible):[]),false);
  if(LAY.kesit!=='yok') hits=hits.filter(h=>h.object.userData.soft||clipPlane.distanceToPoint(h.point)>=0);
  if(!hits.length) return null;
  const silik=h=>h.object.material.transparent&&h.object.material.opacity<.45;
  if(SELX.mode==='saydam'){ const s=hits.find(h=>matchSel(h.object.userData)); if(s) return s; }
  if(LAY.opacity<.7){ const s=hits.find(h=>h.object.userData.soft&&!h.object.userData.dusuk); if(s) return s; }
  return hits.find(h=>!silik(h))||hits[0];
}

/* ---------- yüzey inceltme: eğri yerlerdeki uzun kenarlar köşe normallerine uyan yayla bölünür (PN üçgenleri).
   Özgün köşeler yerinde kalır; seçim ve işaret noktaları özgün ağdan (kabaG) okunur ---------- */
/* bir kerede inceltme; yalnız .claude/denemeler/iz.js kullanır */
function incelt(...a){ const i=inceltAdim(...a); let r; do r=i.next(); while(!r.done); return r.value; }
function* inceltAdim(g,tur,cosA,enAz){   // ara ara durur: büyük ağ birkaç kareye bölünür
  const p0=g.attributes.position,n0=g.attributes.normal,c0=g.attributes.color, P=Array.from(p0.array), C=Array.from(c0.array), N=[]; let ix=Array.from(g.index.array), n=p0.count;
  for(let i=0;i<n;i++){ const x=n0.getX(i),y=n0.getY(i),z=n0.getZ(i),l=Math.hypot(x,y,z)||1; N.push(x/l,y/l,z/l); }
  for(let t=0;t<tur;t++){
    const m=new Map(), o=[];
    const orta=(a,b)=>{ if(a>b){ const s=a; a=b; b=s; } const k=a*4194304+b; let r=m.get(k); if(r!==undefined) return r; const A=a*3,B=b*3, dx=P[B]-P[A],dy=P[B+1]-P[A+1],dz=P[B+2]-P[A+2], l2=dx*dx+dy*dy+dz*dz;
      const nx=N[A]+N[B],ny=N[A+1]+N[B+1],nz=N[A+2]+N[B+2]; if(l2<enAz*enAz||N[A]*N[B]+N[A+1]*N[B+1]+N[A+2]*N[B+2]>cosA||nx*nx+ny*ny+nz*nz<.6){ m.set(k,-1); return -1; }
      const wa=dx*N[A]+dy*N[A+1]+dz*N[A+2], wb=-(dx*N[B]+dy*N[B+1]+dz*N[B+2]), v=2*(dx*nx+dy*ny+dz*nz)/l2;
      for(let i=0;i<3;i++) P.push((P[A+i]+P[B+i])/2-(wa*N[A+i]+wb*N[B+i])/8);
      let hx_=nx-v*dx,hy=ny-v*dy,hz=nz-v*dz; const hl=Math.hypot(hx_,hy,hz)||1; let ux=nx+hx_/hl,uy=ny+hy/hl,uz=nz+hz/hl; const ul=Math.hypot(ux,uy,uz)||1; N.push(ux/ul,uy/ul,uz/ul);
      for(let i=0;i<3;i++) C.push((C[A+i]+C[B+i])/2); m.set(k,n); return n++; };
    for(let i=0;i<ix.length;i+=3){ if(i%1536===0) yield; const a=ix[i],b=ix[i+1],c=ix[i+2], x=orta(a,b),y=orta(b,c),z=orta(c,a), k=(x>=0)+(y>=0)+(z>=0);
      if(!k) o.push(a,b,c); else if(k===3) o.push(a,x,z,x,b,y,z,y,c,x,y,z);
      else if(k===1){ if(x>=0) o.push(a,x,c,x,b,c); else if(y>=0) o.push(b,y,a,y,c,a); else o.push(c,z,b,z,a,b); }
      else if(x<0) o.push(c,z,y,z,a,b,z,b,y); else if(y<0) o.push(a,x,z,x,b,c,x,c,z); else o.push(b,y,x,y,c,a,y,a,x); }
    if(o.length===ix.length) break; ix=o;
  }
  const r=new THREE.BufferGeometry(), q=new Int8Array(n*3); for(let i=0;i<q.length;i++) q[i]=Math.round(N[i]*127);
  r.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3)); r.setAttribute('normal',new THREE.BufferAttribute(q,3,true)); r.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));
  r.setIndex(new THREE.BufferAttribute(n>65535?new Uint32Array(ix):new Uint16Array(ix),1)); r.boundingSphere=g.boundingSphere; r.boundingBox=g.boundingBox; return r;
}
const seciRay=THREE.Mesh.prototype.raycast; function kabaRay(r,h){ const g=this.geometry; this.geometry=this.userData.kabaG; seciRay.call(this,r,h); this.geometry=g; }
let incelen=null, incelIs=null;
function incelTik(){ // açılış bitince, kare başına birkaç milisaniye
  if(!incelen){ if(kur||yumusakSuren||!document.body.classList.contains('hazir')) return; incelen=[...boneParts(),...ctxMeshes.filter(m=>!m.userData.ana&&(!kaba||m.userData.k==='_kafa'))]; }
  if(!incelen.length&&!incelIs||camTween||strike||fx||LH.active||bas||kal||saat-sonHareket<120) return; const t0=performance.now(), sure=kaba?4:6; let yeni=false;
  while(performance.now()-t0<sure){
    if(!incelIs){ if(!incelen.length) break; const m=incelen.shift(), g=m.userData.asil?m.userData.asil.g:m.geometry; incelIs={m,g,i:inceltAdim(g,kaba?1:2,Math.cos((kaba?12:m.userData.ctx?11:7)*Math.PI/180),m.userData.ctx?.0022:.0011)}; }
    const r=incelIs.i.next(); if(!r.done) continue; const {m,g}=incelIs; if(!COCUK.incelen(m,r.value,g)){ m.geometry=r.value; m.userData.kabaG=g; } m.raycast=kabaRay; incelIs=null; yeni=true; }
  const son=!incelen.length&&!incelIs; if(yeni) ciz(son); if(son) isit();
}
/* inceltilmiş kemiğin özgün ağı da bellektedir. Gölge haritası her zaman, ana görüntü de bir ekran noktası KABA_MM'den genişse özgün ağdan çizilir:
   incelme yüzeyi en çok birkaç onda bir mm oynatır, o uzaklıkta görünmez. Ağlar yalnız çizim süresince değişir; öteki kod hep ince ağı görür */
const KABA_MM=.9;
function kabaCiz(f){ const l=[]; const al=m=>{ const u=m.userData; if(u.kabaG&&m.geometry!==u.kabaG&&m.visible){ l.push(m,m.geometry); m.geometry=u.kabaG; } }; parts.forEach(al); ctxMeshes.forEach(al); try{ f(); }finally{ for(let i=0;i<l.length;i+=2) l[i].geometry=l[i+1]; } }
const noktaMm=()=>2000*camera.position.distanceTo(controls.target)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/(H*tuvalOran);
function uzaktaKaba(f){ if(noktaMm()>KABA_MM) kabaCiz(f); else f(); }
if(webgl){ const g=renderer.shadowMap, r=g.render; g.render=(...a)=>kabaCiz(()=>r.apply(g,a)); }
/* ilk vuruşta takılma olmasın: kırık parçası, çekiç ve kırıntı gölgelendiricileri boşta derlenir */
let isitan=null;
function isit(){ if(isitan) return; const kg=kirintiGeo.clone(), kn=kg.attributes.position.count; kg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(kn*3),3)); kg.setAttribute('kes',new THREE.BufferAttribute(new Float32Array(kn),1)); isitan=new THREE.Mesh(kg,kemikMat({cift:true})); const k=new THREE.InstancedMesh(kirintiGeo,kirintiMat,1), g=new THREE.Group(); g.add(isitan,k); root.add(g); try{ renderer.compile(scene,camera); }catch(e){} root.remove(g); }

/* ---------- açılış: kemikler dağınık konumdan yerine oturur ---------- */
let kur=null;
function kurulus(){
  const hepsi=[...boneParts(),...ctxMeshes]; if(reduce) return; const c=new THREE.Vector3();
  kur={t0:saat,l:hepsi.map(m=>{ const g=(m.userData.ana||m).geometry; if(!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getCenter(c).add(rootBase);
    const d=new THREE.Vector3(c.x*.55,c.y*.16,c.z*.4+(Math.abs(c.x)<.05?.05:0)); return {m,d,g:Math.min(1,Math.hypot(c.x*1.4,c.y))*520}; })};
  if(ACC.group) ACC.group.visible=false;
}
function kurTik(now){
  if(!kur) return; let bitti=true;
  kur.l.forEach(({m,d,g})=>{ const p=Math.max(0,Math.min(1,(now-kur.t0-g)/900)), e=1-Math.pow(1-p,4); if(p<1) bitti=false; m.position.copy(d).multiplyScalar(1-e); });
  ciz(true); if(bitti){ kur=null; applyLayers(); document.body.classList.add('hazir'); }
}

/* ---------- döngü ---------- */
const _g=new THREE.Vector3(), _u=new THREE.Vector3(), _r=new THREE.Vector3();
function isikTik(){
  _g.copy(camera.position).sub(controls.target); const d=_g.length(); _g.y*=.5; _g.normalize(); _r.set(0,1,0).cross(_g).normalize(); _u.set(0,1,0);
  const t=controls.target, R=Math.max(.12,Math.min(1.05,d*.3));
  const koy=(l,a,b,c)=>{ l.target.position.copy(t); l.position.copy(t).addScaledVector(_r,a*3).addScaledVector(_u,b*3).addScaledVector(_g,c*3); l.target.updateMatrixWorld(); };
  koy(anaIsik,-.75,.9,.65); koy(dolgu,.9,.05,.6); koy(kenar,.7,.5,-1); YUZEY.isik.value.copy(anaIsik.position).sub(t).normalize().transformDirection(camera.matrixWorldInverse);
  const s=anaIsik.shadow.camera; if(Math.abs(s.right-R)>.02*R){ s.left=s.bottom=-R; s.right=s.top=R; s.near=3.94-Math.max(.16,R*1.55); s.far=6.5; s.updateProjectionMatrix(); anaIsik.shadow.normalBias=.0009+R*.0009; }
}
let sonKonum=new THREE.Vector3(1e9,0,0), golgeSira=0;
/* uyku: atlasın üstünü tümüyle örten bir sahne açık (js/gezinti.js); atlas o sürede ne hesaplar ne çizer */
let uyku=false;
function loop(now){
  requestAnimationFrame(loop); if(uyku) return; const g=saatTik(now); controls.dampingFactor=yum(.09);
  camTik(saat); kurTik(saat); incelTik(); fareTik(); strikeTick(saat); fxTick(saat); vurguTik();
  if(LH.active&&lhTik()) ciz(true); if(typeof HRKA!=='undefined'&&HRKA.oyn) HRK.tik();
  if(Math.abs(kay.x-kay.hx)+Math.abs(kay.y-kay.hy)>.4){ const y=yum(.16); kay.x+=(kay.hx-kay.x)*y; kay.y+=(kay.hy-kay.y)*y; uygulaKay(); ciz(); }
  controls.update();
  if(kirli<=0){ sureler.length=0; if(sevOnce){ sevOnce=0; sev--; }   // deneme yarıda kaldı: süreler yalnız aynı hareketin içinde karşılaştırılır
    if(!kal||saat-sonHareket<160) return; kaliteKoy(0); kirli=1; golgeKirli=true; }
  kirli--; const doner=sonKonum.distanceToSquared(camera.position)>1e-9;
  if(doner||kur||strike||fx&&fx.p<1||LH.tw&&!LH.tw.bitti||typeof HRKA!=='undefined'&&HRKA.oyn){ if(saat-sonHareket<250) sevOlc(g); sonHareket=saat; kaliteKoy(sev); }
  if(doner){ if(!camTween&&KALCA.has(sahneBolge)&&cekBak()) applyLayers(); sonKonum.copy(camera.position); golgeKirli=true; if(LAY.kesit!=='yok') kesitUygula(); }
  const ga=SEVIYE[kal].g; if(golgeKirli&&(ga===1||kirli===0||++golgeSira%ga===0)){ isikTik(); renderer.shadowMap.needsUpdate=true; golgeKirli=false; }
  if(zemin) zemin.material.opacity=Math.max(0,Math.min(1,(camera.position.y+1.2)*1.2));
  if(window.ikiliCizim) ikiliCizim(); else uzaktaKaba(()=>renderer.render(scene,camera)); if(window.etiketCiz) etiketCiz();   // ikiliCizim: js/karsilastir.js
}
