import numpy as np, tflite, onnx
from onnx import helper as H, numpy_helper as N, TensorProto as T
buf=open('../data/yamnet.tflite','rb').read(); m=tflite.Model.GetRootAs(buf,0); g=m.Subgraphs(0)
from ai_edge_litert.interpreter import Interpreter
I=Interpreter('../data/yamnet.tflite',experimental_preserve_all_tensors=True); I.allocate_tensors()
names={v:k for k,v in vars(tflite.BuiltinOperator).items() if isinstance(v,int)}
nodes=[];init=[]
def c(name,a): init.append(N.from_array(np.asarray(a),name)); return name
def add(op,ins,out,**k): nodes.append(H.make_node(op,ins,[out],**k)); return out
D={t['index']:t for t in I.get_tensor_details()}
def get(i):
    a=I.get_tensor(i); q=D[i]['quantization_parameters']; sc,zp=q['scales'],q['zero_points']
    if a.dtype.kind=='f' or len(sc)==0: return a
    if len(sc)>1:
        sh=[1]*a.ndim; sh[q['quantized_dimension']]=-1; sc=sc.reshape(sh); zp=zp.reshape(sh)
    return ((a.astype('f8')-zp)*sc).astype('f4')
hann=get(11).astype('f4'); mel=get(22).astype('f4'); off=get(23).astype('f4')
print('hann',hann[:3],'off',off[:2])
idx=(np.arange(96)[:,None]*160+np.arange(400)).astype('i8')
k=np.arange(257); n=np.arange(400)[:,None]; ang=2*np.pi*n*k/512
x=add('Gather',['wave',c('idx',idx)],'fr',axis=1)
x=add('Mul',[x,c('hann',hann)],'wf')
re=add('MatMul',[x,c('cos',np.cos(ang).astype('f4'))],'re'); im=add('MatMul',[x,c('sin',np.sin(ang).astype('f4'))],'im')
p=add('Add',[add('Mul',[re,re],'re2'),add('Mul',[im,im],'im2')],'pow')
mag=add('Sqrt',[p],'mag')
x=add('MatMul',[mag,c('mel',mel.T)],'melm'); x=add('Log',[add('Add',[x,c('off',off)],'mo')],'lm')
x=add('Unsqueeze',[x,c('ax1',np.array([1],'i8'))],'img')
cur=x; started=False; emb=None
for j in range(g.OperatorsLength()):
    o=g.Operators(j); op=names[m.OperatorCodes(o.OpcodeIndex()).BuiltinCode()]
    ins=[o.Inputs(q) for q in range(o.InputsLength())]
    if op in('CONV_2D','DEPTHWISE_CONV_2D'):
        opt=tflite.Conv2DOptions() if op=='CONV_2D' else tflite.DepthwiseConv2DOptions()
        t=o.BuiltinOptions(); opt.Init(t.Bytes,t.Pos)
        w=get(ins[1]).astype('f4'); b=get(ins[2]).astype('f4')
        s=[opt.StrideH(),opt.StrideW()]
        if op=='CONV_2D': w=w.transpose(0,3,1,2); grp=1
        else: w=w.transpose(3,0,1,2); grp=w.shape[0]
        cur=add('Conv',[cur,c(f'w{j}',w),c(f'b{j}',b)],f'c{j}',strides=s,group=grp,auto_pad='SAME_UPPER' if opt.Padding()==0 else 'VALID',kernel_shape=list(w.shape[2:]))
        act=opt.FusedActivationFunction()
        if act==1: cur=add('Relu',[cur],f'r{j}')
        elif act==3: cur=add('Clip',[cur,c(f'lo{j}',np.float32(0)),c(f'hi{j}',np.float32(6))],f'r{j}')
        elif act: raise Exception(act)
    elif op=='MEAN':
        cur=add('ReduceMean',[cur],'embedding',axes=[2,3],keepdims=0)
    elif op=='FULLY_CONNECTED' and 'layer29' in g.Tensors(ins[1]).Name().decode():
        cur=add('Gemm',[cur,c('fw',get(ins[1]).astype('f4')),c('fb',get(ins[2]).astype('f4'))],'fc',transB=1)
    elif op=='LOGISTIC': cur=add('Sigmoid',[cur],'scores')
gr=H.make_graph(nodes,'yamnet',[H.make_tensor_value_info('wave',T.FLOAT,['n',15600])],[H.make_tensor_value_info('scores',T.FLOAT,['n',521]),H.make_tensor_value_info('embedding',T.FLOAT,['n',1024])],init)
mo=H.make_model(gr,opset_imports=[H.make_opsetid('',17)]); mo.ir_version=8
onnx.checker.check_model(mo); onnx.save(mo,'yamnet.onnx')
import onnxruntime as ort, soundfile as sf, glob
S=ort.InferenceSession('yamnet.onnx')
for f in sorted(glob.glob('../data/emo/train/husky/*.wav'))[:4]:
    a,sr=sf.read(f,dtype='float32'); a=a if a.ndim==1 else a.mean(1); print(sr,len(a)/sr,end=' ')
    a=np.resize(a,15600).astype('f4')
    I.set_tensor(0,a); I.invoke(); t=I.get_tensor(120)[0]; oo,e=S.run(None,{'wave':a[None]})
    print('max diff',abs(t-oo).max(),'top',t.argsort()[-3:],oo[0].argsort()[-3:], 'emb', abs(get(115).ravel()-e[0]).max())
