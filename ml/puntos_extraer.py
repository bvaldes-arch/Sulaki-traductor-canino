import onnx,numpy as np,onnxruntime as ort,glob,os
from multiprocessing import Pool
from PIL import Image
W='work/'
T=['/blocks/blocks.1/blocks.1.1/bn1/act/Relu_output_0','/blocks/blocks.2/blocks.2.5/Add_output_0','/blocks/blocks.3/blocks.3.5/Add_output_0','/blocks/blocks.4/blocks.4.0/bn1/act/Relu_output_0']
if not os.path.exists('bb.onnx'):
    m=onnx.load(W+'mnv4.onnx')
    for t in T: m.graph.output.append(onnx.helper.make_tensor_value_info(t,1,None))
    onnx.save(m,'bb.onnx')
def init():
    global S;o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession('bb.onnx',o)
mu=np.array([.485,.456,.406],'f4');sd=np.array([.229,.224,.225],'f4')
def job(a):
    f,k=a;rng=np.random.default_rng(abs(hash(os.path.basename(f)))%2**32+k)
    v=np.array(open(f.replace('images','labels')[:-3]+'txt').read().split(),'f4')[:77];b=v[1:5];p=v[5:].reshape(24,3).copy()
    im=Image.open(f).convert('RGB');w,h=im.size
    x0,y0,x1,y1=0,0,1,1
    if k: # recorte o alejamiento aleatorio que conserva al perro
        l,t,r,d=b[0]-b[2]/2,b[1]-b[3]/2,b[0]+b[2]/2,b[1]+b[3]/2
        x0,y0,x1,y1=l*rng.random()-(rng.random()<.3)*.3,t*rng.random()-(rng.random()<.3)*.3,1-(1-r)*rng.random()+(rng.random()<.3)*.3,1-(1-d)*rng.random()+(rng.random()<.3)*.3
    im=im.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))).resize((224,224),Image.BILINEAR)
    vis=p[:,2]>0;p[:,0]=(p[:,0]-x0)/(x1-x0);p[:,1]=(p[:,1]-y0)/(y1-y0)
    a=np.asarray(im,'f4')/255
    if k: a=np.clip((a-.5)*rng.uniform(.7,1.3)+.5+rng.uniform(-.15,.15),0,1)
    if k==2:
        a=a[:,::-1];p[:,0]=1-p[:,0];o=[6,7,8,9,10,11,0,1,2,3,4,5,12,13,15,14,16,17,19,18,21,20,22,23];p=p[o];vis=vis[o]
    x=((a-mu)/sd).transpose(2,0,1)[None].astype('f4')
    r=S.run(T,{S.get_inputs()[0].name:x})
    return [q[0].astype('f2') for q in r],np.c_[p[:,:2],vis].astype('f4'),(x1-x0)*w/((y1-y0)*h)
if __name__=='__main__':
    fs=sorted(glob.glob('images/*/*.jpg'));br=[os.path.basename(f).split('_')[0] for f in fs];U=sorted(set(br));hold=set(np.random.RandomState(0).permutation(U)[:22]);
    J=[(f,k) for f,b in zip(fs,br) for k in((0,) if b in hold else (0,1,2))];te=np.array([os.path.basename(f).split('_')[0] in hold for f,_ in J])
    with Pool(4,init) as P:
        for i,(r,p,a) in enumerate(P.imap(job,J,chunksize=32)):
            if i==0: M=[np.lib.format.open_memmap(f'f{j}.npy','w+','f2',(len(J),*q.shape)) for j,q in enumerate(r)];Y=np.zeros((len(J),24,3),'f4');A=np.zeros(len(J),'f4');print([q.shape for q in r],len(J),te.sum(),flush=True)
            for j,q in enumerate(r):M[j][i]=q
            Y[i]=p;A[i]=a
    np.savez('y.npz',y=Y,a=A,te=te,f=[f for f,_ in J]);print('ok')
