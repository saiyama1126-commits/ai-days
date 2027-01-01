"""完成イラストの取り込み．
人物（緑一色の背景，または透過．横に並んだ複数人も可）:
  python import_art.py chara 絵.png mio_normal,mio_smile,mio_worry "x,y,chin;x,y,chin;x,y,chin"
  x,y は両目の中心，chin はあご先の高さ（元の絵の画素．左の人から順）
背景・タイトル・写真:  python import_art.py bg|photo 絵.png 名前 [横の中心0-1] [縦の中心0-1]
しおり:  python import_art.py shiori 絵.png
"""
import sys,re,pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as N
ROOT=pathlib.Path(__file__).resolve().parents[2]; OUT=ROOT/'assets'
W,H,EX,EY,CHIN=1140,1995,570,379,182   # 立ち絵の基準：目の位置と，目からあご先までの長さ

def cut(im):
    """緑の背景を抜き，輪郭に残る緑を取る．元から透過ならそのまま使う"""
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255
    if (a[...,3]<.05).mean()>.1: return a
    rgb=a[...,:3]; edge=np.concatenate([rgb[:8].reshape(-1,3),rgb[:,:8].reshape(-1,3),rgb[:,-8:].reshape(-1,3)])
    key=np.median(edge,0); spill=lambda c:c[...,1]-np.maximum(c[...,0],c[...,2])
    k=float(spill(key))
    if k<.25: sys.exit(f'背景が緑一色ではありません（端の色 {np.round(key*255)}）')
    t=np.clip(spill(rgb)/k,0,1); al=1-np.clip((t-.06)/.80,0,1)
    fg=np.where(al[...,None]>.02,(rgb-(1-al[...,None])*key)/np.maximum(al[...,None],.02),0); fg=np.clip(fg,0,1)
    fg[...,1]=np.minimum(fg[...,1],np.maximum(fg[...,0],fg[...,2])+.02)
    return np.dstack([fg,al])

def resize(a,size):
    p=a.copy(); p[...,:3]*=p[...,3:]
    ch=[np.asarray(Image.fromarray(p[...,i],'F').resize(size,Image.LANCZOS)) for i in range(4)]
    o=np.clip(np.dstack(ch),0,1); o[...,:3]=np.where(o[...,3:]>.004,o[...,:3]/np.maximum(o[...,3:],.004),0); return np.clip(o,0,1)
def save(a,p,q=90):
    Image.fromarray((a*255+.5).astype('uint8')).save(OUT/f'{p}.webp',quality=q,method=6); print('保存',p,(OUT/f'{p}.webp').stat().st_size//1024,'KB')

def chara(f,names,marks):
    a=cut(Image.open(f)); names=names.split(','); marks=[tuple(map(float,m.split(','))) for m in marks.split(';')]
    lab,n=N.label(a[...,3]>.35); size=N.sum_labels(np.ones_like(lab),lab,range(1,n+1)); own=[]
    for x,y,_ in marks:
        l=lab[int(y),int(x)]
        if not l or l in own: sys.exit('人物どうしがつながっているか，目の位置が人物の外です')
        own.append(l)
    cx=np.array([N.center_of_mass(lab==l)[1] for l in own]); who=np.full(n+1,-1)
    for l in range(1,n+1):       # 離れた髪の毛などは近い人物へ．小さなごみは捨てる
        if l in own: who[l]=own.index(l)
        elif size[l-1]>a.shape[0]*a.shape[1]*2e-5: who[l]=int(np.abs(cx-N.center_of_mass(lab==l)[1]).argmin())
    near=N.distance_transform_edt(who[lab]<0,return_distances=False,return_indices=True); area=who[lab][tuple(near)]
    dist=N.distance_transform_edt(who[lab]<0)
    for i,(nm,(x,y,c)) in enumerate(zip(names,marks)):
        b=a.copy(); b[...,3]*=(area==i)&(dist<6); s=CHIN/(c-y)
        b=resize(b,(round(a.shape[1]*s),round(a.shape[0]*s))); o=np.zeros((H,W,4),np.float32)
        dx,dy=round(EX-x*s),round(EY-y*s); h,w=b.shape[:2]
        sx,sy=max(0,-dx),max(0,-dy); tx,ty=max(0,dx),max(0,dy); ww,hh=min(w-sx,W-tx),min(h-sy,H-ty)
        o[ty:ty+hh,tx:tx+ww]=b[sy:sy+hh,sx:sx+ww]; save(o,'chara/'+nm)
        ys=np.where(o[...,3].max(1)>.5)[0]; print(f'  倍率{s:.2f} 上端{ys[0]} 下端{ys[-1]}')
        if s>2: print('  注意：元の絵が小さく，ぼやけて見えます')
        if ys[-1]<1500: print('  注意：体が画面の下端まで届きません（1500以上が必要）')
        if dy<0 and a[:2,:,3].max()>.5: print('  注意：頭が切れています')

def scene(kind,f,name,cx=.5,cy=.5):
    w,h=(1920,1080) if kind=='bg' else (1200,900); im=Image.open(f).convert('RGB'); s=max(w/im.width,h/im.height)
    cw,ch=w/s,h/s; x=(im.width-cw)*float(cx); y=(im.height-ch)*float(cy)
    im.resize((w,h),Image.LANCZOS,box=(x,y,x+cw,y+ch)).save(OUT/f'{kind}/{name}.webp',quality=86,method=6); print('保存',kind,name,f'倍率{s:.2f}')
    if (kind,name)==('bg','title'):
        j=ROOT/'js/data/art.js'; j.write_text(re.sub(r'title: false','title: true',j.read_text('utf8')),'utf8') if 'art = { title: false' in j.read_text('utf8') else None
def shiori(f):
    a=cut(Image.open(f)); ys,xs=np.where(a[...,3]>.5); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]; s=min(300/a.shape[1],800/a.shape[0])
    b=resize(a,(round(a.shape[1]*s),round(a.shape[0]*s))); o=np.zeros((800,300,4),np.float32); y,x=(800-b.shape[0])//2,(300-b.shape[1])//2; o[y:y+b.shape[0],x:x+b.shape[1]]=b; save(o,'photo/shiori')
if __name__=='__main__':
    k,*r=sys.argv[1:] or ['']
    {'chara':chara,'shiori':shiori}[k](*r) if k in('chara','shiori') else scene(k,*r) if k in('bg','photo') else print(__doc__)
