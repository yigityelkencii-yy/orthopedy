/* İskelet gezintisi sayfası (#/gezinti) ve spor sahneleri (#/gezinti/kos, /yuru, /bisiklet, /snowboard, /kaykay, /basket): atlasın iskeleti, boyanmış fonlar önünde.
   Sahne gezinti/sahne.js'te, spor sahnelerinin kasları ve sırası gezinti/spor.js'te. Bu dosya yalnız sayfayı tanıtır: sahnenin kodu, kasları ve fonu
   ancak o sahne açılınca iner, sahneden çıkınca indirme kesilir ve bellek bırakılır (indirme işleri: GEZ, js/acilis.js). */
'use strict';
{ let s=null, no=0;
const SAHNE=[['','Gezinti'],['kos','Koşu'],['yuru','Yürüyüş'],['bisiklet','Bisiklet'],['snowboard','Snowboard'],['kaykay','Kaykay'],['basket','Basketbol']];
const uyut=v=>{ if(uyku===v) return; uyku=v; if(!v) ciz(true); };
const kapa=()=>{ no++; if(s){ s.kapat(); s=null; } const k=$('gezinti'); if(k) k.remove(); uyut(false); setTimeout(()=>{ if(!$('gezinti')) GEZ.birak(); }); }, secili=()=>{ const x=SAHNE.find(a=>a[0]===(D.ek[0]||'')); return x||SAHNE[0]; };
/* seçili sahnenin adı dar ekranda görünür kalsın; biçem inince ve sahne hazır olunca yeniden */
const ortala=()=>{ const n=document.querySelector('.gz-sec'), l=n&&n.querySelector('[aria-current]'); if(l) n.scrollLeft+=l.getBoundingClientRect().left-n.getBoundingClientRect().left-(n.clientWidth-l.offsetWidth)/2; };
const css=ad=>{ const u=GEZ.K+ad+'.css'; if(!document.querySelector('link[href="'+u+'"]')){ const l=el('link'); l.rel='stylesheet'; l.href=u; l.onload=ortala; l.onerror=()=>l.remove(); document.head.append(l); } };
/* bir sahnenin dosyaları, sonra kendisi. ilerle(pay): inen dosyaların payı, büyüklüğe göre yaklaşık */
async function ac(kap,ad,ilerle,iptal){
  if(!('WebGL2RenderingContext' in window)) throw new Error('WebGL yok');
  let top=8, inen=0; const say=(p,n)=>p.then(x=>{ inen+=n; ilerle(inen/top); return x; }), dur=()=>{ if(iptal()) throw new Error('sahneden çıkıldı'); };
  const isk=say(GEZ.veri('iskelet'),6); isk.catch(()=>{}); await say(Promise.all([GEZ.kod(),...(ad?['kosu','pozlar','cisim','spor']:['sayfa']).map(a=>GEZ.js(GEZ.K+a+'.js'))]),2); dur();
  const N=ad?GEZINTI.SPOR[ad]:{}, l=GEZINTI.resimler(N.yer,!!ad), kas=ad&&(N.kol?'kas-kol':'kas-bacak'); top+=l.length+(kas?2:0); GEZ.resimBirak(l); const [,kb]=await Promise.all([isk,kas&&say(GEZ.veri(kas),2),...l.map(a=>say(GEZ.resim(a),1))]); dur();
  return ad?GEZINTI.spor(kap,{sahne:ad,kur:o=>GEZ.kur({kas:kb,gecesiz:true,iptal,...o})}):GEZINTI.sayfa(kap,{kur:o=>GEZ.kur({iptal,...o})}); }
/* sahne açılamadı: neden ve yeniden deneme. İnternet geri gelince kendiliğinden dener */
function acilamadi(kutu,e,b){ if(/WebGL/.test(e.message)) return kutu.replaceChildren(el('p','','Bu cihazda sahne açılamıyor.'));
  const d=el('button','','Yeniden dene'), dene=()=>{ if(b!==no) return; kapa(); EK.sayfa.gezinti.ciz(); }; d.type='button'; d.onclick=dene; addEventListener('online',dene,{once:true});
  kutu.replaceChildren(el('p','',navigator.onLine===false?'İnternet bağlantısı yok. Sahneler açılırken indirilir; bağlantı gelince yeniden denenecek.':'Sahne yüklenemedi. İnternet bağlantınızı denetleyin.'),d); }
EK.sayfa.gezinti={baslik:'İskelet gezintisi',duzen:'genis',kilit:true,etiketli:()=>false,kapat:kapa,ciz(){
  if($('gezinti')) return; const k=el('section'), ic=el('div','gz-ic'), nav=el('nav','gz-sec'), bekle=el('div','gz-bekle'), cubuk=el('i'), b=++no, [ad,isim]=secili(); k.id='gezinti'; k.setAttribute('aria-label','İskelet gezintisi: '+isim); nav.setAttribute('aria-label','Sahne');
  SAHNE.forEach(([a,t])=>{ const l=bag('#/gezinti'+(a?'/'+a:''),'',t); if(a===ad) l.setAttribute('aria-current','page'); nav.append(l); });
  bekle.setAttribute('role','status'); bekle.append(el('p','','Sahne yükleniyor'),cubuk); k.append(nav,ic,bekle); $('alan').append(k); css('gezinti'); if(ad) css('spor'); ortala();
  ac(ic,ad,p=>cubuk.style.setProperty('--pay',p.toFixed(3)),()=>b!==no).then(x=>{ if(b!==no) return x.kapat(); s=x; k.classList.add('hazir'); bekle.remove(); uyut(true); ortala(); }).catch(e=>{ if(b!==no) return; console.error(e); ic.replaceChildren(); acilamadi(bekle,e,b); }); }};
}
