import numpy as np,soundfile as sf,onnxruntime as ort,pandas as pd,glob
from scipy.signal import resample_poly
from emb import wins
S=ort.InferenceSession('yamnet.onnx'); C=[67+0,68,69,70,71,72,73,74,75]
nm=pd.read_csv('map.csv').display_name; print([ (i,nm[i]) for i in range(66,78)])
DOG=[i for i in range(521) if nm[i] in('Dog','Bark','Yip','Howl','Bow-wow','Growling','Whimper (dog)')]; print(DOG)
d=pd.read_csv('../data/esc/esc50.csv').set_index('filename'); pos=[];neg=[]
for f in sorted(glob.glob('../data/esc/*.wav')):
    a,sr=sf.read(f,dtype='float32'); a=resample_poly(a,160,441).astype('f4'); s,_=S.run(None,{'wave':wins(a).astype('f4')})
    c=d.loc[f.split('/')[-1]].category; (pos if c=='dog' else neg).append((s[:,DOG].max(),c))
z=np.load('tr.npz'); tr=z['m'][:,DOG].max(1); e=np.load('emo.npz')['m'][:,DOG].max(1)
for t in(.1,.2,.3,.4,.5,.6): print(t,'ESC perro %.2f'%np.mean([p>t for p,_ in pos]),'falsos %.3f'%np.mean([p>t for p,_ in neg]),'Barkopedia %.3f'%(tr>t).mean(),'Emotional %.3f'%(e>t).mean(),[c for p,c in neg if p>t][:12])
am=z['m'][:,DOG][:,:].argmax(1); print({nm[DOG[i]]:int((am==i).sum()) for i in range(len(DOG))})
