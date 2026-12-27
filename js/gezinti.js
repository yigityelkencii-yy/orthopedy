/* İskelet gezintisi sayfası (#/gezinti): atlasın iskeleti, boyanmış İstanbul fonu önünde. Sahne gezinti/sahne.js'te; bu dosya yalnız sayfayı tanıtır, gerisi sayfa açılınca iner. */
'use strict';
{ let s=null, no=0;
const kapa=()=>{ no++; if(s){ s.kapat(); s=null; } const k=$('gezinti'); if(k) k.remove(); };
EK.sayfa.gezinti={baslik:'İskelet gezintisi',duzen:'genis',kilit:true,etiketli:()=>false,kapat:kapa,ciz(){
  if($('gezinti')) return; const k=el('section'), b=++no; k.id='gezinti'; k.setAttribute('aria-label','İskelet gezintisi'); k.append(el('p','gz-bekle','Sahne yükleniyor')); $('alan').append(k);
  const css=GEZ.K+'gezinti.css'; if(!document.querySelector('link[href="'+css+'"]')){ const l=el('link'); l.rel='stylesheet'; l.href=css; document.head.append(l); }
  GEZ.js(GEZ.K+'sayfa.js').then(()=>GEZINTI.sayfa(k)).then(x=>{ if(b===no) s=x; else x.kapat(); }).catch(e=>{ console.error(e); if(b===no) k.replaceChildren(el('p','gz-bekle',/WebGL/.test(e.message)?'Bu cihazda sahne açılamıyor.':'Sahne yüklenemedi. İnternet bağlantınızı denetleyip sayfayı yenileyin.')); }); }};
}
