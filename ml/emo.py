from common import *
from sklearn.preprocessing import StandardScaler as SS; from sklearn.pipeline import make_pipeline as mp
from sklearn.linear_model import LogisticRegression as LR; from sklearn.metrics import *
from scipy.stats import spearmanr
import sys; sys.stdout.reconfigure(line_buffering=True)
P=[load('emo',f'../data/emo/{b}_{s}_labels.csv') for s in('train','validation') for b in('husky','shiba')]
cat=lambda L,k:np.concatenate([x[k] for x in L]); tr,va=P[:2],P[2:]
E1,S1,F1,D1=cat(tr,0),cat(tr,1),cat(tr,2),pd.concat([x[3] for x in tr]); E2,S2,F2,D2=cat(va,0),cat(va,1),cat(va,2),pd.concat([x[3] for x in va])
N=['dur','active','f0','f0lo','f0hi','harm','voiced','centroid','flat','bursts','burstLen','maxBurst','gap','rate']
ar={'Low':0,'Medium':1,'High':2}; vl={'Negative':0,'Neutral':1,'Positive':2}
print('correlaciones spearman (train)   arousal  valence')
for i,n in enumerate(N): print('%-9s %.2f %.2f'%(n,spearmanr(F1[:,i],D1.arousal.map(ar))[0],spearmanr(F1[:,i],D1.valence.map(vl))[0]))
cls={67:'?',69:'Dog',70:'Bark',71:'Yip',72:'Howl',73:'Bow',74:'Growl',75:'Whimper'}
for i,n in cls.items(): print('Y %-8s %.2f %.2f'%(n,spearmanr(S1[:,i],D1.arousal.map(ar))[0],spearmanr(S1[:,i],D1.valence.map(vl))[0]))
for nm,X,Z in [('dsp',lf(F1),lf(F2)),('emb+dsp',np.hstack([E1,lf(F1)]),np.hstack([E2,lf(F2)]))]:
  for t in('arousal','valence'):
    m=mp(SS(),LR(C=.003 if nm!='dsp' else .3,max_iter=400,class_weight='balanced')).fit(X,D1[t]); p=m.predict(Z); print(nm,t,'perros nuevos: acc %.3f (azar .33) F1 %.3f'%(accuracy_score(D2[t],p),f1_score(D2[t],p,average='macro')))
