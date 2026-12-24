/* Sıkıştırılmış iskeleti (veri/iskelet.json) açar. Üretici: araclar/iskelet_sikistir.js; ikisi birlikte değişir.
   Köşe ve üçgen sırası kaynaktakiyle (veri/iskelet.js) bire bir aynıdır: kırıklar ve bağlar bu sıraya göre kurulur.
   Dosya ikilidir; uzantısı, sunucu sıkıştırarak göndersin diye .json. Düzen: başlık boyu (u32), başlık (JSON), sonra baytlar:
   üçgen kodları, köşe farkları (alt, üst), konum farkları (alt, üst), normal farkları, gölge farkları. */
function iskeletAc(ab){
  const u=new Uint8Array(ab), h=new DataView(ab).getUint32(0,true), D=JSON.parse(new TextDecoder().decode(u.subarray(4,4+h)));
  let NV=0, NF=0, boy=0; for(const p of D.parts){ NV+=p.nv; NF+=p.nf; p.po=boy; boy+=p.nv*6; p.no=boy; boy+=p.nv*3; boy+=boy&1; p.io=boy; boy+=p.nf*6; }
  let o=4+h; const al=n=>u.subarray(o,o+=n), kod=al(NF), kA=al(D.T), kU=al(D.T), pA=al(NV*3), pU=al(NV*3), nF=al(NV*3), gF=al(NV); if(o!==u.length) throw new Error('iskelet dosyası eksik');
  const buf=new ArrayBuffer(boy), ao=new Uint8Array(NV), uz=d=>(d>>>1)^-(d&1); let v0=0, f0=0, l=0;
  for(const p of D.parts){
    const q=new Uint16Array(buf,p.po,p.nv*3), n=new Int8Array(buf,p.no,p.nv*3), ix=new Uint16Array(buf,p.io,p.nf*3), F=new Int32Array(192), L=ix.length; let w=0, son=0;
    /* üçgenler: son 20 üçgenin bir kenarı + üçüncü köşenin farkı; kenar yoksa (255) üç köşe */
    for(let t=0;t<p.nf;t++){ const b=kod[f0+t], i=t*3;
      if(b!==255){ const s=((w-1-((b/3)|0))&63)*3, r=b%3; ix[i+r]=F[s]; ix[i+(r+1)%3]=F[s+1]; ix[i+(r+2)%3]=F[s+2]+uz(kA[l]|kU[l]<<8); l++; }
      else { let v=son; for(let k=0;k<3;k++){ v=(v+uz(kA[l]|kU[l]<<8))&65535; l++; ix[i+k]=v; } }
      son=ix[i]; for(let k=0;k<3;k++){ const s=w*3; F[s]=ix[i+(k+1)%3]; F[s+1]=F[s+2]=ix[i+k]; w=(w+1)&63; } }
    f0+=p.nf;
    /* köşeler: daha önce açılmış komşuların ortalaması + fark */
    const ba=new Uint32Array(p.nv+1); for(let t=0;t<L;t+=3){ const a=ix[t], b=ix[t+1], c=ix[t+2]; ba[(a>b?a:b)+1]++; ba[(b>c?b:c)+1]++; ba[(a>c?a:c)+1]++; } for(let i=0;i<p.nv;i++) ba[i+1]+=ba[i];
    const kom=new Uint16Array(ba[p.nv]), y=ba.slice(), ko=(a,b)=>{ if(a>b) kom[y[a]++]=b; else kom[y[b]++]=a; }; for(let t=0;t<L;t+=3){ const a=ix[t], b=ix[t+1], c=ix[t+2]; ko(a,b); ko(b,c); ko(a,c); }
    for(let i=0;i<p.nv;i++){ const s=ba[i], e=ba[i+1], m=e-s; let X=0, Y=0, Z=0, A=0, B=0, C=0, G=0;
      if(m){ for(let k=s;k<e;k++){ const j=kom[k], J=j*3; X+=q[J]; Y+=q[J+1]; Z+=q[J+2]; A+=n[J]; B+=n[J+1]; C+=n[J+2]; G+=ao[v0+j]; } X=Math.round(X/m); Y=Math.round(Y/m); Z=Math.round(Z/m); A=Math.round(A/m); B=Math.round(B/m); C=Math.round(C/m); G=Math.round(G/m); }
      else if(i){ const J=i*3-3; X=q[J]; Y=q[J+1]; Z=q[J+2]; A=n[J]; B=n[J+1]; C=n[J+2]; G=ao[v0+i-1]; }
      const g=v0+i, I=i*3; q[I]=X+uz(pA[g]|pU[g]<<8); q[I+1]=Y+uz(pA[NV+g]|pU[NV+g]<<8); q[I+2]=Z+uz(pA[2*NV+g]|pU[2*NV+g]<<8); n[I]=A+uz(nF[g]); n[I+1]=B+uz(nF[NV+g]); n[I+2]=C+uz(nF[2*NV+g]); ao[g]=G+uz(gF[g]); }
    v0+=p.nv; }
  D.buf=buf; return {D,ao};
}
