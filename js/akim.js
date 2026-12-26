/* Akım ve ileti canlandırması: damarda ilerleyen basınç dalgası (şişme) ve kan akışı, sinirde ilerleyen ileti kıvılcımı. ŞEMATİKTİR: hız, dalga boyu ve şişme gösterim içindir.
   Yön ve uzaklık veri/akim-yol.js'ten gelir (üretici araclar/akim/uret.js): x = kalpten ya da omurilikten uzaklık, mm. Atardamar x artarken, toplardamar x azalırken akar;
   motor ileti x artarken, duyu iletisi x azalırken ilerler. Kapalıyken hiçbir malzeme değişmez ve kare çizilmez. */
'use strict';
const AKIM=(()=>{
  const YOL=window.AKIM_YOL||{}, KAT={arter:'damar',ven:'damar',sinir:'sinir'}, DB=60, SB=90;   // DB, SB: iki dalga ve iki kıvılcım arası, mm
  const HIZ={yavas:.45,normal:1,hizli:1.8}, V={arter:60,ven:36,sinir:125};   // mm/sn (1×): atardamarda saniyede bir dalga; kıvılcım bir noktadan saniyede üçten az geçer (ışığa duyarlılık)
  /* şişme payı yarıçapa oranla: [dalgalar arasında, tepede]. Tepe, damarın çizilmiş kalınlığıdır; dalga arası ondan incedir. Komşu ven ve sinirler artere değecek kadar yakın çizildiği için damar hiç kalınlaşmaz, böylece komşusuna girmez */
  const SIS={arter:[-.38,0],ven:[-.30,0]};
  const RENK={arter:[0x7d0a08,0xff2f1f],ven:[0x0a1246,0x223699],motor:0x49e6ff,duyu:0xff5fe0,otonom:0x7dff8c};
  const u={faz:{value:new THREE.Vector4(0,0,0,0)}}, renk=h=>({value:hx(h)});   // faz: atardamar, toplardamar, sinir (mm, dalga boyuna göre kalan), titreşim saati
  let acik=false, oynar=false, hiz='normal', say=-1, son=0, birikim=0, yukSay=0, yavas=0; const M=new Map(), Z=new Map();   // M: ağ → {h: ışıma}; Z: değiştirilen malzeme → özgün gölgelendiricisi
  try{ const o=JSON.parse(localStorage.getItem('akim'))||{}; acik=!!o.acik; if(HIZ[o.hiz]) hiz=o.hiz; }catch(e){}
  const yaz=()=>{ try{ localStorage.setItem('akim',JSON.stringify({acik,hiz})); }catch(e){} };

  /* ---------- köşe bilgisi: x uzaklık, y yarıçap, z motor payı, w duyu payı (otonomda ikisi de -1) ---------- */
  const PAY={K:[1,1],M:[1,0],D:[0,1],O:[-1,-1],Y:[0,0],A:[0,0]}, kullanilan=new WeakMap();
  function oznitelik(m){
    const g=m.geometry, P=g.attributes.position, F=g.attributes.lif; if(g.attributes.akim) return; let A=kullanilan.get(P); if(A) return g.setAttribute('akim',A);
    const n=P.count, d=new Float32Array(n*4), uz=m.userData, ses=[]; let w=1; while(w<n&&F.getX(w)>1e-6) w++;   // w: bir halkadaki köşe sayısı
    let b=0; for(let i=w;i<=n;i+=w) if(i>=n||F.getY(i)<F.getY(i-w)-1e-3){ ses.push([b,Math.min(i,n)]); b=i; }   // tek ağda birden çok yol
    ses.forEach(([b,s])=>{ let L=0; for(let i=b;i<s;i+=w) L=Math.max(L,F.getY(i)); const kapak=KAT[uz.katman]==='damar'?rSon(b,s):0; L-=kapak;
      const l=YOL[uz.k+'|'+uz.side+'|'+L.toFixed(1)]||YOL[uz.k+'|'+uz.side+'|'+(L-.05).toFixed(1)]||YOL[uz.k+'|'+uz.side+'|'+(L+.05).toFixed(1)]||[], x=P.getX(b)*1000,y=P.getY(b)*1000,z=P.getZ(b)*1000;
      const v=l.slice().sort((p,q)=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)-Math.hypot(q[0]-x,q[1]-y,q[2]-z))[0]; if(!v) AKIM.eksik.push([uz.k,uz.side,uz.bolumAd||'',+L.toFixed(2)]);
      const [, , , a,c,t,kes,t2]=v||[0,0,0,uz.katman==='ven'?-1:0,uz.katman==='ven'?0:-1,'K'], ab=a<0?1e9:a, cb=c<0?1e9:c;
      for(let i=b;i<s;i+=w){ let r=0; for(let j=0;j<w;j++) r=Math.max(r,F.getX(i+j)/6.283); const yy=F.getY(i), q=t==='O'?Math.abs(yy-kes):t==='A'?ab:Math.min(ab+yy,cb+L-yy), p=PAY[t2&&t!=='O'&&yy>kes?t2:t]||PAY.K; for(let j=0;j<w;j++) d.set([q,r,p[0],p[1]],(i+j)*4); } });
    A=new THREE.BufferAttribute(d,4); kullanilan.set(P,A); g.setAttribute('akim',A);
    /* damar ucundaki yuvarlak kapak yolun boyuna katılmaz */
    function rSon(b,s){ return -Math.min(0,F.getY(b))*rOran(b,s); }
    function rOran(b,s){ const r=i=>{ let e=0; for(let j=0;j<w;j++) e=Math.max(e,F.getX(i+j)); return e; }; return r(s-w)/(r(b)||1); }
  }

  /* ---------- gölgelendirici ---------- */
  const ortakV='attribute vec4 akim;varying vec4 vAk;uniform vec4 uFaz;\n', ortakF='varying vec4 vAk;uniform vec4 uFaz;\n';
  /* t: dalganın o noktadan geçişinden beri geçen pay (0–1). Atardamar: hızlı yükseliş, yavaş iniş ve küçük ikinci tepe; toplardamar: yumuşak dalga */
  const DALGA={arter:`float akT(float x){ return fract((uFaz.x-x)/${DB}.); }\nfloat akD(float x){ float t=akT(x); return smoothstep(0.,.17,t)*pow(1.-t,2.8)*1.6+.09*exp(-pow((t-.55)/.07,2.)); }\n`,
    ven:`float akT(float x){ return fract((uFaz.y+x)/${DB}.); }\nfloat akD(float x){ float c=.5-.5*cos(6.28319*akT(x)); return c*c; }\n`};
  function damarShader(kat){ const [a0,a1]=SIS[kat], yon=kat==='arter'?'-uFaz.x':'uFaz.y'; return function(sh){
    dokuShader.call(this,sh); sh.uniforms.uFaz=u.faz; sh.uniforms.uK0=renk(RENK[kat][0]); sh.uniforms.uK1=renk(RENK[kat][1]); const f=(a0).toFixed(3), g=(a1-a0).toFixed(3);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+ortakV+DALGA[kat]).replace('#include <begin_vertex>',`#include <begin_vertex>\nvAk=akim; transformed+=normalize(normal)*akim.y*.001*(${f}+${g}*akD(akim.x));`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+ortakF+DALGA[kat]+'uniform vec3 uK0,uK1;')
     .replace('float roughnessFactor=pz;',`float akd=akD(vAk.x); { vec2 q=vec2(vLif.x*.05+.13,(vAk.x+(${yon}))/${DB}.); float n1=texture2D(uLif,q).z${HAFIF?'':', n2=texture2D(uLif,q*vec2(2.,2.)+.37).y'}; diffuseColor.rgb=mix(uK0,uK1,clamp(akd*.86+(n1-.5)*.42${HAFIF?'':'+(n2-.5)*.3'}+.10,0.,1.))*vColor; } egm*=.18; float roughnessFactor=.30;`)
     .replace('#include <emissivemap_fragment>',`{ float ds=dFdx(vAk.x)*dFdx(vLif.y)+dFdy(vAk.x)*dFdy(vLif.y); float eg=(akD(vAk.x+1.)-akD(vAk.x-1.))*.5*${g}*vAk.y*2.2; normal=normalize(normal-lT_*eg*(ds<0.?-1.:1.)); }\n#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uK1*akd*${kat==='arter'?'.16':'.13'};`); }; }
  /* kıvılcım: başı parlak, kuyruğu sönen bir ışık; motor tek uzun kuyruklu, duyu çift ve kısa */
  const KIV=`float akM(float x){ float p=mod(x-uFaz.z,${SB}.)-${(SB/2).toFixed(1)}; return p>0.?exp(-p*p/5.):exp(p/13.); }
float akS(float x){ float p=${(SB/2).toFixed(1)}-mod(x+uFaz.z+${(SB/4).toFixed(1)},${SB}.); return exp(-p*p/10.)+.85*exp(-(p+10.)*(p+10.)/9.); }
vec2 akG(vec4 k){ return vec2(akM(k.x)*abs(k.z),akS(k.x)*max(k.w,0.)); }\n`;
  const RU='uniform vec3 uM,uD,uO;\nvec3 akR(vec4 k,vec2 g){ return (k.z<0.?uO:uM)*g.x+uD*g.y; }\n', renkler=o=>{ o.uM=renk(RENK.motor); o.uD=renk(RENK.duyu); o.uO=renk(RENK.otonom); };
  function sinirShader(sh){
    dokuShader.call(this,sh); sh.uniforms.uFaz=u.faz; renkler(sh.uniforms);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+ortakV+(HAFIF?KIV:'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvAk=akim;'+(HAFIF?' { vec2 g=akG(akim); transformed+=normalize(normal)*.001*min(1.,g.x+g.y)*clamp(akim.y*.8,.5,1.3); }':''));   // hafif kipte ışıma yoktur, kıvılcımın yeri sinirin kendisinde kalınlaşır
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+ortakF+KIV+RU)
     .replace('float roughnessFactor=pz;','vec2 akg=akG(vAk); diffuseColor.rgb*=.62*(1.-.85*min(1.,akg.x+akg.y)); float roughnessFactor=pz;')
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { float ti=floor(uFaz.w*14.), a=vLif.x/max(vAk.y*6.283,.01), z1=.5+.30*sin(vAk.x*.38+ti*2.1)+.10*sin(vAk.x*1.3-ti*1.3), f1=abs(fract(a-z1+.5)-.5)${HAFIF?'':', z2=.1+.26*sin(vAk.x*.47-ti*1.7)+.10*sin(vAk.x*1.6+ti), f2=abs(fract(a-z2+.5)-.5)'}; float tel=exp(-f1*f1*190.)${HAFIF?'':'+exp(-f2*f2*260.)'};
        ${HAFIF?'float ke=min(1.,akg.x+akg.y); diffuseColor.rgb*=1.-ke; totalEmissiveRadiance*=1.-ke; totalEmissiveRadiance+=akR(vAk,akg)*(.62+.22*tel);':'totalEmissiveRadiance+=akR(vAk,akg)*(.50+.45*tel)+vec3(1.)*pow(min(1.,max(akg.x,akg.y)),4.)*(.05+.55*tel);'} }`); }
  /* sinirin çevresindeki ışıma ve kısa şimşek dalları; hafif kipte çizilmez. Saydam tuval: renk alfa ile önceden çarpılıdır */
  let isima=null; const isimaMat=()=>isima||(isima=(()=>{ const o={uFaz:u.faz}; renkler(o); return new THREE.ShaderMaterial({uniforms:o,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'attribute vec3 lif;\n'+ortakV+KIV+`varying float vA;varying vec3 vN,vG;void main(){ vAk=akim; vec2 g=akG(akim); float e=min(1.,g.x+g.y); vA=lif.x/max(akim.y*6.283,.01); vec3 p=position+normalize(normal)*(e>.04?.0005+.0011*e*clamp(akim.y*1.7,.9,2.8):-.0002); vec4 m=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vG=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader:ortakF+KIV+RU+`varying float vA;varying vec3 vN,vG;void main(){ vec2 g=akG(vAk); float e=min(1.,g.x+g.y); if(e<.05) discard; float c=abs(dot(normalize(vN),normalize(vG))), ti=floor(uFaz.w*14.);
      float z=.5+.30*sin(vAk.x*.33+ti*2.7)+.09*sin(vAk.x*1.5-ti*1.9), f=abs(fract(vA-z+.5)-.5), t=exp(-f*f*420.)*step(.35,fract(sin(ti*12.9+floor(vAk.x/7.))*437.)); vec3 r=akR(vAk,g)/max(g.x+g.y,.001); float a=clamp(e*(c*c*c*.62+t*.8*smoothstep(0.,.35,c)),0.,.92); r=mix(r,vec3(1.),t*.6); gl_FragColor=vec4(pow(min(r,vec3(1.)),vec3(1./2.2))*a,a); }`}); })());

  /* ---------- açma ve kapama: yalnız malzemenin gölgelendiricisi değişir ---------- */
  function kur(){ say=SOFT.length; SOFT.forEach(m=>{ const kat=m.userData.katman; if(!KAT[kat]||!m.userData.model||M.has(m)) return; oznitelik(m); const e={h:null}; M.set(m,e);
      if(kat==='sinir'){ const h=e.h=new THREE.Mesh(m.geometry,isimaMat()); h.raycast=()=>{}; h.renderOrder=4; h.castShadow=false; h.frustumCulled=m.frustumCulled; m.add(h); } }); malzeme(); isimaEsle(); }
  /* malzemeler ağlar arasında ortaktır (ortakMat, js/doku.js); katman ya da seçim değişince ağ başka malzemeye geçebilir */
  function malzeme(){ M.forEach((e,m)=>{ const mt=m.material, kat=m.userData.katman; if(Z.has(mt)) return; Z.set(mt,{o:mt.onBeforeCompile,k:mt.customProgramCacheKey}); mt.onBeforeCompile=KAT[kat]==='damar'?SH[kat]:sinirShader; mt.customProgramCacheKey=()=>'akim-'+kat+kipAd(); mt.needsUpdate=true; }); }
  function sok(){ M.forEach((e,m)=>{ if(e.h) m.remove(e.h); }); M.clear(); Z.forEach((e,mt)=>{ mt.onBeforeCompile=e.o; mt.customProgramCacheKey=e.k; mt.needsUpdate=true; }); Z.clear(); say=-1; }
  let hafifti=null; function isimaEsle(){ hafifti=HAFIF; M.forEach(e=>{ if(e.h) e.h.visible=!HAFIF; }); }
  const SH={arter:damarShader('arter'),ven:damarShader('ven')};
  const gorunen=()=>{ const s=new Set(); M.forEach((e,m)=>{ if(m.visible&&m.material.opacity>.05) s.add(m.userData.katman); }); return s; };

  /* ---------- zaman: yalnız açık ve oynarken, görünür bir damar ya da sinir varsa çizilir ---------- */
  function ilerlet(dt){ const f=u.faz.value, h=HIZ[hiz]*dt; f.x=(f.x+V.arter*h)%DB; f.y=(f.y+V.ven*h)%DB; f.z=(f.z+V.sinir*h)%SB; f.w=(f.w+h)%1000; }
  let donen=0; const basla=()=>{ if(!donen){ son=performance.now(); donen=requestAnimationFrame(don); } };
  function don(t){
    donen=0; if(!acik) return; donen=requestAnimationFrame(don); if(SOFT.length!==say){ kur(); lejantEsle(); ciz(); } if(hafifti!==HAFIF) isimaEsle();
    const d=Math.min(.1,(t-son)/1000); son=t; if(!oynar||document.hidden){ birikim=0; return; }
    birikim+=d; yavas=yavas*.9+d*.1; const ara=HAFIF||yavas>.045?1/15:1/30; if(birikim<ara-.004) return;   // yavaş cihazda saniyede 15 kare
    if(!(++yukSay%8)) lejantEsle(); if(!varMi){ birikim=0; return; } ilerlet(birikim); birikim=0; if(kirli<1) kirli=1; }
  let varMi=false;

  /* ---------- düğmeler ve açıklama ---------- */
  const im=h=>{ const i=el('i'); i.style.background='#'+h.toString(16).padStart(6,'0'); return i; };
  const SATIR=[['arter',RENK.arter[1],'Atardamar: kalpten uca'],['ven',RENK.ven[1],'Toplardamar: uçtan kalbe'],['motor',RENK.motor,'Motor ileti: omurilikten kasa'],['duyu',RENK.duyu,'Duyu iletisi: uçtan omuriliğe'],['otonom',RENK.otonom,'Otonom ileti: T1–L2’den yukarı ve aşağı']];
  const lej=el('div'); lej.id='akimK'; lej.hidden=true; lej.setAttribute('role','group'); lej.setAttribute('aria-label','Akım ve ileti');
  const lb=el('div','ak-b'), dur=el('button','dg k'), hz=el('button','dg k'), kap=el('button','dg k','Kapat'), ren=el('button','dg k ak-r','Renkler'), ll=el('ul'), not_=el('p'); [dur,hz,ren,kap].forEach(b=>b.type='button'); lb.append(dur,hz,ren,kap); ren.setAttribute('aria-expanded','false'); ren.onclick=()=>ren.setAttribute('aria-expanded',lej.classList.toggle('ac')); lej.append(lb,ll,not_); $('sahne').append(lej);
  /* yalnız motor çizilen, ama eklem ya da periost duyusu taşıyabilen dallar: görününce not çıkar */
  const EKSIK_LIF=new Set(['sn-plantar-lateral|İlk dal (Baxter)','sn-supraskapular|Supraspinatus dalı','sn-supraskapular|İnfraspinatus dalı']), SEMATIK_='Şematik: hız ve şişme abartılıdır.';
  const AD={yavas:'Yavaş',normal:'Normal',hizli:'Hızlı'}; dur.onclick=()=>oynat(!oynar); hz.onclick=()=>hizKoy({yavas:'normal',normal:'hizli',hizli:'yavas'}[hiz]); kap.onclick=()=>koy(false);
  const kutu=el('fieldset'); { kutu.append(el('legend','','Akım ve ileti')); const l=el('label','anah'), c=el('input'); c.type='checkbox'; c.id='akimAc'; l.append(c,el('span','','Damarda akımı, sinirde iletiyi canlandır')); c.onchange=()=>koy(c.checked); const p=el('p','acik'); kutu.append(l,p); const f=kat.querySelectorAll('fieldset')[1]; f.after(kutu); }
  let sonL=''; function lejantEsle(){
    const s=acik?gorunen():new Set(); varMi=s.size>0; const t=new Set(s); if(t.delete('sinir')) M.forEach((e,m)=>{ if(m.visible&&m.userData.katman==='sinir') turler(m).forEach(x=>t.add(x)); });
    let ek=false; M.forEach((e,m)=>{ if(m.visible&&EKSIK_LIF.has(m.userData.k+'|'+(m.userData.bolumAd||''))) ek=true; }); const k=[acik,oynar,hiz,ek,...t].join(); if(k===sonL) return; sonL=k; lej.hidden=!acik||!varMi;  dur.textContent=oynar?'Durdur':'Oynat'; hz.textContent='Hız: '+AD[hiz].toLocaleLowerCase('tr'); hz.setAttribute('aria-label','Hız: '+AD[hiz]+'. Değiştir');
    not_.textContent=SEMATIK_+(ek?' Yalnız motor görünen dallarda eklem ve periost duyu lifleri gösterilmez.':''); ll.textContent=''; SATIR.filter(x=>t.has(x[0])).forEach(([,h,ad])=>{ const li=el('li'); li.append(im(h),ad); ll.append(li); });
    window.akimAlt=lej.hidden||dar()?0:lej.offsetTop+lej.offsetHeight+8; $('akimAc').checked=acik; kutu.querySelector('p').textContent=!acik?'Akımın yönünü ve sinirde motor ile duyu iletisini gösterir. Şematiktir.':varMi?'Hız, dalga boyu ve şişme gösterim içindir; gerçek değer değildir.':'Görmek için Sinirler, Atardamarlar ya da Toplardamarlar katmanını açın.'; }
  const turler=m=>{ const e=M.get(m); if(e.t) return e.t; const A=m.geometry.attributes.akim, t=new Set(); for(let i=0;i<A.count;i+=4){ const z=A.getZ(i), w=A.getW(i); if(z<0) t.add('otonom'); else { if(z>0) t.add('motor'); if(w>0) t.add('duyu'); } } return e.t=[...t]; };
  function oynat(a){ oynar=a; son=performance.now(); lejantEsle(); if(a) basla(); }
  function hizKoy(h){ hiz=h; yaz(); lejantEsle(); }
  function koy(a,sessiz){ if(!webgl) return; acik=a; boruSik(); if(!sessiz) yaz(); if(a){ kur(); oynar=!reduce; basla(); } else { oynar=false; sok(); } lejantEsle(); ciz(); }   // hareket azaltma açıksa durgun açılır, Oynat düğmesi yine çalışır
  { const al=applyLayers; applyLayers=function(){ al(); if(acik){ if(SOFT.length!==say) kur(); else malzeme(); lejantEsle(); } }; }
  { const yc=yapiCiz, dugme=()=>{ const k=D.yapi&&SID[D.yapi]&&KAT[SID[D.yapi].katman], h=k&&govde.querySelector('.bas'); if(!h) return; const b=el('button','dg k ak-ac',k==='damar'?'Akımı göster':'İletiyi göster'); b.type='button'; b.onclick=()=>{ if(!acik) koy(true); oynat(true); }; h.after(b); }; yapiCiz=function(){ yc(); dugme(); }; if(D.sayfa==='yapi') dugme(); }
  if(acik){ const b=setInterval(()=>{ if(typeof hazirMi==='undefined'||!hazirMi||yumusakSuren) return; clearInterval(b); koy(true,true); },300); }
  return {koy,oynat,hizKoy,ilerlet,eksik:[],u,M,SIS,DALGA,get acik(){ return acik; },get oynar(){ return oynar; }};
})();
