# Extrae embeddings YAMNet + rasgos acusticos por clip, en paralelo
import sys,glob,numpy as np,soundfile as sf,onnxruntime as ort,os
from multiprocessing import Pool
W=15600
def init():
    global S; o=ort.SessionOptions(); o.intra_op_num_threads=1; S=ort.InferenceSession('yamnet.onnx',o)
def wins(a):
    a=a[:W*6]
    if len(a)<W: return np.pad(a,(0,W-len(a)))[None]
    st=list(range(0,len(a)-W+1,W//2)); return np.stack([a[s:s+W] for s in st])[:10]
def one(f):
    a,_=sf.read(f,dtype='float32'); pk=np.abs(a).max(); a=a/pk*0.5 if pk>1e-4 else a
    s,e=S.run(None,{'wave':wins(a).astype('f4')})
    return s.mean(0),e.mean(0),s.max(0)
if __name__=='__main__':
    for name,pats in {'tr':['../data/act/split1/split1/*.wav','../data/act/split2/split2/*.wav'],'va':['../data/act/val_valid_audios/validation/*.wav'],'emo':['../data/emo/*/*/*.wav']}.items():
        fs=sorted(sum([glob.glob(p) for p in pats],[]))
        with Pool(4,init) as p: r=p.map(one,fs,chunksize=32)
        np.savez(name+'.npz',id=[os.path.basename(f)[:-4] for f in fs],s=[x[0] for x in r],e=np.array([x[1] for x in r],'f4'),m=[x[2] for x in r]); print(name,len(fs),flush=True)
