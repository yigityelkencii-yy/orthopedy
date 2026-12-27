/* ---------- 7: snowboard, talus lateral çıkıntı kırığı. Aksiyel yük, dorsifleksiyon, eversiyon (kadavra deneyi) ---------- */
import {RAD,SM,T3,egri,kf,kur,nesne,uc} from './ortak.mjs';
/* talus lateral çıkıntısı, atlastaki Hawkins tip I hattı (js/tip-ayak.js, kLP) */
export const kirik={kemik:'talus',taraf:'L',kod:`K.kes('ana',...D3([-87.5,42,62],[-88,42,46],[-95.5,57,54],[-96,42,54]),'lc','ana',{dalga:.6,ince:1.2,kor:.9});`};
/* kar yüzeyi (mm): atlama rampası ve burnun saplandığı iniş seti. Tahta iki ucundan (±TB) buna basar */
const TB=500, RX=[-3400,-1650], SX=[-260,660], rampa=x=>x<RX[0]||x>RX[1]?0:290*((x-RX[0])/(RX[1]-RX[0]))**1.6, set_=x=>x>1100?185*SM(2000,1100,x):185*SM(SX[0],SX[1],x), yer=x=>rampa(x)+set_(x);
const KAR=[[...Array.from({length:15},(_,i)=>{ const x=RX[0]+(RX[1]-RX[0])*i/14; return [Math.round(x),Math.round(rampa(x))]; }),[RX[1]+25,Math.round(rampa(RX[1])*.55)],[RX[1]+45,0]],Array.from({length:27},(_,i)=>{ const x=SX[0]+(2000-SX[0])*i/26; return [Math.round(x),Math.round(set_(x))]; })];
export const sahne=k=>({kemik:{talL:.9,kalkL:.7,tibL:o=>/malleol|distal|fibula/.test(o.k)?.6:.4,a51L:.7,a41L:.6,a31L:.5},kirik:{talus:{oran:.8,kesit:.4}},
    tan:{ad:'Talus lateral çıkıntı kırığı',spor:'Snowboard',yer:'uludag',yerAd:'Uludağ',saat:'sabah',ya:0,an:2.38,son:4.4,kaynak:[{ad:"Miller's Review of Orthopaedics (7. baskı), s. 559"},{ad:"McRae's Orthopaedic Trauma (3. baskı), s. 525"},{ad:'Kadavra deneyi (özet)',url:'https://www.orthobullets.com/evidence/14623658'},{ad:'Mussmann 2010',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3206565'},{ad:'20 olguluk seri, 2005 (özet)',url:'https://pubmed.ncbi.nlm.nih.gov/15827363/'}],
      hiz:[[0,1],[1.75,1],[2.12,.28],[2.22,.07],[2.66,.07],[2.95,.30],[3.6,.8],[4.4,1]],
      kam:[[0,{od:['kok',[0,760,60]],h:3.0,w:2.7,az:22,el:3}],[1.70,{od:['kok',[0,790,60]],h:2.9,w:2.6,az:30,el:4}],/* kamera baldırdan ayağa iner: bağlama kadraj dışındayken kalkar, geri dönüşte yine öyle gelir */[2.05,{od:['tibL',[90,440,30]],h:.20,w:.11,az:66,el:0}],[2.11,{od:['tibL',[90,400,30]],h:.18,w:.10,az:70,el:2}],[2.23,{od:['talL',[90,47,52]],h:.115,w:.11,az:72,el:26}],[2.75,{od:['talL',[90,47,52]],h:.098,w:.095,az:86,el:24}],[2.92,{od:['tibL',[90,400,30]],h:.22,w:.13,az:78,el:3}],[2.99,{od:['tibL',[90,430,30]],h:.26,w:.15,az:72,el:3}],[3.40,{od:['kok',[60,765,130]],h:1.75,w:1.6,az:50,el:26}],[4.4,{h:1.65,w:1.5,az:46,el:28}]],
      gor:[[0,{tibL:1,'n:g':1}],[2.08,{'n:g':1}],[2.09,{'n:g':0}],[2.96,{'n:g':0}],[2.97,{'n:g':1}],[2.10,{tibL:1}],[2.22,{tibL:.34}],[2.80,{tibL:.34}],[2.93,{tibL:1}],[4.4,{tibL:1}]],
      oynat:[{b:'talL',p:'lc',t0:2.36,dt:.09,t:[1.6,-.5,3.8],eks:[0,.3,1],aci:-6,mer:[90,44,54]}],
      etiket:[{ad:'Lateral çıkıntı',od:['talL#lc',[95,44,55]],yan:1},{ad:'Talus',od:['talL',[72,62,70]],yan:-1}],
      cisim:[['b','tahta'],['g','baglama'],['k','kar',{yol:KAR,en:1050}]]}});
/* 7: snowboard. Tahta x boyunca kayar; sol ayak önde. Rampadan havalanır, burnu kar setine saplanır: ağırlık öne biner, ön ayak dorsifleksiyon + eversiyon + aksiyel yük. Sonra karın üstüne oturur */
export const poz=ek=>{ const sure=4.4, UST=31, ALT=6, t0=1.72, t1=2.20, HIZ=3600, DUR=.24;
  const X=t=>{ const s=t-t1; return s<0?HIZ*(s-DUR/2):s>DUR?0:HIZ*(s-s*s/(2*DUR)-DUR/2); };
  const bas=t=>{ const a=yer(X(t)-TB), b=yer(X(t)+TB); return {y:(a+b)/2,e:Math.asin((b-a)/(2*TB))/RAD}; }, b0=bas(t0), b1=bas(t1), hy=uc(t0,b0.y,t1,b1.y), he=egri([[t0,b0.e],[t0+.27,4.5],[t1,b1.e,60]]);
  const br=egri([[0,0],[.9,0],[1.9,0],[2.20,-3],[2.32,-3],[2.6,-3],[2.75,-6],[3.4,-50],[4.4,-50]]), be=t=>t>t0&&t<t1?he(t):bas(t).e, by=t=>(t>t0&&t<t1?hy(t):bas(t).y)-ALT+128*Math.abs(Math.sin(br(t)*RAD));
  const Qb=t=>new T3.Quaternion().setFromEuler(new T3.Euler(br(t)*RAD,0,be(t)*RAD,'YXZ')), ust=(x,z,t)=>new T3.Vector3(x,UST,z).applyQuaternion(Qb(t)).add(new T3.Vector3(X(t),by(t),0));
  /* taban tahtaya yapışık: ayağın dönüşü tahtanınki + bağlama açısı */
  const ayak=(s,x,yw)=>{ const i=s==='R'?-1:1, a=t=>new T3.Euler().setFromQuaternion(Qb(t).multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(0,1,0),i*yw*RAD)),'YXZ'), n='ay'+s; return {[n+'_x']:t=>ust(x,0,t).x,[n+'_y']:t=>ust(x,0,t).y,[n+'_z']:t=>ust(x,0,t).z,[n+'_pv']:.42,[n+'_yw']:t=>i*a(t).y/RAD,[n+'_pi']:t=>a(t).x/RAD,[n+'_ro']:t=>i*a(t).z/RAD,['mt'+s]:0}; };
  const G=kf([[0,{kx:0,h:770,kz:-70,pt:24,bf:18,yf:-22,bl:0,po:0,yr:52,br:14}],[1.2,{kx:0,h:665,kz:-105,pt:36,bf:24,yf:-28,yr:54,br:16}],[1.6,{kx:-45,h:705,kz:-85}],[t0,{kx:-35,h:745,kz:-60,pt:20,bf:14,yf:-20,yr:52,br:12}],[1.95,{kx:10,h:700,kz:-80,pt:26,bf:18,yf:-22,yr:50,br:14}],[2.18,{bl:0,kx:40,h:720,kz:-140,pt:24,bf:16,yf:-20,yr:48,br:14}],[2.34,{kx:150,h:625,kz:-200,pt:34,bf:28,yf:-26,yr:44,br:10}],[2.5,{bl:0,kx:147,h:610,kz:-205,pt:42,bf:36,yf:-24,yr:40,br:8}],[2.75,{kx:35,h:500,kz:-290,pt:30,bf:38,yf:-20,yr:36,br:8}],[3.05,{kx:0,h:190,kz:-470,pt:-6,bf:40,yf:-6,yr:30,br:7}],[3.3,{h:-50,kz:-610,pt:-34,bf:54,yf:4,yr:26,br:4,bl:-4}],[3.45,{h:-93,kz:-640}],[4.4,{kx:0,h:-93,kz:-640,pt:-34,bf:66,yf:12,yr:24,br:4,bl:-4}]]);
  const h=egri(G.h), kx=egri(G.kx); delete G.h;
  const k={...G,kx:t=>kx(t)+X(t),ky:t=>h(t)+by(t)+UST,...ayak('L',255,12),...ayak('R',-255,22),
    ...kf([[0,{ofL:30,oaL:62,orL:0,diL:34,ofR:20,oaR:58,orR:0,diR:40}],[1.2,{ofL:-10,oaL:40,diL:44,ofR:-14,oaR:40,diR:46}],[1.75,{ofL:40,oaL:88,diL:28,ofR:30,oaR:86,diR:30}],[2.05,{ofL:34,oaL:78,diL:34,ofR:24,oaR:80,diR:34}],[2.42,{ofL:42,oaL:58,diL:40,ofR:10,oaR:92,diR:26}],[2.8,{ofL:46,oaL:74,orL:10,diL:40,ofR:-20,oaR:60,diR:30}],[3.4,{ofL:60,oaL:38,orL:0,diL:35,ofR:-30,oaR:40,orR:0,diR:20}]]),
    elL_x:egri([[2.9,480],[3.2,370],[3.5,322],[4.4,322]]),elL_y:egri([[2.9,640],[3.2,500],[3.5,378],[4.4,365]]),elL_z:egri([[2.9,60],[3.2,-90],[3.5,-215],[4.4,-210]]),elL_w:egri([[2.85,0],[3.3,1]]),
    elR_x:egri([[2.7,-420],[3.25,-315]]),elR_y:egri([[2.7,300],[3.3,125],[3.9,90]]),elR_z:egri([[2.7,-480],[3.25,-575]]),elR_w:egri([[2.75,0],[3.45,1]]),efR:egri([[2.7,0],[3.3,-74]]),
    prL:30,prR:30,acL:.15,acR:.15};
  return {a:kur({sure,k,ek}),n:nesne(sure,30,t=>({bx:X(t),by:by(t),bz:0,ba:br(t),bc:be(t),gx:X(t),gy:by(t),gz:0,ga:br(t),gc:be(t),kx:0,ky:0,kz:0}))}; };
