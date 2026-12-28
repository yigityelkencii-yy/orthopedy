const KOK=require('path').resolve(__dirname,'../..');
const {chromium}=require('playwright');const G=process.argv[2];const S=require('os').tmpdir()+'/';
(async()=>{const b=await chromium.launch({args:G==='webglsiz'?['--disable-gpu','--disable-3d-apis']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cx=await b.newContext({viewport:{width:1000,height:640},reducedMotion:G==='hareketsiz'?'reduce':'no-preference',permissions:['clipboard-read','clipboard-write']}).catch(()=>b.newContext({viewport:{width:1000,height:640}}));const p=await cx.newPage();
p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text().slice(0,200))});p.on('requestfailed',r=>console.log('İSTEK',r.url()));p.on('response',r=>{if(r.status()>399)console.log(r.status(),r.url())});
const U='http://127.0.0.1:8766/index.html';const T=async(ad,f)=>{const t=Date.now();try{const r=await f();console.log((r===false?'HATA ':'tamam ')+ad+(r!==true&&r!==undefined&&r!==false?' → '+JSON.stringify(r):'')+' '+(Date.now()-t)+'ms')}catch(e){console.log('HATA '+ad+': '+e.message.split('\n')[0].slice(0,200))}};
const E=(f,a)=>p.evaluate(f,a), bek=ms=>p.waitForTimeout(ms), H=()=>E(()=>location.hash), git=async h=>{await E(x=>{location.hash=x},h)};p.setDefaultTimeout(9000);
await p.goto(U+(G==='lh'?'#/lauge-hansen/SER':''));
if(G!=='webglsiz')await p.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:45000});else await bek(1500);
const g={
 async gezinme(){
  await T('klavye / aramayı odaklar',async()=>{await p.keyboard.press('/');return E(()=>document.activeElement.id==='q')});
  await T('arama, ok ve Enter',async()=>{await p.keyboard.type('schatz');await bek(150);await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await bek(300);return H()});
  await T('Escape paneli kapatır',async()=>{await p.keyboard.press('Escape');await bek(300);return H()});
  await T('tarayıcı geri',async()=>{await p.goBack();await bek(300);return E(()=>location.hash+' '+document.querySelector('h1').textContent)});
  await T('tarayıcı ileri',async()=>{await p.goForward();await bek(300);return H()});
  await T('Türkçe harfsiz arama',async()=>{await p.fill('#q','ustun kuvvet zzz');await bek(150);const a=await E(()=>sonuc.textContent);await p.fill('#q','kiris');await bek(150);const x=await E(()=>sonuc.querySelectorAll('.so').length);await p.keyboard.press('Escape');return [a,x]});
  await T('etiketten bölge',async()=>{await git('#/');await bek(800);await p.click('#etiketler .et:not(.genel)');await bek(500);return H()});
  await T('yol çubuğundan geri',async()=>{await p.click('.yol a');await bek(300);return H()});
  await T('Sekme sırası',async()=>{const o=[];await E(()=>document.activeElement.blur());for(let i=0;i<7;i++){await p.keyboard.press('Tab');o.push(await E(()=>(document.activeElement.textContent||document.activeElement.id||document.activeElement.tagName).trim().slice(0,18)))}return o});
  await T('dizin süzme',async()=>{await p.click('text=Dizin');await bek(500);await p.fill('.suz','garden');await bek(300);const n=await E(()=>document.querySelector('.say').textContent);await p.fill('.suz','');return n});
  await T('dizin bölge süzgeci',async()=>{await p.click('.cips .cip:nth-child(3)');await bek(300);return E(()=>document.querySelector('.say').textContent)});
 },
 async sahne(){
  await T('bakış düğmeleri',async()=>{const o=[];for(const v of ['arka','sag','sol','on']){await p.click('[data-view='+v+']');await bek(1500);o.push(await E(()=>camera.position.toArray().map(x=>+x.toFixed(1)).join()))}return o});
  await T('önceki konum',async()=>{await p.click('#geriBtn');await bek(1500);return E(()=>camera.position.toArray().map(x=>+x.toFixed(1)).join())});
  await T('katmanlar: kas ve bağ',async()=>{await p.click('#katBtn');await p.check('[data-l=bag]');await p.check('[data-l=kas]');await bek(700);const n=await E(()=>SOFT.filter(m=>m.visible).length);await p.screenshot({path:S+'etk-kat.png'});return n});
  await T('opaklık ve kesit',async()=>{await p.fill('#layOp','0.4');await p.click('[data-k=koronal]');await bek(600);await p.screenshot({path:S+'etk-kesit.png'});await p.click('[data-k=yok]');return E(()=>LAY.opacity+' '+LAY.kesit)});
  await T('sıfırla',async()=>{await p.keyboard.press('Escape');await p.click('#normalBtn');await bek(800);return E(()=>[SOFT.filter(m=>m.visible).length,LAY.opacity,layOp.value])});
  await T('kemiğe gerçek tıklama ve kırık',async()=>{const q=await E(()=>{const m=byRegion['femur-saft'].find(m=>m.userData.side==='R');const c=kutu([m]).getCenter(new THREE.Vector3()).project(camera),r=canvas.getBoundingClientRect();return [(c.x*.5+.5)*r.width+r.left,(-c.y*.5+.5)*r.height+r.top]});await p.mouse.click(...q);await bek(3500);await p.screenshot({path:S+'etk-kirik.png'});return E(()=>location.hash+' | '+(fx?fx.name:'kırık yok')+' | '+fxnote.textContent)});
  await T('kırık bölge değişince kaybolur',async()=>{await git('#/bolge/omuz');await bek(1500);return E(()=>[!!fx,fxnote.hidden])});
  await T('Sağ/Sol',async()=>{await git('#/yapi/diz-ocb');await bek(1200);await p.click('.bas .sec button:nth-child(2)');await bek(1300);return E(()=>[D.taraf,controls.target.x.toFixed(2)])});
  await T('Yalnız bu yapı',async()=>{await p.click('text=Yalnız bu yapı');await bek(500);return E(()=>SELX.mode)});
  await T('3B göster',async()=>{await git('#/kayit/acb-pcl-yaralanmasi-derecelendirmesi');await bek(1200);await p.click('.tip .dg >> nth=1');await bek(900);return E(()=>[EFX.meshes.length,document.querySelector('.tip.on h3').textContent,fxnote.textContent.slice(0,60)])});
  await T('tekerlek ve sürükleme',async()=>{const a=await E(()=>camera.position.toArray().join());await p.mouse.move(250,350);await p.mouse.wheel(0,-300);await p.mouse.down();await p.mouse.move(320,370,{steps:4});await p.mouse.up();await bek(500);return a!==await E(()=>camera.position.toArray().join())});
 },
 async notlar(){
  await git('#/bolge/omuz');await bek(400);
  await git('#/yapi/klavikula');await bek(500);
  await T('kalıcılık uyarısı yanlış çıkmıyor',()=>E(()=>!/kalıcı saklamaya/.test(sayfaGovde.textContent)));
  await T('not ekle',async()=>{await p.click('text=Not ekle');await p.fill('#fTitle','Deneme');await p.fill('#fBody','Satır <b>1</b>').catch(()=>p.fill('.form textarea','Satır <b>1</b>'));await p.click('.form .dg.ana');await bek(400);return E(()=>document.querySelector('.not').textContent.slice(0,50))});
  await T('yenileyince duruyor',async()=>{await p.reload();await bek(2500);return E(()=>document.querySelectorAll('.not').length===1)});
  await T('düzenle',async()=>{await p.click('.not >> text=Düzenle');await p.fill('#fTitle','Deneme 2');await p.click('.form .dg.ana');await bek(400);return E(()=>document.querySelector('.not h3').textContent)});
  await T('yedek penceresi',async()=>{await p.click('#menuBtn');await p.click('[data-is=yedek]');await bek(200);await p.click('#bakCopy');await bek(300);const m=await E(()=>[bak.open,bakMsg.textContent,bakText.value.length]);await p.screenshot({path:S+'etk-yedek.png'});return m});
  await T('geri aktar',async()=>{const v=await E(()=>bakText.value);await p.fill('#bakText',v||'[]');await p.click('#bakImport');await bek(300);const m=await E(()=>bakMsg.textContent);await p.fill('#bakText','bozuk');await p.click('#bakImport');await bek(200);const n=await E(()=>bakMsg.textContent);await p.click('#bakClose');return [m,n]});
  await T('not sil (iki adım)',async()=>{await p.click('.not >> text=Sil');await bek(100);await p.click('text=Silmeyi onayla');await bek(300);return E(()=>document.querySelectorAll('.not').length===0)});
  await T('durum penceresi',async()=>{await p.click('#menuBtn');await p.click('[data-is=durum]');await bek(400);await p.screenshot({path:S+'etk-durum.png'});const r=await E(()=>[durum.open,durum.textContent.length]);await p.keyboard.press('Escape');await bek(100);return [...r,await E(()=>durum.open)]});
  await T('kırık canlandırması kapatılır',async()=>{await p.click('#menuBtn');await p.uncheck('#kirikAc');return E(()=>kirikAcik===false)});
  await T('yazı tipi yüklendi',()=>E(()=>[...document.fonts].filter(f=>f.status==='loaded').length));
 },
 async lh(){
  await T('ileri düğmesi',async()=>{const o=[];for(let i=0;i<4;i++){await p.click('#lhOynat >> text=İleri');await bek(1300);o.push(await E(()=>LH.stage))}await p.screenshot({path:S+'etk-lh.png'});return o});
  await T('geri düğmesi',async()=>{await p.click('#lhOynat >> text=Geri');await bek(500);return E(()=>LH.stage)});
  await T('normal anatomi',async()=>{await p.click('text=Normal anatomi');await bek(500);const a=await E(()=>LH.normal);await p.click('text=Normal anatomi');return a});
  await T('evreleri oynat',async()=>{await p.click('text=Evreleri oynat');const o=[];for(let i=0;i<9;i++){await bek(1100);o.push(await E(()=>LH.stage))}return o});
  await T('tip değiştir',async()=>{await p.click('.lhtip a:nth-child(3)');await bek(900);return E(()=>location.hash+' '+LH.stage)});
  await T('çıkınca iskelet geri gelir',async()=>{await git('#/');await bek(1800);await p.screenshot({path:S+'etk-son.png'});return E(()=>[LH.active,boneParts().filter(m=>!m.visible).length])});
 },
 async webglsiz(){ await T('uyarı',()=>E(()=>yukle.textContent.trim()));await T('arama çalışır',async()=>{await p.fill('#q','garden');await bek(200);await p.keyboard.press('Enter');await bek(300);return E(()=>location.hash+' '+sayfaGovde.textContent.length)});await p.screenshot({path:S+'etk-webglsiz.png'});await T('LH sayfası',async()=>{await git('#/lauge-hansen/PER');await bek(300);return E(()=>sayfaGovde.textContent.length)});await T('modele bağlı düğmeler gizli, bölge listesi var',async()=>{await git('#/');await bek(300);return E(()=>!['#bakis','#gorev','#kir','#sistem'].some(q=>document.querySelector(q).offsetWidth)&&document.querySelectorAll('#yukle .cip').length>15)});},
 async hareketsiz(){ await T('hazır, animasyonsuz',()=>E(()=>reduce));await T('kırık anında',async()=>{const q=await E(()=>{const m=byRegion['femur-saft'].find(m=>m.userData.side==='R');const c=kutu([m]).getCenter(new THREE.Vector3()).project(camera),r=canvas.getBoundingClientRect();return [(c.x*.5+.5)*r.width+r.left,(-c.y*.5+.5)*r.height+r.top]});await p.mouse.click(...q);await bek(900);return E(()=>fx&&fx.name)});await T('LH',async()=>{await git('#/lauge-hansen/SER');await bek(500);await p.click('#lhOynat >> text=İleri');await bek(400);return E(()=>LH.stage)}); }
};
await g[G]();await b.close()})();
