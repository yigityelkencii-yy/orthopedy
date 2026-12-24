// sıra AYNEN korunur (köşe ve üçgen numaraları bit bit aynı)
const fs=require("fs"),z=require("zlib");global.window={};
eval(fs.readFileSync("once/veri/iskelet.js","utf8"));eval(fs.readFileSync("once/veri/iskelet-golge.js","utf8"));
const D=window.ISKELET,buf=Buffer.from(D.b64,"base64"),ab=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),ao=Buffer.from(window.ISKELET_GOLGE,"base64");
const gz=b=>z.gzipSync(Buffer.from(b),{level:9}).length;const zz=d=>{d=(d<<16)>>16;return ((d<<1)^(d>>15))&65535},zz8=d=>{d=(d<<24)>>24;return ((d<<1)^(d>>7))&255};
(async()=>{const {MeshoptEncoder:E}=await import("./npm/node_modules/meshoptimizer/index.js");await E.ready;
const V=[],I=[],S=[],PL=[[],[]],NL=[],AL=[],lo=[],hi=[],kd=[];let v0=0,rot=0;const p0=D.parts[0];console.log("ilk üçgenler",Array.from(new Uint16Array(ab,p0.io,24)).join());
for(const p of D.parts){const q=new Uint16Array(ab,p.po,p.nv*3),n=new Int8Array(ab,p.no,p.nv*3),ix=new Uint16Array(ab,p.io,p.nf*3).slice();
 I.push(Buffer.from(E.encodeIndexBuffer(new Uint8Array(ix.buffer),p.nf*3,2)));S.push(Buffer.from(E.encodeIndexSequence(new Uint8Array(ix.buffer),p.nf*3,2)));
 // komşuluktan konum tahmini
 const kom=Array.from({length:p.nv},()=>new Set());for(let t=0;t<ix.length;t+=3)for(let k=0;k<3;k++){kom[ix[t+k]].add(ix[t+(k+1)%3]);kom[ix[t+k]].add(ix[t+(k+2)%3])}
 for(let i=0;i<p.nv;i++){const w=[...kom[i]].filter(x=>x<i);const pr=(a,c)=>w.length?Math.round(w.reduce((s,x)=>s+a[x*3+c],0)/w.length):i?a[i*3-3+c]:0;
  for(let c=0;c<3;c++){const d=zz(q[i*3+c]-pr(q,c));PL[0].push(d&255);PL[1].push(d>>8);NL.push(zz8(n[i*3+c]-pr(n,c)))}
  const ap=w.length?Math.round(w.reduce((s,x)=>s+ao[v0+x],0)/w.length):i?ao[v0+i-1]:0;AL.push(zz8(ao[v0+i]-ap))}
 v0+=p.nv;
 // üçgen: önceki 8 üçgenin kenarını kullanıyorsa kenar kodu + üçüncü köşe farkı
 const F=[];for(let t=0;t<ix.length;t+=3){const tr=[ix[t],ix[t+1],ix[t+2]];let b=-1;for(let e=0;e<F.length&&b<0;e++)for(let r=0;r<3;r++)if(tr[r]===F[e][0]&&tr[(r+1)%3]===F[e][1]){b=e*3+r;var ref=F[e][2],vv=tr[(r+2)%3];break}
  if(b>=0){kd.push(b);const d=zz(vv-ref);lo.push(d&255);hi.push(d>>8)}else{kd.push(255);let pp=F.length?F[0][0]:0;for(const v of tr){const d=zz(v-pp);lo.push(d&255);hi.push(d>>8);pp=v}}
  for(let k=0;k<3;k++){F.unshift([tr[(k+1)%3],tr[k],tr[k]])}while(F.length>60)F.pop();}
}
const i1=Buffer.concat(I),s1=Buffer.concat(S);console.log("meshopt idx",i1.length,gz(i1),"seq",s1.length,gz(s1),"kenar kodu",gz(kd),gz(lo),gz(hi));
const col=(a,k)=>{const o=[];for(let c=0;c<k;c++)for(let i=c;i<a.length;i+=k)o.push(a[i]);return o};
console.log("poz",gz(col(PL[0],3)),gz(col(PL[1],3)),"nor",gz(col(NL,3)),"ao",gz(AL));
})()
