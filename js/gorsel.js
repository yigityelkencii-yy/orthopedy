/* “Resmi indir”: açık 3B görünüm, sunumda kullanılmak üzere PNG olarak alınır.
   Ekran tuvalinin boyutu, kamerası ve görüş alanı değişmez: resim, kameranın bir kopyasıyla ekran boyundaki karolar hâlinde
   çizilip 2B tuvalde birleştirilir, sonunda ekran aynı kareyle yeniden çizilir. Hepsi tek işte olduğundan ara kareler görünmez. */
'use strict';
(()=>{
const ORAN={genis:{ad:'16:9 sunum',w:1920,h:1080},dort:{ad:'4:3',w:1920,h:1440},kare:{ad:'Kare',w:1600,h:1600}};
const ZEMIN={yesil:'Yeşil',beyaz:'Beyaz',saydam:'Saydam'};
/* lisans gereği her resimde yer alır; index.html menüsündeki künyenin kısasıdır (kıkırdak sınırları her görünümde Z-Anatomy'den gelir) */
const LISANS='Kemikler: BodyParts3D, © The Database Center for Life Science, CC BY-SA 2.1 JP. Kıkırdak, kas ve damarlar: Z-Anatomy, CC BY-SA 4.0. Modeller değiştirildi.', SEMATIK='Şematik gösterim, ölçüm değildir';
const sec_={oran:'genis',zemin:'yesil',ad:true}; let dlg=null, konu=null, mesgul=false;
const css=a=>getComputedStyle(document.documentElement).getPropertyValue(a).trim();
const yazi_=(k,p,g)=>`${k}${g?' semi-expanded':''} ${p}px "Iskelet Sans", system-ui, sans-serif`;

/* ---------- 3B katman ---------- */
/* ekranda panelden kalan boş alan (bos), künyenin üstünde kalan 'acik' yüksekliğe sığar; bakılan nokta o alanın ortasına gelir.
   Boş alanın alt ve üst kenarı zaten paydır, bu yüzden ölçek biraz büyük tutulur */
function sahneKatman(w,h,acik){
  kaliteKoy(0);
  const k=camera.clone(), o=Math.min(w/bos.w,acik*1.12/bos.h), bw=canvas.width, bh=canvas.height, X=W/2-w/o/2, Y=H/2-acik/2/o;
  const ss=Math.ceil(w*2/bw)*Math.ceil(h*2/bh)>16?1:2, q=1/(o*ss), tw=bw-bw%ss, th=bh-bh%ss; // çift örnek: kırık yüzeyinin ince dokusu pürüzlenmez
  const c=el('canvas'); c.width=w; c.height=h; const x=c.getContext('2d');
  try{ for(let j=0;j<h*ss;j+=th) for(let i=0;i<w*ss;i+=tw){ const sw=Math.min(tw,w*ss-i), sh=Math.min(th,h*ss-j);
    k.setViewOffset(W,H,X+i*q,Y+j*q,bw*q,bh*q); renderer.render(scene,k); x.drawImage(canvas,0,0,sw,sh,i/ss,j/ss,sw/ss,sh/ss); } }
  finally{ renderer.render(scene,camera); }
  k.setViewOffset(W,H,X,Y,w/o,h/o); return {c,x,o,izdus:p=>{ const v=p.project(k); return [(v.x*.5+.5)*w,(-v.y*.5+.5)*h,v.z]; }};
}

/* ---------- 2B katman ---------- */
function sar(x,m,en){ const l=[]; let s=''; m.split(' ').forEach(k=>{ const y=s?s+' '+k:k; if(s&&x.measureText(y).width>en){ l.push(s); s=k; } else s=y; }); l.push(s); return l; }
const RENK=()=>({yesil:{ana:'#fff',yan:css('--ortu-yazi'),cizgi:'#dff0ec',dis:'rgb(12 54 54/.5)',uc:'#fff',kenar:css('--ortu-derin'),plaka:'rgb(12 54 54/.82)',pyazi:'#fff'},
  beyaz:{ana:css('--yazi'),yan:css('--soluk'),cizgi:css('--soluk'),dis:'rgb(255 255 255/.85)',uc:css('--ortu-derin'),kenar:'#fff',plaka:css('--yuzey'),pyazi:css('--yazi')},
  /* saydam resmin konacağı zemin bilinmez: yazılar koyu plaka üstündedir */
  saydam:{ana:'#fff',yan:css('--ortu-yazi'),cizgi:css('--ortu-derin'),dis:'#fff',uc:css('--ortu-derin'),kenar:'#fff',plaka:css('--ortu-derin'),pyazi:'#fff',altPlaka:true}})[sec_.zemin];
function zeminCiz(x,w,h){
  if(sec_.zemin==='beyaz'){ x.fillStyle='#fff'; x.fillRect(0,0,w,h); }
  if(sec_.zemin!=='yesil') return; x.save(); x.translate(w/2,h*.44); x.scale(w*.62,h*.78); // css/atlas.css #sahne ile aynı geçiş
  const g=x.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,'#4f9790'); g.addColorStop(.46,css('--ortu')); g.addColorStop(1,'#1b5654'); x.fillStyle=g; x.fillRect(-2,-2,4,4); x.restore();
}
/* sol alttaki yazı bloğu: önce ölçülür, sonra çizilir */
function kunyeKur(x,w,h,u,t){
  const en=Math.min(w-96*u,1180*u), sat=[]; let p=40, bas;
  for(;;p-=4){ x.font=yazi_(700,p*u,1); bas=sar(x,t.bas,en); if(bas.length<3||p<=28) break; }
  bas.forEach(m=>sat.push({m,f:x.font,y:p*1.16*u,r:'ana'}));
  if(t.alt){ x.font=yazi_(600,26*u); sar(x,t.alt,en).forEach((m,i)=>sat.push({m,f:x.font,y:32*u,r:'ana',b:i?0:6*u})); }
  x.font=yazi_(450,20*u); sat.push({m:SEMATIK,f:x.font,y:26*u,r:'yan',b:10*u}); x.font=yazi_(450,17*u); sar(x,LISANS,en).forEach((m,i)=>sat.push({m,f:x.font,y:23*u,r:'yan',b:i?0:2*u}));
  let gen=0, boy=0; sat.forEach(s=>{ x.font=s.f; gen=Math.max(gen,x.measureText(s.m).width); boy+=s.y+(s.b||0); }); return {sat,gen,boy,x:48*u,y:h-40*u-boy};
}
function kunyeYaz(x,k,u,R){
  if(R.altPlaka){ x.fillStyle=R.plaka; kutuYol(x,k.x-20*u,k.y-14*u,k.gen+40*u,k.boy+28*u,12*u); x.fill(); }
  let y=k.y; x.textBaseline='alphabetic'; k.sat.forEach(s=>{ y+=(s.b||0)+s.y; x.font=s.f; x.fillStyle=R[s.r]; x.fillText(s.m,k.x,y-s.y*.24); });
}
function kutuYol(x,a,b,w,h,r){ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); }
/* parça adları: etiketCiz ile aynı düzen (iki sütun, kılavuz çizgisi), resmin kendi ölçüsünde */
function adlarYaz(x,w,h,u,R,{izdus,o},alt){
  const F=26*u, Y=F*1.24, px=13*u, py=9*u, ara=12*u, ust=48*u; x.font=yazi_(600,F);
  const l=TK.etiket.map(e=>{ const P=izdus(e.capa()), s=sar(x,e.ad,270*u); return {P,s,w:Math.max(...s.map(m=>x.measureText(m).width))+2*px,h:s.length*Y+2*py}; }).filter(e=>e.P[2]<1&&e.P[0]>0&&e.P[0]<w&&e.P[1]>0&&e.P[1]<alt).sort((a,b)=>a.P[0]-b.P[0]);
  const yarim=Math.ceil(l.length/2), acik=Math.min(w/2-48*u,Math.min(bos.w*o/2,w*.32)+210*u);
  [[l.slice(0,yarim),-1],[l.slice(yarim),1]].forEach(([g,yon])=>{ g.sort((a,b)=>a.P[1]-b.P[1]); let y=ust; g.forEach(e=>{ e.y=Math.max(y+e.h/2,Math.min(alt-e.h/2,e.P[1])); y=e.y+e.h/2+ara; });
    let m=alt; for(let i=g.length-1;i>=0;i--){ const e=g[i]; e.y=Math.min(e.y,m-e.h/2); m=e.y-e.h/2-ara; } g.forEach(e=>{ e.x=yon<0?w/2-acik:w/2+acik-e.w; e.ix=yon<0?e.x+e.w:e.x; e.kx=e.ix-yon*26*u; }); });
  x.lineJoin='round'; l.forEach(e=>{ yol_(e); x.strokeStyle=R.dis; x.lineWidth=5*u; x.stroke(); });
  l.forEach(e=>{ yol_(e); x.strokeStyle=R.cizgi; x.lineWidth=2*u; x.stroke(); x.beginPath(); x.arc(e.P[0],e.P[1],5.5*u,0,7); x.fillStyle=R.uc; x.fill(); x.strokeStyle=R.kenar; x.lineWidth=1.8*u; x.stroke(); });
  l.forEach(e=>{ x.fillStyle=R.plaka; kutuYol(x,e.x,e.y-e.h/2,e.w,e.h,9*u); x.fill(); x.fillStyle=R.pyazi; e.s.forEach((m,i)=>x.fillText(m,e.x+px,e.y-e.h/2+py+Y*(i+.78))); });
  function yol_(e){ x.beginPath(); x.moveTo(e.ix,e.y); x.lineTo(e.kx,e.y); x.lineTo(e.P[0],e.P[1]); }
}

/* ---------- resim ---------- */
const metinler=()=>{ const {kayit,K,kod,tip}=konu; return {bas:kayit.ad+': '+tipAdi(kod),alt:K.tip[kod].alt?tip.ad:'',dosya:[kayit.id,tipSlug(tipAdi(kod)),K.tip[kod].alt?tipSlug(tip.ad):''].filter(Boolean).join('-').slice(0,140)+'.png'}; };
/* taşıma, kamera ve solma bitene kadar bekle */
async function dursun(){ const t=performance.now(); while((camTween||strike||kur||kirli>0||fx&&(fx.dir<0||fx.p<1))&&performance.now()-t<5000) await new Promise(r=>requestAnimationFrame(r)); }
async function resimUret(){
  const acik=TK.acik, yer=location.hash, t=metinler(), {w,h}=ORAN[sec_.oran], u=Math.min(w,h)/1080, ad=sec_.ad&&TK.etiket.length, hepsi=t.bas+t.alt+SEMATIK+LISANS+TK.etiket.map(e=>e.ad).join('');
  await Promise.all([[700,1],[600],[450]].map(([k,g])=>document.fonts.load(yazi_(k,40,g),hepsi).catch(()=>{}))); await dursun();
  if(TK.acik!==acik||location.hash!==yer) throw new DOMException('görünüm değişti','AbortError'); // ad ile görüntü ayrı tiplerden olmasın
  if(!TK.acik||renderer.getContext().isContextLost()) throw new Error('3B görünüm kapalı');
  const c=el('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'), R=RENK(), k=kunyeKur(x,w,h,u,t), S=sahneKatman(w,h,k.y);
  zeminCiz(x,w,h);
  if(!R.altPlaka){ const a=k.y-110*u, b=k.y+34*u, g=S.x.createLinearGradient(0,a,0,b); for(let i=0;i<=8;i++) g.addColorStop(i/8,`rgba(0,0,0,${(i*i*(24-2*i)/512).toFixed(3)})`); S.x.globalCompositeOperation='destination-out'; S.x.fillStyle=g; S.x.fillRect(0,a,w,h); } // kemik, yazının altında yumuşakça zemine karışır
  x.drawImage(S.c,0,0); S.c.width=0;
  if(ad) adlarYaz(x,w,h,u,R,S,k.y-34*u); kunyeYaz(x,k,u,R);
  const blob=await new Promise((ok,hata)=>c.toBlob(b=>b?ok(b):hata(new Error('PNG yazılamadı')),'image/png')); c.width=0; return {blob,dosya:t.dosya};
}

/* ---------- seçim penceresi ---------- */
const PNG='image/png', kopyaVar=()=>!!(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write);
const paylasVar=()=>{ try{ return kaba&&!!navigator.canShare&&navigator.canShare({files:[new File(['x'],'a.png',{type:PNG})]}); }catch(e){ return false; } };
const durum_=t=>{ dlg.querySelector('[role=status]').textContent=t; };
async function yap(is,hata){
  if(mesgul) return; mesgul=true; dlg.setAttribute('aria-busy','true'); durum_('Resim hazırlanıyor');
  try{ durum_(await is()); }catch(e){ if(e&&e.name==='AbortError') durum_(''); else{ console.warn('Resim:',e); durum_(!TK.acik?'Tip kapanmış. Pencereyi kapatıp tipi yeniden seçin.':renderer.getContext().isContextLost()?'3B görünüm durmuş. Sayfayı yenileyip yeniden deneyin.':hata); } }
  mesgul=false; dlg.removeAttribute('aria-busy');
}
/* durum iletisi görünsün diye çizimden önce bir kare beklenir */
const uret=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))).then(resimUret);
const indir=()=>yap(async()=>{ const {blob,dosya}=await uret(), a=bag(URL.createObjectURL(blob),''); a.download=dosya; dlg.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); return 'Resim indirildi: '+dosya; },'Resim oluşturulamadı. Sayfayı yenileyip yeniden deneyin.');
/* pano izni tıklamaya bağlıdır: öğe hemen, içeriği söz olarak verilir; bunu desteklemeyen tarayıcıda resim bitince yazılır */
const kopyala=()=>yap(async()=>{ const r=uret().then(x=>x.blob); r.catch(()=>{}); let y; try{ y=navigator.clipboard.write([new ClipboardItem({[PNG]:r})]); }catch(e){ y=r.then(b=>navigator.clipboard.write([new ClipboardItem({[PNG]:b})])); } await y; return 'Resim kopyalandı. Sunuma yapıştırabilirsiniz.'; },'Kopyalanamadı. Resmi indirip sunuma dosyadan ekleyin.');
const paylas=()=>yap(async()=>{ const {blob,dosya}=await uret(); await navigator.share({files:[new File([blob],dosya,{type:PNG})]}); return 'Resim paylaşıldı.'; },'Paylaşılamadı. Resmi indirip dosyadan gönderin.');
function secenek(ad,l,k){ const w=el('div','gr'), b=el('span','',ad), g=el('div','sec'); b.id='gorsel-'+k; g.setAttribute('role','group'); g.setAttribute('aria-labelledby',b.id);
  l.forEach(([d,x])=>{ const q=el('button','',x); q.type='button'; q.setAttribute('aria-pressed',sec_[k]===d); q.onclick=()=>{ sec_[k]=d; [...g.children].forEach(c=>c.setAttribute('aria-pressed',c===q)); durum_(''); }; g.append(q); }); w.append(b,g); return w; }
function ac(b){
  konu=b; if(!dlg){ dlg=el('dialog'); dlg.id='gorsel'; dlg.setAttribute('aria-labelledby','gorselB'); document.body.append(dlg);
    dlg.onclick=e=>{ if(e.target!==dlg) return; const r=dlg.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dlg.close(); };
    dlg.onclose=()=>{ const q=document.querySelector('.tk-is [data-is=gorsel]'); if(q) q.focus(); }; }
  dlg.textContent=''; const h=el('h2','','Resmi indir'); h.id='gorselB'; const l=el('label','anah'), c=el('input'), d=el('p'), s=el('div','satir'); d.setAttribute('role','status');
  c.type='checkbox'; c.checked=sec_.ad; c.onchange=()=>{ sec_.ad=c.checked; durum_(''); }; l.append(c,el('span','','Parça adlarını yaz'));
  s.append(dg('İndir',indir,'ana')); if(kopyaVar()) s.append(dg('Kopyala',kopyala)); if(paylasVar()) s.append(dg('Paylaş',paylas)); s.append(dg('Kapat',()=>dlg.close()));
  dlg.append(h,el('p','','Modelin şu anki açısı ve yakınlığı PNG resim olarak alınır.'),secenek('Oran',Object.entries(ORAN).map(([k,o])=>[k,o.ad]),'oran'),secenek('Zemin',Object.entries(ZEMIN),'zemin')); if(TK.etiket.length) dlg.append(l);
  dlg.append(s,d); dlg.showModal();
}
EK.serit.push(b=>{ const q=dg('Resmi indir',()=>ac(b),'k'); q.dataset.is='gorsel'; q.setAttribute('aria-haspopup','dialog'); return q; });
})();
