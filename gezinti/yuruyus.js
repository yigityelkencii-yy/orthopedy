/* Yürüyüş ve duruşlar. Sagital kalça, diz ve ayak bileği değerleri: PMC555760 Tablo 3 (tipik eklem açıları); döngü içindeki tepe
   zamanları yürüyüş evrelerine göre yerleştirildi. Pelvis rotasyonu ±5° aynı tablodan. Pelvis eğimi, gövde ve kol salınımı görseldir. */
'use strict';
window.YURU=(()=>{
const D=window.DURUS, E=D.E;
/* düğümler: [döngü %, derece]; + kalça ve diz fleksiyonu, ayak bileği dorsifleksiyonu */
const EGRI={kalca:[[0,25],[10,22],[30,2],[48,-10],[60,0],[70,16],[80,25],[90,25.5]],diz:[[0,4],[11,19],[27,6],[40,3],[50,12],[60,40],[73,61],[84,46],[96,5]],bilek:[[0,0],[7,-9],[15,-1],[30,8],[45,10],[52,2],[61,-19],[69,-7],[79,3],[94,1]]};
/* döngüsel, taşmayan kübik (PCHIP) */
function kur(K){ const n=K.length, x=i=>K[(i%n+n)%n][0]+Math.floor(i/n)*100, y=i=>K[(i%n+n)%n][1], d=i=>(y(i+1)-y(i))/(x(i+1)-x(i)), m=i=>{ const a=d(i-1),b=d(i); if(a*b<=0) return 0; const h=x(i+1)-x(i),k=x(i)-x(i-1); return 3*(h+k)/((2*h+k)/a+(h+2*k)/b); }; const T=new Float32Array(401);
  for(let q=0;q<=400;q++){ const f=q/4; let i=-1; while(x(i+1)<=f) i++; const h=x(i+1)-x(i),t=(f-x(i))/h,u=t*t,w=u*t; T[q]=(2*w-3*u+1)*y(i)+(w-2*u+t)*h*m(i)+(-2*w+3*u)*y(i+1)+(w-u)*h*m(i+1); } return f=>{ f=((f%1)+1)%1*400; const i=f|0; return T[i]+(T[Math.min(400,i+1)]-T[i])*(f-i); }; }
const eg={kalca:kur(EGRI.kalca),diz:kur(EGRI.diz),bilek:kur(EGRI.bilek)}, TAU=Math.PI*2;
/* f: sağ topuk temasından başlayan döngü payı (0–1) */
function adim(f){ const p={pt:6,pr:5*Math.cos(TAU*f),po:-1.6*Math.sin(TAU*f)}, c=Math.cos(TAU*f);
  for(const [s,o,i] of [['R',0,1],['L',.5,-1]]){ const g=f+o; p['kf'+s]=eg.kalca(g)+p.pt*.5; p['dz'+s]=eg.diz(g); p['ab'+s]=eg.bilek(g); p['ka'+s]=-2.5+i*p.po; p['kr'+s]=-i*p.pr*.8; p['of'+s]=-1-15*Math.cos(TAU*g); p['oa'+s]=-5; p['or'+s]=8; p['di'+s]=24-9*Math.cos(TAU*g+.35); p['pr'+s]=6; p['ef'+s]=-6; p['ud'+s]=4; p['ac'+s]=.05; }
  p.bf=-5+1.2*Math.cos(2*TAU*f); p.br=-8*c; p.bl=2.6*Math.sin(TAU*f); p.yf=1-1.2*Math.cos(2*TAU*f); p.yr=3*c; p.yl=0; return p; }
const DUR={
  dur:t=>{ const n=Math.sin(t*1.5), k=Math.sin(t*.42); return {pt:7,po:-2.6*(.75+.25*k),bl:3*(.75+.25*k),bf:-7+n*.8,yf:1-n*.6,yr:9*Math.sin(t*.31),kfR:4,kfL:9,dzR:3,dzL:12,abR:6,abL:10,kaR:-1.5-2.6,kaL:4+2.6,krL:-9,krR:-6,ofR:-5,ofL:-6,oaR:-5+n*.4,oaL:-5+n*.4,orR:12,orL:12,diR:17,diL:19,prR:8,prL:8,efR:4,efL:4,acR:0,acL:0}; },
  salla:t=>{ const w=Math.sin(t*6.6); return {pt:7,po:-2.5,bl:-3,bf:-10,br:-4,yf:-11,yr:16,yl:2,kfR:5,kfL:8,dzR:4,dzL:9,abR:6,abL:8,kaR:-3.5,kaL:4,krL:-8,krR:-5,ofR:0,ofL:4,oaR:112,oaL:-5,orR:-92+w*7,orL:12,diR:72+w*15,diL:20,prR:62,prL:8,efR:-6,efL:4,udR:w*13,acR:.85,acL:0}; },
  comel:t=>{ const a=.5-.5*Math.cos(t*1.15), k=L=>L*a, dz=118*a+4, kf=112*a+4, pt=7+9*a, p={pt,bf:26*a-6,yf:-22*a,yr:0}; for(const s of ['R','L']) Object.assign(p,{['kf'+s]:kf,['dz'+s]:dz,['ab'+s]:dz-kf+pt,['ka'+s]:12*a,['kr'+s]:-14*a-5,['st'+s]:-2*a,['of'+s]:78*a+3,['oa'+s]:-5,['or'+s]:6,['di'+s]:18-8*a,['pr'+s]:10,['ef'+s]:0,['ac'+s]:.1+.2*a}); return p; },
  /* atlasın dinlenme duruşu: bütün kemikler yerinde */ atlas:()=>({dn:1,diR:E.R.dirsek.sifir,diL:E.L.dirsek.sifir,prR:-85,prL:-85,dzR:E.R.diz.sifir,dzL:E.L.diz.sifir})};
const karis=(A,B,w)=>{ const o={}; for(const k of new Set([...Object.keys(A),...Object.keys(B)])) o[k]=(A[k]||0)*(1-w)+(B[k]||0)*w; return o; };
/* ayak tabanı: dinlenmede yere yakın köşeler */
let taban=null; function tabanKur(kose){ taban={R:[],L:[]}; for(const s of ['R','L']) kose(s).forEach(x=>taban[s].push(x)); }
/* duruşu yere oturtur: en alttaki taban noktası y=0; parmaklar yere değiyorsa MTF eklem topuk kalktıkça açılır */
function oturt(p,yuk,des,w){ const q=Object.assign({},p); for(const s of ['R','L']){ const h=(q['kf'+s]||0)-(q.pt||0)-(q['dz'+s]||0)+(q['ab'+s]||0); q['mt'+s]=yuk&&yuk[s]?Math.max(0,Math.min(58,-h))*yuk[s]:0; } const W=D.hesapla(q), en={}; for(const s of ['R','L']){ let m=1e9,n=null; for(const [b,x] of taban[s]){ const u=D.uyg(W[b+s],x); if(u[1]<m){ m=u[1]; n=[b+s,x,u]; } } en[s]={y:m,n}; } const y0=-Math.min(en.R.y,en.L.y), y=des?-(en.R.y*des+en.L.y*(1-des)):y0; return {W,en,y:des?y0+(y-y0)*w:y0,p:q}; }
/* yükü taşıyan ayak: çift destekte biri ötekine devreder (1 = sağ) */
const destek=f=>{ f=((f%1)+1)%1; return f<.5?sm(0,.12,f):1-sm(.5,.62,f); };
/* basma payı: parmaklar 40–62 arasında yerde açılır */
const sm=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }, bas=f=>{ f=((f%1)+1)%1; return sm(.28,.42,f)*(1-sm(.62,.76,f)); };
/* yol tablosu: basan ayağın geriye gidişi kadar ilerlenir, ayak kaymaz */
const NT=160; let yol=null, ADIM=0; function yolKur(){ const G=[]; for(let i=0;i<=NT;i++) G.push(oturt(adim(i/NT),{R:bas(i/NT),L:bas(i/NT+.5)},destek(i/NT),1)); const d=[]; for(let i=0;i<NT;i++){ const a=G[i],b=G[i+1], g=s=>{ const [bl,x,u]=a.en[s].n; return u[2]-D.uyg(b.W[bl],x)[2]; }, k=destek((i+.5)/NT); d.push(g('R')*k+g('L')*(1-k)); } const e=d.map((_,i)=>{ let t=0; for(let k=-5;k<=5;k++) t+=d[(i+k+NT)%NT]; return t/11; }); yol=[0]; e.forEach(x=>yol.push(yol[yol.length-1]+x)); ADIM=yol[NT]; return {ADIM,d,y:G.map(g=>g.y),toe:G.map(g=>[g.en.R.y+g.y,g.en.L.y+g.y])}; }
const yolda=f=>{ const t=Math.floor(f), x=(f-t)*NT, i=x|0; return t*ADIM+yol[i]+(yol[Math.min(NT,i+1)]-yol[i])*(x-i); };
return {kur,destek,adim,DUR,karis,oturt,tabanKur,yolKur,yolda,bas,eg,get ADIM(){return ADIM;}};
})();
