/* Tip adresleri ve tip araması. Her tipin kendi adresi vardır: #/kayit/<kayıt>/tip/<tip>[/<yerleşim no>]
   “garden 3”, “garden iii”, “weber c”, “44b2” gibi sorgular doğrudan tipi bulur.
   EK: sonradan eklenen sayfaların ve tip seçici düğmelerinin bağlandığı yer.
     EK.sayfa.ad={ baslik, duzen:'acik'|'genis', ciz(), ac(), kapat() }: adresi #/ad; ek parçalar D.ek dizisinde
     isteğe bağlı: kilit (kemiğe dokunma ve ad ipucu kapalı), etiketli() (parça etiketleri sahnede); ac() “Sıfırla”dan sonra da çağrılır
     EK.serit.push(b=>düğme|null): b={ kayit, K, kod, alt, tip }; tip seçiliyken seçicinin altına eklenir */
'use strict';
const EK={sayfa:{},serit:[]};
const ROMA={i:1,ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8,ix:9,x:10}, ROMA_={}; Object.keys(ROMA).forEach(k=>ROMA_[ROMA[k]]=k);
const TIP_BOS=new Set(['tip','type','zon','zone','evre','stage','grade','derece','grup']);
/* “iii” → “3”, “iia” → “2a”; öbür sözcükler aynen kalır */
const kodSade=w=>{ const m=w.match(/^(viii|vii|vi|iv|ix|iii|ii|i|v|x)([a-e]?)$/); return m?ROMA[m[1]]+m[2]:w; };
const tipSlug=s=>sade(s).replace(/ /g,'-');
const tipAdres=(o,kod,i)=>'#/kayit/'+o.id+'/tip/'+tipSlug(kod)+(i?'/'+(i+1):'');

/* bir kaydın tipleri: [{kod, uc3b, alt:[ad]}]; 3B gösterimi olmayanlarda tablonun ilk sütunu */
function kayitTipleri(o){
  if(o.tipler_) return o.tipler_; const T=o.cls&&TIPLER[o.cls.t], l=[];
  if(T) Object.entries(T.tip).forEach(([kod,t])=>l.push({kod,uc3b:true,alt:t.alt?t.alt.map(x=>x.ad):null}));
  else if(o.rec) o.rec.types.filter(t=>!(t.scene&&t.scene.effect==='lh')).forEach(t=>l.push({kod:t.code,uc3b:!!(t.scene&&t.scene.effect)}));
  else if(o.cls&&o.cls.html&&!/kaynaklar \([KE] num/i.test(o.cls.t)){ const d=new DOMParser().parseFromString(o.cls.html,'text/html'), g=new Set(); d.querySelectorAll('tbody tr').forEach(r=>{ const kod=r.cells[0]?r.cells[0].textContent.trim().replace(/\s+/g,' '):''; if(kod&&kod.length<=40&&r.cells.length>1&&!g.has(kod)){ g.add(kod); l.push({kod}); } }); }
  return o.tipler_=l;
}
/* tablodaki tip satırları: [{kod, tr, h}]; h tip adının yazdığı hücre. K.hucre: tip adları satırın herhangi bir hücresinde.
   K.bolum: aynı kayıtta birden çok sistem varsa başlık satırlarının adları; tip adı 'başlık tip' biçimindedir */
function tipSatirlari(K,z){
  const L=Object.keys(K.tip), g=new Set(), y=[]; let bol='';
  z.querySelectorAll(K.bolum?'tr':'tbody tr').forEach(tr=>[...tr.cells].slice(0,K.hucre?9:1).forEach(h=>{ const x0=h.textContent.trim().replace(/\s+/g,' '); if(K.bolum&&K.bolum.includes(x0)){ bol=x0; return; }
    const x=bol?bol+' '+x0.replace(/^Tip /,''):x0, kod=L.filter(k=>x===k||x===k.replace(/^(Tip|Zon|Evre) /,'')||x.startsWith(k+' ')).sort((a,b)=>b.length-a.length)[0]; if(kod&&!g.has(kod)){ g.add(kod); y.push({kod,tr,h}); } }));
  return y;
}
/* bir tipin ölçütleri: [başlık, hücre]. S={kod:{h: tip adının hücresi, sr: satır, t: tablo}}. Aynı satırda iki tip varsa (Judet–Letournel) ölçüt satır değil hücredir */
const hucreMetni=h=>h.textContent.trim().replace(/\s+/g,' ');
function tipOlcut(S,kod){
  const s=S[kod]; if(!s) return []; const sr=s.t.tHead&&s.t.tHead.rows, bas=sr&&sr.length?[...sr[sr.length-1].cells].map(hucreMetni):[], tek=Object.values(S).some(x=>x!==s&&x.sr===s.sr), kisa=x=>sade(x).replace(/^tip /,''), k=kisa(kod), ad=kisa(hucreMetni(s.h));
  return [...s.sr.cells].map((h,i)=>[bas[i]||'',h]).filter(([,h])=>tek?h===s.h:h!==s.h||!(k===ad||k.endsWith(' '+ad)));
}
/* aranabilir sözcükler; “44B” içinde “B2” → “44b2”, “II” içinde “B” → “2b” bileşik kodu da eklenir */
function tipSozcuk(kod,alt){
  const a=sade(kod).split(' ').filter(w=>!TIP_BOS.has(w)).map(kodSade), b=alt?sade(alt).split(' ').map(kodSade):[], s=new Set([...a,...b]);
  a.forEach(x=>b.slice(0,1).forEach(y=>{ const m=x.match(/^(\d+)([a-f])$/); if(m&&y[0]===m[2]&&/^[a-f]\d$/.test(y)) s.add(m[1]+y); if(/^\d$/.test(x)&&/^[a-e]$/.test(y)) s.add(x+y); }));
  return s;
}
const KODLU=/^(\d{1,2}[a-z]?\d?|[a-z]\d?|\d{1,2}[a-z]\d.*)$/;
let TIP_DIZIN=null;
function tipDizini(){
  if(TIP_DIZIN) return TIP_DIZIN; TIP_DIZIN=[];
  KAYIT.forEach(o=>{ const ad=[o.a1,...o.a2].join(' ').split(' '); kayitTipleri(o).forEach((t,no)=>(t.alt||[null]).forEach((x,i)=>TIP_DIZIN.push({o,no,i,t,x,ad,s:tipSozcuk(t.kod,x),kok:tipSozcuk(t.kod)}))); });
  /* Lauge–Hansen modelinin tipleri ve evreleri (“lauge per 1”): tabloda evre satırı yoktur, adres modelin evresini açar */
  const lo=KAYIT.find(o=>o.a1==='lauge hansen')||KAYIT.find(o=>o.rec&&o.rec.types.some(t=>t.scene&&t.scene.effect==='lh')); if(lo) Object.entries(A.lh).forEach(([kod,v])=>{ const lh=sade(kod), ad=['lauge','hansen'], kok=new Set([lh]);
    [0,...v.evreler.map(e=>e.no)].forEach(i=>TIP_DIZIN.push({o:lo,no:0,i,t:{kod},x:i?'Evre '+i:null,ad,s:new Set(i?[lh,String(i)]:[lh]),kok,lh})); });
  return TIP_DIZIN;
}
/* bitişik yazım: “per1” → “per 1”, “tip2a” → “tip 2a”, “kd3m” → “kd 3 m” */
const bitisikAyir=s=>s.replace(/\b([a-z]{2,})(\d{1,2})([a-z]?)\b/g,(_,a,b,c)=>a+' '+b+(c>'e'?' ':'')+c);
/* önce yazıldığı gibi aranır; sonuç yoksa bitişik yazım ayrılır ve iki harfli kısaltma + numara (“lc 2”, “kd 3”) da kabul edilir */
function tipAra(v,n=6){ const s=sade(v), l=tipAra_(s,n,false); return l.length?l:tipAra_(bitisikAyir(s),n,true); }
/* sözcük hem sınıflamanın hem tipin adındaysa (“snac 1”) o tip öne geçer; “of 3” İngilizce adlardaki “of” ile eşleşmez */
function tipAra_(s,n,gevsek){
  const w=s.split(' ').filter(x=>x&&!TIP_BOS.has(x)); if(!w.length) return [];
  const en=new Map();
  tipDizini().forEach(e=>{ if(e.lh&&!w.includes(e.lh)) return; let p=0, adli=0, kodlu=0, guclu=false;
    for(const x of w){ const k=kodSade(x), a=e.ad.some(q=>q===x||x.length>2&&q.startsWith(x)), tam=e.s.has(k), sozcuk=!tam&&x.length>3&&[...e.s].some(q=>q.startsWith(x)), kismi=!tam&&/^\d$/.test(k)&&[...e.kok].some(q=>/^\d[a-e]$/.test(q)&&q[0]===k);
      if(a&&!KODLU.test(k)&&(x!=='of'||w.length>2||e.kok.has(k))){ adli++; p+=(e.ad[0].startsWith(x)?14:10)+(e.kok.has(k)?4:0); } else if(tam){ kodlu++; p+=e.kok.has(k)?20:16; if(k.length>2||gevsek&&w.length>1&&/^[a-z]{2}$/.test(k)&&e.kok.has(k)) guclu=true; } else if(sozcuk){ kodlu++; p+=8; if(x.length>4) guclu=true; } else if(kismi){ kodlu++; p+=5; } else return; }
    if(!kodlu||!adli&&!guclu) return; p=p/w.length+(e.t.uc3b?3:0)-e.i*.01-e.no*.001; const o=en.get(e.o); if(!o||p>o.p) en.set(e.o,{p,...e}); });
  return [...en.values()].sort((a,b)=>b.p-a.p||a.o.ad.localeCompare(b.o.ad,'tr')).slice(0,n);
}
/* “Tip III”, “APC II”, “3 parça” */
const tipAdi=kod=>/^(\d+|[IVX]+[A-Ea-e]?|[A-F]\d?)( |$)/.test(kod)&&!/parça/.test(kod)?'Tip '+kod:kod;
