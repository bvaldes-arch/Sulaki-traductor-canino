# Añade 12 razas a la capa final conservando las 118 originales. Uso: postura.bin breeds.json rasgos.npz [salida.npz]
import os,sys,json,numpy as np,torch,onnx
from onnx import numpy_helper as N
import torch.nn.functional as F
torch.set_num_threads(1);torch.manual_seed(0)
NEW='akita australiano bichon bulldog bullterrier cane dogo galgo granjero jack salchicha shiba'.split()
C=json.load(open(sys.argv[2]))['CLASSES'][:118];ids=sorted(set(C))+NEW;ALL=C+NEW;M=torch.tensor([[c==i for i in ids] for c in ALL]).float()
I={i.name:N.to_array(i) for i in onnx.load(sys.argv[1]).graph.initializer};g=lambda n:I[n] if n in I else I[n+'_h']
W0=torch.tensor(g('classifier.weight')[151:269].astype('f4'));B0=torch.tensor(g('classifier.bias')[151:269].astype('f4'))
z=np.load(sys.argv[3]);k,y=z['k'],z['y'];A,B=z['a'].astype('f4'),z['b'].astype('f4');dog=z['da']>.3
def lab(v):return int(v) if v.isdigit() else 118+NEW.index(v) if v in NEW else -1
L=np.array([lab(v) for v in y]);G=np.array([ids.index(ALL[l]) if l>=0 else ids.index(v) if v in ids else -1 for l,v in zip(L,y)])
tr=np.isin(k,['oi_tr','zip','th_tr','stan','oxf_tr'])&(L>=0)&dog;te=np.isin(k,['oi_te','oxf','th_te'])&dog
n=lambda x:x/np.linalg.norm(x,axis=1,keepdims=True);T=n(A[te]).T;q=np.where(tr)[0];dup=np.concatenate([(n(A[c])@T).max(1)>.97 for c in np.array_split(q,20)]);tr[q[dup]]=False;print('entrena',tr.sum(),'duplicadas fuera',dup.sum(),'examen',te.sum())
def fit(tr,delta,wd,share=.5,anc=4,it=900,seed=0,lr=4e-3):
    i=np.where(tr)[0];cnt=np.bincount(L[i],minlength=130);nw_=L[i]>=118;w=np.where(k[i]=='stan',.3,1.);w=np.where(nw_,1/np.sqrt(cnt[L[i]]),w/np.bincount(L[i],w,130)[L[i]]);w=np.where(nw_,w/w[nw_].sum()*share,w/w[~nw_].sum()*(1-share));rng=np.random.RandomState(seed)
    X=torch.tensor(np.stack([A[i],B[i]]));Y=torch.tensor(L[i]);s=B0.mean()
    nw=torch.zeros(12,1280,requires_grad=True);nb=torch.full((12,),float(s),requires_grad=True);base=W0.mean(0)
    dw=torch.zeros(118,1280,requires_grad=delta);db=torch.zeros(118,requires_grad=delta);P=[nw,nb]+([dw,db] if delta else []);o=torch.optim.Adam(P,lr);sc=torch.optim.lr_scheduler.CosineAnnealingLR(o,it)
    for t in range(it):
        j=rng.choice(len(i),384,p=w);x=X[rng.randint(0,2,384),j];l=torch.cat([x@(W0+dw).T+B0+db,x@(base+nw).T+nb],1);loss=F.cross_entropy(l,Y[j],label_smoothing=.05)+wd*(nw**2).sum()+wd*anc*(dw**2).sum();o.zero_grad();loss.backward();o.step();sc.step()
    return torch.cat([W0+dw,base+nw]).detach(),torch.cat([B0+db,nb]).detach()
def prob(W,b,X):return (torch.softmax(torch.tensor(X)@W.T+b,1)@M).numpy()
def mira(W,b,m):return prob(W,b,B[m]) # como la app: decide la segunda mirada, recortada al perro
def rep(nm,P,m,v=True):
    t=G[m];o=np.argsort(-P,1);t1=o[:,0]==t;t3=(o[:,:3]==t[:,None]).any(1);p=P.max(1);kn=t>=0;s=''
    for s0 in('oxf','th_te','oi_te'):
        for a,f in(('viejas',lambda q:q<len(ids)-12),('nuevas',lambda q:q>=len(ids)-12)):
            q=(k[m]==s0)&kn&f(t)
            if q.sum():s+=f' | {s0} {a} {t1[q].mean():.3f}/{t3[q].mean():.3f}'
    un=~kn;print(nm,s,'| seguro>.7: acierto %.3f cobertura %.2f, desconocidas %.2f'%(t1[kn&(p>.7)].mean(),(p[kn]>.7).mean(),(p[un]>.7).mean()))
    if v:print('  ',{x:(round(float(t1[t==ids.index(x)].mean()),2),round(float(t3[t==ids.index(x)].mean()),2),int((t==ids.index(x)).sum())) for x in NEW if (t==ids.index(x)).any()})
    return t1
if __name__=='__main__' and len(sys.argv)<5:
    P=(torch.softmax(torch.tensor(B[te])@W0.T+B0,1)@M[:118]).numpy();rep('ACTUAL',P,te,False)
    # ajuste: 15 % de lo nuevo y Tsinghua antiguo (ajeno a ImageNet) apartados de entrenar
    r=np.random.RandomState(1).rand(len(L));va=tr&(((L>=118)&(r<.3))|(np.isin(k,['th_tr','oxf_tr'])&(L<118)&(r<.3)));ft=tr&~va;q=np.where(ft)[0];sim=np.concatenate([(n(A[c])@n(A[va]).T).max(1) for c in np.array_split(q,20)]);ft[q[sim>.8]]=False;print('mismo perro fuera',(sim>.8).sum());old=L[va]<118;t=G[va];print('ajuste',va.sum(),'viejas',old.sum())
    from itertools import product
    tq=k[va][old]=='th_tr';cfg=list(product((4,32,1000),(.2,.4),(1e-3,3e-3)));part=os.environ.get('PARTE');cfg=cfg[int(part)::3] if part else cfg
    for anc,sh,wd in cfg:
        W,b=fit(ft,True,wd,sh,anc);v=np.where(va)[0]
        for off in(-.5,0,.5,1.):
            bb=b.clone();bb[118:]+=off;ok=mira(W,bb,v).argmax(1)==t;oo=ok[old];print('ancla',anc,'parte',sh,'desplaz',off,'| callejeras %.3f oxford %.3f nuevas %.3f'%(oo[tq].mean(),oo[~tq].mean(),np.mean([ok[t==c].mean() for c in set(t[~old])])),flush=True)
    Q=(torch.softmax(torch.tensor(np.stack([A[v],B[v]]))@W0.T+B0,2)@M[:118]).mean(0).numpy();oo=(Q.argmax(1)==t)[old];print('modelo de antes: callejeras %.3f oxford %.3f'%(oo[tq].mean(),oo[~tq].mean()))
if len(sys.argv)>4:
    H=dict(delta=True,wd=3e-3,share=.2,anc=4);OFF=.5 # elegido en el ajuste, no en el examen
    W,b=fit(tr,**H);b[118:]+=OFF;np.savez(sys.argv[4],W=W.numpy(),b=b.numpy())
    P=mira(W,b,te);rep('FINAL',P,te);t=G[te];o=P.argmax(1);p=P.max(1);kn=t>=0
    kk=kn;c1=o==t;print('todas',kk.sum(),'top1 %.3f top3 %.3f seguro: acierto %.3f cob %.2f'%(c1[kk].mean(),(np.argsort(-P,1)[:,:3]==t[:,None]).any(1)[kk].mean(),c1[kk&(p>.7)].mean(),(p[kk]>.7).mean()),'viejas %.3f nuevas %.3f'%(c1[kk&(t<len(ids)-12)].mean(),c1[t>=len(ids)-12].mean()))
    me=P[kk][np.arange(kk.sum()),t[kk]];y=t[kk];u=np.unique(y);print('ve a otro: avisa %.3f falso %.5f'%tuple(np.mean([(f(me[y==b])[:,None]&g(P[kk][y==b][:,[c for c in u if c!=b]])).mean() for b in u]) for f,g in((lambda x:x>.35,lambda x:x<=.05),(lambda x:x<=.05,lambda x:x>.35))))
    for a,q in(('viejas',kn&(t<len(ids)-12)),('nuevas',t>=len(ids)-12)):print(a,q.sum(),{x:(round(float((p[q]>x).mean()),2),round(float((o==t)[q&(p>x)].mean()),3)) for x in(.5,.6,.7,.8)})
    print('desconocidas',{x:round(float((p[~kn]>x).mean()),2) for x in(.5,.6,.7,.8)})
    for c in NEW:
        q=o[(t==ids.index(c))&(o!=ids.index(c))];v,nn=np.unique(q,return_counts=True);print(' ',c,'falla hacia',[(ids[v[i]],int(nn[i])) for i in np.argsort(-nn)[:4]])
    from scipy.cluster.hierarchy import fcluster,linkage
    import collections
    for c in(os.environ.get('CRUZADA') or 'granjero,akita,dogo').split(','): # pocas fotos: ademas, validacion cruzada en 4 partes, con las parecidas siempre juntas
        i=np.where(tr&(L==118+NEW.index(c)))[0];grp=fcluster(linkage(n(A[i]),'average',metric='cosine'),.25,'distance');u=np.unique(grp);f=np.random.RandomState(0).permutation(len(u))[np.searchsorted(u,grp)]%4;R=[];g0=ids.index(c)
        for j in range(4):
            x=tr.copy();x[i[f==j]]=False;W2,b2=fit(x,**H);b2[118:]+=OFF;o2=np.argsort(-mira(W2,b2,i[f==j]),1)[:,:3];R+=[(r[0]==g0,g0 in r,ids[r[0]]) for r in o2]
        print(c,'cruzada: fotos',len(i),'grupos',len(u),'top1 %.2f top3 %.2f'%(np.mean([r[0] for r in R]),np.mean([r[1] for r in R])),collections.Counter(r[2] for r in R).most_common(4))
    print('falsos chilenos en el examen',int((o==ids.index('granjero')).sum()),'de',len(o),collections.Counter(z['y'][te][o==ids.index('granjero')]).most_common(5))
    J=json.load(open(sys.argv[2]))['BREEDS'];J['american_bulldog']=dict(size='grande',ears='caidas',tail='normal',skull='normal');J['havanese']=dict(size='pequeno',ears='caidas',tail='enroscada',skull='normal');yt=z['y'][te];tn=[ALL[int(v)] if v.isdigit() else v for v in yt]
    for nm,hide in(('cuerpo',False),('cuerpo, raza oculta',True)):
        Q=P.copy()
        if hide:
            for r,x in enumerate(t):
                if x>=0:Q[r,x]=0
            Q/=Q.sum(1,keepdims=True)+1e-9
        for a in('size','ears','tail','skull'):
            V=sorted({v[a] for v in J.values()});R=Q@np.array([[J[c][a]==v for v in V] for c in ids],'f4');yy=np.array([J[x][a] for x in tn]);h=np.array(V)[R.argmax(1)]==yy;c=R.max(1)>.8;print(nm,a,'%.2f segura %.2f (cobertura %.2f) mayoria %.2f'%(h.mean(),h[c].mean(),c.mean(),max((yy==v).mean() for v in V)))
