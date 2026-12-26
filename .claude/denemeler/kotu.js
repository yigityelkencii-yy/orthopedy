const {chromium}=require('playwright');const [,,p,mod]=process.argv;(async()=>{const b=await chromium.launch();const tel=mod!=='masa';const c=await b.newContext({serviceWorkers:'block',viewport:tel?{width:390,height:844}:{width:900,height:620},hasTouch:tel,isMobile:tel,reducedMotion:mod==='azalt'?'reduce':'no-preference'});const g=await c.newPage();let e=0;g.on('pageerror',x=>{if(e++<3)console.log('ERR',x.stack.slice(0,300))});
await g.goto(`http://localhost:${p}/index.html`);await g.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:40000});await g.waitForFunction(()=>incelen&&!incelen.length&&isitan,null,{timeout:40000});
const D=()=>g.evaluate(()=>({strike:!!strike,fx:fx&&fx.name,gor:!!(efk&&efk.g.visible),bomba:!!(efk&&efk.bomba.visible),cekic:hammer.g.visible,isik:dolgu.intensity,kay:+root.position.distanceTo(rootBase).toFixed(5),sayfa:location.hash,LH:LH.active}));
const sec=a=>g.evaluate(a=>document.querySelector(`[data-alet=${a}]`).click(),a);
const vur=k=>g.evaluate(k=>{const m=byRegion[k].find(m=>m.userData.side==='R'||m.userData.side==='M');const off=camera.position.clone().sub(controls.target),bb=kutu([m]).getCenter(new THREE.Vector3());D.taraf='R';D.tiklama=true;git(YAPI(k));const y=Math.max(.42,m.geometry.boundingSphere.radius*5);flyTo(bb,bb.clone().addScaledVector(off.normalize(),y));startStrike(m,root.worldToLocal(bb.clone()),off,y);renderer.info.programs&&(window.__pr=renderer.info.programs.length)},k);
const bekle=ms=>g.waitForTimeout(ms), sonuc=async ad=>{await g.waitForFunction(()=>!strike&&!camTween&&(!fx||fx.p>=1||fx.dir<0),null,{timeout:15000}).catch(()=>console.log('  ZAMAN AŞIMI'));await bekle(300);const d=await D();const kotu=d.strike||d.gor||d.bomba||d.cekic||Math.abs(d.isik-.22)>1e-6||d.kay>1e-4;console.log(kotu?'KÖTÜ ':'tamam',ad,JSON.stringify(d))};
if(tel){console.log('şimşek düğmesi',JSON.stringify(await g.evaluate(()=>{const r=document.querySelector('[data-alet=yildirim]').getBoundingClientRect();return [r.width,r.height]})));await g.tap('[data-alet=yildirim]');await g.screenshot({path:process.argv[4]+'/alet/tel-ev.png'});await g.tap('[data-alet=cekic]')}
if(mod==='azalt'){for(const a of ['patlama','yildirim']){await sec(a);console.log(await g.textContent('#fxnote'));await vur('femur-saft');await sonuc(a)}}
else for(const a of mod==='masa'?['patlama']:['yildirim']){await sec(a);
 await vur('femur-saft');await g.waitForFunction(()=>fx,null,{timeout:15000});console.log('  vuruşta yeni gölgelendirici',await g.evaluate(()=>renderer.info.programs.length-__pr));await sonuc(a+' femur');
 await vur('tibia-plato');await bekle(500);await g.evaluate(()=>location.hash='#/');await sonuc('vuruş öncesi ana sayfa');
 await vur('pelvis');await bekle(500);await g.evaluate(()=>location.hash='#/lauge-hansen/SER');await bekle(600);await sonuc('vuruş öncesi LH');
 await g.evaluate(()=>location.hash='#/');await bekle(500);
 await vur('pelvis');await bekle(450);await vur('klavikula');await bekle(450);await vur('femur-saft');await sonuc('üst üste üç kemik');
 await vur('klavikula');await bekle(500);await g.evaluate(()=>location.hash='#/kayit/schatzker/tip/ii');await bekle(500);await sonuc('vuruş öncesi tip');
 await vur('klavikula');await bekle(500);await g.evaluate(()=>$('normalBtn').click());await sonuc('sıfırla');
 await sec(a==='patlama'?'yildirim':'patlama');await vur('pelvis');await bekle(700);await sec('cekic');await sonuc('ortada alet değişti');await vur('klavikula');await sonuc('çekiç');
 await g.evaluate(()=>$('kirikAc').click());await sec(a);console.log('  kırık yeniden açık',await g.evaluate(()=>[kirikAcik,$('kirikAc').checked]));}
console.log('hata',e);await b.close()})().catch(e=>{console.log('HATA',e.message);process.exit(1)});
