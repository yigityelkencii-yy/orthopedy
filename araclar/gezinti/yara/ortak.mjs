/* Yaralanma sahnesi dosyalarının ortak yardımcıları: kemik yüzeyine oturan ızgaralar, uçuş ve top yolları. Sahneye özel olan burada durmaz. */
import {D,RAD,SM,T3} from '../yara-poz-kit.mjs';
export * from '../yara-poz-kit.mjs';
export const sol=v=>[-v[0],v[1],v[2]];
/* kemik yüzeyine ışın: P noktasından d yönüne ilk çarpma */
export const isin=(L,P,d)=>{ let en=null; for(const {V,I} of L) for(let t=0;t<I.length;t+=3){ const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3, e1=[V[b]-V[a],V[b+1]-V[a+1],V[b+2]-V[a+2]], e2=[V[c]-V[a],V[c+1]-V[a+1],V[c+2]-V[a+2]], p=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]], det=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2]; if(Math.abs(det)<1e-9) continue; const s=[P[0]-V[a],P[1]-V[a+1],P[2]-V[a+2]], u=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])/det; if(u<0||u>1) continue; const q=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]], w=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/det; if(w<0||u+w>1) continue; const x=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])/det; if(x>0&&(en==null||x<en)) en=x; } return en==null?null:[P[0]+d[0]*en,P[1]+d[1]*en,P[2]+d[2]*en]; };
export const agi=(k,bs)=>k.H.o.filter(o=>bs.includes(o.b)).map(o=>({V:k.f64(o.P,Float32Array),I:k.f64(o.I,Uint32Array)}));
export const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], top=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s), bir=a=>{ const l=Math.hypot(...a); return a.map(x=>x/l); };
/* yol: [{c, n (yüzden dışa), en, kal}] → ızgara (U dış yüz, A iç yüz) */
export const izgara=(yol,ns=7)=>{ const nt=yol.length, U=new Float32Array(nt*ns*3), A=new Float32Array(nt*ns*3); yol.forEach((y,i)=>{ const t=bir(top(yol[Math.min(nt-1,i+1)].c,yol[Math.max(0,i-1)].c,-1)), b=bir(X(t,y.n)); for(let j=0;j<ns;j++){ const s=(j/(ns-1)-.5)*y.en, q=y.egr?-y.egr*(2*s/y.en)**2:0; for(let e=0;e<3;e++){ const c=y.c[e]+b[e]*s+y.n[e]*q; U[(i*ns+j)*3+e]=c+y.n[e]*y.kal; A[(i*ns+j)*3+e]=c; } } }); return {nt,ns,U,A}; };
/* parmağın uç ekstansör tendonu: orta falanks sırtından distal falanks tabanının sırtına, kemik yüzeyine oturur */
export const ucEkstansor=(k,s,n)=>{ const e=k.E[s].parmak[n], L=agi(k,['p'+n+'2'+s,'p'+n+'3'+s]), D2=e[1].d, D3=e[2].d, a2=e[1].a, vol=(a,d)=>bir(X(a,d)), sr2=vol(a2,D2).map(x=>-x), sr3=vol(e[2].a,D3).map(x=>-x), boy=Math.hypot(...top(e[2].c,e[1].c,-1)), yol=[];
  const ek=(P,N,en,kal,egr)=>{ const h=isin(L,top(P,N,30),N.map(x=>-x)); if(h) yol.push({c:top(h,N,.15),n:N,en,kal,egr}); }; for(let i=0;i<=7;i++){ const u=.28+.66*i/7; ek(top(e[1].c,D2,boy*u),sr2,7.6-2.4*u,.9,1.1*(1-u)); } ek(top(e[2].c,D3,.6),bir(top(sr2,sr3)),5.6,.9,.3); for(const x of [2.2,3.6,4.8]) ek(top(e[2].c,D3,x),sr3,6.2,.8,.3); return izgara(yol); };
/* sahnenin kırık ve çıkık hareketi: ayak yerde kalsın diye duruş çözülürken de uygulanır (gezinti/yara.js ile aynı hesap) */
export const don=(h,k)=>{ const V=T3.Vector3, e=new V(...(h.eks||[0,1,0])).normalize(), q=new T3.Quaternion().setFromAxisAngle(e,(h.aci||0)*k*RAD), c=new V(...(h.mer||[0,0,0])), t=c.clone().sub(c.clone().applyQuaternion(q)); if(h.t) t.add(new V(...h.t).multiplyScalar(k)); return {q,t}; }, cat=x=>x<=0?0:1-Math.exp(-x*5.2)*Math.cos(x*7.5);
export const ekOf=l=>t=>{ const ek={kay:{},kir:{},omuz:{}}; for(const h of l||[]){ const x=(t-h.t0)/(h.dt||.25), k=h.egri?SM(0,1,x):cat(x); if(!k||h.p&&!h.zincir) continue; const M=don(h,k), y=h.p?ek.kir:h.omuz?ek.omuz:ek.kay, a=h.omuz||h.b; y[a]=y[a]?D.carp(y[a],M):M; } return ek; };
export const G9=9810, uc=(t0,y0,t1,y1)=>t=>{ const s=t1-t0, x=t-t0; return y0+(y1-y0)*x/s+G9/2*x*(s-x); }; /* serbest uçuş: iki uç arasında yer çekimi yayı */
export const parca=(...l)=>t=>{ for(const [son,f] of l) if(t<=son) return typeof f==='function'?f(t):f; const f=l[l.length-1][1]; return typeof f==='function'?f(t):f; };
/* topun yolu: noktalar arasında yer çekimi yayı ya da düz; [t,x,y,z] */
export const yol=(l,e)=>t=>{ let i=1; while(i<l.length-1&&t>l[i][0]) i++; const a=l[i-1],b=l[i], s=b[0]-a[0], k=Math.max(0,Math.min(1,(t-a[0])/s)); return a[e]+(b[e]-a[e])*k+(e===2&&b[4]?G9/2*k*s*(s-k*s):0); };
export const nesne=(sure,fps,f)=>{ const n=Math.round(sure*fps)+1, kare=[]; for(let i=0;i<n;i++) kare.push(f(i/fps)); return {fps,kare}; };
