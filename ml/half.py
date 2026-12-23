# Guarda los pesos en float16 (mitad de tamaño) y los amplia a float32 al cargar.
import sys,onnx,numpy as np
from onnx import numpy_helper as N,helper as H,TensorProto as T
m=onnx.load(sys.argv[1]); g=m.graph; keep=[];casts=[]
for i in g.initializer:
    a=N.to_array(i)
    if a.dtype==np.float32 and a.size>2000 and np.abs(a).max()<6e4:
        keep.append(N.from_array(a.astype('f2'),i.name+'_h')); casts.append(H.make_node('Cast',[i.name+'_h'],[i.name],to=T.FLOAT))
    else: keep.append(i)
names={k.name for k in keep}|{c.output[0] for c in casts}; ins=[x for x in g.input if x.name not in names]; del g.input[:]; g.input.extend(ins)
del g.initializer[:]; g.initializer.extend(keep); n=list(g.node); del g.node[:]; g.node.extend(casts+n); onnx.checker.check_model(m); onnx.save(m,sys.argv[2])
