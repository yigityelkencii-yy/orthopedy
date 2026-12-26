# Önkol sinirleri: kitaba göre yazılan yol + kemik/kaslardan kaçınma. python3 sinir.py ; python3 sinir.py L
import sys,json; from ortak import *
Y_=sys.argv[1] if len(sys.argv)>1 else 'R'
t=open('../omuz/sinir.py').read(); a=t.index('def orn('); b=t.index("if __name__=='__main__' and Y_=='L'")
from scipy.interpolate import CubicSpline
OB={'k:'+r:(Mesh(*kemik(r,Y_)),1.4) for r in KEM}
ATLA=('etinac','capul','Clavic','Stern','Abdominal','Lati','Teres','Serrat','Trap','trap','Pector','Rhomb','Subcl','Scal','Levat','Ulnar head of extensor')
for n in K:
    if n.endswith('.'+Y_.lower()) and K[n][0][:,1].min()<1130 and not any(w in n for w in ATLA): OB[n[:-2]]=(Mesh(*kas(n[:-2],Y_.lower())),.9)
exec(t[a:b])
KOL=json.load(open(f'../omuz/sinir_{Y_}.json')); kol=lambda n:np.array(KOL[n][0])
for n in('N. medianus','N. radialis','N. ulnaris','N. musculocutaneus','N. cutaneus antebrachii medialis'): SN['kol:'+n]=(kol(n),1,'')
if __name__=='__main__':
    uc=lambda n:tuple(kol(n)[-1])
    if Y_=='R':
        ek('sn-medianus','N. medianus',[uc('N. medianus'),(-207.5,1046,80.5),(-213,1032,83),(-217.5,1020,85),(-217.5,1002,84.5),(-215,980,88.5),(-217.5,955,97.5),(-223,930,103.6),(-231,905,108.2),(-239,885,112.5),(-247.5,865,116),(-252,845,121),(-253.5,825,127),(-254.5,812,130),(-255.5,800,131)],2.)
        ek('sn-ain','N. interosseus anterior',[(-218,1004,84.5),(-223,995,80),(-229,982,81),(-239,958,86.5),(-241,930,87.5),(-243,905,92.5),(-245,885,97.5),(-245.5,865,104.5),(-246.5,845,110),(-248,832,115)],1.,ebe='N. medianus')
        ek('sn-medianus','Palmar kutanöz dal',[(-248,866,117),(-249.5,855,122),(-249.8,845,126),(-251.5,836,130),(-254.5,825,133.5),(-257,812,138),(-260,798,140)],.7,ebe='N. medianus')
        ek('sn-ulnaris','N. ulnaris',[uc('N. ulnaris'),(-185.5,1028,59),(-190,1015,63.5),(-193,1000,68),(-196,988,71),(-200,975,75),(-206,955,80),(-212.5,930,89),(-219.5,905,99),(-226.5,885,106),(-232.5,865,112),(-236,845,117.5),(-239,825,123),(-242.5,812,129),(-243.5,803,131.5)],1.8)
        ek('sn-ulnaris','Dorsal dal',[(-226.8,884,106),(-229,873,108),(-229,863,104.5),(-226,855,103),(-226.5,842,106),(-229,828,109),(-231,814,110),(-232,800,111)],.9,ebe='N. ulnaris')
        r=uc('N. radialis')
        ek('sn-radial','Yüzeyel dal',[r,(-233,1033,84.5),(-239.5,1018,87.5),(-249.5,1000,86),(-255.5,980,87),(-259,955,88),(-260.5,930,91.5),(-265.5,905,91.5),(-269.5,885,96),(-273.5,865,101),(-277.5,845,105),(-283,828,110.5),(-286,812,114),(-288,800,118)],1.1)
        ek('sn-pin','N. interosseus posterior',[r,(-236,1034,81),(-244.3,1024,77),(-246.8,1012,71),(-244.5,1000,66.5),(-240.5,988,63.8),(-239,976,64),(-241.5,955,69.5),(-243,930,70.8),(-243,905,75.5),(-243,888,83.5),(-247,870,94.5),(-250,850,98.5),(-255.5,832,102.5),(-258,818,105)],1.2,gir=('Supinator',))
        ek('sn-muskulokutanoz','N. cutaneus antebrachii lateralis',[uc('N. musculocutaneus'),(-224,1036,89),(-231,1026,98),(-242,1010,105.5),(-255,990,106),(-264,960,104),(-268,930,101),(-270,900,104),(-272,870,110),(-275,845,116),(-277,825,122)],1.)
        m=[tuple(p) for p in S['Anterior branch of medial antebrachial cutaneous nerve.r'][0][0][1:]]; ek('sn-antebrakiyal-medial','Ön dal',[uc('N. cutaneus antebrachii medialis')]+m+[(-236,860,121)],.8)
        m=[tuple(p) for p in S['Posterior branch of medial antebrachial cutaneous nerve.r'][0][0][1:]]; ek('sn-antebrakiyal-medial','Arka dal',[uc('N. cutaneus antebrachii medialis')]+m,.8)
        q=kol('N. radialis'); i=np.argmin(abs(q[:,1]-1165)); ek('sn-radial','Arka antebrakiyal kutanöz sinir',[tuple(q[i]),(-222,1148,49),(-231,1130,44),(-238,1105,45),(-246,1080,48),(-252,1050,47),(-251,1020,44),(-248,1000,43),(-244,980,45),(-243,955,51),(-245,930,59),(-248,900,68),(-250,870,81),(-251,845,90)],.8,gir=('Lateral head of tri',))
        json.dump(GIRDI,open('girdi.json','w'),ensure_ascii=False)
    else:
        t=open('../omuz/sol.py').read(); t=t[:t.index("g=kemik('_gogus'")].replace("('skapula','klavikula','proksimal-humerus','humerus-saft','distal-humerus')","('humerus-saft','distal-humerus','radius-basi','radius-saft','distal-radius','olekranon','ulna-saft','distal-ulna','karpal')")+t[t.index('A=np.concatenate(A)'):t.index('for ad,(X,r,i)')]
        exec(t)
        for ad,(X,r,i) in SG.items():
            X=np.array(X)*[-1,1,1]; X=X+W(X); kw=G[ad]; e=kw.pop('ebe',None); kw['gir']=tuple(kw.get('gir',()))
            if e: j=SN[e][0]; X[0]=j[np.argmin(np.linalg.norm(j-X[0],axis=1))]
            else: 
                an={'sn-medianus':'N. medianus','sn-ulnaris':'N. ulnaris','sn-radial':'N. radialis','sn-pin':'N. radialis','sn-muskulokutanoz':'N. musculocutaneus','sn-antebrakiyal-medial':'N. cutaneus antebrachii medialis'}[i]; q=kol(an); X[0]=q[np.argmin(np.linalg.norm(q-X[0],axis=1))]
            X=gevset(X,it=30,**kw); SN[ad]=(X,r,i); print(ad,denet(X,kw['gir'],kw.get('son',0)),flush=True)
    json.dump({k:[np.round(X,2).tolist(),r,i] for k,(X,r,i) in SN.items() if k[:4]!='kol:'},open(f'sinir_{Y_}.json','w'),ensure_ascii=False)
