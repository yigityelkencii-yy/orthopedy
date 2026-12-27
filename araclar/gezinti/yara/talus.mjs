/* ---------- 7: snowboard, talus lateral çıkıntı kırığı. Aksiyel yük, dorsifleksiyon, eversiyon (kadavra deneyi) ---------- */
import {RAD,T3,egri,kf,kur,nesne,parca,uc} from './ortak.mjs';
/* talus lateral çıkıntısı, atlastaki Hawkins tip I hattı (js/tip-ayak.js, kLP) */
export const kirik={kemik:'talus',taraf:'L',kod:`K.kes('ana',...D3([-87.5,42,62],[-88,42,46],[-95.5,57,54],[-96,42,54]),'lc','ana',{dalga:.6,ince:1.2,kor:.9});`};
export const sahne=k=>({kemik:{talL:.9,kalkL:.7,tibL:o=>/malleol|distal|fibula/.test(o.k)?.6:.4,a51L:.7,a41L:.6,a31L:.5},kirik:{talus:{oran:.8,kesit:.4}},
    tan:{ad:'Talus lateral çıkıntı kırığı',spor:'Snowboard',yer:'uludag',yerAd:'Uludağ',saat:'sabah',ya:0,an:2.30,son:4.4,
      hiz:[[0,1],[1.75,1],[2.12,.28],[2.24,.07],[2.62,.07],[2.95,.30],[3.6,.8],[4.4,1]],
      kam:[[0,{od:['kok',[0,760,60]],h:3.0,w:2.7,az:22,el:3}],[1.55,{h:2.9,w:2.6,az:30,el:3}],[2.16,{od:['talL',[88,50,60]],h:.30,w:.26,az:44,el:20}],[2.27,{od:['talL',[90,46,57]],h:.115,w:.11,az:50,el:27}],[2.75,{h:.105,w:.10,az:56,el:26}],[3.05,{od:['talL',[90,46,57]],h:.13,w:.12,az:48,el:22}],[3.75,{od:['kok',[0,700,60]],h:2.6,w:2.3,az:30,el:3}],[4.4,{h:2.7,w:2.4,az:26,el:3}]],
      gor:[[0,{tibL:1,'n:g':1}],[2.16,{'n:g':1}],[2.18,{'n:g':0}],[3.2,{'n:g':0}],[3.22,{'n:g':1}],[2.05,{tibL:1}],[2.2,{tibL:.13}],[3.1,{tibL:.13}],[3.35,{tibL:1}],[4.4,{tibL:1}]],
      oynat:[{b:'talL',p:'lc',t0:2.30,dt:.10,t:[3.6,-1.9,.9],eks:[0,.3,1],aci:-9,mer:[90,44,54]}],
      etiket:[{ad:'Lateral çıkıntı',od:['talL#lc',[95,44,55]],yan:1},{ad:'Talus',od:['talL',[72,62,70]],yan:-1}],
      cisim:[['b','tahta'],['g','baglama']]}});
/* 7: snowboard. Tahta x boyunca gider; sol ayak önde. Rampadan havalanır, burnu tümseğe basar: ön ayak dorsifleksiyon + eversiyon + aksiyel yük */
export const poz=ek=>{ const sure=4.4, UST=45, t0=1.46, t1=2.26;
  const by=parca([.75,0],[t0,egri([[.75,0],[t0,300,900]])],[t1,uc(t0,300,t1,40)],[9,egri([[t1,40],[2.42,14],[2.9,0]])]);
  const be=egri([[.7,0],[1.1,14],[t0,14],[1.75,7],[2.05,5],[2.22,12],[2.36,15],[2.7,7],[3.2,0]]), br=egri([[0,0],[.9,0],[1.9,0],[2.24,-5],[2.34,-9],[2.8,-3],[3.3,0]]);
  const ust=(x,z)=>t=>{ const q=new T3.Quaternion().setFromEuler(new T3.Euler(br(t)*RAD,0,be(t)*RAD,'YXZ')); return new T3.Vector3(x,UST,z).applyQuaternion(q).add(new T3.Vector3(0,by(t),0)); };
  const ayak=(s,x)=>({['ay'+s+'_x']:t=>ust(x,0)(t).x,['ay'+s+'_y']:t=>ust(x,0)(t).y,['ay'+s+'_z']:t=>ust(x,0)(t).z,['ay'+s+'_pv']:.42,['ay'+s+'_yw']:s==='L'?12:6,['ay'+s+'_pi']:t=>br(t),['ay'+s+'_ro']:t=>(s==='L'?1:-1)*be(t)});
  const h=egri([[0,770],[.6,700],[1.2,640],[t0,775],[1.85,680],[2.12,760],[2.24,735],[2.36,570],[2.5,500],[2.8,530],[3.4,600],[4.4,640]]);
  const k={...kf([[0,{kx:0,kz:-70,pt:24,bf:18,yf:-22,bl:0,po:0,yr:52,br:14}],[1.2,{kx:10,kz:-95,pt:36,bf:24,yf:-28,yr:54,br:16}],[t0,{kx:-10,kz:-60,pt:20,bf:14,yf:-20,yr:52,br:12}],[1.9,{kx:10,kz:-80,pt:26,bf:18,yf:-22,yr:50,br:14}],[2.24,{kx:40,kz:-70,pt:24,bf:16,yf:-20,yr:48,br:14}],[2.40,{kx:115,kz:-20,pt:34,bf:30,yf:-26,yr:44,br:10}],[2.7,{kx:80,kz:-60,pt:44,bf:38,yf:-20,yr:36,br:8}],[3.4,{kx:20,kz:-110,pt:46,bf:36,yf:-14,yr:26,br:8}],[4.4,{kx:0,kz:-120,pt:46,bf:38,yf:-16,yr:20,br:10}]]),ky:t=>h(t)+by(t)+UST,...ayak('L',255),...ayak('R',-255),
    ...kf([[0,{ofL:30,oaL:62,orL:0,diL:34,ofR:20,oaR:58,orR:0,diR:40}],[1.2,{ofL:-10,oaL:40,diL:44,ofR:-14,oaR:40,diR:46}],[1.6,{ofL:40,oaL:88,diL:28,ofR:30,oaR:86,diR:30}],[2.0,{ofL:34,oaL:78,diL:34,ofR:24,oaR:80,diR:34}],[2.42,{ofL:42,oaL:58,diL:40,ofR:10,oaR:92,diR:26}],[2.8,{ofL:58,oaL:26,orL:24,diL:44,ofR:40,oaR:50,diR:40}],[3.4,{ofL:66,oaL:12,orL:30,diL:30,ofR:58,oaR:22,orR:20,diR:44}],[4.4,{ofL:66,oaL:10,orL:30,diL:28,ofR:58,oaR:20,orR:22,diR:42}]]),prL:30,prR:30,acL:.15,acR:.15};
  return {a:kur({sure,k,ek}),n:nesne(sure,30,t=>({bx:0,by:by(t)+14,bz:0,ba:br(t),bc:be(t),gx:0,gy:by(t)+14,gz:0,ga:br(t),gc:be(t)}))}; };
