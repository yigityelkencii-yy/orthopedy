/* Sahneye bağlı soru: yaralanma sahnesi bitince “Soru” düğmesiyle açılır. Bu dosya, biçimi (soru.css) ve sorunun kendisi (soru/<sahne>.json) yalnız düğmeye basılınca iner.
   Yeni soru: soru/<sahne>.json {soru, sec:[[şık, yanlışsa neden yanlış]…] (2–5 şık), dogru:sıra, aciklama:[paragraf…], an:sahne saati, anAd:düğme} ve js/gezinti.js YARA tablosunda sahnenin satırına 1. Sahne dosyası değişmez.
   Metin tıbbidir: kullanıcı onaylamadan yayımlanmaz. Kaynaklar panelde yazmaz, sahnenin “Bilgi”sindedir (tan.kaynak). Yanıt kaydedilmez.
   GEZINTI.soru(kap, S, {git, kapandi}) → {ac, kapat, acik}; git(T): sahneyi o ana götürür; kapat(1): odağı geri vermez */
'use strict';
window.GEZINTI=window.GEZINTI||{};
GEZINTI.soru=(kap,S,{git,kapandi})=>{ const oge=(ad,sinif,yazi)=>{ const e=document.createElement(ad); if(sinif) e.className=sinif; if(yazi) e.textContent=yazi; return e; }, dg=(yazi,f,sinif)=>{ const b=oge('button',sinif,yazi); b.type='button'; b.addEventListener('click',f); return b; }, H='ABCDE';
  const p=oge('section','ya-sp'), soz=oge('p','',S.soru), l=oge('div','ya-sec'), son=oge('div','ya-son'), x=dg('×',()=>kapat(),'ya-x'); let acildi=0; soz.id='ya-soz'; p.tabIndex=-1; p.hidden=true; for(const [e,a,d] of [[p,'role','dialog'],[p,'aria-label','Soru'],[p,'aria-describedby',soz.id],[l,'role','group'],[l,'aria-label','Şıklar'],[son,'role','status'],[x,'aria-label','Kapat']]) e.setAttribute(a,d);
  const kapat=sessiz=>{ if(p.hidden) return; p.hidden=true; kap.classList.remove('soruda'); if(sessiz!==1) kapandi(); };
  /* panel parmağın altında açılınca ard arda basış şık seçmesin: açılıştan 0,4 sn sonrasına dek yalnız klavye */
  const sik=S.sec.map(([yazi],i)=>{ const b=dg('',e=>{ if(!e.detail||performance.now()-acildi>400) yanit(i); }); b.append(oge('b','',H[i]),oge('span','',yazi)); l.append(b); return b; });
  const yanit=i=>{ if(p.classList.contains('yanitli')) return; p.classList.add('yanitli'); kap.classList.add('yanitladi'); const D=S.dogru, dogru=i===D; sik.forEach((b,j)=>{ b.setAttribute('aria-disabled','true'); if(j===D||j===i){ b.classList.add(j===D?'dogru':'yanlis'); b.append(oge('i','',j===D?'Doğru yanıt':'Senin yanıtın')); } });
    son.append(oge('h3','',dogru?'Doğru':'Doğru yanıt '+H[D]+': '+S.sec[D][0])); for(const a of [dogru?'':S.sec[i][1],...S.aciklama]) if(a) son.append(oge('p','',a)); const alt=oge('div','ya-alt'); if(S.an!=null) alt.append(dg(S.anAd,()=>{ kapat(); git(S.an); },'ana')); alt.append(dg('Kapat',()=>kapat())); p.append(alt); son.scrollIntoView({block:'nearest'}); };
  p.append(x,soz,l,son); kap.append(p); /* paneldeki basışlar sahnenin düğmelerine gitmez */ p.addEventListener('click',e=>e.stopPropagation());
  return {ac(){ p.hidden=false; acildi=performance.now(); kap.classList.add('soruda'); p.focus({preventScroll:true}); },kapat,acik:()=>!p.hidden}; };
