/* ---------- 10: bilek güreşi, humerus distal 1/3 spiral kırığı. Proksimal içe, distal dışa döner ----------
   Kaynak: Ogawa 2022, PMC10426487 (hepsi spiral, yaklaşık %90'ı distal 1/3 ya da orta–distal bileşke). a kaybeden: ön kolu kendi dışına (−x) zorlanır, omuz iç rotatörleri direnir. */
import {D,E,RAD,SIN,T3,coz,egri,kf,kur} from './ortak.mjs';
const KIR=2.60, MASA=1050, YD=MASA+25, FPS=30;
/* Distal parça dışa dönerken ön yüzdeki hat distal-medialden proksimal-laterale çıkar (sağ kolda) */
export const kirik={kemik:'humerus',taraf:'R',kod:`K.burma([-205,1150,61],.052,k=>k.kes('ana',[-205,1150,61],[.94,.33,0],'ust','alt',{kor:3.2,kanal:1,dalga:.9,ince:1.6}));`};
/* kırılmadan önce kemik bütündür: parçaların dış yüzleri tek ağ olarak kaynar, hat kırılana dek görünmez */
const butun=k=>{ const K=k.H.kir&&k.H.kir.spiral; if(!K||k.H.o.some(o=>o.b==='humR#tam')) return; const L=[]; for(const p of K.par){ const P=k.f64(p.P,Float32Array),T=k.f64(p.T,Uint8Array); for(let i=0;i<T.length;i+=3) if((T[i]+T[i+1]+T[i+2])/3<5) for(let e=0;e<9;e++) L.push(P[i*3+e]); } const P=Float32Array.from(L), b=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'); k.H.o.push({k:'humerus',s:'R',b:'humR#tam',P:b(P),I:b(Uint32Array.from({length:P.length/3},(_,i)=>i))}); };
export const sahne=k=>{ butun(k); return {kemik:{'humR#tam':.12,humR:.2,ulnaR:.4,radR:.35},kirik:{spiral:{oran:.2,kesit:.3}},
    tan:{ad:'Humerus spiral kırığı',spor:'Bilek güreşi',yer:'kordon',yerAd:'İzmir, Kordon',saat:'batim',ya:90,an:2.62,son:4.4,kaynak:[{ad:'Ogawa 2022',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10426487/'},{ad:"McRae's Orthopaedic Trauma (3. baskı), s. 173"}],
      hiz:[[0,1],[1.9,1],[2.42,.32],[2.57,.07],[2.86,.07],[3.15,.35],[3.7,.9],[4.4,1]],
      kam:[[0,{od:[0,1130,0],h:1.75,w:1.75,az:8,el:5}],[1.9,{od:[0,1150,0],h:1.45,w:1.45,az:14,el:5}],[2.45,{od:['humR',[-205,1165,61]],h:.46,w:.42,az:18,el:4}],[2.6,{od:['humR',[-205,1125,61]],h:.21,w:.20,az:8,el:6}],[3.0,{h:.21,w:.20,az:-2,el:8}],[3.3,{od:['humR',[-205,1165,61]],h:.42,w:.38,az:6,el:5}],[3.8,{od:[0,1150,0],h:1.4,w:1.4,az:12,el:6}],[4.4,{h:1.5,w:1.5,az:8,el:6}]],
      gor:[[0,{'humR#tam':1,'humR#ust':0,'humR#alt':0}],[KIR,{'humR#tam':1,'humR#ust':0,'humR#alt':0}],[KIR+.002,{'humR#tam':0,'humR#ust':1,'humR#alt':1}]],
      /* tek hareket: dışa dönme, dışa kayma ve hafif açılanma birlikte (yara.js zincirdeki son hareketi alır) */
      oynat:[{b:'humR',p:'alt',zincir:1,t0:KIR,dt:.18,t:[-6,-4,6],eks:[0,-1,.2],aci:34,mer:[-206,1125,62]}],
      etiket:[{ad:'Humerus distal 1/3',od:['humR#alt',[-207,1132,66]],yan:1}],cisim:[['m','masa',{h:MASA}]]}}; };
/* El: avuç ortası, avuç yönü ve uzun eksen (dinlenme koordinatı) */
const el=E.R, orta=el.bilek.kb.map((x,i)=>(x+el.parmak[3][0].c[i])/2), UZ=new T3.Vector3(...el.parmak[3][0].c).sub(new T3.Vector3(...el.bilek.kb)).normalize(), EN=new T3.Vector3(...el.parmak[5][0].c).sub(new T3.Vector3(...el.parmak[2][0].c)), AV=UZ.clone().cross(EN).normalize();
/* öteki el masada düz durur: avuç aşağı, parmaklar içe ve öne */
const ay=v=>[-v[0],v[1],v[2]], solEl=ek=>{ let on={ofL:20,oaL:35,orL:45,diL:95,prL:70,efL:-20,udL:0}; const ad=Object.keys(on), H=[285,MASA+28,-215], u0=new T3.Vector3(...ay(UZ.toArray())), v0=new T3.Vector3(...ay(AV.toArray())), uz=new T3.Vector3(-.45,.02,.89).normalize().toArray(), o=ay(orta);
  return (q,t)=>{ Object.assign(q,on,{acL:.95}); const z=coz(q,ad,(W,z)=>{ const h=D.uyg(W.elL,o), u=u0.clone().applyQuaternion(W.elL.q).toArray(), v=v0.clone().applyQuaternion(W.elL.q).toArray(); return [h[0]+z.xx-H[0],h[1]+z.xy-H[1],h[2]+z.xz-H[2],...u.map((x,j)=>30*(x-uz[j])),...v.map((x,j)=>40*(x-(j===1?-1:0)))]; },{ofL:SIN.of,oaL:SIN.oa,orL:SIN.or,diL:SIN.di,prL:SIN.pr,efL:[-70,45],udL:[-20,30]},.02,t?20:150,ek&&ek(t)); for(const b of ad) q[b]=on[b]=z[b]; }; };
/* kavrama: parmaklar karşı elin başparmak kökünü sarar; iki elin kemikleri arasında en az 3,5 mm kalır (el eklemlerinin hepsi aranarak bulundu) */
const HAL={acR:.35,q21R:42,q22R:56,q23R:28,q31R:42,q32R:55,q33R:28,q41R:40,q42R:50,q43R:25,q51R:37,q52R:44,q53R:22,bkR:-25,baR:-20,q11R:8,q13R:21};
/* Dirsekler masada, avuç avuca; kavuşmuş el çifti masa ekseninde devrilir (th, derece; + a'nın dışına). m=1: a; m=−1: b (kendi ekseninde x ve z ters).
   Kol, el ve gövde birlikte çözülür: dirsek ve avuç hedefte, omuz dirseğin gerisinde. Kırıktan sonra a'nın çözümü kırığın dönmesini de taşır */
export const poz=ek=>{ const sure=4.4, HH=250, EX=34, EZ=138, ARA=16.4, YAT=47*RAD, th=egri([[0,0],[.35,0],[.6,5],[.95,-9],[1.3,3],[1.7,14],[2.1,18],[2.4,24],[2.57,28],[2.66,38],[2.78,55],[2.95,70],[3.15,77],[3.4,75],[4.4,76]]);
  const kisi=m=>{ const ekf=m>0?ek:null, go=kf([[0,{pt:27,bf:8,yf:-14,yl:6,yr:0,br:0,bl:2,sx:-25,sy:182,sz:-212}],[.6,{br:4}],[.95,{br:m>0?8:0}],[1.7,{pt:28,br:m>0?2:8,bl:4,yf:-12}],[2.4,{br:m>0?6:12,yf:m>0?-6:-12,yr:m>0?-8:-4,sx:m>0?-45:-10,sy:180}],[2.57,{br:m>0?10:13,sx:m>0?-55:0,sz:-212}],[2.85,{br:m>0?6:16,sx:m>0?-35:5,sy:m>0?172:178}],[3.4,{pt:29,bf:m>0?14:9,sz:-228,br:m>0?-2:15,yf:m>0?6:-14,yr:m>0?-22:-10,yl:6,sx:-15,sy:m>0?165:180}],[4.4,{bf:m>0?16:9,br:m>0?-4:12,yf:m>0?10:-16,yr:m>0?-26:-6}]]), G={}; for(const a in go) G[a]=egri(go[a]);
    const ky=795, n=Math.round(sure*FPS)+1, T=[], ad=['pt','xx','xz','ofR','oaR','orR','diR','prR','efR','udR']; let on={ofR:50,oaR:0,orR:10,diR:110,prR:0,efR:0,udR:0,pt:20,xx:90,xz:-560}, buyuk=0, aci=0;
    for(let i=0;i<n;i++){ const t=i/FPS, a=th(t)*RAD*m, c=Math.cos(a), s=Math.sin(a), cev=(x,y,z)=>[x*c-y*s,x*s+y*c,z], p={}; for(const b in G) if(b[0]!=='s') p[b]=G[b](t); Object.assign(p,HAL,on); p.xy=ky-D.ORTA[1];
      const eH=[-EX*Math.abs(c),YD,-EZ], pH=cev(-ARA,HH+2,1), uz=cev(0,Math.cos(YAT),Math.sin(YAT)), av=cev(1,0,0), nom={pt:G.pt(t),xx:90,ofR:45,oaR:5,prR:0,efR:0,udR:0}, W0={pt:.35,xx:.05,ofR:.02,oaR:.05,prR:.12,efR:.25,udR:.25}; pH[1]+=YD;
      const z=coz(p,ad,(W,z)=>{ const g=(M,x)=>{ const u=D.uyg(M,x); return [u[0]+z.xx,u[1]+z.xy,u[2]+z.xz]; }, d=g(W.ulnaR,el.dirsek.c), h=g(W.elR,orta), o=g(W.humR,el.gh), u=UZ.clone().applyQuaternion(W.elR.q).toArray(), v=AV.clone().applyQuaternion(W.elR.q).toArray();
        return [...d.map((x,j)=>x-eH[j]),...h.map((x,j)=>x-pH[j]),...u.map((x,j)=>30*(x-uz[j])),...v.map((x,j)=>30*(x-av[j])),.25*(o[0]-eH[0]-G.sx(t)),.25*(o[2]-eH[2]-G.sz(t)),...Object.keys(nom).map(b=>W0[b]*((z[b]||0)-nom[b]))]; },{pt:[5,45],ofR:SIN.of,oaR:SIN.oa,orR:SIN.or,diR:SIN.di,prR:SIN.pr,efR:[-45,45],udR:[-20,30]},i?.02:.001,i?25:200,ekf&&ekf(t)); 
      { const W=D.hesapla(z,ekf&&ekf(t)), g=(M,x)=>{ const u=D.uyg(M,x); return [u[0]+z.xx,u[1]+z.xy,u[2]+z.xz]; }, f=(x,y)=>Math.hypot(...x.map((q,j)=>q-y[j])), s=Math.max(f(g(W.ulnaR,el.dirsek.c),eH),f(g(W.elR,orta),pH)); if(s>buyuk) buyuk=s; aci=Math.max(aci,UZ.clone().applyQuaternion(W.elR.q).angleTo(new T3.Vector3(...uz))/RAD,AV.clone().applyQuaternion(W.elR.q).angleTo(new T3.Vector3(...av))/RAD); } for(const b of ad) on[b]=z[b]; T.push({...z}); }
    console.log('   '+(m>0?'a':'b')+' kol sapması',buyuk.toFixed(1),'mm, el yönü',aci.toFixed(0),'derece');
    const al=b=>t=>{ const i=Math.min(n-1,Math.round(t*FPS)); return T[i][b]||0; }, k={}; for(const b of Object.keys(T[0])) if(b[0]!=='_'&&b[0]!=='x') k[b]=al(b); return {...k,kx:t=>al('xx')(t)+D.ORTA[0],ky,kz:t=>al('xz')(t)+D.ORTA[2],
      ayR_x:5,ayR_y:0,ayR_z:-600,ayR_yw:16,ayR_pi:0,ayR_pv:.5,ayR_ro:0,ayL_x:230,ayL_y:0,ayL_z:m>0?-400:-450,ayL_yw:8,ayL_pi:0,ayL_pv:.5,ayL_ro:0,
      ofL:52,oaL:26,orL:30,diL:62}; };
  return {a:kur({sure,fps:FPS,k:kisi(1),ek,her:solEl(ek)}),b:kur({sure,fps:FPS,k:kisi(-1),her:solEl()}),ya:180}; };
