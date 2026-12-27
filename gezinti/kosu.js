/* Koşu. Kalça, diz ve ayak bileğinin uç açıları ile adım sıklığı 3,5 m/sn'deki ortalamalardır: PeerJ 3298, Tablo 4 (kalça fleksiyonu 52,8,
   ekstansiyonu 8; diz fleksiyonu 108,7; dorsifleksiyon 26,5; plantar fleksiyon 20,5; dakikada 85,7 çift adım). Uçların arası, basmada dizin
   bükülmesi, gövde ve kol salınımı canlandırmadır. */
'use strict';
window.KOSU=(()=>{
const Y=window.YURU, D=window.DURUS, TAU=Math.PI*2, SM=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); };
const BAS=.37 /* basma payı */, SURE=60/85.68;
const EGRI={kalca:[[0,40],[8,38],[22,14],[36,-7],[41,-8],[55,14],[70,44],[80,52.8],[91,46]],diz:[[0,16],[14,43],[24,34],[34,19],[42,30],[54,82],[65,108.7],[76,88],[88,38],[96,15]],bilek:[[0,6],[5,5],[21,26.5],[32,4],[39,-20.5],[50,-10],[64,2],[82,8],[94,7]]};
const eg={kalca:Y.kur(EGRI.kalca),diz:Y.kur(EGRI.diz),bilek:Y.kur(EGRI.bilek)}, pay=f=>((f%1)+1)%1;
function adim(f){ const c=Math.cos(TAU*f), p={pt:14,pr:7*Math.cos(TAU*(f-.02)),po:-2.4*Math.sin(TAU*(f+.03))};
  for(const [s,o,i] of [['R',0,1],['L',.5,-1]]){ const g=f+o, k=Math.cos(TAU*(g-.02)); p['kf'+s]=eg.kalca(g)+p.pt*.5; p['dz'+s]=eg.diz(g); p['ab'+s]=eg.bilek(g); p['ka'+s]=-4+i*p.po; p['kr'+s]=-i*p.pr*.8; p['of'+s]=-12-34*k; p['oa'+s]=9; p['or'+s]=20-8*k; p['di'+s]=88-14*k; p['pr'+s]=-10; p['ef'+s]=6; p['ud'+s]=3; p['ac'+s]=-.35; }
  p.bf=-2+1.5*Math.cos(2*TAU*(f-.1)); p.br=-17*c; p.bl=2.2*Math.sin(TAU*f); p.yf=-9-1.2*Math.cos(2*TAU*(f-.1)); p.yr=9*c; p.yl=0; return p; }
/* topuk kalkışı: parmaklar basmanın son yarısında yerde açılır */
const bas=f=>{ f=pay(f); return SM(.17,.27,f)*(1-SM(BAS+.02,BAS+.12,f)); };
const NT=160; let yol=null, yuk=null, ADIM=0;
/* basmada ayak kaymaz; havada hız korunur, kök yer çekimiyle küçük bir yay çizer */
function kurYol(){ const G=[]; for(let i=0;i<=NT;i++){ const f=i/NT; G.push(Y.oturt(adim(f),{R:bas(f),L:bas(f+.5)},0,0)); }
  const yari=NT/2, sn=Math.round(BAS*NT), h=[]; let top=0; for(let i=0;i<yari;i++){ const a=G[i],b=G[i+1]; if(i<sn){ const [bl,x,u]=a.en.R.n; h[i]=u[2]-D.uyg(b.W[bl],x)[2]; top+=h[i]; } } const ort=top/sn; for(let i=0;i<yari;i++) h[i]=i<sn?ort+(h[i]-ort)*.35*SM(0,6,Math.min(i,sn-i)):ort;
  yol=[0]; for(let i=0;i<NT;i++) yol.push(yol[i]+h[i%yari]); ADIM=yol[NT];
  const y=[]; const yer=i=>-G[i].en.R.y, t1=(yari-sn)/NT*SURE; for(let i=0;i<=yari;i++){ if(i<=sn) y[i]=yer(i); else { const k=(i-sn)/(yari-sn), t=k*t1; y[i]=yer(sn)*(1-k)+(-G[yari].en.L.y)*k+9810*t*(t1-t)/2; y[i]=Math.max(y[i],G[i].y+4*Math.sin(Math.PI*k)); } }
  /* geçişler yumuşar */ const z=y.slice(0,yari); yuk=[]; for(let i=0;i<=NT;i++){ let t=0,w=0; for(let k=-4;k<=4;k++){ const q=5-Math.abs(k); t+=q*z[((i+k)%yari+yari)%yari]; w+=q; } yuk.push(t/w); } return {ADIM,yuk,h,hiz:ADIM/SURE/1000,alt:G.map((g,i)=>Math.min(g.en.R.y,g.en.L.y)+yuk[i])}; }
const ara=(T,f)=>{ const x=pay(f)*NT,i=x|0; return T[i]+(T[Math.min(NT,i+1)]-T[i])*(x-i); };
return {adim,bas,kurYol,eg,BAS,SURE,yolda:f=>Math.floor(f)*ADIM+ara(yol,f),yuk:f=>ara(yuk,f),get ADIM(){ return ADIM; }};
})();
