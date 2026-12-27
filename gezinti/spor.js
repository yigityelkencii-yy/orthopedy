/* Kasları anlatan sahneler: hareket yavaşlar, kamera yaklaşır, anlatılan kas çalıştığı evrede kızarır.
   GEZINTI.spor(kap, {kur, sahne}) → {kapat, git, sec}. Her tıbbi cümlenin kaynağı yanında durur (k). Evre sınırları kaynaktaki sözel
   tarife göre konmuştur; kızarmanın yükseliş biçimi canlandırmadır, ölçülmüş kas aktivitesi değildir. */
'use strict';
window.GEZINTI=window.GEZINTI||{};
GEZINTI.SPOR={
  kos:{ad:'Koşu',yer:'bogaz',yerAd:'Beşiktaş, Boğaz kıyısı',eylem:'kos',saat:'batim',saatAd:'Gün doğarken',bas:.37,ilk:'Güneş doğarken Boğaz kıyısında koşuyor.',son:'Sonraki adımda sıra yeniden başlıyor.',
    alt:'Boğaz kıyısında koşan iskelet, bacak kasları üstünde. Arkada Ortaköy Camii, 15 Temmuz Şehitler Köprüsü ve Beylerbeyi.',
    kaslar:[
      {ad:'Kuadriseps femoris',id:['ks-rektus-femoris','ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis'],nokta:'ks-vastus-lateralis',ev:[0,.22],az:.55,zum:1,yazi:'Ayak yere basınca gövdeyi kuadriseps karşılar.',bilgi:'Basmanın başında hem frenlemeye hem gövdeyi taşımaya en çok katkı veren kas grubu.',k:0},
      {ad:'Gluteus maksimus',id:['ks-gluteus-maksimus'],nokta:'ks-gluteus-maksimus',ev:[0,.17],az:-.45,zum:.8,yazi:'Gluteus maksimus aynı anda yükü paylaşır.',bilgi:'Basmanın başındaki taşımanın yaklaşık yarısı ondan, gluteus medius’tan ve adduktor magnus’tan gelir.',k:0},
      {ad:'Soleus ve gastroknemius',id:['ks-soleus','ks-gastroknemius'],nokta:'ks-gastroknemius',ev:[.20,.37],az:-.50,zum:1,yazi:'Sonra baldır gövdeyi ileri iter.',bilgi:'Basmanın sonunda hem itmeye hem taşımaya en çok katkı veren iki kas.',k:0},
      {ad:'Hamstringler',id:['ks-biseps-femoris-uzun','ks-semitendinosus','ks-semimembranosus'],nokta:'ks-biseps-femoris-uzun',ev:[.80,.98],az:-.35,zum:.9,yazi:'Bacak öndeyken hamstringler uzayarak kasılır.',bilgi:'Uzayarak kasılma yalnız salınımın sonunda görüldü. Ölçüm hızlı koşuda, en yüksek hızın %80 ile %100’ü arasında yapıldı.',k:1}],
    kaynak:[['Hamner, Seth, Delp 2010, J Biomech','https://pmc.ncbi.nlm.nih.gov/articles/PMC2973845/'],['Chumanov, Heiderscheit, Thelen 2011, Med Sci Sports Exerc','https://pmc.ncbi.nlm.nih.gov/articles/PMC3057086/']]},
  yuru:{ad:'Yürüyüş',yer:'salacak',yerAd:'Üsküdar, Salacak kıyısı',eylem:'yuru',saat:'sabah',saatAd:'Sabah',bas:.6,ilk:'Sabah, Salacak kıyısında yürüyor.',son:'Öteki bacak aynı sırayı yarım döngü sonra izliyor.',
    alt:'Salacak kıyısında yürüyen iskelet, bacak kasları üstünde. Arkada Kız Kulesi ve tarihî yarımada.',
    kaslar:[
      {ad:'Vastuslar ve gluteus maksimus',id:['ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis','ks-gluteus-maksimus'],nokta:'ks-vastus-lateralis',ev:[0,.16],az:.45,zum:.9,yazi:'Topuk basınca vastuslar ve gluteus maksimus gövdeyi taşır.',bilgi:'Basmanın başında gövdeyi aynı zamanda yavaşlatırlar.',k:0},
      {ad:'Gluteus medius',id:['ks-gluteus-medius'],nokta:'ks-gluteus-medius',ev:[.08,.42],az:.10,zum:.75,yazi:'Ayak düz basarken gluteus medius taşır.',bilgi:'Gövdeye desteği, ayak tabanı yerdeyken sürer.',k:0},
      {ad:'Soleus ve gastroknemius',id:['ks-soleus','ks-gastroknemius'],nokta:'ks-gastroknemius',ev:[.36,.60],az:-.50,zum:1,yazi:'Topuk kalkarken baldır gövdeyi taşır ve ileri iter.',bilgi:'Bu iki kasın kuvveti basmanın sonunda artar.',k:0}],
    kaynak:[['Liu, Anderson, Schwartz, Delp 2008, J Biomech','https://pmc.ncbi.nlm.nih.gov/articles/PMC4423744/']]}
};
GEZINTI.spor=async(kap,o)=>{
  const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches, SM=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }, pay=f=>((f%1)+1)%1;
  const N=GEZINTI.SPOR[o.sahne], n=N.kaslar.length, dg=(t,a)=>`<button type="button" ${a}>${t}</button>`;
  kap.innerHTML=`<canvas tabindex="0" role="img" aria-label="${N.alt}"></canvas>
   <div class="sp-yazi"><p class="sp-cumle"></p><p class="sp-alt" hidden><span></span> <a target="_blank" rel="noopener"></a></p></div>
   <div class="sp-et" hidden><b></b></div><svg class="sp-cz" aria-hidden="true"><path/><circle r="5"/></svg>
   <div class="sp-k"><div class="sp-dongu" aria-hidden="true"><i class="sp-bas" style="width:${N.bas*100}%">Basma</i><i style="width:${100-N.bas*100}%">Salınım</i><u hidden></u><s></s></div>
    <div class="sp-dg" role="group" aria-label="Anlatılan kas">${dg('Baştan izle','data-k="-1"')}${N.kaslar.map((k,i)=>dg(k.ad,`data-k="${i}"`)).join('')}${dg('Duraklat','data-dur')}</div></div><p class="sp-bekle">Sahne hazırlanıyor</p>`;
  const q=x=>kap.querySelector(x), tv=q('canvas'), cum=q('.sp-cumle'), alt=q('.sp-alt'), et=q('.sp-et'), cz=q('.sp-cz'), pen=q('.sp-dongu u'), im=q('.sp-dongu s');
  const s=await o.kur({kap,tuval:tv,sakin,yer:N.yer}), {d,kas}=s, G={}; kas.gr.forEach((g,i)=>(G[g.id]=G[g.id]||{})[g.s]=i);
  /* sıra: giriş, kaslar, kapanış; elle seçilince o kasta kalır */
  const SUR=[4.6,...N.kaslar.map(()=>7.4),4.8]; let adim=-1, t=0, elle=null, yon=0;
  const yaz=(c,k)=>{ kap.classList.remove('var'); clearTimeout(yon); yon=setTimeout(()=>{ cum.textContent=c; alt.hidden=!k; et.hidden=!k; pen.hidden=!k; if(k){ alt.firstChild.textContent=k.bilgi; const [a,u]=N.kaynak[k.k], l=alt.lastChild; l.textContent=a; l.href=u; et.firstChild.textContent=k.ad; pen.style.left=k.ev[0]*100+'%'; pen.style.width=(k.ev[1]-k.ev[0])*100+'%'; } kap.classList.add('var'); },sakin?0:360); };
  const isaret=()=>{ kap.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(elle!=null?+b.dataset.k===elle:+b.dataset.k===adim-1))); const b=q('[data-dur]'); b.textContent=d.dur?'Oynat':'Duraklat'; b.setAttribute('aria-pressed',String(d.dur)); };
  const gec=i=>{ d.azv=2.4; adim=i; t=0; const k=i>0&&i<=n?N.kaslar[i-1]:null; { const [en,boy]=s.boyut(), dar=en/boy<.85; d.alt=dar?.16:.17; d.sagH=dar?0:k?.24:.02; d.zumH=k?k.zum*(dar?.62:.86):0; d.azH=k?k.az:.4; } if(sakin&&k){ d.az=d.azH; d.zum=d.zumH; d.sag=d.sagH; d.faz=(k.ev[0]+k.ev[1])/2; } yaz(k?k.yazi:i?N.son:N.ilk,k); isaret(); };
  /* çalışma payı: evrenin içinde 1, kenarlarda yumuşak */ const cal=(ev,f)=>{ const R=.035; let m=0; for(const e of [-1,0,1]) m=Math.max(m,SM(ev[0]-R+e,ev[0]+R+e,f)*(1-SM(ev[1]-R+e,ev[1]+R+e,f))); return m; };
  const boyaKas=()=>{ const k=adim>0&&adim<=n?N.kaslar[adim-1]:null, hedef=kas.et.map(()=>0), sc=kas.se.map(()=>0); for(const x of N.kaslar) for(const id of x.id) for(const y of ['R','L']){ const g=G[id][y], a=cal(x.ev,pay(d.faz+(y==='L'?.5:0))); if(!k||k===x) hedef[g]=Math.max(hedef[g],a); if(k===x) sc[g]=y==='R'?1:.35; } for(let i=0;i<hedef.length;i++){ kas.et[i]=hedef[i]; kas.se[i]+=(sc[i]-kas.se[i])*(sakin||d.dur?1:.12); } };
  s.adim=()=>{}; const uc=new THREE.Vector3();
  s.kare=()=>{ boyaKas(); im.style.left=pay(d.faz)*100+'%'; const k=adim>0&&adim<=n?N.kaslar[adim-1]:null; cz.style.opacity=k?1:0; if(!k) return; const [en,boy]=s.boyut(); kas.nokta(k.nokta,'R',uc).project(s.cam); const x=(uc.x*.5+.5)*en, y=(-uc.y*.5+.5)*boy, dar=en<700, w=et.offsetWidth, X=dar?Math.min(en-w-10,Math.max(10,x+(k.az<0?-w-34:44))):x+(k.az<0?-w-90:100), Y=y-(dar?64:40); et.style.transform=`translate(${X}px,${Y}px)`; const kx=X+w/2<x?X+w:X; cz.firstChild.setAttribute('d',`M${kx} ${Y+18}L${x} ${y}`); cz.lastChild.setAttribute('cx',x); cz.lastChild.setAttribute('cy',y); };
  const saat=setInterval(()=>{ if(d.dur||document.hidden||sakin) return; t+=.1; const k=adim>0&&adim<=n; d.agirlik+=((k?.42:1)-d.agirlik)*.12; if(elle==null&&t>SUR[adim]) gec((adim+1)%SUR.length); },100);
  kap.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if('dur' in b.dataset) d.dur=!d.dur; else { const k=+b.dataset.k; elle=k<0?null:k; if(!sakin) d.dur=false; gec(k+1); if(sakin){ s.ciz(.001); } } isaret(); d.kirli=1; s.basla(); });
  let tut=null; const cev=a=>d.azH=Math.max(-.75,Math.min(.95,a)); tv.addEventListener('pointerdown',e=>{ d.azv=7; tut=[e.clientX,d.azH]; tv.setPointerCapture(e.pointerId); }); tv.addEventListener('pointermove',e=>{ if(tut) cev(tut[1]-(e.clientX-tut[0])/s.boyut()[0]*2.4); }); for(const x of ['pointerup','pointercancel']) tv.addEventListener(x,()=>tut=null);
  tv.addEventListener('keydown',e=>{ const k={ArrowLeft:-.1,ArrowRight:.1}[e.key]; if(k){ cev(d.azH+k); d.kirli=1; s.basla(); e.preventDefault(); } });
  d.azv=2.4; d.saat=N.saat; s.saatKoy(); d.vapur=s.boyut()[0]/s.boyut()[1]<.85?20:30; d.zumH=0; s.eylem(N.eylem); for(const k in s.agir) s.agir[k]=+(k===N.eylem); if(sakin){ d.dur=true; elle=0; gec(1); s.ciz(.001); s.ciz(.001); } else { d.dur=false; gec(0); s.ciz(.016); } kap.classList.add('hazir'); s.basla();
  return {s,sec:k=>{ elle=k; gec(k+1); },kapat:()=>{ clearInterval(saat); clearTimeout(yon); s.kapat(); }}; };
