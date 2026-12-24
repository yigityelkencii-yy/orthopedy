// node panel-his.js 8766 : panelin hissi. Savurma, hareket ederken tutma, aşağı çekip kapatma, üst sınırda esneme, yavaş kısa çekme
const {chromium}=require('playwright');(async()=>{const p=process.argv[2]||8766;const b=await chromium.launch();const g=await(await b.newContext({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true,isMobile:true})).newPage();let kotu=0;g.on('pageerror',e=>{kotu++;console.log('ERR',e.message)});
await g.goto(`http://127.0.0.1:${p}/#/yapi/distal-femur`);await g.waitForFunction(()=>document.body.classList.contains('hazir')&&!yumusakSuren,null,{timeout:60000});await g.waitForTimeout(700);
const r=await g.evaluate(async()=>{renderer.render=()=>{};const o={},s=sayfa,U=()=>s.getBoundingClientRect().top-$('alan').getBoundingClientRect().top,bek=ms=>new Promise(r=>setTimeout(r,ms));s.setPointerCapture=()=>{};const H=$('alan').clientHeight,Y=.42*H;
 let z=1000;const pe=(t,y,dt)=>{z+=dt||0;const e=new PointerEvent(t,{pointerId:5,isPrimary:true,pointerType:'touch',clientX:60,clientY:y,bubbles:true});Object.defineProperty(e,'timeStamp',{value:z});$('sayfaUst').dispatchEvent(e)};
 const cek=async(y0,y1,ms,n=8)=>{pe('pointerdown',y0);for(let i=1;i<=n;i++)pe('pointermove',y0+(y1-y0)*i/n,ms/n);pe('pointerup',y1,1);await bek(1000)};
 const yakin=(a,b)=>Math.abs(a-b)<2;
 await cek(500,475,25);o['kısa hızlı savurma açar']=s.dataset.boy==='tam'&&yakin(U(),0);
 await cek(300,330,400);o['yavaş 30 px geri döner']=s.dataset.boy==='tam'&&yakin(U(),0);
 await cek(300,360,30);o['tam boydan savurma yarıma iner']=s.dataset.boy==='yarim'&&yakin(U(),Y)&&D.sayfa==='yapi';
 s.dataset.boy='tam';await bek(80);const a=U();pe('pointerdown',400);const b1=U();await bek(80);const b2=U();pe('pointermove',408,16);const c=U();o['tutulunca durur']=Math.abs(b1-a)<12&&Math.abs(b2-b1)<.5&&a>5;o['tutunca sıçramaz '+[a,b1,b2,c].map(Math.round)]=Math.abs(c-b2)<9;pe('pointerup',408,200);await bek(900);
 s.dataset.boy='tam';await bek(900);pe('pointerdown',300);pe('pointermove',290,16);pe('pointermove',200,16);const e=U();o['üst sınırda esner '+Math.round(e)]=e<-20&&e>-90;pe('pointerup',200,200);await bek(900);o['esneyince yerine döner']=yakin(U(),0)&&!s.getAttribute('style');
 s.dataset.boy='yarim';await bek(900);await cek(500,560,500);o['yarımdan az çekme kapatmaz']=D.sayfa==='yapi'&&yakin(U(),Y);
 await cek(500,790,600);o['aşağı çekince kapanır']=D.sayfa==='ev'&&document.body.dataset.sayfa==='kapali'&&!s.getAttribute('style');
 git('#/yapi/distal-femur');await bek(900);o['yeniden açılır']=yakin(U(),Y);await cek(500,570,40);o['aşağı savurma kapatır']=D.sayfa==='ev';return o});
for(const [k,v] of Object.entries(r)){if(!v)kotu++;console.log(v?'tamam ':'KUSUR ',k)}await b.close();process.exit(kotu?1:0)})().catch(e=>{console.log('HATA',e.message);process.exit(1)});
