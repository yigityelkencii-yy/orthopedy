/* Sahne etiketleri, fare, dokunma ve klavye, telefondaki alt panel. */
'use strict';
/* ---------- sahne etiketleri: anatomi levhası gibi kılavuz çizgili ---------- */
const etEl=$('etiketler'), okEl=$('oklar'); let ET=[];
function etiketKur(){
  etEl.textContent=''; okEl.textContent=''; ET=[]; if(D.sayfa==='dizin') return;
  const ek=(k,ad,n,href,capa,kol,on)=>{ const a=typeof href==='string'?bag(href,'et'+(on?' on':'')):href?el('button','et ev'+(on?' on':'')):el('span','et ev sabit'); if(href&&typeof href!=='string'){ a.type='button'; a.onclick=href; } a.append(el('span','',ad)); if(n) a.append(el('i','',n)); if(on) a.setAttribute('aria-current','true'); const p=document.createElementNS('http://www.w3.org/2000/svg','path'), c=document.createElementNS('http://www.w3.org/2000/svg','circle'); c.setAttribute('r',2.6); if(on){ p.classList.add('on'); c.classList.add('on'); } okEl.append(p,c); a.onmouseenter=a.onfocus=()=>setHover(k,null); a.onmouseleave=a.onblur=()=>setHover(null,null); etEl.append(a); ET.push({k,a,p,c,capa,kol,y:null}); };
  if(D.sayfa==='lh'){ if(LH.active&&!LH.normal) A.lh[LH.type].evreler.forEach(e=>{ if(e.no>LH.stage) return; ek('lh'+e.no,e.no+'. '+(e.alt.find(x=>x.id===LH.alts[e.no])||e.alt[0]).ad,null,()=>{ LH.play=false; lhGo(e.no); },()=>LH.capa(e.no),null,e.no===LH.stage); }); ciz(); return; }
  if(TK.acik&&(D.sayfa==='kayit'||ekSayfa().etiketli&&ekSayfa().etiketli())){ TK.etiket.forEach((e,i)=>ek('tk'+i,e.ad,null,null,e.capa)); ciz(); return; }
  if(D.sayfa==='ev'){ BOLGELER.forEach(b=>b.capa&&ek('@'+b.id,b.ad,b.sayi,BLG(b.id),b.capa,b.kol)); const a=bag(BLG('genel'),'et genel'); a.append(el('span','','Bölgeye özgü olmayanlar'),el('i','',BOLGE.genel.sayi)); etEl.append(a); }
  else { const b=BOLGE[D.bolge]; if(!b||b.id==='genel') return; const S=D.yapi&&SID[D.yapi]; const l=S?b.yumusak.filter(k=>!['kompleks','tabaka'].includes(SID[k].katman)&&(k===D.yapi||SID[k].ust===S.ust&&!modelYapi(k)&&!modelYapi(D.yapi)||(S.katman==='kompleks'||S.katman==='tabaka')&&anc(k).includes(D.yapi))):D.yapi?SAHNE_B[SAHNE_OF[D.yapi]]:b.k; if(S&&S.katman==='sinir') (byRegion[D.yapi]||[]).filter(m=>m.userData.side===(D.taraf==='L'?'L':'R')&&/kökü$|trunkus$|kord$|dalı?$/.test(m.userData.bolumAd||'')).forEach(m=>ek('b'+m.id,m.userData.bolumAd,null,null,()=>m.userData.orta.clone().add(rootBase))); if(S&&damarMi(D.yapi)){ const g=new Map(); (byRegion[D.yapi]||[]).filter(m=>m.userData.side===(D.taraf==='L'?'L':'R')).forEach(m=>m.userData.bolumAd===S.name_original||g.has(m.userData.bolumAd)||g.set(m.userData.bolumAd,m)); if(g.size<10) g.forEach((m,ad)=>ek('b'+m.id,ad,null,null,()=>m.userData.orta.clone().add(rootBase))); } l.filter(k=>k!=='sn-pleksus').forEach(k=>ek(k,RINFO[k].name.replace(/ \((ön|yüzeyel|derin|konoid|kalk)[^)]*\)/,''),null,YAPI(k),k,null,k===D.yapi)); }
  ciz();
}
const _v=new THREE.Vector3(); const capaOn={};
function capaNokta(k,side){ const key=k+side+COCUK.bicim; if(!capaOn[key]){ const ms=taraflilar(k,side); if(!ms.length) return null; capaOn[key]=kutu(ms).getCenter(new THREE.Vector3()); if(k==='pelvis'){ const b=kutu([ms[0]]); capaOn[key].set(b.min.x*.35+b.max.x*.65*(ms[0].userData.side==='L'?1:.4),b.max.y-.035,capaOn[key].z); if(ms[0].userData.side==='R') capaOn[key].x=b.min.x*.7+b.max.x*.3; } } return capaOn[key]; }
/* kılavuz ucu kemiğin arkasında mı: öyleyse çizgi kesikli gösterilir */
const _isin=new THREE.Raycaster();
function ortulu(p){ const o=camera.position, d=p.clone().sub(o), u=d.length(); _isin.set(o,d.normalize()); _isin.near=0; _isin.far=u-.004; return _isin.intersectObjects([...LH.frags.map(f=>f.mesh),...LH.foot],false).length>0; }
const izd=p=>{ _v.copy(p).project(camera); return [(_v.x*.5+.5)*W,(-_v.y*.5+.5)*H,_v.z]; };
function etiketCiz(){
  okEl.classList.toggle('kirik',!!fx); if(!ET.length||dar()||kur||D.sayfa==='ev'&&alcak()){ okEl.style.visibility='hidden'; etEl.classList.toggle('bekle',!!kur); return; } okEl.style.visibility=''; etEl.classList.remove('bekle');
  const cx=bos.w/2, ev=D.sayfa==='ev', side=D.taraf==='L'?'L':'R'; const sl=[],sg=[];
  ET.forEach(e=>{ if(!e.w){ e.w=e.a.offsetWidth; e.h=e.a.offsetHeight; } let P; if(ev){ const r=capaNokta(e.capa,'R'), l=capaNokta(e.capa,'L'); if(!r) return; const a=izd(r), b=izd(l||r); P=(e.kol==='sol')===(a[0]<=b[0])?a:b; } else { const c=typeof e.capa==='function'?e.capa():capaNokta(e.capa,side); if(!c) return; P=izd(c); } e.P=P; e.gz=P[2]>1||P[0]<-200||P[0]>bos.w+(ev?200:-4)||P[1]<-200||P[1]>H+200; });
  const gor=ET.filter(e=>e.P&&!e.gz); if(ev) gor.forEach(e=>(e.kol==='sol'?sl:sg).push(e)); else { const s=[...gor].sort((a,b)=>a.P[0]-b.P[0]), yarim=Math.ceil(s.length/2); s.forEach((e,i)=>(i<yarim?sl:sg).push(e)); }
  const acik=ev?Math.min(bos.w/2-24,H*.33+150):bos.w/2-20; let oynar=false; const simdi=performance.now(), gec=simdi-(etiketCiz.t||0), yak=1-Math.exp(-(gec>500?16:gec)/75); etiketCiz.t=simdi;
  if(D.sayfa==='lh'&&!camTween&&etiketCiz.kam!==camera.position.x+camera.position.y+LH.stage){ etiketCiz.kam=camera.position.x+camera.position.y+LH.stage; gor.forEach(e=>e.arka=ortulu(e.capa())); }
  const en=l=>Math.max(0,...l.map(e=>e.w)), sigmaz=!ev&&en(sl)+en(sg)+24>bos.w;   // iki sütun dar sahnede üst üste binerse yalnız seçili yapının adı kalır
  [[sl,-1],[sg,1]].forEach(([l,yon])=>{ const ust=Math.max(ev&&l.length>8?30:64,yon<0&&window.akimAlt||0), alt=H-(ev?64:36), ar=ev?Math.max(2,Math.min(l.length>8?6:16,(alt+15-ust-l.reduce((n,e)=>n+e.h,0))/(l.length-1||1))):8; l.sort((a,b)=>a.P[1]-b.P[1]); let y=ust; l.forEach(e=>{ e.ty=Math.max(y+e.h/2,Math.min(alt,e.P[1])); y=e.ty+e.h/2+ar; }); let m=alt+15; for(let i=l.length-1;i>=0;i--){ if(l[i].ty>m-l[i].h/2) l[i].ty=m-l[i].h/2; m=l[i].ty-l[i].h/2-ar; }
    l.forEach(e=>{ if(e.y==null||reduce) e.y=e.ty; else { const d=e.ty-e.y; if(Math.abs(d)>.4){ e.y+=d*yak; oynar=true; } else e.y=e.ty; } const x=yon<0?cx-acik:cx+acik-e.w, ix=yon<0?x+e.w+6:x-6; e.a.style.transform=`translate(${x.toFixed(1)}px,${(e.y-e.h/2).toFixed(1)}px)`; const kx=ix+(yon<0?18:-18); e.p.setAttribute('d',`M${ix.toFixed(1)} ${e.y.toFixed(1)}H${kx.toFixed(1)}L${e.P[0].toFixed(1)} ${e.P[1].toFixed(1)}`); e.c.setAttribute('cx',e.P[0].toFixed(1)); e.c.setAttribute('cy',e.P[1].toFixed(1)); }); });
  ET.forEach(e=>{ e.p.classList.toggle('arka',!!e.arka); e.c.classList.toggle('arka',!!e.arka); const v=e.P&&!e.gz&&!(sigmaz&&!e.a.classList.contains('on'))?'':'hidden'; e.a.style.visibility=e.p.style.visibility=e.c.style.visibility=v; }); if(oynar) ciz();
}
function etiketVurgu(k){ const b=k&&k[0]!=='@'?'@'+BOLGE_OF[k]:k; ET.forEach(e=>{ const h=e.k===k||e.k===b; e.a.classList.toggle('vur',h); e.p.classList.toggle('vur',h); e.c.classList.toggle('vur',h); }); }
window.etiketCiz=etiketCiz; window.etiketVurgu=etiketVurgu;
function seritCiz(){ const s=$('serit'); s.textContent=''; if(D.sayfa==='ev') BOLGELER.forEach(b=>{ const a=bag(BLG(b.id),'cip',b.ad); a.append(el('i','',b.sayi)); s.append(a); }); }

/* ---------- fare / dokunma ---------- */
let bas=null, fare=null; const ipucuGizle=()=>document.body.classList.add('kullandi');
canvas.addEventListener('pointerdown',e=>{ bas={x:e.clientX,y:e.clientY}; camTween=null; menuKapat(); });
/* tuvalin dışında bırakılan ya da yarıda kesilen sürükleme de biter; yoksa yüzey inceltme ve üzerine gelme durur */
addEventListener('pointerup',e=>{ if(bas&&e.target!==canvas){ bas=null; ipucuGizle(); } },true); addEventListener('pointercancel',()=>{ bas=null; },true);
canvas.addEventListener('pointermove',e=>{ if(e.pointerType!=='touch') fare=e; });
canvas.addEventListener('pointerleave',()=>{ fare=null; setHover(null,null); $('tip').hidden=true; });
canvas.addEventListener('wheel',ipucuGizle,{passive:true});
canvas.addEventListener('pointerup',e=>{
  if(!bas) return; const m=Math.hypot(e.clientX-bas.x,e.clientY-bas.y); bas=null; if(m>6){ ipucuGizle(); return; } if(e.button!==0||!hazirMi||LH.active||ekSayfa().kilit) return;
  const h=pick(e); if(!h||h.object.userData.ctx) return; ipucuGizle(); $('tip').hidden=true; const o=h.object, u=o.userData, off=camera.position.clone().sub(controls.target);
  D.taraf=u.side==='M'?'R':u.side; D.etiket=u.label; D.kirik=null; D.tiklama=true; hover={k:null,side:null};
  const wp=h.point.clone(), yakin=Math.min(off.length(),Math.max(.42,(o.geometry.attributes.position.kure||o.geometry.boundingSphere).radius*(dar()?7.5:5.2)));
  if(u.soft||u.cocuk){ D.tiklama=false; D.etiket=null; git(YAPI(u.k)); if(u.cocuk) note(u.label+'.'); return; }
  audioReady(); git(YAPI(u.k)); if(D.sayfa!=='yapi') return;
  const b=kutu([o]).getCenter(new THREE.Vector3()).lerp(wp,.45); flyTo(b,b.clone().addScaledVector(off.normalize(),yakin)); startStrike(o,root.worldToLocal(wp),off,yakin);
});
/* klavye: oklar döndürür, artı ve eksi yaklaştırır */
canvas.tabIndex=0;
canvas.addEventListener('keydown',e=>{
  const [x,y,z]={ArrowLeft:[-1,0,0],ArrowRight:[1,0,0],ArrowUp:[0,-1,0],ArrowDown:[0,1,0],'+':[0,0,-1],'=':[0,0,-1],'-':[0,0,1]}[e.key]||[]; if(x==null||!hazirMi||e.ctrlKey||e.metaKey||e.altKey) return; e.preventDefault(); ipucuGizle();
  const t=(camTween?camTween.toT:controls.target).clone(), s=camTween?camTween.e.clone():new THREE.Spherical().setFromVector3(camera.position.clone().sub(t));
  s.theta+=x*.26; s.phi=Math.max(.05,Math.min(Math.PI-.05,s.phi+y*.26)); s.radius=Math.max(controls.minDistance,Math.min(controls.maxDistance,s.radius*(z?z>0?1.2:1/1.2:1))); flyTo(t,t.clone().add(new THREE.Vector3().setFromSpherical(s)),220,true);
});
function fareTik(){
  if(!fare||bas) return; const e=fare; fare=null; if(ekSayfa().kilit){ $('tip').hidden=true; canvas.style.cursor='grab'; return; } const h=pick(e), tip=$('tip');
  if(!h||h.object.userData.ctx||LH.active){ setHover(null,null); tip.hidden=true; canvas.style.cursor=h&&h.object.userData.ctx?'default':'grab'; return; }
  const u=h.object.userData; canvas.style.cursor='pointer'; setHover(D.sayfa==='ev'?u.k:u.k,u.side); tip.textContent=''; tip.append(el('b','',RINFO[u.k].name)); const s=[u.side==='M'||u.side[0]==='V'?'':SIDE[u.side],u.label!==RINFO[u.k].name?u.label:''].filter(Boolean).join(', '); if(s) tip.append(el('small','',s));
  tip.hidden=false; tip.style.left=Math.min(innerWidth-tip.offsetWidth-10,e.clientX+16)+'px'; tip.style.top=Math.min(innerHeight-tip.offsetHeight-10,e.clientY+18)+'px';
}

/* telefonda alt panel: yarım (%58) ↔ tam boy, tutamağa dokunarak ya da kaydırarak. Panel yalnız taşınır: metin her karede yeniden yerleşmez, model hesabı sürerken takılmaz */
const panelUst=()=>{ const d=document.body.dataset.sayfa; return d==='genis'||d==='acik'&&sayfa.dataset.boy==='tam'?0:d==='acik'?.42:null; };   // üst kenarın yeri, alanın payı; null: kapalı
let panelSon=panelUst(), panelAn=null, cek=null, cekSon=-1e9;
function panelBirak(){ sayfa.style.transition='none'; sayfa.style.height=sayfa.style.transform=''; void sayfa.offsetHeight; sayfa.style.transition=''; }
/* Yay: aşmadan yerleşir ve başlangıç hızını devralır (px, px/sn). Yarıda tutulunca o anki yer ve hız panelYay'dan okunur */
const YAY=2*Math.PI/.36;
const yayYer=(y,t)=>y.t1+(y.a+y.b*t)*Math.exp(-YAY*t), yayHiz=(y,t)=>(y.b-YAY*(y.a+y.b*t))*Math.exp(-YAY*t);
let panelYay=null;
const panelAni=()=>panelAn&&panelYay?Math.max(0,(panelAn.currentTime||0)/1000):0;
function panelSimdi(){ return panelAn&&panelYay?{y:yayYer(panelYay,panelAni()),v:yayHiz(panelYay,panelAni())}:null; }
const paneliKoy=y=>Object.assign(sayfa.style,{transition:'none',height:'100%',transform:`translateY(${y}px)`});
function panelGec(t0,t1,v,bitince){ // üst kenar t0'dan t1'e, px; v: bırakma hızı
  if(panelAn) panelAn.cancel(); paneliKoy(t1);
  const y={t1,a:t0-t1,b:0}; y.b=(v||0)+YAY*y.a; let s=.2; while(s<.9&&(Math.abs(yayYer(y,s)-t1)>.4||Math.abs(yayHiz(y,s))>12)) s+=.02;
  const n=Math.ceil(s*60), k=reduce?[{opacity:.35},{opacity:1}]:Array.from({length:n+1},(_,i)=>({transform:`translateY(${i===n?t1:yayYer(y,s*i/n)}px)`}));
  panelYay=reduce?{t1,a:0,b:0}:y; const a=panelAn=sayfa.animate(k,{duration:reduce?160:s*1000,easing:'linear'});
  a.onfinish=()=>{ if(panelAn!==a) return; panelAn=null; if(bitince) bitince(); else if(!cek) panelBirak(); };
}
{ const g=new MutationObserver(()=>{ const o=panelSon, y=panelSon=panelUst(), H=$('alan').clientHeight; if(o===y||o===null||!dar()) return;
    if(y!==null){ const s=panelSimdi(); return panelGec(s?s.y:o*H,y*H,s?s.v:0); }
    cek=null; if(panelAn){ panelAn.cancel(); panelAn=null; } if(sayfa.style.transform) panelBirak(); if(o===0){ sayfa.style.height='100%'; setTimeout(()=>{ if(!panelAn&&!cek) sayfa.style.height=''; },420); } });   // kapanırken boyu değişmeden iner
  g.observe(document.body,{attributes:true,attributeFilter:['data-sayfa']}); g.observe(sayfa,{attributes:true,attributeFilter:['data-boy']}); }
/* sınırın ötesinde panel giderek ağırlaşır */
const direnc=(d,H)=>d*H*.55/(H+.55*d);
sayfa.addEventListener('pointerdown',e=>{ if(!dar()||!e.isPrimary||document.body.dataset.sayfa!=='acik'||!e.target.closest('#tut,#sayfaUst')||e.target.closest('a,.kapat,#yasSec')) return;
  const H=$('alan').clientHeight, s=panelSimdi(); if(s){ panelAn.cancel(); panelAn=null; paneliKoy(s.y); }   // hareket eden panel dokunulduğu yerde durur
  cek={y:e.clientY,id:e.pointerId,ust:panelUst(),t0:s?s.y:panelUst()*H,t:s?s.y:panelUst()*H,H,basladi:false,tutuldu:!!s,iz:[[e.timeStamp,e.clientY]]}; });
sayfa.addEventListener('pointermove',e=>{ if(!cek||e.pointerId!==cek.id) return; if(!cek.basladi){ if(Math.abs(e.clientY-cek.y)<7) return; cek.basladi=true; cek.y=e.clientY-Math.sign(e.clientY-cek.y)*(cek.tutuldu?6:0); try{ sayfa.setPointerCapture(cek.id); }catch(h){} }
  cek.iz.push([e.timeStamp,e.clientY]); while(cek.iz.length>2&&e.timeStamp-cek.iz[0][0]>90) cek.iz.shift();
  const t=cek.t0+e.clientY-cek.y; cek.t=t<0?-direnc(-t,cek.H):Math.min(t,cek.H); paneliKoy(cek.t); });
/* parmağın hızı ileriye taşınır; panel varacağı yere en yakın durağa gider: tam, yarım ya da kapalı */
const cekBirak=e=>{ if(!cek||e.pointerId!==cek.id) return; const c=cek; cek=null; if(!c.basladi){ if(c.tutuldu) panelGec(c.t,c.ust*c.H); return; } cekSon=performance.now();
  const [a,b]=[c.iz[0],c.iz[c.iz.length-1]], v=e.type==='pointercancel'||e.timeStamp-b[0]>90||b[0]<=a[0]?0:Math.max(-4000,Math.min(4000,(b[1]-a[1])/(b[0]-a[0])*1000)), son=c.t+v*.3, Y=.42*c.H;
  if(son>(Y+c.H)/2&&c.t>=Y*.98) return panelGec(c.t,c.H,v,()=>git('#/'));   // yarımın altına çekilen panel kapanır; tam boydan tek savurma yalnız yarıma indirir
  const boy=son<Y/2?'tam':'yarim'; panelSon=boy==='tam'?0:.42; sayfa.dataset.boy=boy; panelGec(c.t,panelSon*c.H,v); };
addEventListener('pointerup',cekBirak); addEventListener('pointercancel',cekBirak);   // pencerede: panelin dışında bırakılırsa da biter
document.addEventListener('touchstart',()=>{},{passive:true});   // iOS Safari basılı görünümü (:active) yalnız dokunma dinleyicisi varsa gösterir
$('tut').onclick=()=>{ if(performance.now()-cekSon>350) sayfa.dataset.boy=sayfa.dataset.boy==='tam'?'yarim':'tam'; };
addEventListener('keydown',e=>{ if(document.querySelector('dialog[open]')) return; const yaz=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!/checkbox|radio|range/.test(e.target.type);
  if((e.key==='/'&&!yaz)||(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey))){ e.preventDefault(); q.focus(); q.select(); return; }
  if(e.key==='Escape'&&!yaz&&!document.querySelector('dialog[open]')){ /* açık pencerede Escape yalnız pencereyi kapatır */ if(acikKapat()) return; if(D.sayfa==='kayit') git(YAPI(D.yapi)); else if(D.sayfa==='yapi'&&!BOLGE[D.bolge].tek) git(BLG(D.bolge)); else if(D.sayfa!=='ev') git('#/'); } });
