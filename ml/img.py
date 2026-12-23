import onnx,numpy as np,onnxruntime as ort,glob,os,pandas as pd,sys
from multiprocessing import Pool
from PIL import Image
if not os.path.exists('posture_base.onnx'):
    m=onnx.load('mnv4.onnx'); last=[n for n in m.graph.node if n.op_type in('Gemm','MatMul')][-1]; e=last.input[0]
    print('emb',e,[o.name for o in m.graph.output],m.graph.input[0].name)
    m=onnx.shape_inference.infer_shapes(m); m.graph.output.append(onnx.helper.make_tensor_value_info(e,1,None)); onnx.save(m,'posture_base.onnx')
def init():
    global S; o=ort.SessionOptions(); o.intra_op_num_threads=1; S=ort.InferenceSession('posture_base.onnx',o)
mu=np.array([.485,.456,.406],'f4'); sd=np.array([.229,.224,.225],'f4')
def one(f):
    try: im=Image.open(f).convert('RGB')
    except Exception: return None
    # misma preparacion que la camara en la app: recorte cuadrado completo a 224
    w,h=im.size; im=im.resize((224,224),Image.BILINEAR)
    x=((np.asarray(im,'f4')/255-mu)/sd).transpose(2,0,1)[None]
    l,e=S.run(None,{S.get_inputs()[0].name:x}); l=l[0]; p=np.exp(l-l.max()); p/=p.sum()
    return e.ravel(),p[151:269].sum()
if __name__=='__main__':
    fs=sorted(f for f in glob.glob('../data/pose/images/*/*.jpg') if '/._' not in f)
    lab={}
    for f in glob.glob('../data/pose/labels/*.csv'):
        if '._' not in f: lab.update(pd.read_csv(f).set_index('id').label.to_dict())
    fs=[f for f in fs if os.path.basename(f) in lab]
    with Pool(4,init) as p: r=p.map(one,fs,chunksize=64)
    k=[i for i,x in enumerate(r) if x is not None]
    np.savez('pose.npz',e=np.array([r[i][0] for i in k],'f4'),dog=np.array([r[i][1] for i in k]),y=[lab[os.path.basename(fs[i])] for i in k],b=[fs[i].split('/')[-2] for i in k]); print(len(k),r[0][0].shape)
