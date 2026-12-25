/* Kısaltılmış ve bitişik aramalar, Lauge–Hansen evre adresleri, önizleme etiketleri */
const KOK=require('path').resolve(__dirname,'../..'), fs=require('fs');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:760},reducedMotion:'reduce'});const er=[];let kotu=0;p.on('pageerror',e=>er.push(e.message));
const bak=(ad,tamam,x)=>{ if(!tamam) kotu++; console.log(tamam?'tamam':'HATA ',ad,x===undefined?'':x); };
await p.goto('file://'+KOK+'/index.html');await p.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:60000});
for(const [q,bek] of [['lauge per 1','PER/1'],['lauge per1','PER/1'],['lauge per evre 1','PER/1'],['lauge hansen ser iv','SER/4'],['per 3','PER/3'],['ser4','SER/4'],['lauge sad 2','SAD/2'],['lauge pab 3','PAB/3'],['lauge per','PER/0'],['lauge ser','SER/0'],['lauge sa','SA/0'],['lauge per 5',null],['lauge 2',null],['apc2','APC II/0'],['lc 2','LC II/0'],['kd3m','KD III M/0'],['of3',null],['31a2',null],['23-C3',null],['garden3','III/0'],['laprade tip2a','Tip 2A/0'],['tip1',null],['lc',null],['snac 1','SNAC I/0'],['chen2','Chen II/0'],['of 3',null],['garden 3','III/0']]){
  const r=await p.evaluate(q=>tipAra(q).map(e=>e.t.kod+'/'+e.i),q); bak(q,bek?r.includes(bek)&&(q==='per 3'||r[0]===bek):!r.length,r.join(' ; ')); }
/* siteden kaldırılanlar (KALDIRILAN, js/veri.js) geri gelmemeli */
{ const k=await p.evaluate(()=>[KALDIRILAN.size,KAYIT.filter(o=>KALDIRILAN.has(norm(o.ad))||/^(AO|OTA)/.test(o.ad)).map(o=>o.ad)]); bak('kaldırılan kayıtlar yok',k[0]===17&&!k[1].length,k); }
/* günlük sözcükler, eş anlamlılar, yazım yanlışları: [sorgu, beklenen ilk yapı ya da null, sonuçlarda beklenen kayıt adı parçası] */
for(const [q,y,k] of [['distal radius kırığı','Distal radius','distal radius'],['bilek','Distal radius','ayak bileği'],['bimalleolar','Ayak bileği (malleoller)','malleol'],['boksör kırığı','Metakarplar',''],['schazker',null,'Schatzker'],['galeazi',null,'Galeazzi'],['lis frank',null,'Lisfranc'],['femoral neck','Femur boynu','femur boynu'],['tibial plateau fracture','Tibia plato','tibia plato'],['diz kapağı','Patella','Patella'],['garden',null,'Garden'],['açık kırık',null,'Gustilo']]){
  const r=await p.evaluate(q=>{const d=araHepsi(q);return [d.r.yapi.map(k=>RINFO[k].name),d.r.kayit.slice(0,12).map(o=>o.ad)]},q); bak('arama: '+q,(!y||r[0][0]===y)&&r[1].some(a=>a.includes(k)),r[0][0]+' ; '+r[1][0]); }
bak('anlamsız arama boş',await p.evaluate(()=>{const d=araHepsi('zzqx');return !d.r.kayit.length&&!d.r.yapi.length&&!d.tl.length}));
const dur=()=>p.evaluate(()=>location.hash+' '+LH.type+' '+LH.stage);
const git=async(q,bek)=>{ await p.fill('#q',q);await p.keyboard.press('Enter');await p.waitForTimeout(900);const d=await dur();bak('Enter: '+q,d===bek,d); };
await git('lauge per 1','#/lauge-hansen/PER/1 PER 1');await git('lauge per 3','#/lauge-hansen/PER/3 PER 3');
const n=await p.evaluate(()=>history.length);await p.click('#lhOynat [data-o=i]');await p.waitForTimeout(300);bak('İleri düğmesi adresi günceller',await dur()==='#/lauge-hansen/PER/4 PER 4'&&n===await p.evaluate(()=>history.length),await dur());
await git('lauge per 3','#/lauge-hansen/PER/3 PER 3');await git('lauge sad 2','#/lauge-hansen/SAD/2 SAD 2');await git('lauge ser','#/lauge-hansen/SER SER 0');
await p.goBack();await p.waitForTimeout(900);bak('geri tuşu',await dur()==='#/lauge-hansen/SAD/2 SAD 2',await dur());
await p.goto('file://'+KOK+'/index.html#/lauge-hansen/PER/2');await p.reload();await p.waitForFunction(()=>document.body.classList.contains('hazir')&&(typeof yumusakSuren==='undefined'||!yumusakSuren),null,{timeout:60000});await p.waitForTimeout(500);bak('doğrudan adres',await dur()==='#/lauge-hansen/PER/2 PER 2',await dur());
const h=fs.readFileSync(KOK+'/index.html','utf8'), m=x=>(h.match(new RegExp('<meta property="og:'+x+'" content="([^"]+)"'))||[])[1];
['title','description','url','image'].forEach(x=>bak('og:'+x,!!m(x),m(x))); const g=KOK+'/'+(m('image')||'').replace(m('url'),''); bak('önizleme görseli depoda',fs.existsSync(g));
bak('sayfa hatası yok',!er.length,er);await b.close();process.exit(kotu?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
