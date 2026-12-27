/* Açılış animasyonu: iskelet Salacak kıyısında yürür, izleyene döner, atlasın dinlenme duruşunu alır; kamera atlasın ana sayfadaki kamerasına geçer.
   Son karede iki iskelet aynı yerde ve aynı boydadır: perde açılınca atlas kaldığı yerden sürer. Karar ve perde: js/acilis.js */
'use strict';
GEZINTI.gecis=async({kap,tuval,bitti,iptal})=>{
  const s=await GEZ.kur({kap,tuval,iptal,lamba:4.4,gecesiz:true,film:true}), {d}=s, DON=2.9, DUR=4.0, GEC=3.7, SON=6.3, yum=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*x*(x*(6*x-15)+10); }, kam={konum:new THREE.Vector3(),hedef:new THREE.Vector3(),iz:[0,0,0,0]}; let t=0, son=false, kare=0, ilk=0; d.vapur=30; d.alc=.6;
  s.adim=dt=>{ if(son) return; t+=Math.min(dt,.1); /* cihaz çizmeye yetişmiyorsa film uzatılmaz, atlasa geçilir */ const z=performance.now(); if(!kare++) ilk=z; else if(kare===12&&z-ilk>1400){ son=true; return bitti(true); } if(t>DON){ d.yonH=Math.PI/2; kap.classList.add('sus'); } if(t>DUR) s.eylem('atlas');
    if(t>GEC){ /* atlas kamerası → sahne ekseni; ekrandaki yeri #gl'nin dikdörtgeninden */
      const P=camera.projectionMatrix.elements, r=canvas.getBoundingClientRect(), [W_,H_]=s.boyut(), a=r.width/W_, b=(2*r.left+r.width)/W_-1, c=r.height/H_, e=1-(2*r.top+r.height)/H_, k=s.kayma(); kam.konum.copy(camera.position).sub(root.position).add(k); kam.hedef.copy(controls.target).sub(root.position).add(k); kam.iz=[a*P[0],c*P[5],a*P[8]-b,c*P[9]-e]; d.gecis={kam,k:yum((t-GEC)/(SON-GEC))};
      /* fon atlasın zeminine döner: perde kalkarken renk sıçramaz */ const z=canvas.parentElement.getBoundingClientRect(), n=tuval.width/W_; s.U.uAlan.value.set((z.left+z.width*.5)*n,(H_-z.top-z.height*.44)*n,z.width*.62*n,z.height*.78*n); s.U.uGec.value=yum((t-4.5)/(SON-4.5)); }
    if(t>SON+.1&&!son){ son=true; bitti(); } };
  s.ciz(.016); s.basla(); return s; };
