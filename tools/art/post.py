import OpenEXR,numpy as np,sys,os
from scipy.ndimage import gaussian_filter as G, uniform_filter as U
from PIL import Image
def load(p):
    ch=OpenEXR.File(p).parts[0].channels if len(OpenEXR.File(p).parts)==1 else None
    f=OpenEXR.File(p); d={}
    for part in f.parts:
        for k,c in part.channels.items(): d[k if '.' in k else part.name()+'.'+k]=c.pixels
    def get(key):
        for k,v in d.items():
            if key in k: return v
        raise KeyError(key,list(d))
    def rgbs(key,ax):
        m=[v for k,v in d.items() if key in k]
        if len(m)==1 and m[0].ndim==3: return m[0][...,:3]
        return np.stack([next(v for k,v in d.items() if key in k and k.endswith('.'+a)) for a in ax],-1)
    z=[v for k,v in d.items() if 'Depth' in k or k.endswith('.Z') and 'Normal' not in k][0]; z=z[...,0] if z.ndim==3 else z
    ix=[v for k,v in d.items() if 'Material' in k or 'IndexMA' in k][0]; ix=ix[...,0] if ix.ndim==3 else ix
    return rgbs('Combined','RGB').astype(np.float32),rgbs('Normal','XYZ'),z,ix
def kuwahara(im,r=3):
    """4-sector Kuwahara: flattens noise into brush-like patches"""
    L=im.mean(-1); best=None
    from scipy.ndimage import shift
    k=r*2+1; m=np.stack([U(im[...,i],r+1) for i in range(3)],-1); m2=U(L*L,r+1); mL=U(L,r+1); var=m2-mL*mL; h=(r+1)//2
    outs=[];vs=[]
    for dy in(-h,h):
        for dx in(-h,h): outs.append(np.roll(m,(dy,dx),(0,1))); vs.append(np.roll(var,(dy,dx),(0,1)))
    i=np.argmin(np.stack(vs),0); o=np.stack(outs); return np.take_along_axis(o,i[None,...,None],0)[0]
def post(name,exp=1.0,sat=1.15,line=.35,bloom=.25,paint=.65,gamma=1.0,tint_s=(1,1,1),tint_h=(1,1,1),shade=None,size=None,lift=0,contrast=1.0):
    c,n,z,ix=load(os.path.abspath(f'out/{name}.exr')); H,W=z.shape; c=np.nan_to_num(c)*exp; k=W/1920
    # bloom in linear
    hi=np.clip(c-.9,0,3); b=sum(G(hi,(s*k,s*k,0)) for s in(6,24,70))/3; c=c+bloom*b*2
    # soft shoulder
    x=np.where(c<.6,c,.6+.4*(1-np.exp(-(c-.6)/.55))); x=np.clip(x,0,1)
    s=np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-6),1/2.4)-.055)
    s=s**gamma; s=np.clip((s-.5)*contrast+.5,0,1)
    L=s@np.array([.3,.59,.11]); s=L[...,None]+(s-L[...,None])*sat; t=np.clip(L,0,1)[...,None]; s=s*(np.array(tint_s)*(1-t)+np.array(tint_h)*t)+lift*(1-t)
    s=np.clip(s,0,1); s=s*(1-paint)+kuwahara(s,max(1,round(3*k)))*paint
    # contour lines from normals and depth
    lz=np.log(np.clip(z,.05,5000)); e=0
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        q=np.roll(n,(dy,dx),(0,1)); e=np.maximum(e,np.clip(1-(n*q).sum(-1),0,1)*1.3); l=np.abs(2*lz-np.roll(lz,(dy,dx),(0,1))-np.roll(lz,(-dy,-dx),(0,1))); e=np.maximum(e,np.clip(l*9-.12,0,1))
    from scipy.ndimage import maximum_filter as MF
    org=G(MF((np.abs(ix-1)<1.01).astype(np.float32)*(ix>.02)+((ix>2.5)).astype(np.float32),5),1.0); e=G(np.clip(e,0,1),.7*k)*(1-np.clip(org*1.6,0,1))*line
    e=np.clip(e*1.5,0,line*1.4)[...,None]; s=s*(1-e)+s*np.array([.36,.28,.34])*e
    return np.clip(s,0,1),z,ix
def save(s,p,w=None):
    i=Image.fromarray((s*255+np.random.RandomState(0).rand(*s.shape)-.5).clip(0,255).astype(np.uint8)); 
    if w: i=i.resize((w,w*9//16),Image.LANCZOS)
    i.save(p); return i
