const KOK=require('path').resolve(__dirname,'../..');
// canlandırma açık: açma, tip değiştirme, kapatma, taraf, katman, kesit, geri, sıfırla, arama
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1100,height:640}});p.setDefaultTimeout(9000);p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));
await p.goto('http://127.0.0.1:8766/#/kayit/schatzker/tibia-plato');await p.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:40000});
const D=()=>p.evaluate(()=>({fx:fx?+fx.p.toFixed(2):null,taraf:SELX.side,et:[...document.querySelectorAll('.et')].map(e=>e.textContent),sec:[...document.querySelectorAll('.tk [aria-pressed=true]')].map(e=>e.textContent).join('/'),gizli:boneParts().filter(m=>!m.visible&&/tibia/.test(m.userData.k)).length,sayfa:location.hash}));
const say=async(a,s=1800)=>{await p.waitForTimeout(s);console.log(a,JSON.stringify(await D()))};const tik=async(x)=>{try{await p.click(x)}catch(e){console.log('TIK YOK',x)}};
await say('ilk',300);await tik('.tk .sec button[data-k=II]');await say('II');await tik('.tk .sec button[data-k=VI]');await say('VI');
await tik('.tk [data-t=L]');await say('Sol taraf');await tik('.tk .sec button[data-k=IV]');await say('IV sol');await tik('.tk-b');await say('tablodan I');
await tik('.tk .sec button[data-k=I]');await say('aynı tipe basınca kapanır',2200);
await tik('.tk .sec button[data-k=III]');await say('III');await p.evaluate(()=>{LAY.kesit='x';applyLayers();ciz(true)});await say('kesit',400);await p.screenshot({path:'../shots/k1.png'});await p.evaluate(()=>{LAY.kesit='yok';applyLayers()});
await p.click('text=Sıfırla');await say('sıfırla');await p.evaluate(()=>git('#/'));await say('ana sayfa');
await p.fill('#q','garden iii');await p.waitForTimeout(400);console.log('arama',await p.evaluate(()=>document.querySelector('#sonuc').innerText.slice(0,200)));await p.fill('#q','');
await b.close()})()
