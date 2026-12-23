import torch,numpy as np,torch.nn as nn,torch.nn.functional as F,time,sys
torch.set_num_threads(4);torch.manual_seed(0)
M=[np.load(f'f{j}.npy',mmap_mode='r') for j in range(4)];z=np.load('y.npz');Y,te=z['y'],z['te'];tr=np.where(~te)[0];va=np.where(te)[0]
# grupos de validación de razas de entrenamiento no: se reporta la última época, sin elegir por prueba
C=[m.shape[1] for m in M];G=28
class Head(nn.Module):
    def __init__(s,d=64):
        super().__init__();s.p=nn.ModuleList([nn.Conv2d(c,d,1) for c in C])
        dw=lambda:nn.Sequential(nn.Conv2d(d,d,5,padding=2,groups=d),nn.Conv2d(d,d*2,1),nn.ReLU(),nn.Conv2d(d*2,d,1))
        s.a=dw();s.b=dw();s.c=dw();s.o=nn.Conv2d(d,24,1)
    def forward(s,x0,x1,x2,x3):
        up=lambda t,n:F.interpolate(t,size=(n,n),mode='nearest')
        h=s.p[2](x2)+s.p[3](x3);h=h+s.a(h);h=up(h,14)+s.p[1](x1);h=h+s.b(h);h=up(h,28)+s.p[0](x0);h=h+s.c(h);return s.o(h)
gx=torch.arange(G).float()
def targ(y):
    cx,cy=y[...,0]*G-.5,y[...,1]*G-.5;ok=(y[...,2]>0)&(cx>-.5)&(cy>-.5)&(cx<G-.5)&(cy<G-.5)
    g=torch.exp(-((gx[None,None,None]-cx[...,None,None])**2+(gx[None,None,:,None]-cy[...,None,None])**2)/(2*1.2**2));return g*ok[...,None,None]
def get(i):
    i=np.sort(i);return [torch.from_numpy(m[i].astype('f4')) for m in M],torch.from_numpy(Y[i])
def dec(h):
    p=torch.sigmoid(h);n,k=p.shape[:2];f=p.flatten(2);v,i=f.max(-1);x,y=(i%G).float(),(i//G).float()
    w=p*(((gx[None,None,None]-x[...,None,None]).abs()<2.5)&((gx[None,None,:,None]-y[...,None,None]).abs()<2.5));s=w.sum((2,3))
    return torch.stack([((w.sum(2)*gx).sum(-1)/s+.5)/G,((w.sum(3)*gx).sum(-1)/s+.5)/G,v],-1)
if __name__=='__main__':
    net=Head();E=int(sys.argv[1]);B=64;st=E*len(tr)//B;opt=torch.optim.AdamW(net.parameters(),2e-3,weight_decay=.05);sc=torch.optim.lr_scheduler.OneCycleLR(opt,3e-3,total_steps=st+1);print(sum(p.numel() for p in net.parameters()));t=time.time();k=0
    for e in range(E):
        net.train();L=0
        for b in np.array_split(np.random.RandomState(e).permutation(tr),len(tr)//B):
            if k>=st:break
            if k in(10,40):print('paso',k,round(time.time()-t,1),flush=True)
            x,y=get(b);h=net(*x);g=targ(y);l=(F.binary_cross_entropy_with_logits(h,g,reduction='none')*(1+20*g)).mean()
            opt.zero_grad();l.backward();opt.step();sc.step();L+=l.item();k+=1
        print(e,round(L/(len(tr)//B),4),round(time.time()-t),flush=True)
    net.eval();P=[]
    with torch.no_grad():
        for b in np.array_split(va,30):P.append(dec(net(*get(b)[0])))
    P=torch.cat(P).numpy();torch.save(net.state_dict(),'kp.pt');np.savez('pred.npz',p=P,i=va)
    y=Y[va];d=np.hypot(P[...,0]-y[...,0],P[...,1]-y[...,1]);v=y[...,2]>0;xs=np.where(v,y[...,0],np.nan);ys=np.where(v,y[...,1],np.nan);sz=np.maximum(np.nanmax(xs,1)-np.nanmin(xs,1),np.nanmax(ys,1)-np.nanmin(ys,1))[:,None]
    for j,nm in((12,'cola base'),(13,'cola punta'),(14,'oreja base'),(18,'oreja punta'),(16,'nariz'),(22,'cruz'),(2,'codo'),(0,'pata')):
        ok=d[:,j]<.1*sz[:,0];pr=P[:,j,2]>.35;print(nm,'PCK@.1 %.2f'%ok[v[:,j]].mean(),'| dice verlo y está %.2f'%v[pr,j].mean(),'| lo encuentra %.2f'%pr[v[:,j]].mean(),'| acierto si lo ve %.2f'%(ok&v[:,j])[pr].mean())
