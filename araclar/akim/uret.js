/* Akım ve ileti canlandırmasının yön ve uzaklık tablosu: veri/akim-yol.js. Çalıştırma: node araclar/akim/uret.js
   Her damar ve sinir yolu için: a = başlangıcın, b = bitişin merkeze uzaklığı (mm; damarda kalp yönü, sinirde omurilik), tür ve varsa türün değiştiği yer.
   Yollar değişirse (araclar/anatomi/) yeniden çalıştırılır. Uçları başka bir yola değmeyenleri ekrana yazar: yön denetimi budur. */
const fs=require('fs'), path=require('path'), K=path.join(__dirname,'../..'); global.window={}; global.self=global;
const THREE=require(path.join(K,'lib/three.min.js')); const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const DOSYA={damar:['ust-damar','alt-damar'],sinir:['omurga-anatomi','omuz-anatomi','onkol-anatomi','el-anatomi','kalca-anatomi','bacak-anatomi']};
Object.values(DOSYA).flat().forEach(f=>(0,eval)(fs.readFileSync(path.join(K,'veri',f+'.js'),'utf8')));
const egri=d=>{ const q=[],s=[0,0,0]; for(let i=0;i<d.length;i+=3){ for(let e=0;e<3;e++) s[e]+=d[i+e]; q.push(V3(s[0]*1e-4,s[1]*1e-4,s[2]*1e-4)); } return {c:new THREE.CatmullRomCurve3(q,false,'centripetal'),nq:q.length}; };
/* ---------- sinir türleri: K karma, M motor, D duyu, O otonom (merkezden çevreye), Y sinir lifi değil. Dayanak: kayıtların "motor" ve "duyu" satırları (veri/atlas.js); "Yok" yazan satır o türü kapatır.
   Obturatorun arka dalı karmadır: adduktorlara motor, diz eklem kapsülüne duyu (Hoppenfeld s. 832). Baxter: kitaplarda yalnız abduktor digiti minimi siniri (Miller s. 216, 536), motor kalır; ekranda EKSIK_LIF notu çıkar.
   Dalların türü kaydın tümünden farklıysa buradadır. ---------- */
const TUR={'sn-aksiller|Teres minör dalı':'M','sn-aksiller|Üst lateral brakiyal kutanöz dal':'D','sn-supraskapular|Supraspinatus dalı':'M','sn-supraskapular|İnfraspinatus dalı':'M','sn-muskulokutanoz|Lateral önkol kutanöz siniri':'D',
 'sn-radial|Yüzeyel dal':'D','sn-radial|Arka antebrakiyal kutanöz sinir':'D','sn-medianus|Palmar kutanöz dal':'D','sn-ulnaris|Dorsal dal':'D','sn-dijital-palmar':'D','sn-genitofemoral|Femoral dal':'D',
 'sn-femoral|Rektus femoris dalı':'M','sn-femoral|Vastus lateralis dalı':'M','sn-femoral|Vastus medialis dalı':'M','sn-femoral|Ön kutanöz dal':'D','sn-peroneal-derin|Lateral (motor) dal':'M',
 'sn-peroneal-yuzeyel|Medial dorsal kutanöz dal':'D','sn-peroneal-yuzeyel|İntermediyer dorsal kutanöz dal':'D','sn-plantar-medial|Başparmak medial dalı':'D','sn-plantar-lateral|Derin dal':'M','sn-plantar-lateral|İlk dal (Baxter)':'M','sn-medulla|Filum terminale':'Y','sn-sempatik':'O'};
const atlas=(()=>{ const s=fs.readFileSync(path.join(K,'veri/atlas.js'),'utf8'); (0,eval)(s.replace(/^\s*(const|let|var)\s+/m,'window.')); return window.ATLAS||global.ATLAS; })(), KY={}; atlas.yapilar.forEach(y=>KY[y.id]=y.anatomi);
const turu=p=>TUR[p.id+'|'+(p.ad||'')]||TUR[p.id]||(!KY[p.id]?'K':KY[p.id].motor==='Yok'?'D':KY[p.id].duyu==='Yok'?'M':'K');
/* iki uca birden boşalan venöz arklar; başlangıcı kalbe yakın çizilen venler (TERS; damar yolları artık hep akım yönünde çizildiği için boş); belirgin yönü olmayan ağ */
const ARK=new Set(['Dorsal venöz ağ','Arcus venosus dorsalis pedis']), TERS=new Set(), AG=new Set(['Rete patellare']), ORTA=new Set(['Aorta abdominalis (son bölüm)','V. cava inferior (son bölüm)']);   // orta hat damarları bir kez çizilir, iki yana hizmet eder
const Y=[]; const ek=(p,d,i,kat)=>{ const {c,nq}=egri(d), L=c.getLength()*1000; c.arcLengthDivisions=kat==='sinir'?200:Math.max(200,nq*12); c.updateArcLengths(); const n=Math.max(40,Math.ceil(L/2)), q=[]; for(let k=0;k<=n;k++) q.push(c.getPointAt(k/n)); Y.push({p,i,kat,L,q,n,a:Infinity,b:Infinity}); };
DOSYA.damar.forEach(f=>{ const M=window[f.toUpperCase().replace('-','_')]; M.damar.forEach(p=>ek(p,p.p,0,p.id.startsWith('vn-')?'ven':'arter')); });
DOSYA.sinir.forEach(f=>{ const M=window[f.toUpperCase().replace('-','_')]; M.sinir.forEach(p=>(p.pc||[p.p]).forEach((d,i)=>ek(p,d,i,'sinir'))); });
const enYakin=(o,y)=>{ let e=0,d=1e9; y.q.forEach((x,i)=>{ const u=x.distanceTo(o)*1000; if(u<d){ d=u; e=i; } }); return {d,y:e/y.n*y.L}; }, xi=(y,s)=>Math.min(y.a+s,y.b+y.L-s);
const kok=y=>y.kat==='arter'?['A. subclavia','Aorta abdominalis (son bölüm)'].includes(y.p.ad):y.kat==='ven'?['V. subclavia','V. cava inferior (son bölüm)'].includes(y.p.ad):y.p.ad==='Omurilik, servikal bölüm';
const cikis=y=>y.kat!=='ven'?['a']:ARK.has(y.p.ad)?['a','b']:TERS.has(y.p.id)?['a']:['b'];   // merkeze bağlanan uç
/* o ucun değebileceği yollar bir kez aranır */
Y.forEach(y=>{ y.kom={}; cikis(y).forEach(u=>{ const o=y.q[u==='a'?0:y.n]; y.kom[u]=Y.filter(z=>z!==y&&!(y.p.id==='sn-spinal'&&z.p.id===y.p.id&&y.i<(/^Lom/.test(y.p.ad)?0:99))&&z.kat===y.kat&&(z.p.s===y.p.s||ORTA.has(z.p.ad))).map(z=>({z,...enYakin(o,z)})).filter(k=>k.d<(y.p.id==='sn-spinal'||y.p.id==='sn-medulla'?9:y.kat==='sinir'?4.5:(k.z.p.r[0]||k.z.p.r)+2.2)); const e=Math.min(...y.kom[u].map(k=>k.d)); y.kom[u]=y.kom[u].filter(k=>k.d<=e+1.2); }); if(kok(y)) y[y.kat==='ven'?'b':'a']=0; });
const yay=()=>{ let d=true,t=0; while(d&&t++<200){ d=false; Y.forEach(y=>{ if(kok(y)) return; for(const u in y.kom) for(const k of y.kom[u]){ const v=xi(k.z,k.y); if(v+.01<y[u]&&!(k.z.kat==='ven'&&k.z.enc===y)){ y[u]=v; y.enc=k.z; d=true; } } }); } };
yay(); const bos=Y.filter(y=>cikis(y).every(u=>y[u]===Infinity)); bos.forEach(y=>console.log('değmiyor',y.kat,y.p.s,y.p.id,y.p.ad||'',Math.round(y.L)+' mm')); 
for(;;){ const y=Y.find(y=>cikis(y).every(u=>y[u]===Infinity)); if(!y) break; y[cikis(y)[0]]=0; yay(); }
/* venöz ark: iki uçtan birinin yolu ötekinden ark boyundan uzunsa ayrım yeri uca kaçar; o zaman ark ortadan bölünür */
Y.filter(y=>ARK.has(y.p.ad)).forEach(y=>{ const f=y.b-y.a; console.log('ark',y.p.s,y.p.ad,'L',y.L.toFixed(0),'a',y.a.toFixed(0),'b',y.b.toFixed(0),'ayrım',((f+y.L)/2/y.L).toFixed(2)); });
/* spinal kökler: ön kök motor, arka kök duyu; foramende birleştikten sonra ikisi de karma */
Y.forEach(y=>{ y.t=y.kat==='sinir'?turu(y.p):'K'; if(y.p.id==='sn-spinal'&&/^(Servikal|Torakal)/.test(y.p.ad)){ const e=Y.find(z=>z.p===y.p&&z.i===(y.i^1)); let m=1e9; y.q.forEach((o,i)=>{ if(i<y.n*.3) return; const k=enYakin(o,e); if(k.y>e.L*.3&&k.d<m){ m=k.d; y.kes=i/y.n*y.L; } }); y.t=y.i%2?'D':'M'; y.t2='K'; }
  if(y.p.id==='sn-peroneal-derin'&&y.p.ad==='Ana gövde'){ const z=Y.find(z=>z.p.id===y.p.id&&z.p.s===y.p.s&&z.p.ad!=='Ana gövde'); y.kes=enYakin(z.q[0],y).y; y.t2='D'; }   // lateral motor daldan sonrası 1. aralığın duyu dalıdır
  if(y.p.id==='sn-sempatik'){ let d=1e9; y.q.forEach((o,i)=>{ const u=Math.abs(o.y-1.21); if(u<d){ d=u; y.kes=i/y.n*y.L; } }); y.t2='O'; }   /* çıkış T1–L2; uzaklık bu bölümün ortasından yukarı ve aşağı ölçülür */ });
const o=x=>x===Infinity?-1:Math.round(x*10)/10, T={}, R=[]; let say=0; Y.forEach(y=>{ const k=y.p.id+'|'+y.p.s+'|'+y.L.toFixed(1), v=[...y.q[0].toArray().map(x=>Math.round(x*1000)),o(y.a),o(y.b),AG.has(y.p.ad)?'A':y.t]; if(y.t2) v.push(o(y.kes),y.t2); (T[k]=T[k]||[]).push(v); say++; R.push([y.kat,y.p.s,y.p.id,y.p.ad||'',y.i,...v]); });
Object.entries(T).forEach(([k,l])=>l.forEach((v,i)=>l.slice(0,i).forEach(w=>{ if(Math.hypot(w[0]-v[0],w[1]-v[1],w[2]-v[2])<3&&JSON.stringify(w.slice(3))!==JSON.stringify(v.slice(3))) console.log('AYIRT EDİLEMİYOR',k,w,v); })));
fs.writeFileSync(path.join(K,'veri/akim-yol.js'),'/* Damar ve sinir yollarının merkeze uzaklığı ve iletinin yönü. Üretici: araclar/akim/uret.js (elle düzenlenmez). Anahtar: kayıt|taraf|yol boyu mm. Değer listesi: [başlangıcın x, y, z yeri (mm), başlangıç ve bitiş uzaklığı (-1: o uç merkeze bağlanmaz), tür, türün değiştiği yer, sonraki tür] */\nwindow.AKIM_YOL='+JSON.stringify(T)+';\n');
fs.writeFileSync('/tmp/akim-dokum.txt',R.map(r=>r.join(' | ')).join('\n')); console.log(Y.length,'yol','yazıldı');
