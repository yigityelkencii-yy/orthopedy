/* Kısaltılmış ve bitişik aramalar, Lauge–Hansen evre adresleri, önizleme etiketleri */
const KOK=require('path').resolve(__dirname,'../..'), fs=require('fs');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760},reducedMotion:'reduce'});const er=[];let kotu=0;p.on('pageerror',e=>er.push(e.message));
const bak=(ad,tamam,x)=>{ if(!tamam) kotu++; console.log(tamam?'tamam':'HATA ',ad,x===undefined?'':x); };
await p.goto('file://'+KOK+'/index.html');await p.waitForFunction(()=>document.body.classList.contains('hazir'),null,{timeout:60000});
for(const [q,bek] of [['lauge per 1','PER/1'],['lauge per1','PER/1'],['lauge per evre 1','PER/1'],['lauge hansen ser iv','SER/4'],['per 3','PER/3'],['ser4','SER/4'],['lauge sad 2','SAD/2'],['lauge pab 3','PAB/3'],['lauge per','PER/0'],['lauge ser','SER/0'],['lauge sa','SA/0'],['lauge per 5',null],['lauge 2',null],['apc2','APC II/0'],['lc 2','LC II/0'],['kd3m','KD III M/0'],['of3','OF 3/0'],['garden3','III/0'],['laprade tip2a','Tip 2A/0'],['tip1',null],['lc',null],['snac 1','SNAC I/0'],['chen2','Chen II/0'],['of 3','OF 3/0'],['garden 3','III/0']]){
  const r=await p.evaluate(q=>tipAra(q).map(e=>e.t.kod+'/'+e.i),q); bak(q,bek?r.includes(bek)&&(q==='per 3'||r[0]===bek):!r.length,r.join(' ; ')); }
const dur=()=>p.evaluate(()=>location.hash+' '+LH.type+' '+LH.stage);
const git=async(q,bek)=>{ await p.fill('#q',q);await p.keyboard.press('Enter');await p.waitForTimeout(900);const d=await dur();bak('Enter: '+q,d===bek,d); };
await git('lauge per 1','#/lauge-hansen/PER/1 PER 1');await git('lauge per 3','#/lauge-hansen/PER/3 PER 3');
const n=await p.evaluate(()=>history.length);await p.click('#lhOynat [data-o=i]');await p.waitForTimeout(300);bak('İleri düğmesi adresi günceller',await dur()==='#/lauge-hansen/PER/4 PER 4'&&n===await p.evaluate(()=>history.length),await dur());
await git('lauge per 3','#/lauge-hansen/PER/3 PER 3');await git('lauge sad 2','#/lauge-hansen/SAD/2 SAD 2');await git('lauge ser','#/lauge-hansen/SER SER 0');
await p.goBack();await p.waitForTimeout(900);bak('geri tuşu',await dur()==='#/lauge-hansen/SAD/2 SAD 2',await dur());
await p.goto('file://'+KOK+'/index.html#/lauge-hansen/PER/2');await p.reload();await p.waitForFunction(()=>document.body.classList.contains('hazir'),null,{timeout:60000});await p.waitForTimeout(500);bak('doğrudan adres',await dur()==='#/lauge-hansen/PER/2 PER 2',await dur());
const h=fs.readFileSync(KOK+'/index.html','utf8'), m=x=>(h.match(new RegExp('<meta property="og:'+x+'" content="([^"]+)"'))||[])[1];
['title','description','url','image'].forEach(x=>bak('og:'+x,!!m(x),m(x))); const g=KOK+'/'+(m('image')||'').replace(m('url'),''); bak('önizleme görseli depoda',fs.existsSync(g));
bak('sayfa hatası yok',!er.length,er);await b.close();process.exit(kotu?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
