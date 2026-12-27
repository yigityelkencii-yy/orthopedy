/* Hız ölçütü: siteyi üç cihaz düzeyinde açar, .claude/sinirlar.json ile karşılaştırır; sınır aşılırsa adını yazar ve hata koduyla biter.
   node .claude/denemeler/olcut.mjs [yavas|orta|masa …] [--yaz=dosya.json] [--ilk]
   Sınırlar açılış animasyonunu görmüş ziyaretçi içindir. --ilk yalnız ilk ziyareti ölçer: animasyonlu açılışta inen, atlasın hazır olduğu an, filmin başı ve sonu, "Atla"ya basılırsa atlasın göründüğü an.
   Tarayıcı: "playwright" ya da "playwright-core" + "@sparticuz/chromium" (kurulu oldukları klasör DENEME ortam değişkeniyle verilebilir).
   Çizim çağrıları sayılır ama yapılmaz: ekran kartının süresi burada ölçülmez, gerçek telefonun yerini tutmaz.
   Süreler, bu bilgisayarın hızına göre düzeltilir (kiyasMs: sınırların konduğu bilgisayarda sabit bir hesabın süresi). */
import http from 'http'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const BU=path.dirname(fileURLToPath(import.meta.url)), KOK=path.join(BU,'../..'), S=JSON.parse(fs.readFileSync(path.join(BU,'../sinirlar.json'))), arg=process.argv.slice(2), yaz=(arg.find(a=>a.startsWith('--yaz='))||'').slice(6), duzey=arg.filter(a=>!a.startsWith('--'));
const DUZEY={yavas:{yavaslat:4,mbit:10,tel:true,kip:'hafif'},orta:{yavaslat:2,mbit:30,tel:true,kip:'hafif'},masa:{yavaslat:1,mbit:50,tel:false,kip:'ayrintili'}};

/* ---------- tarayıcı ve sıkıştıran sunucu (GitHub Pages gibi) ---------- */
async function tarayici(){ const args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
  for(const yer of [process.env.DENEME,KOK,process.cwd()].filter(Boolean)){ const r=createRequire(path.join(yer,'x.js')); for(const [ad,yol] of [['playwright',null],['playwright-core','@sparticuz/chromium']]) try{ const {chromium}=r(ad), c=yol&&(await import(r.resolve(yol))).default; return await chromium.launch({args,...(c?{executablePath:await c.executablePath()}:{})}); }catch(e){ if(!/Cannot find|Executable doesn't exist/.test(e.message)) throw e; } }
  throw new Error('Tarayıcı bulunamadı: boş bir klasörde "npm i playwright-core @sparticuz/chromium" çalıştırıp klasörü DENEME ile verin.'); }
const TUR={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',jpg:'image/jpeg',webp:'image/webp',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'}, onb=new Map();
const sunucu=http.createServer((q,r)=>{ let y=decodeURIComponent(q.url.split('?')[0]); if(y.endsWith('/')) y+='index.html'; const f=path.join(KOK,path.normalize(y)), u=path.extname(f).slice(1); let b=onb.get(f); try{ if(!b){ b=fs.readFileSync(f); if(/^(html|js|css|json|webmanifest)$/.test(u)) b=zlib.gzipSync(b,{level:6}); onb.set(f,b); } }catch(e){ r.writeHead(404); return r.end(); }
  r.writeHead(200,{'content-type':TUR[u]||'application/octet-stream','content-length':b.length,...(b[0]===31&&b[1]===139?{'content-encoding':'gzip'}:{})}); r.end(b); });
await new Promise(r=>sunucu.listen(0,'127.0.0.1',r)); const ADRES=`http://127.0.0.1:${sunucu.address().port}/`;

const orta=l=>{ l=l.slice().sort((a,b)=>a-b); return l[l.length>>1]||0; }, y1=n=>Math.round(n*10)/10, enCok=l=>Math.round(Math.max(0,...l));
async function ilkOlc(b,o,atla){
  const c=await b.newContext({viewport:o.tel?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:o.tel?2:1,isMobile:o.tel,hasTouch:o.tel,locale:'tr-TR',serviceWorkers:'block'}), g=await c.newPage(), s=await c.newCDPSession(g), hata=[]; g.on('pageerror',e=>hata.push(String(e).slice(0,200)));
  await g.addInitScript(({kip,atla})=>{ localStorage.setItem('gorunum-kip',JSON.stringify({secim:kip,hiz:kip})); const O=window.__o={don:[]}, R=window.requestAnimationFrame.bind(window), n=()=>Math.round(performance.now()); Object.defineProperty(navigator,'deviceMemory',{value:8}); Object.defineProperty(navigator,'hardwareConcurrency',{value:8}); Object.defineProperty(navigator,'connection',{value:undefined});
    new PerformanceObserver(l=>l.getEntries().forEach(e=>O.don.push(e.duration))).observe({type:'longtask',buffered:true}); for(const P of [WebGL2RenderingContext.prototype,WebGLRenderingContext.prototype]) for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']) if(P[n]) P[n]=function(){};
    let y=false; const izle=()=>{ const a=document.getElementById('acilis'), h=document.body&&document.body.classList.contains('hazir'), u=document.getElementById('yukle'); if(u) y=true; if(a&&!O.perdeMs) O.perdeMs=n(); if(y&&!u&&!O.atlasMs){ O.atlasMs=n(); if(atla&&a) a.querySelector('button').click(); } if(a&&a.classList.contains('oyna')&&!O.filmMs) O.filmMs=n(); if(a&&a.classList.contains('git')&&!O.sonMs) O.sonMs=n(); if(h&&!O.hazirMs) O.hazirMs=n(); R(izle); }; R(izle); },{kip:o.kip,atla});
  await s.send('Network.enable'); let bayt=0; s.on('Network.loadingFinished',e=>bayt+=e.encodedDataLength); await s.send('Emulation.setCPUThrottlingRate',{rate:o.yavaslat}); await s.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:o.mbit*1e6/8,uploadThroughput:3e6/8});
  await g.goto(ADRES,{waitUntil:'commit'}); await g.waitForFunction(()=>window.__o&&__o.hazirMs&&!yumusakSuren,null,{timeout:120000,polling:100}); await g.waitForTimeout(500); const Y=await g.evaluate(()=>{ const {don,...x}=__o; return {...x,enUzunDuraklamaMs:Math.round(Math.max(0,...don))}; }); Y.inenKB=Math.round(bayt/1024); await c.close(); return {Y,hata}; }
async function olc(b,o){
  const c=await b.newContext({viewport:o.tel?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:o.tel?2:1,isMobile:o.tel,hasTouch:o.tel,locale:'tr-TR',serviceWorkers:'block'}), g=await c.newPage(), s=await c.newCDPSession(g), hata=[]; g.on('pageerror',e=>hata.push(String(e).slice(0,200)));
  await g.addInitScript(kip=>{ localStorage.setItem('acilis-animasyonu','2'); localStorage.setItem('gorunum-kip',JSON.stringify({secim:kip,hiz:kip})); const O=window.__o={don:[],kare:[],cag:0,ucg:0,say:0}, R=window.requestAnimationFrame.bind(window);
    new PerformanceObserver(l=>l.getEntries().forEach(e=>O.don.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true});
    window.requestAnimationFrame=f=>R(t=>{ const a=performance.now(), k=O.cag; f(t); if(O.cag>k){ O.kare.push(performance.now()-a); O.say++; } });
    for(const P of [WebGL2RenderingContext.prototype,WebGLRenderingContext.prototype]) for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']) if(P[n]) P[n]=function(m,a,b){ O.cag++; O.ucg+=(n.startsWith('drawE')?a:b)/3; };
    let v=false; const izle=()=>{ const y=document.getElementById('yukle'); if(y) v=true; else if(v){ O.gor=performance.now(); return; } R(izle); }; R(izle); },o.kip);
  await s.send('Network.enable'); let bayt=0; s.on('Network.loadingFinished',e=>bayt+=e.encodedDataLength);
  await s.send('Emulation.setCPUThrottlingRate',{rate:o.yavaslat}); await s.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:o.mbit*1e6/8,uploadThroughput:3e6/8});
  const Y={}, don=()=>g.evaluate(()=>__o.don.map(x=>x[1]));
  const bellek=async()=>{ await s.send('HeapProfiler.collectGarbage'); const h=await s.send('Runtime.getHeapUsage'); return Math.round((h.usedSize+(h.backingStorageSize||0))/1e6); };
  /* sayfa durulana dek bekle: kamera durdu, yükleme bitti, 350 ms yeni kare yok */
  const git=async kod=>{ await g.evaluate(()=>{ __o.don.length=0; }); await g.evaluate(kod); await g.evaluate(async()=>{ for(let i=0;i<150;i++){ const a=__o.say; await new Promise(r=>setTimeout(r,350)); if(!camTween&&__o.say===a&&!$('fxnote').textContent.includes('yükleniyor')) return; } }); return enCok(await don()); };
  const dondur=async()=>{ const x=await g.evaluate(async()=>{ const O=__o; sevKilit=true; sev=0; kaliteKoy(0); await new Promise(r=>setTimeout(r,100)); O.kare.length=0; const c0=O.cag,u0=O.ucg, ek=new THREE.Vector3(0,1,0); for(let i=0;i<40;i++){ await new Promise(r=>requestAnimationFrame(r)); const p=camera.position.clone().sub(controls.target).applyAxisAngle(ek,.04); camera.position.copy(p.add(controls.target)); } const n=O.kare.length; return {k:O.kare.slice(),c:(O.cag-c0)/n,u:(O.ucg-u0)/n}; }); return [y1(orta(x.k)),Math.round(x.c),Math.round(x.u/1000)]; };
  await g.goto(ADRES,{waitUntil:'commit'}); await g.waitForFunction(()=>window.__o&&__o.gor,null,{timeout:120000,polling:50}); Y.ilkGorunumKB=Math.round(bayt/1024);
  await g.waitForFunction(()=>document.body.classList.contains('hazir')&&!yumusakSuren&&incelen&&!incelen.length&&!incelIs&&isitan,null,{timeout:240000,polling:100}); await g.waitForTimeout(500);
  Y.acilisKB=Math.round(bayt/1024); Y.ilkGorunumMs=Math.round(await g.evaluate(()=>__o.gor)); Y.acilisDonmaMs=enCok(await don()); Y.acilisBellekMB=await bellek();
  Y.durgunKare=await g.evaluate(async()=>{ const a=__o.say; await new Promise(r=>setTimeout(r,2000)); return __o.say-a; });
  [Y.evKareMs,Y.evCizim,Y.evBinUcgen]=await dondur();
  Y.bolgeDonmaMs=Math.max(await git("location.hash='#/bolge/distal-femur'"),await git("location.hash='#/bolge/proksimal-humerus'")); await git("location.hash='#/'");
  Y.katmanDonmaMs=await git("Object.keys(LAY.bolge).forEach(b=>LAY.bolge[b]=true); LAY.kas=LAY.sinir=LAY.arter=LAY.ven=true; applyLayers();"); [Y.katmanKareMs,Y.katmanCizim,Y.katmanBinUcgen]=await dondur(); Y.katmanBellekMB=await bellek();
  await g.evaluate(async()=>{ if(window.gerek) await gerek('akim'); AKIM.koy(true); AKIM.oynat(true); }); await g.waitForTimeout(1200); Y.akimKareMs=y1(orta(await g.evaluate(async()=>{ __o.kare.length=0; await new Promise(r=>setTimeout(r,2500)); return __o.kare; }))); await g.evaluate(()=>AKIM.koy(false));
  /* kas hareketi: sıradan durum, yalnız kasın kendi görünümü */
  await git("Object.keys(LAY.bolge).forEach(b=>LAY.bolge[b]=false); LAY.kas=LAY.sinir=LAY.arter=LAY.ven=false; applyLayers(); location.hash='#/yapi/ks-biseps-uzun'"); await g.waitForFunction(()=>document.querySelector('.hrk-s .dg'),null,{timeout:30000});
  const h=await g.evaluate(async()=>{ __o.don.length=0; document.querySelector('.hrk-s .dg').click(); await new Promise(r=>setTimeout(r,1500)); __o.kare.length=0; await new Promise(r=>setTimeout(r,2500)); const k=__o.kare.slice(), d=__o.don.map(x=>x[1]); HRKA.kapat(); return {k,d}; }); Y.hareketDonmaMs=enCok(h.d); Y.hareketKareMs=y1(orta(h.k));
  await c.close(); return {Y,hata}; }

const b=await tarayici(); let kotu=0; const cikti={}, p0=await b.newPage(), kiyas=orta(await p0.evaluate(()=>Array.from({length:7},()=>{ const t=performance.now(); let x=1; const m=new Map(); for(let i=0;i<4e5;i++){ x=(x*16807)%2147483647; m.set(x&8191,(m.get(x&8191)||0)+Math.sqrt(x)); } return performance.now()-t; }))); await p0.close();
const oran=Math.max(.5,Math.min(3,kiyas/S.kiyasMs)); console.log(`bu bilgisayar: ${kiyas.toFixed(0)} ms, kıyas ${S.kiyasMs} ms, süre sınırları ×${oran.toFixed(2)}`);
if(arg.includes('--ilk')){ for(const d of duzey.length?duzey:Object.keys(DUZEY)) for(const atla of [false,true]){ const {Y,hata}=await ilkOlc(b,DUZEY[d],atla); console.log(S.ad[d]+(atla?', Atla’ya basınca':', animasyon izlenince')+': '+JSON.stringify(Y)+(hata.length?' HATA '+hata.join(' | '):'')); } await b.close(); sunucu.close(); process.exit(0); }
for(const d of duzey.length?duzey:Object.keys(DUZEY)){ const {Y,hata}=await olc(b,DUZEY[d]); cikti[d]=Y; console.log('\n'+S.ad[d]);
  for(const [k,v] of Object.entries(Y)){ const [ad,birim]=S.olcu[k], sn=S.sinir[d][k], L=sn==null?null:/Ms$/.test(k)?sn*oran:sn, a=L!=null&&v>L; if(a) kotu++; console.log(`  ${a?'AŞTI ':'tamam'} ${ad}: ${v} ${birim}${L==null?'':` (sınır ${Math.round(L)})`}`); }
  if(hata.length){ kotu++; console.log('  SAYFA HATASI: '+hata.join(' | ')); } }
if(yaz) fs.writeFileSync(yaz,JSON.stringify(cikti,null,1)); await b.close(); sunucu.close(); console.log(kotu?`\n${kotu} sınır aşıldı: yayın sorulmadan önce düzeltilmeli.`:'\nBütün sınırlar içinde.'); process.exit(kotu?1:0);
