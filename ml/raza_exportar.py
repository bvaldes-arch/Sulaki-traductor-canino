# Añade a postura.bin la salida `breed`: probabilidad entre las 118 razas de ImageNet (clases 151 a 268).
import sys,onnx,numpy as np
from onnx import helper as H,numpy_helper as N,TensorProto as T
m=onnx.load(sys.argv[1]);g=m.graph
assert 'breed' not in [o.name for o in g.output]
g.initializer.append(N.from_array(np.arange(151,269,dtype='i8'),'br_idx'))
g.node.append(H.make_node('Gather',['logits','br_idx'],['br_l'],axis=1))
g.node.append(H.make_node('Softmax',['br_l'],['breed'],axis=1))
g.output.append(H.make_tensor_value_info('breed',T.FLOAT,['n',118]))
onnx.checker.check_model(m);onnx.save(m,sys.argv[2])
