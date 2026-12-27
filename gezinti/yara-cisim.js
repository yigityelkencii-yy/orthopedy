/* Yaralanma sahnelerinin araçları. GEZINTI.yaraCisim[tür](o, ek) → {K, tasi(n, T, F)}: n yeri (mm, gövde ekseni) ve dönüşü (derece: a x, b y, c z), F sahnenin yönü. */
'use strict';
{ const {ciz,boru,kure,kutu,v}=GEZINTI.cizim, T3=THREE, RAD=Math.PI/180;
const koy=(K,ek)=>{ const e=new T3.Euler(), q=new T3.Quaternion(), s=ek.yer; return {K,tasi:(n,T,F)=>{ n=n||s||{x:0,y:0,z:0}; K.position.set(n.x/1000,n.y/1000,n.z/1000).applyQuaternion(F); K.quaternion.copy(F).multiply(q.setFromEuler(e.set((n.a||0)*RAD,(n.b||0)*RAD,(n.c||0)*RAD,'YXZ'))); }}; };
const cember=(r,t,h,a,b)=>[new T3.TorusGeometry(r,t,6,44),h,new T3.Matrix4().makeRotationFromEuler(new T3.Euler(a,b,0))];
GEZINTI.yaraCisim={
  voleybol(o,ek){ const l=[kure(v(0,0,0),.105,'#f4ead2')]; for(const [a,b] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]]) l.push(cember(.1046,.0022,'#2f5d86',a,b)); for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) l.push(kure(v(x*.021,y*.021,z*.021),.0855,(x||z)?'#e9b43c':'#3f78a8')); return koy(ciz(o,l),ek); },
  basket(o,ek){ const l=[kure(v(0,0,0),.121,'#d9702e')]; for(const [a,b] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]]) l.push(cember(.1205,.0022,'#3a2420',a,b)); return koy(ciz(o,l),ek); },
  futbol(o,ek){ const l=[kure(v(0,0,0),.11,'#f5f1e4')], f=1.618; for(const i of [-1,1]) for(const j of [-1,1]) for(const p of [[0,i,j*f],[i,j*f,0],[j*f,0,i]]){ const d=v(...p).normalize(); l.push(kure(d.multiplyScalar(.0735),.0385,'#2b2f38')); } return koy(ciz(o,l),ek); },
  /* voleybol filesi: üst kenarı h; x boyunca uzanır */
  file(o,ek){ const h=(ek.h||2240)/1000, l=[], G=2.3, k='#f4ead2'; l.push(boru(v(-G,0,0),v(-G,h+.12,0),.035,'#3b4a5c'),boru(v(G,0,0),v(G,h+.12,0),.035,'#3b4a5c'),kutu(v(0,h-.03,0),[G*2,.06,.012],k),kutu(v(0,h-1,0),[G*2,.04,.010],k)); for(let i=0;i<=30;i++) l.push(boru(v(-G+i*G/15,h-1,0),v(-G+i*G/15,h-.04,0),.0032,'#2b2f38')); for(let i=1;i<7;i++) l.push(boru(v(-G,h-1+i*.137,0),v(G,h-1+i*.137,0),.0032,'#2b2f38')); return koy(ciz(o,l),ek); },
  /* bilek güreşi masası: üst yüzü h */
  masa(o,ek){ const h=ek.h/1000, l=[kutu(v(0,h-.02,0),[.86,.04,.62],'#8a4a2c'),kutu(v(0,h-.055,0),[.78,.03,.54],'#6d3820')]; for(const i of [-1,1]) for(const j of [-1,1]) l.push(boru(v(i*.35,h-.05,j*.23),v(i*.38,0,j*.27),.026,'#5a2e1b')); for(const [x,z] of ek.yastik||[]) l.push(kutu(v(x/1000,h+.008,z/1000),[.17,.018,.17],'#2b4a66')); return koy(ciz(o,l),ek); },
  /* snowboard tahtası; bağlamalar ayrı cisimdir (baglama), yakın planda kaldırılabilsin */
  tahta(o,ek){ const sek=new T3.Shape(), U=.76, b=.128; sek.moveTo(-U,0); sek.bezierCurveTo(-U,b*1.15,-U+.10,b*1.2,-U+.20,b*1.12); sek.quadraticCurveTo(0,b*.84,U-.20,b*1.12); sek.bezierCurveTo(U-.10,b*1.2,U,b*1.15,U,0); sek.bezierCurveTo(U,-b*1.15,U-.10,-b*1.2,U-.20,-b*1.12); sek.quadraticCurveTo(0,-b*.84,-U+.20,-b*1.12); sek.bezierCurveTo(-U+.10,-b*1.2,-U,-b*1.15,-U,0);
    const lev=(h,y,c,s=1)=>{ const g=new T3.ExtrudeGeometry(sek,{depth:h,bevelEnabled:false,curveSegments:10}); g.rotateX(-Math.PI/2); g.scale(s,1,s); const p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=Math.abs(p.getX(i)); p.setY(i,p.getY(i)+y+Math.pow(Math.max(0,x-.52),2)*1.9); } g.computeVertexNormals(); return [g,c]; };
    return koy(ciz(o,[lev(.010,.006,'#1d3f63'),lev(.003,.0162,'#e8a33a',.90),lev(.003,.0172,'#f3ead4',.80),...[-1,1].flatMap(i=>[kutu(v(i*.255,.028,.005),[.125,.014,.27],'#2b2f38')])]),ek); },
  baglama(o,ek){ const l=[]; for(const i of [-1,1]){ const x=i*.255; l.push(kutu(v(x,.115,-.135),[.10,.16,.014],'#2b2f38')); for(const [z,h,w] of [[-.015,.105,.058],[.085,.07,.060]]) for(let k=0;k<9;k++){ const a=Math.PI*k/9, c=Math.PI*(k+1)/9, f=q=>v(x+Math.cos(q)*w,.036+Math.sin(q)*h,z+Math.sin(q)*(z<0?-.012:.008)); l.push(boru(f(a),f(c),.0085,'#2b4a66')); } } return koy(ciz(o,l),ek); }
}; }
