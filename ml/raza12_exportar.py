# Sustituye la salida `breed` (118) por la de 130 clases entrenada con raza12_entrenar.py. Uso: postura.bin cabeza.npz salida.bin
import sys,onnx,numpy as np
from onnx import helper as H,numpy_helper as N,TensorProto as T
m=onnx.load(sys.argv[1]);g=m.graph;z=np.load(sys.argv[2])
for x in [n for n in g.node if n.output[0] in('br_l','breed')]:g.node.remove(x)
for x in [i for i in g.initializer if i.name=='br_idx']:g.initializer.remove(x)
for x in [o for o in g.output if o.name=='breed']:g.output.remove(x)
for k in 'Wb':
    g.initializer.append(N.from_array(z[k].astype('f2'),f'br_{k}_h'));g.node.append(H.make_node('Cast',[f'br_{k}_h'],[f'br_{k}'],to=T.FLOAT))
g.node.append(H.make_node('Gemm',['/flatten/Flatten_output_0','br_W','br_b'],['br_l'],transB=1))
g.node.append(H.make_node('Softmax',['br_l'],['breed'],axis=1))
g.output.append(H.make_tensor_value_info('breed',T.FLOAT,['n',len(z['b'])]))
onnx.checker.check_model(m);onnx.save(m,sys.argv[3])
