# Mide raza y anatomía en Oxford-IIIT Pet (fotos ajenas al entrenamiento de ImageNet). Uso: postura.bin breeds.json carpeta salida.npz
import sys,json,glob,os,numpy as np,onnxruntime as ort,random
from multiprocessing import Pool
from PIL import Image
MAP={'american_bulldog':None,'american_pit_bull_terrier':'pitbull','basset_hound':'basset','beagle':'beagle','boxer':'boxer','chihuahua':'chihuahua','english_cocker_spaniel':'cocker','english_setter':'setter','german_shorthaired':'braco','great_pyrenees':'pirineos','havanese':None,'japanese_chin':'chin','keeshond':'keeshond','leonberger':'leonberger','miniature_pinscher':'pinscher','newfoundland':'terranova','pomeranian':'pomerania','pug':'pug','saint_bernard':'sanbernardo','samoyed':'samoyedo','scottish_terrier':'scottish','shiba_inu':'shiba','staffordshire_bull_terrier':'pitbull','wheaten_terrier':'wheaten','yorkshire_terrier':'yorkshire'}
mu=np.array([.485,.456,.406],'f4');sd=np.array([.229,.224,.225],'f4');G=28
def init():
    global S;o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession(sys.argv[1],o)
def run(im):
    x=((np.asarray(im.resize((224,224),Image.BILINEAR),'f4')/255-mu)/sd).transpose(2,0,1)[None].astype('f4')
    return dict(zip([o.name for o in S.get_outputs()],S.run(None,{'pixel_values':x})))
def crop(im,heat,see=.35,pad=.25): # cuadrado alrededor de los puntos vistos
    h=heat[0].reshape(24,-1);k=h.max(1)>see
    if k.sum()<5: return im
    i=h.argmax(1)[k];w,H=im.size;x=(i%G+.5)/G*w;y=(i//G+.5)/G*H
    l=min(max(x.max()-x.min(),y.max()-y.min())*(1+2*pad),max(w,H));cx,cy=(x.min()+x.max())/2,(y.min()+y.max())/2
    x0,y0,x1,y1=max(0,cx-l/2),max(0,cy-l/2),min(w,cx+l/2),min(H,cy+l/2)
    return im.crop((int(x0),int(y0),int(x1),int(y1)))
def job(f):
    try: im=Image.open(f).convert('RGB')
    except Exception: return None
    a=run(im);b=run(crop(im,a['heat']));return a['breed'][0],b['breed'][0],a['dog'][0,0],b['dog'][0,0]
if __name__=='__main__':
    fs=[f for f in sorted(glob.glob(sys.argv[3]+'/*.jpg')) if os.path.basename(f).rsplit('_',1)[0] in MAP];random.Random(0).shuffle(fs);fs=fs[:2500]
    with Pool(4,init) as p:r=p.map(job,fs,chunksize=16)
    k=[i for i,x in enumerate(r) if x];np.savez(sys.argv[4],n=[os.path.basename(fs[i]).rsplit('_',1)[0] for i in k],a=[r[i][0] for i in k],b=[r[i][1] for i in k],da=[r[i][2] for i in k],db=[r[i][3] for i in k]);print(len(k))
