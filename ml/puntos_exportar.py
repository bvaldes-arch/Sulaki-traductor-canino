import torch,onnx,numpy as np,onnxruntime as ort,sys
from onnx import compose
from train import Head,M,Y,va,dec,get
A='assets/ia/postura.bin'
T=['/blocks/blocks.1/blocks.1.1/bn1/act/Relu_output_0','/blocks/blocks.2/blocks.2.5/Add_output_0','/blocks/blocks.3/blocks.3.5/Add_output_0','/blocks/blocks.4/blocks.4.0/bn1/act/Relu_output_0']
n=Head();n.load_state_dict(torch.load('kp.pt'));n.eval()
class W(torch.nn.Module):
    def __init__(s):super().__init__();s.n=n
    def forward(s,a,b,c,d):return torch.sigmoid(s.n(a,b,c,d))
x=[torch.from_numpy(m[va[:1]].astype('f4')) for m in M]
torch.onnx.export(W(),tuple(x),'head.onnx',input_names=list('abcd'),output_names=['heat'],opset_version=12,dynamo=False)
h=onnx.load('head.onnx');h=compose.add_prefix(h,'kp_');m=onnx.load(A);ren=dict(zip(['kp_a','kp_b','kp_c','kp_d'],T))
for q in h.graph.node:
    for i,v in enumerate(q.input):q.input[i]=ren.get(v,v)
m.graph.node.extend(h.graph.node);m.graph.initializer.extend(h.graph.initializer);m.graph.output.extend(h.graph.output)
m.graph.output[-1].name='heat'
for q in m.graph.node:
    for i,v in enumerate(q.output):
        if v=='kp_heat':q.output[i]='heat'
onnx.checker.check_model(m);onnx.save(m,'full.onnx')
S=ort.InferenceSession('full.onnx');z=np.load('y.npz',allow_pickle=True);from ext import mu,sd;from PIL import Image
f=z['f'][va[0]];a=(np.asarray(Image.open(f).convert('RGB').resize((224,224),Image.BILINEAR),'f4')/255-mu)/sd
r=S.run(None,{'pixel_values':a.transpose(2,0,1)[None].astype('f4')});ref=torch.sigmoid(n(*x)).detach().numpy();print([q.shape for q in r],'dif',abs(r[2]-ref).max())
