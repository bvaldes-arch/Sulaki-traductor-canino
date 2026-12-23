import numpy as np,pandas as pd,glob
def feats(tag):
    F={}
    for f in glob.glob(f'f_{tag}_*.csv'):
        for l in open(f): p=l.strip().split(','); F[p[0]]=[float(v) for v in p[1:]]
    return F
def load(tag,lab):
    z=np.load(tag+'.npz'); F=feats(tag); d=pd.read_csv(lab).set_index('audio_id'); i=[k for k in range(len(z['id'])) if z['id'][k] in d.index]
    ids=z['id'][i]; return z['e'][i],z['s'][i],np.array([F[a] for a in ids]),d.loc[ids]
def lf(X):
    X=X.copy(); X[:,[0,1,2,3,4,7,10,11,12,13]]=np.log(X[:,[0,1,2,3,4,7,10,11,12,13]]+.01); X[:,8]=np.log(X[:,8]+1e-6); return X
