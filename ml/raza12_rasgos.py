# Rasgos (1280) y clases de cada foto, entera y recortada, con el modelo de la app. Uso: postura.bin carpeta_de_datos salida.npz [oi]  (oi: solo Open Images)
import sys,io,glob,os,re,zipfile,json,random,numpy as np,onnx,onnxruntime as ort
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__));from raza_medir import crop,mu,sd,MAP
D=sys.argv[2];E='/flatten/Flatten_output_0'
Z={'Akita':'akita','Australian Shepherd':'australiano','Miniature American Shepherd':'australiano','Bull Terrier(Target Dog)':'bullterrier','Miniature Bull Terrier':'bullterrier','Dachshund':'salchicha','Dogo Argentino':'dogo','Greyhound':'galgo','Spanish Greyhound':'galgo','Italian Cane Corso':'cane','Jack Russell Terrier':'jack','Parson Russell Terrier':'jack'}
TH={'Shiba_Dog':'shiba','Australian_Shepherd':'australiano','Bichon_Frise':'bichon','Cane_Carso':'cane'}
def init():
    global S,z;m=onnx.load(sys.argv[1]);m.graph.output.append(onnx.helper.make_tensor_value_info(E,1,None));o=ort.SessionOptions();o.intra_op_num_threads=1;S=ort.InferenceSession(m.SerializeToString(),o);z=zipfile.ZipFile(D+'/br/zip/d.zip')
def run(im):
    x=((np.asarray(im.resize((224,224),Image.BILINEAR),'f4')/255-mu)/sd).transpose(2,0,1)[None].astype('f4');return S.run([E,'dog','heat'],{'pixel_values':x})
def job(a):
    k,src,y=a
    try:
        b=z.read(src[1]) if src[0]=='zip' else src[1] if src[0]=='raw' else open(src[1],'rb').read();im=Image.open(io.BytesIO(b)).convert('RGB')
        a=run(im);c=run(crop(im,a[2]));return k,y,a[0].ravel().astype('f2'),c[0].ravel().astype('f2'),float(a[1][0,0]),float(c[1][0,0])
    except Exception:return None
def jobs():
    B=json.load(open(D+'/breeds.json'))['CLASSES'];rng=random.Random(0)
    rev=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/raza12_revision.json'))
    for f in glob.glob(D+'/br/oi/img/*/*/*.jpg'):
        p=f.split('/')
        if p[-1][:-4] in rev.get(p[-3],[p[-1][:-4]]):yield('oi_tr' if p[-2]=='train' else 'oi_te',('f',f),p[-3])
    if len(sys.argv)>4:return
    for n in zipfile.ZipFile(D+'/br/zip/d.zip').namelist():
        if '__MACOSX' in n or not n.lower().endswith(('jpg','jpeg','png')):continue
        k=n.split('/')[-2];k='bichon' if k.startswith('Bichon') else Z.get(k)
        if k:yield('zip',('zip',n),k)
    fs=[f for f in glob.glob(D+'/pets/images/*.jpg') if os.path.basename(f).rsplit('_',1)[0] in MAP];rng.shuffle(fs)
    for f in fs[:2500]:n=os.path.basename(f).rsplit('_',1)[0];yield('oxf',('f',f),MAP[n] or n)
    for f in fs[2500:]: # la otra mitad de Oxford, para entrenar
        n=os.path.basename(f).rsplit('_',1)[0]
        if MAP[n]:yield('oxf_tr',('f',f),str(B.index(MAP[n])) if MAP[n] in B else MAP[n])
    fs=glob.glob(D+'/kp/images/*/*.jpg');syn={}
    for d in glob.glob(D+'/data/pose/images/n*'):syn[os.path.basename(d).split('-')[0]]=os.path.basename(d)
    order=sorted(s for s in syn if s not in('n02115641','n02115913','n02116738'));order.insert(100,'dalmata') # Stanford no trae dálmata
    rng.shuffle(fs)
    for f in fs[:6000]:
        s=os.path.basename(f).split('_')[0]
        if s in order:yield('stan',('f',f),str(order.index(s)))
    import pyarrow.parquet as pq
    nm=[x.split('-',2)[2] for x in open(D+'/br/th.txt').read().split()];cnt={}
    low={re.sub('[^a-z]','',syn[s].split('-',1)[1].lower()):i for i,s in enumerate(order) if s in syn}
    for q in('val','tr0','tr1','tr2','tr3','tr4','tr5'):
        for b in pq.ParquetFile(f'{D}/br/{q}.pq').iter_batches(256):
            for r in b.to_pylist():
                n=nm[r['label']];y=TH.get(n) or low.get(re.sub('[^a-z]','',n.lower()))
                if y is None:continue
                k='th_te' if q=='val' else 'th_tr';cnt[k,y]=cnt.get((k,y),0)+1
                if cnt[k,y]<=(200 if n in TH else 40):yield(k,('raw',r['image']['bytes']),str(y))
if __name__=='__main__':
    with Pool(4,init) as p:r=[x for x in p.imap_unordered(job,jobs(),chunksize=8) if x]
    np.savez(sys.argv[3],k=[x[0] for x in r],y=[x[1] for x in r],a=np.array([x[2] for x in r]),b=np.array([x[3] for x in r]),da=[x[4] for x in r],db=[x[5] for x in r]);import collections;print(len(r),collections.Counter(x[0] for x in r))
