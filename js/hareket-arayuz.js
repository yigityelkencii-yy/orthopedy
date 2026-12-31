/* Kas sayfasındaki "Kasılınca" bölümü: eylem seçimi, oynat/durdur, elle kaydırma; canlandırma saati ve kamera. Motor: js/hareket.js */
'use strict';
const HRKA={t:0,oyn:false,faz:0,t0:0,kutu:null,ey:null};
(()=>{
const SURE=[1700,450,1900,350]; // kasılma, bekleme, gevşeme, bekleme (ms)
/* eylem notundaki kitap sayfaları gösterilmez (#/kaynaklar): "zayıf: Netter s. 318" → "Zayıf." */
const KS=new RegExp('(?::\\s*|[;,]\\s*|^\\s*)(?:'+KITAP+' s\\. ?\\d+(?:[–-]\\d+)?|StatPearls NBK\\d+)','g'), sayfasiz=x=>KAYNAKSIZ&&x?x.replace(/; segment payları [^;]*/,'').replace(KS,''):x;
const cumle=x=>(x=sayfasiz(x))&&x[0].toLocaleUpperCase('tr')+x.slice(1)+'.', kasNotu=x=>KAYNAKSIZ&&/^Netter s\. \d+ /.test(x)?'':kaynaksiz(x);   // "Netter s. 207 etkiyi … yazar": kaynak farkı
const var_=k=>!!HRK.kas[k]&&HRK.kas[k].ey&&HRK.kas[k].ey.length>0, yum_=x=>x*x*(3-2*x), taraf=()=>D.taraf==='L'?'L':'R', yan_=h=>h.yan?h.yan*(taraf()==='R'?1:-1):1;
const uygun=()=>hazirMi&&!COCUK.acik()&&!TK.acik&&!LH.active&&!fx&&!strike&&(byRegion[D.yapi]||[]).some(m=>m.userData.side===taraf());
function ac(i){ const k=D.yapi, K=HRK.kas[k]; if(!K||!uygun()) return false; const e=K.ey[i], h=HRK.HAR[e[0]], H=HRK.hareket(h.e,taraf()), yeni=HRKA.ey!==e||!HRK.acik||HRK.acik!==H; HRKA.ey=e; HRKA.i=i; HRK.kur(H); if(K.es&&!SELX.ek){ SELX.ek=new Set(K.es); HRKA.ek=true; applyLayers(); } if(yeni){ HRKA.t=0; HRK.secKas(k,e[1]*yan_(h),e[2]*yan_(h)); odak(e,h,H); } return true; }
function koy(t){ HRKA.t=t; const e=HRKA.ey, a=e[1]+(e[2]-e[1])*yum_(t); HRK.acik.t=yum_(t); HRK.koy(a*yan_(HRK.HAR[e[0]])); yaz(a); }
function yaz(a){ const q=HRKA.kutu; if(!q||!q.isConnected) return; const h=HRK.HAR[HRKA.ey[0]]; q._r.value=Math.round(HRKA.t*1000); const s=(h.yaz?h.yaz(a):h.aci+' '+Math.round(Math.abs(a))+'°'); q._a.textContent=s; q._r.setAttribute('aria-valuetext',s); q._o.textContent=HRKA.oyn?'Durdur':reduce?(HRKA.t>.5?'Gevşet':'Kas'):'Oynat'; q._o.setAttribute('aria-pressed',HRKA.oyn); }
/* kamera: kas ile oynayan kemiklerin iki uç duruşu birlikte görünsün */
function odak(e,h,H,k=D.yapi){ const b=new THREE.Box3(), v=new THREE.Vector3(), s=taraf(); [e[1],e[2]].forEach(a=>{ const P=H.durus(a*yan_(h)); (HRK.kas[k].cer||h.cer||[]).forEach(c=>{ const bl=HRK.yan_(c,s), g=HRK.grup(bl), T=P[g]; HRK.kemikleri(bl).forEach(m=>{ const p=(m.userData.kabaG||m.geometry).attributes.position; for(let i=0;i<p.count;i+=17){ v.fromBufferAttribute(p,i); if(T) v.applyQuaternion(T.q).add(T.t); b.expandByPoint(v); } }); }); });
  (byRegion[k]||[]).filter(m=>m.userData.side===s).forEach(m=>{ const a=m.geometry.attributes.position, p=a.asil?a.asil.P:a.array; for(let i=0;i<p.length;i+=9) b.expandByPoint(v.set(p[i],p[i+1],p[i+2])); }); odakla([{geometry:{boundingBox:b}}],e[4]||HRK.kas[k].yon||h.yon,s,1.12); }
HRKA.odak=odak;
HRK.tik=()=>{ if(!HRKA.oyn||!HRK.acik) return; if(!uygun()) return dur(true); let d=saat-HRKA.t0; while(d>=SURE[HRKA.faz]){ d-=SURE[HRKA.faz]; HRKA.t0+=SURE[HRKA.faz]; HRKA.faz=(HRKA.faz+1)%4; } const p=d/SURE[HRKA.faz], t=[p,1,1-p,0][HRKA.faz]; if(t!==HRKA.t||!HRK.acik.P) koy(t); else ciz(); };
function oynat(){ if(!ac(HRKA.i||0)) return; if(reduce){ koy(HRKA.t>.5?0:1); return yaz2(); } HRKA.oyn=true; HRKA.faz=HRKA.t>=1?2:0; HRKA.t0=saat-SURE[HRKA.faz]*(HRKA.faz?1-HRKA.t:HRKA.t); koy(HRKA.t); }
const yaz2=()=>{ const e=HRKA.ey; if(e) yaz(e[1]+(e[2]-e[1])*yum_(HRKA.t)); };
function dur(tam){ HRKA.oyn=false; if(tam){ HRK.kapat(); if(HRKA.ek){ HRKA.ek=false; SELX.ek=null; applyLayers(); } HRKA.ey=null; HRKA.t=0; const q=HRKA.kutu; if(q&&q.isConnected){ q._r.value=0; q._a.textContent=''; q._o.textContent=reduce?'Kas':'Oynat'; q._o.setAttribute('aria-pressed',false); q._d.hidden=true; } } else yaz2(); }
HRKA.kapat=()=>{ if(HRK.acik||HRKA.oyn) dur(true); };
HRKA.bolum=k=>{ if(!webgl||!var_(k)&&!(HRK.kas[k]&&HRK.kas[k].not)) return null; const K=HRK.kas[k], w=el('section','hrk'); w.append(el('h2','bl','Kasılınca')); HRKA.i=0; HRKA.kutu=null;
  if(!var_(k)){ w.append(el('p','',kasNotu(K.not))); return w; }
  const s=el('div','sec'); s.setAttribute('role','group'); s.setAttribute('aria-label','Hareket'); const kay=el('p','acik');
  const sec=(i,git_)=>{ HRKA.i=i; [...s.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j)); const h=HRK.HAR[K.ey[i][0]]; kay.textContent=[cumle(K.ey[i][3]),kasNotu(K.not),kaynaksiz(h.basit),'Hareket sınırı '+sayfasiz(h.kay)+'.','Kasın kısalması ve kalınlaşması modelde hesaplanır, ölçü değildir.'].filter(Boolean).join(' '); if(git_){ const o=HRKA.oyn; HRKA.t=0; if(o){ HRKA.oyn=false; oynat(); } else if(ac(i)) koy(0); w._d.hidden=!HRK.acik; } };
  K.ey.forEach((e,i)=>{ const b=el('button','',HRK.HAR[e[0]].ad); b.type='button'; b.onclick=()=>sec(i,true); s.append(b); });
  const o=el('button','dg k',reduce?'Kas':'Oynat'); o.type='button'; o.onclick=()=>{ if(HRKA.oyn) dur(); else oynat(); w._d.hidden=!HRK.acik; };
  const d=dg('Başa dön',()=>dur(true)); d.hidden=true; const r=el('input'); r.type='range'; r.min=0; r.max=1000; r.value=0; r.setAttribute('aria-label','Kasılma'); r.oninput=()=>{ HRKA.oyn=false; if(!HRKA.ey&&!ac(HRKA.i)) return; koy(+r.value/1000); d.hidden=false; };
  const a=el('p','hrk-a',''), uc=el('div','hrk-u'); uc.append(el('span','','Gevşek'),el('span','','Kasılı')); const sat=el('div','hrk-s'); sat.append(o,d,a); Object.assign(w,{_r:r,_a:a,_o:o,_d:d}); w.append(s,sat,r,uc,kay); sec(0); HRKA.kutu=w; return w; };
})();
