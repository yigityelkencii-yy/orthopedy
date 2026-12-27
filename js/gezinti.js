/* İskelet gezintisi sayfası (#/gezinti) ve spor sahneleri (#/gezinti/kos, /yuru, /bisiklet, /snowboard, /kaykay, /basket): atlasın iskeleti, boyanmış fonlar önünde.
   Sahne gezinti/sahne.js'te, spor sahnelerinin kasları ve sırası gezinti/spor.js'te; bu dosya yalnız sayfayı tanıtır, gerisi sayfa açılınca iner. */
'use strict';
{ let s=null, no=0;
const SAHNE=[['','Gezinti'],['kos','Koşu'],['yuru','Yürüyüş'],['bisiklet','Bisiklet'],['snowboard','Snowboard'],['kaykay','Kaykay'],['basket','Basketbol']];
const kapa=()=>{ no++; if(s){ s.kapat(); s=null; } const k=$('gezinti'); if(k) k.remove(); }, secili=()=>{ const x=SAHNE.find(a=>a[0]===(D.ek[0]||'')); return x||SAHNE[0]; };
/* seçili sahnenin adı dar ekranda görünür kalsın; biçem inince ve sahne hazır olunca yeniden */
const ortala=()=>{ const n=document.querySelector('.gz-sec'), l=n&&n.querySelector('[aria-current]'); if(l) n.scrollLeft+=l.getBoundingClientRect().left-n.getBoundingClientRect().left-(n.clientWidth-l.offsetWidth)/2; };
const css=ad=>{ const u=GEZ.K+ad+'.css'; if(!document.querySelector('link[href="'+u+'"]')){ const l=el('link'); l.rel='stylesheet'; l.href=u; l.onload=ortala; document.head.append(l); } };
EK.sayfa.gezinti={baslik:'İskelet gezintisi',duzen:'genis',kilit:true,etiketli:()=>false,kapat:kapa,ciz(){
  if($('gezinti')) return; const k=el('section'), ic=el('div','gz-ic'), nav=el('nav','gz-sec'), b=++no, [ad,isim]=secili(); k.id='gezinti'; k.setAttribute('aria-label','İskelet gezintisi: '+isim); nav.setAttribute('aria-label','Sahne');
  SAHNE.forEach(([a,t])=>{ const l=bag('#/gezinti'+(a?'/'+a:''),'',t); if(a===ad) l.setAttribute('aria-current','page'); nav.append(l); }); ic.append(el('p','gz-bekle','Sahne yükleniyor')); k.append(nav,ic); $('alan').append(k); css('gezinti'); if(ad) css('spor');
  ortala();
  (ad?GEZ.spor(ic,ad):GEZ.js(GEZ.K+'sayfa.js').then(()=>GEZINTI.sayfa(ic))).then(x=>{ if(b!==no) return x.kapat(); s=x; k.classList.add('hazir'); ortala(); }).catch(e=>{ console.error(e); if(b===no) ic.replaceChildren(el('p','gz-bekle',/WebGL/.test(e.message)?'Bu cihazda sahne açılamıyor.':'Sahne yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); }); }};
}
