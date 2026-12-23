import sys; from common import *
from sklearn.preprocessing import StandardScaler as SS; from sklearn.pipeline import make_pipeline as mp
from sklearn.linear_model import LogisticRegression as LR; from sklearn.neural_network import MLPClassifier as MLP
from sklearn.ensemble import HistGradientBoostingClassifier as HG
from sklearn.metrics import *
Et,St,Ft,dt=load('tr','../data/act/train_label.csv'); Ev,Sv,Fv,dv=load('va','../data/act/val_valid_labels.csv')
yt=dt.activity.str.lower().values; yv=dv.activity.str.lower().values
n=lambda a:a/np.linalg.norm(a,axis=1,keepdims=True)
sim=n(Ev)@n(Et).T; print('val con casi-duplicado en train (cos>.995):',(sim.max(1)>.995).mean(),'>.98',(sim.max(1)>.98).mean(), '1-NN acc',accuracy_score(yv,yt[sim.argmax(1)]))
A=np.hstack([Et,lf(Ft)]);B=np.hstack([Ev,lf(Fv)])
print('mayoria',max(np.mean(yv==c) for c in set(yv)))
which=sys.argv[1]
def rep(nm,m,X,Z):
    m.fit(X,yt); p=m.predict(Z); print(nm,'acc %.3f bal %.3f macroF1 %.3f'%(accuracy_score(yv,p),balanced_accuracy_score(yv,p),f1_score(yv,p,average='macro')),flush=True); return p
if which=='a':
    rep('dsp HGB',HG(max_iter=150),Ft,Fv); rep('LR emb+dsp',mp(SS(),LR(C=.002,max_iter=300)),A,B)
else:
    p=rep('MLP emb+dsp',mp(SS(),MLP((128,),alpha=3,early_stopping=True,max_iter=60,random_state=0)),A,B)
    print(classification_report(yv,p)); print(sorted(set(yv))); print(confusion_matrix(yv,p))
