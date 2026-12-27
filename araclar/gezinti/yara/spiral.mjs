/* ---------- 10: bilek güreşi, humerus distal 1/3 spiral kırığı. Proksimal içe, distal dışa döner ---------- */
import {RAD,egri,kf,kur} from './ortak.mjs';
/* humerus distal 1/3 spiral. Distal parça dışa dönerken ön yüzdeki hat distal-medialden proksimal-laterale çıkar (sağ kolda) */
export const kirik={kemik:'humerus',taraf:'R',kod:`K.burma([-205,1150,61],.052,k=>k.kes('ana',[-205,1150,61],[.94,.33,0],'ust','alt',{kor:3.2,kanal:1,dalga:.9,ince:1.6}));`};
export const sahne=k=>({kemik:{humR:.4,ulnaR:.4,radR:.35},kirik:{spiral:{oran:.22,kesit:.3}},
    tan:{ad:'Humerus spiral kırığı',spor:'Bilek güreşi',yer:'kordon',yerAd:'İzmir, Kordon',saat:'batim',ya:90,an:2.62,son:4.4,
      hiz:[[0,1],[1.9,1],[2.42,.32],[2.57,.07],[2.86,.07],[3.15,.35],[3.7,.9],[4.4,1]],
      kam:[[0,{od:[0,1090,0],h:1.75,w:1.75,az:8,el:5}],[1.9,{od:[0,1100,0],h:1.45,w:1.45,az:14,el:5}],[2.45,{od:['humR',[-205,1165,61]],h:.46,w:.42,az:26,el:4}],[2.6,{od:['humR',[-205,1150,61]],h:.19,w:.18,az:34,el:4}],[3.0,{h:.19,w:.18,az:18,el:8}],[3.3,{od:['humR',[-205,1165,61]],h:.42,w:.38,az:20,el:5}],[3.8,{od:[0,1100,0],h:1.4,w:1.4,az:12,el:6}],[4.4,{h:1.5,w:1.5,az:8,el:6}]],
      oynat:[{b:'humR',p:'alt',zincir:1,t0:2.60,dt:.16,t:[-7,7,4],eks:[-.05,-1,-.02],aci:38,mer:[-206,1150,62]},{b:'humR',p:'alt',zincir:1,t0:2.60,dt:.2,eks:[0,0,1],aci:-7,mer:[-206,1150,62]}],
      etiket:[{ad:'Humerus distal 1/3',od:['humR#alt',[-207,1132,66]],yan:1}],cisim:[['m','masa',{h:1000}]]}});
/* 10: bilek güreşi. a sağa, b sola bakar (tanımda ya: 90 ve -90). Dirsekler masada, avuç avuca; el çifti masa ekseninde devrilir (th, derece; + a'nın dışına).
   Kırılma anında a'nın gövdesi içe döner, önkolu dışa zorlanır */
export const poz=ek=>{ const sure=4.4, YD=1000+30, th=egri([[0,0],[.35,0],[.6,5],[.95,-9],[1.3,3],[1.7,14],[2.1,18],[2.4,24],[2.56,27],[2.72,46],[2.95,60],[3.4,66],[4.4,66]]);
  const kisi=m=>{ const g=t=>{ const a=th(t)*RAD, h=226; return [-h*Math.sin(a),YD+h*Math.cos(a)]; }, c=t=>Math.cos(th(t)*RAD), n=t=>Math.sin(th(t)*RAD), s=m; /* m=1: a; m=-1: b (kendi ekseninde x ve z ters) */
    return {kx:30,ky:860,kz:-500,...kf([[0,{pt:20,bf:14,yf:-20,br:4,pr:0,bl:0,po:0,yr:0}],[.6,{pt:22,br:7}],[.95,{br:m>0?14:2}],[1.7,{pt:24,bf:18,br:m>0?6:16,bl:3}],[2.4,{pt:25,bf:20,br:m>0?14:22,bl:m>0?6:4,yr:-6}],[2.56,{br:m>0?24:22,yr:-10}],[2.8,{pt:24,bf:20,br:m>0?16:26,bl:m>0?0:8}],[3.4,{pt:22,bf:22,yf:-24,br:m>0?2:24,bl:m>0?-4:8,yr:m>0?-22:-8}],[4.4,{pt:22,bf:24,yf:-26,br:m>0?0:18,bl:m>0?-4:6,yr:m>0?-24:-6}]]),
      dsR_x:-62,dsR_y:YD,dsR_z:-122,blR_x:t=>m*g(t)[0]-26*c(t),blR_y:t=>g(t)[1]+m*26*n(t),blR_z:-26,prR:0,efR:t=>m>0?-8:6,udR:-6,acR:-.75,baR:18,bkR:10,
      ayR_x:-130,ayR_y:0,ayR_z:-600,ayR_yw:16,ayR_pi:12,ayR_pv:1,ayR_ro:0,ayL_x:120,ayL_y:0,ayL_z:-430,ayL_yw:8,ayL_pi:0,ayL_pv:.5,ayL_ro:0,
      ofL:52,oaL:26,orL:30,diL:62,prL:60,elL_x:270,elL_y:1024,elL_z:-190,elL_w:1,efL:-12,acL:.2}; };
  return {a:kur({sure,k:kisi(1),ek}),b:kur({sure,k:kisi(-1)}),ya:180}; };
