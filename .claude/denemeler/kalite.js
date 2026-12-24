// görüntü kalitesi: (1) fare modelin dışında bırakılınca yüzey inceltmesi sürer mi, (2) kısa yavaşlamadan sonra çözünürlük gidip gelmeden yükselir mi
const {chromium}=require('playwright');const p=process.argv[2]||8766;let hata=0;const yaz=(ok,ad,x)=>{if(!ok)hata++;console.log((ok?'tamam ':'HATA ')+ad+' → '+JSON.stringify(x))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ac=async()=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:1000,height:640},deviceScaleFactor:2});const g=await c.newPage();g.on('pageerror',e=>yaz(false,'sayfa hatası',e.message));await g.goto(`http://127.0.0.1:${p}/index.html`);await g.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:60000});await g.evaluate(()=>{renderer.render=()=>{}});return g};
// 1: gerçek fare; bırakma yeri tuval dışındaki bir öğe
await Promise.all(['üst çubuk','etiket','iptal'].map(async yer=>{const g=await ac();
 const n=await g.evaluate(y=>{const r=canvas.getBoundingClientRect();let a=null;for(let i=2;i<innerWidth&&!a;i+=7)for(let j=2;j<innerHeight;j+=7)if(document.elementFromPoint(i,j)===canvas&&document.elementFromPoint(i+60,j+20)===canvas){a=[i,j];break}
  const e=y==='etiket'?[...document.querySelectorAll('#etiketler .et')].find(e=>{const q=e.getBoundingClientRect();return e.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2))}):document.querySelector('header');const q=e.getBoundingClientRect();return {a,son:[q.x+q.width/2,q.y+q.height/2]}},yer);
 await g.mouse.move(...n.a);await g.mouse.down();await g.mouse.move(n.a[0]+60,n.a[1]+20,{steps:4});
 if(yer==='iptal')await g.evaluate(()=>canvas.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:1})));else await g.mouse.move(...n.son,{steps:4});
 const basili=await g.evaluate(()=>!!bas);const once=await g.evaluate(()=>incelen?incelen.length:-1);
 if(yer!=='iptal')await g.mouse.up();
 const bitti=await g.waitForFunction(()=>incelen&&!incelen.length&&!incelIs,null,{timeout:25000}).then(()=>true,()=>false);
 yaz(bitti,'inceltme, bırakma: '+yer,{basili,once,kalan:await g.evaluate(()=>incelen?incelen.length:-1),bas:await g.evaluate(()=>!!bas)});await g.context().close()}));
// 2: döngü elle, yapay kare süreleriyle yürütülür
const g=await ac();await g.waitForFunction(()=>incelen&&!incelen.length&&!incelIs,null,{timeout:60000});
const r=await g.evaluate(()=>{window.requestAnimationFrame=()=>0;const sifir=()=>{sev=0;sevKilit=false;sevOnce=0;sureler.length=0;if(typeof sevIyi!=='undefined'){sevIyi=0;sevBekle=4;sevDene=false}};let t=performance.now()+1000,a=0;
 const oyna=(n,sure,dur)=>{let deg=0,e=sev,x=0;const iz=[];for(let i=0;i<n;i++){t+=sure(i,kal);if(!dur||i%dur<dur*.6){a+=.01;const c=controls.target,d=2;camera.position.set(c.x+Math.sin(a)*d,c.y,c.z+Math.cos(a)*d);ciz()}loop(t);if(sev!==e){deg++;e=sev;iz.push([i,sev])}x+=sev}return {son:sev,deg,ort:+(x/n).toFixed(2),iz:iz.slice(0,16)}};
 const o={};
 sifir();oyna(60,()=>16.7);o.kisa=[oyna(40,(i,k)=>[40,28,20][k]),oyna(400,()=>16.7)];
 sifir();o.agir=[oyna(60,(i,k)=>[70,45,30][k]),oyna(400,()=>16.7)];
 sifir();o.kilit=[oyna(60,(i,k)=>[40,30,30][k]),oyna(400,()=>16.7)];
 sifir();oyna(40,(i,k)=>[40,28,20][k]);o.durkalk=oyna(600,()=>16.7,50);
 sifir();o.yavas=oyna(7200,(i,k)=>[33,16.7,16.7][k]);
 sifir();o.otuzHz=oyna(1200,()=>33.3);
 sifir();o.hizli=oyna(1200,()=>16.7);
 o.dur=(()=>{for(let i=0;i<60;i++)loop(t+=16.7);return kal})();return o});
yaz(r.kisa[0].son>0&&r.kisa[1].son===0,'kısa yavaşlamadan sonra tam çözünürlük',r.kisa);
yaz(r.agir[0].son>0&&r.agir[1].son===0,'iki basamak düştükten sonra',r.agir);
yaz(r.kilit[1].son===0,'ikinci düşüş işe yaramayınca da yükselir',r.kilit);
yaz(r.durkalk.son===0,'dura kalka çevirirken yükselir',r.durkalk);
yaz(r.yavas.deg<=20&&r.yavas.ort>.9,'sürekli yavaş cihaz, 2 dk: gidip gelmez',r.yavas);
yaz(r.otuzHz.son===0&&r.otuzHz.deg<=2,'30 Hz ekran tam kalitede',r.otuzHz);yaz(r.hizli.deg===0,'hızlı cihaz hiç düşmez',r.hizli);yaz(r.dur===0,'durunca tam çözünürlük',r.dur);
await b.close();process.exit(hata?1:0)})().catch(e=>{console.log('HATA',e.message);process.exit(1)});
