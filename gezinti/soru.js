/* Sahneye bağlı soru: yaralanma sahnesi bitince “Soru” düğmesiyle açılır. Bu dosya, biçimi (soru.css) ve sorunun kendisi (soru/<sahne>.json) yalnız düğmeye basılınca iner.
   Yeni soru: soru/<sahne>.json {soru, sec:[[şık, yanlışsa neden yanlış]…], dogru:sıra, aciklama:[paragraf…], an:sahne saati, anAd:düğme} ve sahne dosyasında tan.soru:1.
   Metin tıbbidir: kullanıcı onaylamadan yayımlanmaz. Kaynaklar panelde yazmaz, sahnenin “Bilgi”sindedir (tan.kaynak). Sorunun yanıtı kaydedilmez.
   GEZINTI.soru(kap, S, {git, kapandi}) → {ac}; git(T): sahneyi o ana götürür */
'use strict';
window.GEZINTI=window.GEZINTI||{};
GEZINTI.soru=(kap,S,{git,kapandi})=>{ const oge=(ad,sinif,yazi)=>{ const e=document.createElement(ad); if(sinif) e.className=sinif; if(yazi) e.textContent=yazi; return e; }, dg=(yazi,f,sinif)=>{ const b=oge('button',sinif,yazi); b.type='button'; b.addEventListener('click',f); return b; };
  const p=oge('section','ya-sp'), soz=oge('p','',S.soru), l=oge('div','ya-sec'), son=oge('div','ya-son'), alt=oge('div','ya-alt'); p.setAttribute('role','dialog'); p.setAttribute('aria-label','Soru'); p.tabIndex=-1; p.hidden=true; soz.id='ya-soz'; l.setAttribute('role','group'); l.setAttribute('aria-labelledby',soz.id); son.setAttribute('role','status');
  const kapat=()=>{ p.hidden=true; kapandi(); }, sik=S.sec.map(([yazi],i)=>{ const b=dg('',()=>yanit(i)); b.append(oge('b','','ABCDE'[i]),oge('span','',yazi)); l.append(b); return b; });
  const yanit=i=>{ if(p.classList.contains('yanitli')) return; p.classList.add('yanitli'); sik.forEach((b,j)=>{ b.setAttribute('aria-disabled','true'); const s=j===S.dogru?'dogru':j===i?'yanlis':''; if(s){ b.classList.add(s); b.append(oge('i','',s==='dogru'?'Doğru yanıt':'Senin yanıtın')); } });
    son.append(oge('h3','',i===S.dogru?'Doğru':'Doğru yanıt '+'ABCDE'[S.dogru])); if(i!==S.dogru) son.append(oge('p','',S.sec[i][1])); for(const a of S.aciklama) son.append(oge('p','',a)); if(S.an!=null) alt.prepend(dg(S.anAd,()=>{ kapat(); git(S.an); },'ana')); son.scrollIntoView({block:'nearest'}); };
  alt.append(dg('Kapat',kapat)); p.append(soz,l,son,alt); kap.append(p); /* paneldeki basışlar sahnenin düğmelerine gitmez */ p.addEventListener('click',e=>e.stopPropagation()); p.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.stopPropagation(); kapat(); } });
  return {ac(){ p.hidden=false; p.focus({preventScroll:true}); }}; };
