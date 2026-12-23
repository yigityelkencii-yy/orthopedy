const KOK=require('path').resolve(__dirname,'../..');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760},reducedMotion:'reduce'});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
const U='file://'+(process.argv[2]||''+KOK+'')+'/index.html';await p.goto(U+'#/kayit/garden/tip/iii');await p.waitForFunction(()=>document.body.classList.contains('hazir'),null,{timeout:45000});await p.waitForTimeout(500);
const dur=()=>p.evaluate(()=>[location.hash,TK.acik&&TK.acik.ad||(TK.acik?'açık':'kapalı'),[...document.querySelectorAll('.tk .sec [aria-pressed=true]')].map(x=>x.textContent).join('/'),fxnote.textContent].join(' | '));
console.log('ilk açılış',await dur());
for(const q of ['garden 3','garden iii','garden','weber c','schatzker 6','schatzker 2','vancouver b2','44b2','31a2','ao 43c3','gustilo 3b','apc 2','neer 3','levine 2a','mayo 2b','iia','salter 2','tlics burst','lauge ser','kfuri 3','boyd 4','tip 3','rockwood v','seddon','sanders 2b','pauwels 5']){
 const r=await p.evaluate(q=>{const t=performance.now(),l=tipAra(q);return [Math.round(performance.now()-t)+'ms',...l.slice(0,4).map(e=>e.o.ad.slice(0,28)+' → '+e.t.kod.slice(0,18)+(e.i?'/'+e.x.slice(0,16):'')+(e.t.uc3b?'*':'')),'‖ '+ara(q,5).kayit.slice(0,2).map(o=>o.ad.slice(0,24)).join(' ; ')].join(' | ')},q);console.log(q,'⇒',r);}
await p.fill('#q','vancouver b2');await p.keyboard.press('Enter');await p.waitForTimeout(1500);console.log('enter',await dur());
await p.evaluate(()=>location.hash='#/kayit/ucs-birlesik-periprostetik-kirik-siniflamasi/tip/b/2');await p.waitForTimeout(2500);console.log('alt',await dur());
await p.click('.tk-kapat');await p.waitForTimeout(400);console.log('sağlam',await dur());
await p.evaluate(()=>location.hash=tipAdres(KAYIT.find(o=>o.ad.startsWith('Gustilo')),'IIIB'));await p.waitForTimeout(300);console.log(await p.evaluate(()=>JSON.stringify(kayitTipleri(D.kayit).map(x=>x.kod))));
const k=await p.evaluate(()=>{const h=[];KAYIT.forEach(o=>{const g=new Set();kayitTipleri(o).forEach(t=>{const s=tipSlug(t.kod);if(!s||g.has(s))h.push(o.ad.slice(0,30)+': '+t.kod);g.add(s)})});return h.slice(0,20)});console.log('çakışan slug',k);
console.log('geri',await p.evaluate(()=>history.length),'hatalar',er);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
