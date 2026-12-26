/* Gerçekçi yüzey: kemik gözenek dokusu, bağ lif dokusu ve yumuşak stüdyo ışığı. Üçü de açılışta kodla üretilir; dışarıdan resim yoktur.
   Hafif kip: küçük doku, daha az örnek, ortam yansıması yerine gökyüzü ışığı. Kipi js/kip.js seçer. Biçimlere dokunmaz. */
'use strict';
/* secim: oto | ayrintili | hafif (elle); hiz: önceki açılışta ölçülen sonuç. Dokunmatik cihaz ölçülene kadar hafif başlar */
const KIP=(()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('gorunum-kip'))||{}; }catch(e){} return {secim:['ayrintili','hafif'].includes(o.secim)?o.secim:'oto',hiz:['ayrintili','hafif'].includes(o.hiz)?o.hiz:null}; })();
let HAFIF=window.HAFIF_KIP!=null?!!window.HAFIF_KIP:KIP.secim!=='oto'?KIP.secim==='hafif':KIP.hiz?KIP.hiz==='hafif':kaba;
const YUZEY={N:0,ortam:null,kem:{value:null},lif:{value:null},isik:{value:new THREE.Vector3(0,0,1)},bone:{value:hx(BONE)}};
{
  let N=256; const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  /* döşenebilir değer gürültüsü: nx × ny kafes */
  const kafes=(nx,ny,r)=>{ const L=new Float32Array(nx*ny), o=new Float32Array(N*N), y=t=>t*t*t*(t*(t*6-15)+10), X=new Uint16Array(N), F=new Float32Array(N); for(let i=0;i<L.length;i++) L[i]=r(); for(let i=0;i<N;i++){ const u=i/N*nx; X[i]=u|0; F[i]=y(u-X[i]); }
    for(let j=0;j<N;j++){ const v=j/N*ny, j0=v|0, fv=y(v-j0), a0=j0*nx, c0=(j0+1)%ny*nx; for(let i=0;i<N;i++){ const i0=X[i], i1=(i0+1)%nx, a=L[a0+i0], b=L[a0+i1], c=L[c0+i0], d=L[c0+i1], u=F[i]; o[j*N+i]=a+(b-a)*u+(c-a+(a-b-c+d)*u)*fv; } } return o; };
  const topla=l=>{ const o=new Float32Array(N*N); l.forEach(([a,w])=>{ for(let i=0;i<o.length;i++) o[i]+=a[i]*w; }); return o; };
  const yay=a=>{ let x=1e9,y=-1e9; for(const v of a){ if(v<x) x=v; if(v>y) y=v; } return a.map(v=>(v-x)/(y-x)); };
  const doku=kan=>{ const d=new Uint8Array(N*N*4); for(let i=0;i<N*N;i++) for(let k=0;k<4;k++) d[i*4+k]=Math.max(0,Math.min(255,kan[k][i]*255+.5));
    const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=HAFIF?1:4; t.needsUpdate=true; return t; };
  const egim=(h,g)=>{ g*=N/512; const x=new Float32Array(N*N), y=new Float32Array(N*N); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const k=j*N+i; x[k]=.5+(h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N])*g; y[k]=.5+(h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i])*g; } return [x,y]; };
  /* kemik: R,G eğim · B damar deliği · A leke */
  const kemikDoku=()=>{ const r=rast(4711), h=topla([[kafes(24,24,r),.4],[kafes(60,60,r),.32],[kafes(128,128,r),.2],[kafes(220,220,r),.1]]).map(v=>(v-.5)*.55), dl=new Float32Array(N*N);
    for(let k=0;k<420;k++){ const R=(r()<.93?.8+.9*r():1.8+1.5*r())*N/512, cx=r()*N, cy=r()*N, e=.62+.38*r(), a=r()*3.14, ca=Math.cos(a), sa=Math.sin(a), m=Math.ceil(R*3);
      for(let y=-m;y<=m;y++) for(let x=-m;x<=m;x++){ const u=(x*ca+y*sa)/R, v=(y*ca-x*sa)/(R*e), i=((Math.floor(cy)+y+N)%N)*N+((Math.floor(cx)+x+N)%N), w=Math.max(0,1-(u*u+v*v)/2.4); dl[i]=Math.max(dl[i],Math.min(1,w*w*1.5)); } }
    for(let i=0;i<h.length;i++) h[i]-=dl[i]*.5;
    const [x,y]=egim(h,1.5); return doku([x,y,dl,yay(topla([[kafes(5,5,r),.5],[kafes(11,11,r),.3],[kafes(27,27,r),.2]]))]); };
  /* lif: x enine, y boyuna. R eğim · G ince lif · B demet · A demet arası oluk */
  const lifDoku=()=>{ const r=rast(977), dem=yay(topla([[kafes(26,3,r),.6],[kafes(61,4,r),.4]])), ince=yay(topla([[kafes(120,6,r),.45],[kafes(230,9,r),.35],[kafes(64,5,r),.2]])), oluk=new Float32Array(N*N), kay=kafes(4,5,r);
    for(let k=0;k<46;k++){ const x0=r()*N, w=(1+1.5*r())*N/512, y0=r()*N, L=(.35+.6*r())*N, g=.45+.55*r(); for(let j=0;j<N;j++){ let d=Math.abs(j-y0); d=Math.min(d,N-d); const u=Math.max(0,1-Math.pow(d/(L/2),4)); if(!u) continue; const c=x0+(kay[j*N+(x0|0)]-.5)*9*N/512; for(let i=-6;i<=6;i++){ const t=Math.floor(c)+i, z=(t+.5-c)/w, q=((t%N)+N)%N; oluk[j*N+q]=Math.max(oluk[j*N+q],g*u*Math.exp(-z*z)); } } }
    const h=new Float32Array(N*N); for(let i=0;i<h.length;i++) h[i]=dem[i]*.55+ince[i]*.4-oluk[i]*.55; return doku([egim(h,1.7)[0],ince,dem,oluk]); };
  YUZEY.kur=()=>{ N=HAFIF?256:512; if(YUZEY.N>=N) return; YUZEY.N=N; [[YUZEY.kem,kemikDoku],[YUZEY.lif,lifDoku]].forEach(([u,f])=>{ if(u.value) u.value.dispose(); u.value=f(); }); };
}
/* yumuşak stüdyo ışığı: gökyüzü geçişi ve beş yumuşak panel, hesapla çizilir */
function ortamKur(){
  const W=256,H=128,d=new Uint8Array(W*H*4), P=[[[-.62,.62,.52],.52,[5.2,4.7,4.0]],[[.92,.25,.42],.42,[1.5,1.75,2.1]],[[.25,.4,-.9],.5,[2.5,2.7,3.0]],[[0,1,-.1],.45,[2.2,2.2,2.2]],[[-.3,-.75,.5],.5,[.32,.25,.2]]].map(([v,g,r])=>{ const l=Math.hypot(...v); return [v.map(x=>x/l),g,r]; });
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const t=(j+.5)/H*Math.PI-Math.PI/2, f=((i+.5)/W-.5)*2*Math.PI, x=Math.cos(t)*Math.cos(f), y=Math.sin(t), z=Math.cos(t)*Math.sin(f), k=Math.max(0,Math.min(1,y*.75+.45)), c=[.19+.33*k,.155+.41*k,.14+.50*k];
    P.forEach(([v,g,r])=>{ const w=Math.max(0,Math.min(1,(g-Math.acos(Math.min(1,x*v[0]+y*v[1]+z*v[2])))/.18+.5)), s=w*w*(3-2*w); for(let e=0;e<3;e++) c[e]+=r[e]*s; });
    const e=Math.ceil(Math.log2(Math.max(...c))), q=(j*W+i)*4; for(let n=0;n<3;n++) d[q+n]=Math.min(255,Math.round(c[n]/Math.pow(2,e)*255)); d[q+3]=e+128; }
  const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat); t.mapping=THREE.EquirectangularReflectionMapping; t.encoding=THREE.RGBEEncoding; t.minFilter=t.magFilter=THREE.NearestFilter; t.generateMipmaps=false; t.needsUpdate=true;
  const p=new THREE.PMREMGenerator(renderer), r=p.fromEquirectangular(t).texture; p.dispose(); t.dispose(); return r;
}
const GOK=gokIsik.intensity;
/* dokuları ve ışığı kipe uydur; malzemeler js/kip.js'te yeniden derlenir */
function isikKur(){ YUZEY.kur(); if(!HAFIF&&!YUZEY.ortam) try{ YUZEY.ortam=ortamKur(); }catch(e){ console.warn('Ortam ışığı kurulamadı:',e.message); } scene.environment=HAFIF?null:YUZEY.ortam; gokIsik.intensity=scene.environment?0:GOK; }
if(webgl) isikKur();

/* köşe gölgesi: köşe renginin parlaklığından okunur; renk payı (çocuk iskeletinin epifiz ve fizi gibi) ayrılır.
   Dolaylı ışığı tam, doğrudan ışığı yarım kısar; koyulukta renk ısınır */
const GOLGE_RENK=hx(0x6d4426).multiplyScalar(.5), GK3='vec3('+[GOLGE_RENK.r*1.1,GOLGE_RENK.g,GOLGE_RENK.b].map(x=>x.toFixed(5)).join(',')+')';
/* köşe rengi üç şey taşır: gömülü gölge (kırmızı kanaldan okunur), boya (fiz bandı, epifiz, zon çizgisi: kırmızı–yeşil oranı bozulur)
   ve kıkırdak payı (boyasız kemikte mavi kanaldan 3 katı düşülmüştür; decode, js/sahne.js). Renkle birlikte bölünür, ara değer alır, kırık parçalarına geçer */
const GOLGE_OKU=`float ao_=clamp((vColor.r-${(GOLGE_RENK.r*1.1).toFixed(5)})/${(1-GOLGE_RENK.r*1.1).toFixed(5)},0.,1.), kik_=0.; vec3 kb_=mix(${GK3},vec3(1.),ao_), tnt=vec3(1.);
    if(abs(vColor.g/kb_.g-1.)>.05){ ao_=clamp((max(vColor.r,max(vColor.g,vColor.b))-.084)/.916,0.,1.); tnt=vColor/mix(${GK3},vec3(1.),ao_); } else kik_=clamp((kb_.b-vColor.b)/3.,0.,1.);`;
/* gömülü gölgeyi k oranında hafiflet; kıkırdak payı aynı kalır (v: köşe, renk 6–8. sayılar) */
const kikPay=v=>Math.abs((v[7]-GOLGE_RENK.g)/(1-GOLGE_RENK.g)-(v[6]-GOLGE_RENK.r*1.1)/(1-GOLGE_RENK.r*1.1))>.03?0:Math.max(0,GOLGE_RENK.b+(1-GOLGE_RENK.b)*(v[6]-GOLGE_RENK.r*1.1)/(1-GOLGE_RENK.r*1.1)-v[8]);
function golgeAcik(v,k){ const pay=kikPay(v); v[6]=1-(1-v[6])*k; v[7]=1-(1-v[7])*k; v[8]=1-(1-v[8]-pay)*k-pay; }
const kipAd=()=>HAFIF?'-h':'';
const GOLGE_ISIK=`{ vec3 aR=pow(vec3(ao_),vec3(.92,1.06,1.16)); reflectedLight.indirectDiffuse*=aR; reflectedLight.indirectSpecular*=ao_*ao_; float dk=mix(1.,ao_,.45); reflectedLight.directDiffuse*=dk; reflectedLight.directSpecular*=smoothstep(.15,.8,ao_); if(vKes>.5){ reflectedLight.indirectSpecular*=.15; reflectedLight.directSpecular*=.4; reflectedLight.indirectDiffuse*=.82; } }`;
/* veri/eklem-yuzu.js: köşe başına 0–15 kıkırdak payı, uzunluk kodlu */
function eklemAc(b64,ac){ const b=ac(b64), o=[]; for(let i=0;i<b.length;){ const v=b[i]>>4; let n=(b[i++]&15)+1; if(n===16){ let e; do{ e=b[i++]; n+=e; }while(e===255); } while(n--) o.push(v); } return o; }
/* üç eksenden örnekleme: x,y,z düzlemleri yüzey normaline göre karışır; g eğim */
const UC=`uniform sampler2D uKem;uniform mat3 normalMatrix;uniform vec3 uBone;
vec4 uc3(vec3 p,vec3 w,out vec3 g){ vec4 x=texture2D(uKem,p.zy),y=texture2D(uKem,p.xz+.37),z=texture2D(uKem,p.xy+.71); vec2 a=x.xy-.5,b=y.xy-.5,c=z.xy-.5; g=vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z; return x*w.x+y*w.y+z*w.z; }
`;
