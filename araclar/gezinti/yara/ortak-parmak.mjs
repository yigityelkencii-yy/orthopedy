/* Parmak ekstansör düzeneği sahnelerinin (kuğu boynu, düğme iliği) ortak dokuları ve görünürlük listeleri. Terminal tendon ve lateral bantlar: ucEkstansor (ortak.mjs) */
import {KOSE,X,agi,bir,dogru,isin,izgara,top,zarf} from './ortak.mjs';
/* parmağın sırtında (yon +1) ya da avucunda (−1), kemiğin üstünden köprü gibi geçen şerit: x PİF'ten uzaklık (mm); en, kal: x'e göre [[x,mm]…]; gom: kemiğe gömülme (mm) */
export const serit=(k,yon,x0,x1,en,kal,{gom=0,n=22}={})=>{ const e=k.E.R.parmak[3], L=agi(k,['p31R','p32R','p33R']), O=e[1].c, D=e[1].d, B=bir(e[1].a), S=bir(X(B,D)).map(v=>-v*yon), P=[];
  for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, w=dogru(en,x); let r=-1e9; for(const j of [-.45,-.25,0,.25,.45]){ const M=top(top(top(O,D,x),S,30),B,j*w), h=isin(L,M,S.map(v=>-v)); if(h) r=Math.max(r,30-Math.hypot(...top(h,M,-1))); } if(r>-1e8) P.push({x,r,w}); }
  const R=zarf(P); return izgara(P.map(p=>({c:top(top(O,D,p.x),S,R(p.x)+.12-gom),n:S,en:p.w,kal:dogru(kal,p.x),egr:.2}))); };
/* yakın planda gövde ve öteki kol silinir: geniş ekranda elin arkasına giriyordu */ export const GOVDE=Object.keys(KOSE).filter(b=>!/^(ulna|rad|kp|el|mk\d|p\d\d)R$/.test(b)), gorun=(l,x)=>Object.fromEntries(l.map(b=>[b,x]));
