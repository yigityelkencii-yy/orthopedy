/* Eklem hareketleri ve kasların eylemleri. Merkez ve eksenler veri/eklem-eksen.js'ten; açı sınırları ve eylemler kitaplardan (sayfa numaraları yanlarında).
   Açılar anatomik açıdır (0 = tam ekstansiyon); modelin dinlenme duruşu EKLEM_EKSEN'deki "sifir" kadar bükülüdür. */
'use strict';
(()=>{
const E=window.EKLEM_EKSEN, Y=['R','L'], ata={}, don=HRK.don, carp=HRK.carp, U=HRK.uyg, lin=([x,y],a)=>{ let i=1; while(i<x.length-1&&x[i]<a) i++; const f=Math.max(0,Math.min(1,(a-x[i-1])/(x[i]-x[i-1]))); return y[i-1]+(y[i]-y[i-1])*f; };
/* ---------- bölüt ağacı ---------- */
const PRM={'Baş':1,'İşaret':2,'Orta':3,'Yüzük':4,'Serçe':5}, BOG={proksimal:1,orta:2,distal:3};
const KB={klavikula:'klav',skapula:'skap','proksimal-humerus':'hum','humerus-saft':'hum','distal-humerus':'hum',olekranon:'ulna','ulna-saft':'ulna','distal-ulna':'ulna','radius-basi':'rad','radius-saft':'rad','distal-radius':'rad',skafoid:'el',karpal:'el',
 'femur-basi':'fem','femur-boynu':'fem',intertrokanterik:'fem',subtrokanterik:'fem','femur-saft':'fem','distal-femur':'fem',patella:'pat','tibia-plato':'tib','tibia-saft':'tib','distal-tibia':'tib',malleol:'tib',fibula:'tib',talus:'tal',kalkaneus:'kalk','orta-ayak':'ayak',metatars:'ayak'};
HRK.bolutOf=u=>{ const s=u.side; if(u.vert) return s; if(u.k==='metakarp'){ const n=+u.label[0]; return (n===1?'mk1':'el')+s; } if(u.k==='el-falanks'){ const w=u.label.split(' '), n=Object.keys(PRM).find(x=>u.label.startsWith(x)); return 'p'+PRM[n]+BOG[w[w.length-2]]+s; }
 if(u.k==='ayak-falanks') return 'a'+u.label[0]+BOG[u.label.split(' ').slice(-2)[0]]+s; if(u.k==='_gogus') return 'gogus'; if(u.k==='_kafa') return 'kafa'; return KB[u.k]?KB[u.k]+s:'kok'; };
{ const O=['VL5','VL4','VL3','VL2','VL1',...Array.from({length:12},(_,i)=>'VT'+(12-i)),'VC7','VC6','VC5','VC4','VC3','VC2','VC1','kafa']; O.forEach((b,i)=>ata[b]=i?O[i-1]:'kok'); ata.gogus='VT7';
  Y.forEach(s=>{ Object.entries({klav:'gogus',skap:'klav'+s,hum:'skap'+s,ulna:'hum'+s,rad:'ulna'+s,el:'rad'+s,mk1:'el'+s,p11:'mk1'+s,p13:'p11'+s,fem:'kok',pat:'fem'+s,tib:'fem'+s,tal:'tib'+s,kalk:'tal'+s,ayak:'kalk'+s,a11:'ayak'+s,a13:'a11'+s}).forEach(([b,a])=>ata[b+s]=a);
    [2,3,4,5].forEach(p=>{ ata['p'+p+1+s]='el'+s; ata['p'+p+2+s]='p'+p+1+s; ata['p'+p+3+s]='p'+p+2+s; ata['a'+p+1+s]='ayak'+s; ata['a'+p+2+s]='a'+p+1+s; ata['a'+p+3+s]='a'+p+2+s; }); }); }
HRK.ata=ata; HRK.yan=['patR','patL']; HRK.yan_=(b,s)=>ata[b]!=null||b==='kok'||b==='kafa'?b:b+s;
/* ---------- eklemler: kur(s) → {oynar,pay,R,durus(aci)} ---------- */
const EK_={};
EK_.dirsek=s=>{ const e=E[s].dirsek; return {oynar:['ulna'+s],pay:{['ulna'+s]:e.c},R:{['ulna'+s]:85},kume:'ust',gerek:{c:e.c,d:e.d,R:105},durus:a=>({['ulna'+s]:don(e.c,e.d,e.sifir-a)})}; };
EK_.diz=s=>{ const e=E[s].diz, orta=e.m.map((x,i)=>(x+e.l[i])/2), i=s==='R'?1:-1; const tib=t=>carp(don(orta,e.d,t),don(e.m,[0,1,0],i*lin(E.diz.ir,t),[0,lin(E.diz.ky,t),0]));
  return {oynar:['tib'+s,'pat'+s],pay:{['tib'+s]:orta,['pat'+s]:orta},R:{['tib'+s]:100,['pat'+s]:110},kume:'alt',gerek:{c:orta,d:e.d,R:110},durus:a=>{ const t=Math.max(0,a-e.sifir), T=tib(t), tt=U(T,e.p1), b=lin([e.be.map((_,k)=>k*10),e.be],t), dl=e.p0.map((x,k)=>x-e.p1[k]), y=U(don([0,0,0],e.d,t+b),dl), hed=tt.map((x,k)=>x+y[k]), pr=.7*t; return {['tib'+s]:T,['pat'+s]:don(e.p0,e.d,pr,hed.map((x,k)=>x-e.p0[k]))}; }}; };
const onbellek={}; HRK.hareket=(ad,s)=>onbellek[ad+s]||(onbellek[ad+s]=Object.assign({id:ad+s,taraf:s},EK_[ad](s))); HRK.EKLEM=EK_;
/* ---------- hareketler: görünen ad, eklem, açının adı ---------- */
const HAR={'dirsek-f':{ad:'Dirsek fleksiyonu',e:'dirsek',aci:'Dirsek fleksiyonu',kay:'0–150°: Miller s. 140',yon:[-1,.05,.35],cer:['ulna','rad','el']},'dirsek-e':{ad:'Dirsek ekstansiyonu',e:'dirsek',aci:'Dirsek fleksiyonu',kay:'0–150°: Miller s. 140',yon:[-1,.05,.35],cer:['ulna','rad','el']},
 'diz-f':{ad:'Diz fleksiyonu',e:'diz',aci:'Diz fleksiyonu',kay:'0–130°: Miller s. 135',yon:[-1,.05,.25],cer:['tib','kalk','ayak']},'diz-e':{ad:'Diz ekstansiyonu',e:'diz',aci:'Diz fleksiyonu',kay:'0–130°: Miller s. 135; patellanın kayması: Miller s. 136',yon:[-1,.05,.25],cer:['tib','kalk','ayak']}};
HRK.HAR=HAR;
/* ---------- kaslar: b başlangıç, s sonlanma bölütleri; ey: [hareket, gevşek açı, kasılı açı] ---------- */
const kas=(k,b,s,ey,ek)=>{ HRK.kas[k]=Object.assign({b,s,ey},ek); };
kas('ks-biseps-kisa',['skap'],['rad'],[['dirsek-f',10,130]],{dayan:['hum'],birlik:['ks-biseps-uzun'],es:['ks-biseps-uzun']}); kas('ks-biseps-uzun',['skap'],['rad'],[['dirsek-f',10,130]],{dayan:['hum'],es:['ks-biseps-kisa']});
kas('ks-brakialis',['hum'],['ulna'],[['dirsek-f',10,130]],{sinir:(x,y)=>y>1082});
kas('ks-triseps-uzun',['skap'],['ulna'],[['dirsek-e',120,5]],{dayan:['hum']}); ['ks-triseps-lateral','ks-triseps-medial'].forEach(k=>kas(k,['hum'],['ulna'],[['dirsek-e',120,5]]));
kas('ks-rektus-femoris',['kok'],['tib'],[['diz-e',90,1]],{ara:['pat'],dayan:['fem']}); ['ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis'].forEach(k=>kas(k,['fem'],['tib'],[['diz-e',90,1]],{ara:['pat']}));
['ks-semitendinosus','ks-semimembranosus','ks-biseps-femoris-uzun'].forEach(k=>kas(k,['kok'],['tib'],[['diz-f',1,110]],{dayan:['fem']})); kas('ks-biseps-femoris-kisa',['fem'],['tib'],[['diz-f',1,110]]);
['ks-rektus-femoris'].forEach(k=>HRK.yolOzel[k]=['kok','fem','pat','tib']); ['ks-vastus-lateralis','ks-vastus-intermedius','ks-vastus-medialis'].forEach(k=>HRK.yolOzel[k]=['fem','pat','tib']); HRK.yolOzel['diz-kuadriseps']=['fem','pat']; HRK.yolOzel['diz-patellar-tendon']=['pat','tib'];
})();
