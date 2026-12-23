/* Servis çalışanı: siteyi internetsiz açar. Dosya listesi ve sürüm numarası elle tutulmaz.

   KAPATMA ANAHTARI: sorun çıkarsa aşağıdaki KAPALI değerini true yapıp yayınlayın. Her tarayıcı sonraki
   ziyaretinde önbelleği siler, servis çalışanını kaldırır ve site eskisi gibi doğrudan ağdan açılır.
   Bu dosyayı SİLMEYİN: silinirse eski çalışan kullanıcıda kalır. Notlara (IndexedDB, localStorage) hiç dokunulmaz.

   Nasıl çalışır
   - Sürüm = index.html ile ondan ulaşılan dosyaların (script, link, CSS url(), js/ içinde tam yazılmış
     'veri/iskelet.js' gibi yollar) içerik özeti. Her sürüm ayrı bir önbellekte TAM olarak durur; listesi (__surum)
     en son yazılır, listesi olmayan önbellek hiç kullanılmaz.
   - Sayfa açılırken sunucuya sorulur. Değişiklik yoksa eldeki sürüm, varsa ve SURE içinde tümü inerse yeni sürüm
     açılır. Yetişmezse eldeki sürüm açılır, indirme arkada sürer, bitince sayfaya haber verilir.
   - Bir sekme hangi sürümle açıldıysa sonradan istediği dosyalar da o sürümden gelir.
   - Listede olmayan dosya önbelleğe alınmaz, doğrudan ağdan gelir. */
'use strict';
const KAPALI=false;

const ON='kirik-iskeleti-', DEFTER=ON+'defter';   // önbellek adları; aynı kökendeki başka sitelerle karışmasın
const KOK=new URL('./',location.href).href, SURUM=KOK+'__surum', DURUM=KOK+'__durum';
const SURE=2000;          // açılışta yeni sürüm için en çok beklenen süre, ms
const TAZE=30000;         // bu kadar yakında denetlendiyse açılışta beklenmez, ms
const YAYIN=10;           // GitHub Pages: aynı yayının dosyaları en çok bu kadar saniye arayla damgalanır
const HARIC=/^(sw\.js|araclar\/|\.)/;

/* ağ ya da sunucu hazır değil: eldeki sürüm geçerli kalır */
class Olmadi extends Error{}

/* adres → köke göre yol; index.html ve kök aynı ('' ) */
function yol(u){ u=new URL(u,KOK); u.hash=''; if(!u.href.startsWith(KOK)) return null; const p=u.pathname.slice(new URL(KOK).pathname.length); return p===''||p==='index.html'?'':p+u.search; }

/* ---------- defter: hangi sürüm geçerli, hangi sekme hangi sürümde ---------- */
let D_, sira=Promise.resolve();
const defter=()=>D_||(D_=caches.open(DEFTER).then(c=>c.match(DURUM)).then(r=>r?r.json():{}).catch(()=>({})).then(d=>({aktif:'',onceki:'',sunulan:'',taze:0,sekme:{},...d})));
const kaydet=()=>sira=sira.then(async()=>(await caches.open(DEFTER)).put(DURUM,new Response(JSON.stringify(await defter())))).catch(()=>{});
async function surumOku(ad){ // tam değilse null
  if(!ad||!await caches.has(ad)) return null; const c=await caches.open(ad), r=await c.match(SURUM); if(!r) return null;
  const s=await r.json(); return (await c.keys()).length===Object.keys(s.dosya).length+1?s:null; }
const sekmeler=async()=>(await clients.matchAll({includeUncontrolled:true,type:'window'})).filter(c=>c.url.startsWith(KOK));
async function temizle(){ // geçerli, bir önceki ve açık sekmelerin kullandığı sürümler kalır
  const D=await defter(), acik=new Set((await sekmeler()).map(c=>c.id)); Object.keys(D.sekme).forEach(id=>{ if(!acik.has(id)&&Date.now()-D.sekme[id][1]>9e5) delete D.sekme[id]; });
  const kal=new Set([DEFTER,D.aktif,D.onceki,...Object.values(D.sekme).map(x=>x[0])]);
  for(const k of await caches.keys()) if(k.startsWith(ON)&&!kal.has(k)) await caches.delete(k);
  await kaydet(); }

/* ---------- sunucudaki dosyanın kimliği ----------
   GitHub Pages ETag'i "yayın saati-boyut" biçimindedir: her yayında bütün dosyalarınki değişir, aynı yayında da
   sunucudan sunucuya birkaç saniye oynar. Bu yüzden birkaç saniyelik fark aynı sayılır; değiştiyse son sözü içerik özeti söyler. */
const imza=r=>({e:(r.headers.get('etag')||'').replace(/^W\//,''),m:Date.parse(r.headers.get('last-modified'))||0,g:/github/i.test(r.headers.get('server')||'')});
function denk(a,b){
  if(!a.e&&!b.e) return !!a.m&&a.m===b.m; if(a.e===b.e) return true; if(!a.g||!b.g) return false;
  const [x,y]=[a,b].map(o=>/^"([\da-f]+)-([\da-f]+)"$/i.exec(o.e)); return !!x&&!!y&&x[2]===y[2]&&Math.abs(parseInt(x[1],16)-parseInt(y[1],16))<=YAYIN; }
const ag=(y,o)=>fetch(KOK+y,{credentials:'same-origin',...o}).catch(()=>{ throw new Olmadi('ağ yok'); });
const uygun=r=>r.status===200&&r.type==='basic', birak=r=>{ if(r.body) r.body.cancel().catch(()=>{}); };
async function bas(y,signal){ const r=await ag(y,{method:'HEAD',cache:'no-store',signal}); if(r.status===404||r.status===410) return null; if(!uygun(r)) throw new Olmadi(y+': '+r.status); return imza(r); }
const oz=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');

/* metinden bağlı dosyalar: {yol: zorunlu mu}. index.html'in script ve stil dosyaları zorunlu; öbürleri sunucuda yoksa atlanır */
function bagli(y,tur,t){
  const l={}, ek=(u,taban,z)=>{ let p; try{ p=yol(new URL(u,taban)); }catch(e){ return; } if(p&&!HARIC.test(p)) l[p]=l[p]||z; }, oku=(e,ad)=>(e.match(new RegExp('\\b'+ad+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'))||[]).slice(1).find(x=>x!=null)||'';
  if(/html/.test(tur)) t.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|link)\b[^>]*>/gi,(e,ad)=>{ if(/script/i.test(ad)){ const u=oku(e,'src'); if(u) ek(u,KOK,true); } else { const m=oku(e,'rel').match(/stylesheet|manifest|preload/i); if(m) ek(oku(e,'href'),KOK,/stylesheet/i.test(m[0])); } });
  else if(/css/.test(tur)) for(const m of t.matchAll(/(?:url\(|@import)\s*["']?([^"')\s;]+)/g)) ek(m[1],KOK+y,false);
  else if(/javascript/.test(tur)&&!/^(lib|veri)\//.test(y)) for(const m of t.matchAll(/(['"`])((?:[\w-]+\/)+[\w.-]+\.(?:js|css|json|woff2?|png|jpe?g|webp|svg))\1/g)) ek(m[2],KOK,false);
  return l; }

/* bir dosyayı indir. Yanıt, HEAD ile öğrenilen kimliğe uymalı; tarayıcı önbelleğindeki eski kopya kabul edilmez */
async function al(y,b,signal){
  for(const cache of b.e||b.m?['default','no-cache','reload']:['no-cache']){
    const r=await ag(y,{cache,signal}); if(!uygun(r)||(b.e||b.m)&&!denk(b,imza(r))){ birak(r); continue; }
    const tur=r.headers.get('content-type')||''; if(/\.(js|css)(\?|$)/.test(y)&&/html/.test(tur)) throw new Olmadi(y+': yanlış tür');
    const veri=await r.arrayBuffer().catch(()=>{ throw new Olmadi('ağ kesildi'); });
    return {...b,h:(await oz(veri)).slice(0,16),d:/html|css|javascript/.test(tur)?bagli(y,tur,new TextDecoder().decode(veri)):{},veri,tur}; }
  throw new Olmadi(y+' alınamadı'); }

/* ---------- denetim ---------- */
let suren=null; const denetle=()=>suren||(suren=denetle_().finally(()=>suren=null));
async function denetle_(){
  const D=await defter(), eski=await surumOku(D.aktif), kes=new AbortController(), z=setTimeout(()=>kes.abort(),24e4), s=kes.signal;
  try{
    const b={}, l=eski?Object.keys(eski.dosya):['']; (await Promise.all(l.map(y=>bas(y,s)))).forEach((x,i)=>b[l[i]]=x);
    if(!eski||l.some(y=>!b[y]||!denk(eski.dosya[y],b[y]))) await yenile(D,eski,b,s);
    D.taze=Date.now(); await kaydet();
  }catch(e){ // beklenmeyen hata (ör. depolama dolu): önbelleği bırak, site ağdan açılsın; kimse eski sürümde kalmasın
    if(!(e instanceof Olmadi)){ console.error('Çevrimdışı kopya bırakıldı:',e); D.aktif=D.onceki=''; await temizle().catch(()=>{}); } throw e;
  }finally{ clearTimeout(z); kes.abort(); }
}
async function yenile(D,eski,b,s){
  const l={}, gez=async(y,z)=>{
    if(y in l) return; l[y]=null; const k=y in b?b[y]:b[y]=await bas(y,s); if(!k){ if(z) throw new Olmadi(y+' sunucuda yok'); delete l[y]; return; }
    const o=eski&&eski.dosya[y]; l[y]=o&&denk(o,k)?{...o,...k}:await al(y,k,s); await Promise.all(Object.entries(l[y].d).map(([a,z])=>gez(a,z))); };
  await gez('',true);
  const adlar=Object.keys(l).sort(), g=adlar.filter(y=>l[y].g&&l[y].m).map(y=>l[y].m), son=Math.max(...g);
  // dağıtım ağının bir kısmı hâlâ önceki yayını veriyor olabilir (kopyaları 10 dk yaşar); 15 dk sonra farkın başka nedeni vardır, engellemez
  if(g.length&&son-Math.min(...g)>YAYIN*1000&&Date.now()-son<9e5) throw new Olmadi('dosyalar henüz aynı yayından değil');
  // indirme sürerken yeni yayın yapıldıysa liste karışıktır: hiçbirini kullanma
  const iki=await Promise.all(adlar.map(y=>bas(y,s))); if(adlar.some((y,i)=>!iki[i]||!denk(l[y],iki[i]))) throw new Olmadi('indirirken yeni yayın yapıldı');
  const ad=ON+(await oz(new TextEncoder().encode(JSON.stringify(adlar.map(y=>[y,l[y].h]))))).slice(0,12), c=await caches.open(ad);
  if(!await surumOku(ad)){ await c.delete(SURUM); await Promise.all(adlar.map(async y=>{ const o=l[y], r=o.veri?new Response(o.veri,{headers:{'content-type':o.tur}}):await caches.match(KOK+y,{cacheName:eski.ad}); if(!r) throw new Error(y+' önbellekte yok'); await c.put(KOK+y,r); })); }
  await c.put(SURUM,new Response(JSON.stringify({ad,dosya:Object.fromEntries(adlar.map(y=>{ const {e,m,g,h,d}=l[y]; return [y,{e,m,g,h,d}]; }))})));
  if(ad!==D.aktif){ D.onceki=D.aktif; D.aktif=ad; await kaydet(); await temizle(); }
}
async function bildir(ek){ const D=await defter(); (await sekmeler()).forEach(c=>c.postMessage({is:'cevrimdisi',surum:D.aktif,benim:(D.sekme[c.id]||[''])[0],...ek})); }
const denetleBildir=()=>denetle().then(()=>bildir(),()=>bildir({hata:true}));

/* ---------- istekler ---------- */
async function gezin(e){
  const D=await defter(), ver=ad=>{ D.sunulan=ad; if(e.resultingClientId) D.sekme[e.resultingClientId]=[ad,Date.now()]; e.waitUntil(kaydet()); };
  if(!await surumOku(D.aktif)){ ver(''); return fetch(e.request); }
  const is=denetleBildir(); e.waitUntil(is.then(temizle).catch(()=>{})); if(Date.now()-D.taze>TAZE&&navigator.onLine!==false) await Promise.race([is,new Promise(r=>setTimeout(r,SURE))]);
  const r=D.aktif&&await caches.match(KOK,{cacheName:D.aktif}); ver(r?D.aktif:''); return r||fetch(e.request); }
async function dosya(e,y){ const D=await defter(), b=D.sekme[e.clientId], ad=b?b[0]:D.sunulan; return ad&&await caches.match(KOK+y,{cacheName:ad})||fetch(e.request); }

addEventListener('install',()=>skipWaiting());
if(KAPALI){ // sayfa her açılışta yeniden kaydettiği için iletide de kaldırılır
  const kaldir=e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith(ON)) await caches.delete(k); (await sekmeler()).forEach(c=>c.postMessage({is:'cevrimdisi',kapali:true})); await registration.unregister(); })());
  addEventListener('activate',kaldir); addEventListener('message',kaldir);
}else{
  addEventListener('activate',e=>e.waitUntil(temizle()));
  addEventListener('message',e=>{ if(e.data==='denetle') e.waitUntil((async()=>{ await bildir(); if(Date.now()-(await defter()).taze>TAZE) await denetleBildir(); })()); });
  addEventListener('fetch',e=>{ const q=e.request; if(q.method!=='GET'||q.headers.has('range')) return; const y=yol(q.url); if(y===null||HARIC.test(y)) return;
    if(q.mode==='navigate'){ if(y==='') e.respondWith(gezin(e)); } else e.respondWith(dosya(e,y)); });
}
