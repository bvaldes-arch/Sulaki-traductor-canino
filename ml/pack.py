import onnx,json,numpy as np,onnxruntime as ort
from onnx import helper as H,numpy_helper as N,TensorProto as T
m=onnx.load('posture_base.onnx'); h=json.load(open('posture_head.json')); g=m.graph; print([(o.domain,o.version) for o in m.opset_import])
e='/flatten/Flatten_output_0'
def c(n,a): g.initializer.append(N.from_array(np.asarray(a),n)); return n
def add(op,i,o,**k): g.node.append(H.make_node(op,i,[o],**k)); return o
f=lambda k:np.array(h[k],'f4')
x=add('Div',[add('Sub',[e,c('h_mu',f('mean'))],'h1'),c('h_sd',f('scale'))],'h2')
x=add('Relu',[add('Gemm',[x,c('h_w1',f('W1')),c('h_b1',f('b1'))],'h3',transB=1)],'h4')
add('Softmax',[add('Gemm',[x,c('h_w2',f('W2')),c('h_b2',f('b2'))],'h5',transB=1)],'posture',axis=1)
p=add('Softmax',['logits'],'h6',axis=1)
mask=np.zeros((1000,1),'f4'); mask[151:269]=1; add('MatMul',[p,c('h_mask',mask)],'dog')
del g.output[:]; g.output.extend([H.make_tensor_value_info('posture',T.FLOAT,['n',4]),H.make_tensor_value_info('dog',T.FLOAT,['n',1])])
onnx.checker.check_model(m); onnx.save(m,'posture.onnx'); print(h['classes'])
S=ort.InferenceSession('posture.onnx'); z=np.load('pose.npz')
print(S.run(None,{'pixel_values':np.zeros((1,3,224,224),'f4')}))
q=np.load('tr.npz')['e'][:3000]; q/=np.linalg.norm(q,axis=1,keepdims=True); s=(q@q.T)[np.triu_indices(3000,1)]; print('cos pares',np.percentile(s,[5,50,90,95,99,99.9]).round(3))
