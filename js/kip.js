/* Görünüm kipi: Otomatik, Ayrıntılı, Hafif. Otomatikte kip, açılıştan sonra boşta ölçülen çizim süresine göre seçilir ve sonraki açılış için saklanır.
   Hafif kip yalnız yüzey ve ışığı sadeleştirir; kemik, kırık ve bağ biçimleri iki kipte aynıdır. */
'use strict';
const KIP_SINIR={cik:9,in:30};   // ms: hafifte bundan hızlıysa ayrıntılıya çıkar, ayrıntılıda bundan yavaşsa hafife iner
const bosta=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:2500}):setTimeout(f,300);
let kipTur=0;                    // bu açılıştaki kip değişikliği: gidip gelmez
const kipYaz=()=>{ try{ localStorage.setItem('gorunum-kip',JSON.stringify({secim:KIP.secim,hiz:KIP.hiz})); }catch(e){} };
function kipKoy(h){
  h=!!h; if(!webgl||h===HAFIF) return; HAFIF=h; isikKur(); implantMat('metal');
  const g=new Set(), al=m=>[].concat(m.material||[]).forEach(x=>g.add(x)); scene.traverse(al); EFX.meshes.forEach(al); if(isitan) al(isitan); ORTAK.forEach(m=>g.add(m)); g.forEach(x=>x.needsUpdate=true);
  sureler.length=0; sev=0; sevKilit=false; sevOnce=0; kaliteKoy(0); ciz(true); kipEsle();
}
/* bir karenin gerçek süresi: çizimden sonra tek piksel okunur, böylece grafik kartının işi bitmeden dönmez */
function kareOlc(){ const gl=renderer.getContext(), p=new Uint8Array(4), l=[]; for(let i=0;i<4;i++){ const t=performance.now(); renderer.shadowMap.needsUpdate=true; if(window.ikiliCizim) ikiliCizim(); else renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p); l.push(performance.now()-t); } l.shift(); return l.sort((a,b)=>a-b)[1]; }
function kipOlc(){
  if(uyku) return setTimeout(()=>bosta(kipOlc),3000);
  if(KIP.secim!=='oto'||!webgl||kipTur>1) return; const ms=kareOlc();
  if(HAFIF&&!kipTur&&ms<KIP_SINIR.cik){ kipTur=1; KIP.hiz='ayrintili'; kipKoy(false); kipYaz(); setTimeout(()=>bosta(kipOlc),1500); }
  else if(!HAFIF&&ms>KIP_SINIR.in) kipIn(); else { KIP.hiz=HAFIF?'hafif':'ayrintili'; kipYaz(); }
}
function kipIn(){ if(KIP.secim!=='oto'||HAFIF) return; kipTur=2; KIP.hiz='hafif'; kipKoy(true); kipYaz(); }
/* hareket sürerken en düşük çözünürlük de yetmiyorsa beklemeden hafife geçilir (sevOlc, js/sahne.js) */
window.kipYavas=()=>{ if(!HAFIF&&KIP.secim==='oto'&&kipTur<2){ kipTur=2; bosta(kipIn); } };
function kipSec(s){ KIP.secim=s; kipTur=0; kipKoy(s==='oto'?KIP.hiz?KIP.hiz==='hafif':kaba:s==='hafif'); kipYaz(); kipEsle(); if(s==='oto') bosta(kipOlc); }
/* katman panelindeki seçim */
const kipKutu=el('div','kay'); kipKutu.setAttribute('role','group'); kipKutu.setAttribute('aria-label','Görünüm'); { const s=el('div','sec'); [['oto','Otomatik'],['ayrintili','Ayrıntılı'],['hafif','Hafif']].forEach(([k,ad])=>{ const b=el('button','',ad); b.type='button'; b.dataset.g=k; b.onclick=()=>kipSec(k); s.append(b); }); kipKutu.append(el('span','','Görünüm'),s,el('p','acik','')); kat.querySelector('#layOp').closest('fieldset').append(kipKutu); }
function kipEsle(){ kipKutu.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===KIP.secim)); kipKutu.querySelector('p').textContent=KIP.secim==='oto'?'Cihazın hızına göre seçildi: '+(HAFIF?'hafif.':'ayrıntılı.'):KIP.secim==='hafif'?'Yüzey ve ışık sade, hareket daha akıcı.':'Yavaş cihazda hareket takılabilir.'; }
kipEsle(); { const b=setInterval(()=>{ if(!webgl) return clearInterval(b); if(typeof hazirMi==='undefined'||!hazirMi||yumusakSuren||!isitan||camTween||fx||kur||uyku||document.hidden) return; clearInterval(b); bosta(kipOlc); },700); }
