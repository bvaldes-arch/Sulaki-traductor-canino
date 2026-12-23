import numpy as np,json
from sklearn.neural_network import MLPClassifier; from sklearn.linear_model import LogisticRegression as LR
from sklearn.preprocessing import StandardScaler as SS; from sklearn.metrics import *
z=np.load('pose.npz'); z={k:z[k][z['b']!='validation'] for k in z.files}; bs=np.unique(z['b']); rng=np.random.RandomState(0); hold=set(rng.permutation(bs)[:24]); te=np.array([b in hold for b in z['b']])
X,y=z['e'],z['y']; sc=SS().fit(X[~te]); m=MLPClassifier((96,),alpha=5,early_stopping=True,max_iter=60,random_state=0).fit(sc.transform(X[~te]),y[~te])
P=m.predict_proba(sc.transform(X[te])); p=m.classes_[P.argmax(1)]; print('razas no vistas, n=',te.sum(),'mayoria',max(np.mean(y[te]==c) for c in m.classes_)); print(classification_report(y[te],p))
print('dog prob >.3:',(z['dog']>.3).mean())
for t in(.5,.6,.7,.8): s=P.max(1)>t; print(t,'cobertura %.2f acierto %.3f'%(s.mean(),accuracy_score(y[te][s],p[s])))
json.dump({'classes':list(m.classes_),'mean':sc.mean_.round(5).tolist(),'scale':sc.scale_.round(5).tolist(),'W1':[a.round(4).tolist() for a in m.coefs_[0].T],'b1':m.intercepts_[0].round(4).tolist(),'W2':[a.round(4).tolist() for a in m.coefs_[1].T],'b2':m.intercepts_[1].round(4).tolist()},open('posture_head.json','w'),separators=(',',':'))
