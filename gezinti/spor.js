/* Kasları anlatan sahneler: hareket yavaşlar, kamera yaklaşır, anlatılan kas çalıştığı evrede kızarır.
   GEZINTI.spor(kap, {kur, sahne}) → {kapat, git, sec}. Ekranda yalnız kasın adı yazar. Kızarmanın evresi kaynaklara dayanır (kaynak, k). Evre sınırları kaynaktaki sözel
   tarife göre konmuştur; kızarmanın yükseliş biçimi canlandırmadır, ölçülmüş kas aktivitesi değildir. */
'use strict';
window.GEZINTI=window.GEZINTI||{};
GEZINTI.SPOR={
  kos:{ad:'Koşu',yer:'bogaz',yerAd:'Beşiktaş, Boğaz kıyısı',eylem:'kos',saat:'batim',saatAd:'Gün doğarken',bas:.37,
    alt:'Boğaz kıyısında koşan iskelet, bacak kasları üstünde. Arkada Ortaköy Camii, 15 Temmuz Şehitler Köprüsü ve Beylerbeyi.',
    kaslar:[
      {ad:'Kuadriseps femoris',id:['ks-rektus-femoris','ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis'],nokta:'ks-vastus-lateralis',ev:[0,.22],az:.55,zum:1,k:0},
      {ad:'Gluteus maksimus',id:['ks-gluteus-maksimus'],nokta:'ks-gluteus-maksimus',ev:[0,.17],az:-.45,zum:.8,k:0},
      {ad:'Soleus ve gastroknemius',id:['ks-soleus','ks-gastroknemius'],nokta:'ks-gastroknemius',ev:[.20,.37],az:-.50,zum:1,k:0},
      {ad:'Hamstringler',id:['ks-biseps-femoris-uzun','ks-semitendinosus','ks-semimembranosus'],nokta:'ks-biseps-femoris-uzun',ev:[.80,.98],az:-.35,zum:.9,k:1}],
    kaynak:[['Hamner, Seth, Delp 2010, J Biomech','https://pmc.ncbi.nlm.nih.gov/articles/PMC2973845/'],['Chumanov, Heiderscheit, Thelen 2011, Med Sci Sports Exerc','https://pmc.ncbi.nlm.nih.gov/articles/PMC3057086/']]},
  yuru:{ad:'Yürüyüş',yer:'salacak',yerAd:'Üsküdar, Salacak kıyısı',eylem:'yuru',saat:'sabah',saatAd:'Sabah',bas:.6,
    alt:'Salacak kıyısında yürüyen iskelet, bacak kasları üstünde. Arkada Kız Kulesi ve tarihî yarımada.',
    kaslar:[
      {ad:'Vastuslar ve gluteus maksimus',id:['ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis','ks-gluteus-maksimus'],nokta:'ks-vastus-lateralis',ev:[0,.16],az:.45,zum:.9,k:0},
      {ad:'Gluteus medius',id:['ks-gluteus-medius'],nokta:'ks-gluteus-medius',ev:[.08,.42],az:.10,zum:.75,k:0},
      {ad:'Soleus ve gastroknemius',id:['ks-soleus','ks-gastroknemius'],nokta:'ks-gastroknemius',ev:[.36,.60],az:-.50,zum:1,k:0}],
    kaynak:[['Liu, Anderson, Schwartz, Delp 2008, J Biomech','https://pmc.ncbi.nlm.nih.gov/articles/PMC4423744/']]},
  bisiklet:{ad:'Bisiklet',yer:'kapadokya',yerAd:'Kapadokya',eylem:'bisiklet',arac:'bisiklet',saat:'batim',yari:.5,genis:1.02,
    alt:'Kapadokya’da peribacaları arasında bisiklet süren iskelet, bacak kasları üstünde. Gökte balonlar.',
    kaslar:[
      {ad:'Vastus lateralis ve medialis',id:['ks-vastus-lateralis','ks-vastus-medialis'],nokta:'ks-vastus-lateralis',ev:[-.04,.27],az:.40,zum:.8,k:0},
      {ad:'Gluteus maksimus',id:['ks-gluteus-maksimus'],nokta:'ks-gluteus-maksimus',ev:[.03,.42],az:-.40,zum:.7,k:1},
      {ad:'Soleus',id:['ks-soleus'],nokta:'ks-soleus',ev:[.03,.42],az:-.45,zum:.95,k:1}],
    kaynak:[['da Silva ve ark. 2016, Eur J Appl Physiol','https://pmc.ncbi.nlm.nih.gov/articles/PMC4983295/'],['Lai ve ark. 2021, J Exp Biol','https://pmc.ncbi.nlm.nih.gov/articles/PMC7875501/']]},
  snowboard:{ad:'Snowboard',yer:'uludag',yerAd:'Uludağ',eylem:'snowboard',arac:'snowboard',saat:'sabah',tek:1,yan:'L',genis:.95,az0:.35,
    alt:'Uludağ’da snowboard süren iskelet, bacak kasları üstünde. Arkada karlı zirveler ve teleferik.',
    kaslar:[
      {ad:'Gastroknemius',id:['ks-gastroknemius'],nokta:'ks-gastroknemius',ev:[.10,.40],az:.72,zum:.8,sag:.17,k:0},
      {ad:'Tibialis anterior',id:['ks-tibialis-anterior'],nokta:'ks-tibialis-anterior',ev:[.60,.90],az:.05,zum:.85,k:0},
      {ad:'Vastus medialis',id:['ks-vastus-medialis'],nokta:'ks-vastus-medialis',ev:[.60,.90],az:-.15,zum:.75,k:1}],
    kaynak:[['Delecluse ve ark. 2001a, ISBS','https://ojs.ub.uni-konstanz.de/cpa/article/view/3775'],['Delecluse ve ark. 2001b, ISBS','https://ojs.ub.uni-konstanz.de/cpa/article/view/3776']]},
  kaykay:{ad:'Kaykay',yer:'kordon',yerAd:'İzmir, Kordon',eylem:'kaykay',arac:'kaykay',saat:'batim',tek:1,yan:'L',genis:.86,az0:.35,
    alt:'İzmir Kordon’da kaykayla sıçrayan iskelet, bacak kasları üstünde. Arkada körfez.',
    kaslar:[
      {ad:'Vastus lateralis',id:['ks-vastus-lateralis'],nokta:'ks-vastus-lateralis',ev:[.41,.475],az:.75,zum:.6,k:0},
      {ad:'Rektus femoris',id:['ks-rektus-femoris'],nokta:'ks-rektus-femoris',ev:[.41,.475],az:.15,zum:.6,k:0}],
    kaynak:[['Kaufmann ve ark. 2024, Sci Rep','https://pmc.ncbi.nlm.nih.gov/articles/PMC11150461/']]},
  basket:{ad:'Basketbol',yer:'moda',yerAd:'İstanbul, Moda',eylem:'basket',arac:'basket',saat:'batim',tek:1,genis:1.42,az0:.12,kol:1,sag0:-.13,alt0:.52,
    alt:'Moda sahilindeki sahada serbest atış kullanan iskelet, kol kasları üstünde.',
    kaslar:[
      {ad:'Biseps braki',id:['ks-biseps-uzun','ks-biseps-kisa'],nokta:'ks-biseps-uzun',ev:[.227,.36],az:.45,zum:0,g:.62,ust:.45,k:0},
      {ad:'Triseps braki',id:['ks-triseps-uzun','ks-triseps-lateral','ks-triseps-medial'],nokta:'ks-triseps-lateral',ev:[.35,.392],az:-.15,zum:0,g:.68,ust:.56,k:0}],
    kaynak:[['Pakosz ve ark. 2021, Sci Rep','https://pmc.ncbi.nlm.nih.gov/articles/PMC8021567/']]}
};
GEZINTI.KASGRUP={bacak:['ks-gluteus-maksimus','ks-gluteus-medius','ks-rektus-femoris','ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis','ks-biseps-femoris-uzun','ks-biseps-femoris-kisa','ks-semitendinosus','ks-semimembranosus','ks-gastroknemius','ks-soleus'],kol:['ks-biseps-uzun','ks-biseps-kisa','ks-triseps-uzun','ks-triseps-lateral','ks-triseps-medial']};
GEZINTI.spor=async(kap,o)=>{
  const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches, SM=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }, pay=f=>((f%1)+1)%1;
  const N=GEZINTI.SPOR[o.sahne], n=N.kaslar.length, dg=(t,a)=>`<button type="button" ${a}>${t}</button>`;
  kap.classList.add('sp'); kap.innerHTML=`<canvas tabindex="0" role="img" aria-label="${N.alt}"></canvas>
   <div class="sp-et" hidden><b></b></div><svg class="sp-cz" aria-hidden="true"><path/><circle r="5"/></svg>
   <div class="sp-k">
    <div class="sp-dg" role="group" aria-label="Anlatılan kas">${dg('Baştan izle','data-k="-1"')}${N.kaslar.map((k,i)=>dg(k.ad,`data-k="${i}"`)).join('')}${dg('Duraklat','data-dur')}${dg('Bilgi','data-bil aria-expanded="false"')}</div></div><div class="sp-bilgi" hidden tabindex="-1"><h2>${N.ad}, ${N.yerAd}</h2><p>${N.arac?'Hareket canlandırmadır, eklem açıları ölçüme dayanmaz.':N.eylem==='kos'?'Kalça, diz ve ayak bileğinin uç açıları: <a href="https://peerj.com/articles/3298" target="_blank" rel="noopener">PeerJ 3298, Tablo 4</a>. Kol ve gövde canlandırmadır.':'Kalça, diz ve ayak bileği açıları: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC555760/table/T3" target="_blank" rel="noopener">PMC555760, Tablo 3</a>. Kol ve gövde canlandırmadır.'}</p><p>Kasların kızardığı anlar: ${N.kaynak.map(([a,u])=>`<a href="${u}" target="_blank" rel="noopener">${a}</a>`).join(', ')}. Sınırlar yaklaşıktır, ölçülmüş EMG değildir.</p><p>Kemikler: BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>. Kaslar: <a href="https://www.z-anatomy.com" target="_blank" rel="noopener">Z-Anatomy</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a>. İkisi de inceltildi ya da sadeleştirildi.</p>${dg('Kapat','data-bil')}</div><p class="sp-bekle">Sahne hazırlanıyor</p>`;
  const q=x=>kap.querySelector(x), tv=q('canvas'), et=q('.sp-et'), cz=q('.sp-cz');
  const s=await o.kur({kap,tuval:tv,sakin,yer:N.yer,arac:N.arac,kasSec:new Set(N.kol?GEZINTI.KASGRUP.kol:N.arac&&N.arac!=='bisiklet'?[...GEZINTI.KASGRUP.bacak,'ks-tibialis-anterior']:GEZINTI.KASGRUP.bacak)}), {d,kas}=s, G={}; kas.gr.forEach((g,i)=>(G[g.id]=G[g.id]||{})[g.s]=i);
  /* sıra: giriş, kaslar, kapanış; elle seçilince o kasta kalır */
  const SUR=N.tek?[POZLAR[N.eylem].sure*1.02,...N.kaslar.map(()=>POZLAR[N.eylem].sure*2.3),POZLAR[N.eylem].sure]:[4.6,...N.kaslar.map(()=>7.4),4.8], YAN=N.yan||'R', FAZ=N.tek?0:.5; let adim=-1, t=0, elle=null, yon=0;
  const yaz=k=>{ kap.classList.remove('var'); clearTimeout(yon); yon=setTimeout(()=>{ et.hidden=!k; if(k) et.firstChild.textContent=k.ad; kap.classList.add('var'); if(d.dur) s.dondur(); },sakin?0:360); };
  const isaret=()=>{ kap.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(elle!=null?+b.dataset.k===elle:+b.dataset.k===adim-1))); const b=q('[data-dur]'); b.textContent=d.dur?'Oynat':'Duraklat'; b.setAttribute('aria-pressed',String(d.dur)); };
  const gec=i=>{ d.azv=2.4; adim=i; t=0; const k=i>0&&i<=n?N.kaslar[i-1]:null; { const [en,boy]=s.boyut(), dar=en/boy<.85; d.alt=(dar?.10:.12)-(k?k.ust||0:(N.alt0||0)*(dar?.4:1)); d.genisH=k&&k.g||N.genis||1; d.sagH=dar?k&&k.sag||0:k?.10:N.sag0||.02; d.zumH=k?k.zum*(dar?.62:.86):0; d.azH=k?k.az:N.az0??.4; } if(sakin&&k){ d.az=d.azH; d.zum=d.zumH; d.sag=d.sagH; d.genis=d.genisH; d.faz=(k.ev[0]+k.ev[1])/2; } yaz(k); isaret(); };
  /* çalışma payı: evrenin içinde 1, kenarlarda yumuşak */ const cal=(ev,f)=>{ const R=.035; let m=0; for(const e of [-1,0,1]) m=Math.max(m,SM(ev[0]-R+e,ev[0]+R+e,f)*(1-SM(ev[1]-R+e,ev[1]+R+e,f))); return m; };
  const boyaKas=()=>{ const k=adim>0&&adim<=n?N.kaslar[adim-1]:null, hedef=kas.et.map(()=>0), sc=kas.se.map(()=>0); for(const x of N.kaslar) for(const id of x.id) for(const y of ['R','L']){ const g=G[id][y], a=cal(x.ev,pay(d.faz+(y==='L'?FAZ:0))); if(!k||k===x) hedef[g]=Math.max(hedef[g],a); if(k===x) sc[g]=y===YAN?1:.35; } for(let i=0;i<hedef.length;i++){ kas.et[i]=hedef[i]; kas.se[i]+=(sc[i]-kas.se[i])*(sakin||d.dur?1:.12); } };
  s.adim=()=>{}; const uc=new THREE.Vector3();
  s.kare=()=>{ boyaKas(); const k=adim>0&&adim<=n?N.kaslar[adim-1]:null; cz.style.opacity=k?1:0; if(!k) return; const [en,boy]=s.boyut(); kas.nokta(k.nokta,YAN,uc).project(s.cam); const x=(uc.x*.5+.5)*en, y=(-uc.y*.5+.5)*boy, dar=en<700, w=et.offsetWidth, X=dar?Math.min(en-w-10,Math.max(10,x+(k.az<0?-w-34:44))):x+(k.az<0?-w-90:100), Y=y-(dar?104:40); et.style.transform=`translate(${X}px,${Y}px)`; const kx=X+w/2<x?X+w:X; cz.firstChild.setAttribute('d',`M${dar?Math.max(X+12,Math.min(X+w-12,x)):kx} ${dar?Y+30:Y+18}L${x} ${y}`); cz.lastChild.setAttribute('cx',x); cz.lastChild.setAttribute('cy',y); };
  const saat=setInterval(()=>{ if(d.dur||document.hidden||sakin) return; t+=.1; const k=adim>0&&adim<=n; { let h=k?.42:1; if(N.tek&&k){ const [a,b]=N.kaslar[adim-1].ev, f=pay(d.faz); h=f>a-.05&&f<b+.02?Math.max(.12,Math.min(.45,(b-a)*2)):.95; } d.agirlik+=(h-d.agirlik)*(h<d.agirlik?.3:.12); } if(elle==null&&t>SUR[adim]) gec((adim+1)%SUR.length); },100);
  kap.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if('bil' in b.dataset){ const p=q('.sp-bilgi'); p.hidden=!p.hidden; q('.sp-dg [data-bil]').setAttribute('aria-expanded',String(!p.hidden)); (p.hidden?q('.sp-dg [data-bil]'):p).focus(); return; } if('dur' in b.dataset) d.dur=!d.dur; else { const k=+b.dataset.k; elle=k<0?null:k; if(!sakin) d.dur=false; gec(k+1); if(sakin){ s.ciz(.001); } } isaret(); d.kirli=1; s.basla(); });
  let tut=null; const cev=a=>d.azH=Math.max(-.75,Math.min(.95,a)); tv.addEventListener('pointerdown',e=>{ d.azv=7; tut=[e.clientX,d.azH]; tv.setPointerCapture(e.pointerId); }); tv.addEventListener('pointermove',e=>{ if(tut) cev(tut[1]-(e.clientX-tut[0])/s.boyut()[0]*2.4); }); for(const x of ['pointerup','pointercancel']) tv.addEventListener(x,()=>tut=null);
  tv.addEventListener('keydown',e=>{ const k={ArrowLeft:-.1,ArrowRight:.1}[e.key]; if(k){ cev(d.azH+k); d.kirli=1; s.basla(); e.preventDefault(); } });
  d.azv=2.4; d.genis=d.genisH=N.genis||1; d.az=N.az0??.4; d.saat=N.saat; s.saatKoy(); d.vapur=s.boyut()[0]/s.boyut()[1]<.85?20:30; d.zumH=0; s.eylem(N.eylem); for(const k in s.agir) s.agir[k]=+(k===N.eylem); if(sakin){ d.dur=true; elle=0; gec(1); s.ciz(.001); s.ciz(.001); } else { d.dur=false; gec(0); s.ciz(.016); } kap.classList.add('hazir'); s.basla();
  return {s,sec:k=>{ elle=k; gec(k+1); },kapat:()=>{ clearInterval(saat); clearTimeout(yon); s.kapat(); }}; };
