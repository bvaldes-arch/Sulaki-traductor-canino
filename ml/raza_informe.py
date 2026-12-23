# Informe: raza con y sin recorte, calibración, y anatomía ocultando la raza verdadera (perro «desconocido»). Uso: breeds.json salida.npz
import sys,json,numpy as np
sys.path.insert(0,'ml');from raza_medir import MAP
J=json.load(open(sys.argv[1]));B,C=J['BREEDS'],J['CLASSES'];ids=sorted(set(C));M=np.array([[c==i for i in ids] for c in C],'f4');z=np.load(sys.argv[2])
B['american_bulldog']=dict(size='grande',ears='caidas',tail='normal',skull='normal');B['havanese']=dict(size='pequeno',ears='caidas',tail='enroscada',skull='normal')
true=np.array([MAP[n] or n for n in z['n']]);known=np.isin(true,ids);print('fotos',len(true),'con raza conocida',known.sum())
def anat(P,t):
    o={}
    for k in('size','ears','tail','skull'):
        V=sorted({b[k] for b in B.values()});W=np.array([[B[i][k]==v for v in V] for i in ids],'f4');Q=P@W;p=np.array(V)[Q.argmax(1)];y=np.array([B[x][k] for x in t]);c=Q.max(1)
        o[k]=(p==y).mean(),max((y==v).mean() for v in V),(c>.8).mean(),(p==y)[c>.8].mean(),{v:(round(float((p==v)[y==v].mean()),2),int((y==v).sum())) for v in V}
    return o
for q in 'ab':
    ok=z['d'+q]>.3;P=z[q]@M;I=np.array(ids);o=np.argsort(-P,1);t1=I[o[:,0]]==true;t3=(I[o[:,:3]]==true[:,None]).any(1);k=known&ok
    print('\n==',{'a':'encuadre entero','b':'recorte'}[q],'ve perro %.3f'%ok.mean(),'top1 %.3f top3 %.3f'%(t1[k].mean(),t3[k].mean()))
    m=P.max(1)
    for t in(.35,.5,.6,.7,.8,.9): print('  p>%.2f cobertura %.2f acierto %.3f | desconocidas que la superan %.2f'%(t,(m[k]>t).mean(),t1[k&(m>t)].mean(),(m[~known&ok]>t).mean()))
print({b:round(float(t1[known&ok&(true==b)].mean()),2) for b in np.unique(true[known])})
for u in np.unique(true[~known]): v,c=np.unique(I[o[(true==u)&ok,0]],return_counts=True);print(u,[(v[i],int(c[i])) for i in np.argsort(-c)[:6]])
print('\nANATOMÍA todas');[print(k,v) for k,v in anat(P[ok],true[ok]).items()]
Q=P.copy()
for i,x in enumerate(true):
    if x in ids: Q[i,ids.index(x)]=0
s=Q.sum(1);g=ok&(s>1e-3);Q=Q[g]/s[g,None];print('\nANATOMÍA ocultando su raza, n',g.sum());[print(k,v) for k,v in anat(Q,true[g]).items()]
