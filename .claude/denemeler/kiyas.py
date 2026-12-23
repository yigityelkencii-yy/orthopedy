import json,sys
S=sys.argv[1]; f=0;t=0;h=0
for i in range(4):
    a=json.load(open(f'{S}/iz-once-{i}.json'));b=json.load(open(f'{S}/iz-sonra-{i}.json')); t+=len(a)
    for k in a:
        h+=a[k].startswith('HATA')
        if a[k]!=b.get(k): f+=1; print('FARK',k) if f<12 else None
    if set(a)!=set(b): print('anahtar farkı',i)
print('toplam',t,'farklı',f,'hata',h)
