import bpy, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler
R=random.Random(7)
def reset(seed=7):
    R.seed(seed); bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
_m={}
def rgb(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def mat(col,rough=.7,spec=.3,var=.12,scale=3,emit=0,idx=0,trans=0,stretch=None,bump=0,metal=0,key=None,coat=0,alpha=1):
    k=(col,rough,spec,var,scale,emit,idx,trans,stretch,bump,metal,coat,alpha)
    if k in _m: return _m[k]
    m=bpy.data.materials.new('m%d'%len(_m)); m.use_nodes=True; m.pass_index=idx; n=m.node_tree; N=n.nodes; L=n.links; N.clear()
    o=N.new('ShaderNodeOutputMaterial')
    if emit:
        e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=rgb(col); e.inputs[1].default_value=emit; L.new(e.outputs[0],o.inputs[0]); _m[k]=m; return m
    b=N.new('ShaderNodeBsdfPrincipled'); c=rgb(col); I=b.inputs
    I['Base Color'].default_value=c; I['Roughness'].default_value=rough; I['Specular IOR Level'].default_value=spec; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12
    if var:
        t=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=scale; z.inputs['Detail'].default_value=5
        mp.inputs['Scale'].default_value=stretch or (1,1,1); L.new(t.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],z.inputs[0])
        r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
        d=tuple(x*(1-var*1.5) for x in c[:3]); r.color_ramp.elements[0].color=(d[0],d[1]*(1-var*.15),d[2],1); r.color_ramp.elements[1].color=tuple(min(1,x*(1+var)) for x in c[:3])+(1,)
        L.new(z.outputs[0],r.inputs[0]); L.new(r.outputs[0],I['Base Color'])
        if bump:
            bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; L.new(z.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],I['Normal'])
    last=b
    if trans:
        tr=N.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=c; mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=trans; L.new(b.outputs[0],mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); last=mx
    L.new(last.outputs[0],o.inputs[0]); _m[k]=m; return m
def obj(name,verts,faces,m,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return o
CUBE=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def box(x0,x1,y0,y1,z0,z1,m,bev=0,rot=None):
    c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); hx,hy,hz=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    o=obj('b',[(sx*hx,sy*hy,sz*hz) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)],CUBE,m); o.location=c
    if rot: o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; o.data.shade_smooth() if bev>.02 else None
    return o
def quad(a,b,c,d,m): return obj('q',[a,b,c,d],[(0,1,2,3)],m)
def tube(pts,r,m,r1=None,res=3):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=res; cu.use_fill_caps=True; s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        s.points[i].co=(*p,1); s.points[i].radius=r if r1 is None else r+(r1-r)*i/(len(pts)-1)
    o=bpy.data.objects.new('c',cu); bpy.context.collection.objects.link(o); cu.materials.append(m); return o
def smoothpts(pts,n=10):
    P=[Vector(p) for p in pts]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for i in range(1,len(P)-2):
        for k in range(n):
            t=k/n;a,b,c,d=P[i-1:i+3]; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-2]]
def cyl(x,y,z0,z1,r,m,r1=None,seg=32,smooth=True):
    r1=r if r1 is None else r1; v=[]; 
    for z,q in((z0,r),(z1,r1)): v+=[(x+q*math.cos(i*6.28318/seg),y+q*math.sin(i*6.28318/seg),z) for i in range(seg)]
    f=[(i,(i+1)%seg,seg+(i+1)%seg,seg+i) for i in range(seg)]+[tuple(range(seg))[::-1],tuple(range(seg,2*seg))]
    o=obj('cy',v,f,m); return o
def sphere(x,y,z,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale=sc; o.data.materials.append(m); o.data.shade_smooth(); return o
def scatter(child,pts,smin,smax,up=None):
    """face instancing: one tri per instance"""
    v=[];f=[]
    for p in pts:
        s=R.uniform(smin,smax); e=Euler((R.uniform(0,6.28),R.uniform(0,6.28),R.uniform(0,6.28))).to_matrix() if up is None else Euler((R.gauss(0,up),R.gauss(0,up),R.uniform(0,6.28))).to_matrix()
        i=len(v); p=Vector(p); v+=[p+e@Vector(q)*s for q in((-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0))]; f.append((i,i+1,i+2,i+3))
    o=obj('inst',v,f,None); o.instance_type='FACES'; o.use_instance_faces_scale=True; o.show_instancer_for_render=False
    child.parent=o; child.location=(0,0,0); return o
def petal_mesh(ms,single=False):
    v=[];f=[];
    for k in range(1 if single else 5):
        a=k*2*math.pi/5; 
        pr=[(0,.03),(-.17,.24),(-.2,.42),(-.08,.52),(0,.46),(.08,.52),(.2,.42),(.17,.24)]; i=len(v)
        for x,y in pr: v.append((x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),.35*y*y+abs(x)*.2))
        f.append(tuple(range(i,i+8)))
    return obj('fl',v,f,ms)
def leaf_mesh(m):
    return obj('lf',[(0,-.5,0),(.24,-.1,.07),(.2,.2,.07),(0,.55,-.03),(-.2,.2,.07),(-.24,-.1,.07),(0,0,0)],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)],m)
PINK=['#fff5f7','#ffe9ef','#fcd6e1','#f5bccd']
def blossoms(pts,size=.05,cols=PINK,w=(3,4,3,1.4),sub=1):
    b=[[] for _ in cols]
    for p in pts: b[R.choices(range(len(cols)),w)[0]].append(p)
    for c,q in zip(cols,b):
        if q: scatter(petal_mesh(mat(c,.8,.1,0,idx=1,trans=.45)),q,size*.75,size*1.35)
GREEN=['#5d8f4e','#7fae57','#a5c66a','#4a7a4c']
def leaves(pts,size=.09,cols=GREEN):
    b=[[] for _ in cols]
    for p in pts: R.choice(b).append(p)
    for c,q in zip(cols,b):
        if q: scatter(leaf_mesh(mat(c,.6,.25,0,idx=1,trans=.4)),q,size*.7,size*1.3)
def blob(c,r,n,flat=.75,shell=.55):
    o=[]
    for _ in range(n):
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized()*r*(shell+(1-shell)*R.random())*R.uniform(.75,1.1); o.append((c[0]+d.x,c[1]+d.y,c[2]+d.z*flat))
    return o
def bush(c,r,n,size=.09,cols=GREEN):
    pts=[]
    for _ in range(9):
        q=(c[0]+R.uniform(-.7,.7)*r,c[1]+R.uniform(-.7,.7)*r,c[2]+R.uniform(-.35,.45)*r); pts+=blob(q,r*R.uniform(.35,.6),n//9)
    return pts
BARK=('#6b4e49',.9,.2,.35,6)
def tree(base,h=5,lean=(0,0),spread=3.2,dens=1,size=.07,trunk=.2,seed=None,start=.42,pf=None,cols=PINK,depth=4,w=(3,4,3,1.4),droop=.05):
    """cherry tree: recursive branches, flowers clustered on twigs"""
    if seed is not None: R.seed(seed)
    bm=mat(*BARK,bump=.6,idx=2); pts=[]
    def grow(p,d,l,r,lv):
        P=[p]; q=Vector(p); d=Vector(d).normalized()
        for i in range(6):
            d=(d+Vector((R.gauss(0,.13),R.gauss(0,.13),R.gauss(0,.10)-(droop if lv>1 else 0)))).normalized(); q=q+d*l/6; P.append(q.copy())
        if pf and lv>0 and not all(pf(a) for a in P): return
        tube(smoothpts(P,3),r,bm,r*.55,res=3 if lv<2 else 1)
        if lv>=2:
            k=int((34 if lv>=depth else 20)*dens*l)
            for _ in range(k):
                a=R.choice(P[1:]); cc=a+Vector((R.gauss(0,.16),R.gauss(0,.16),R.gauss(0,.13)))
                for _ in range(R.randint(4,8)): pts.append(cc+Vector((R.gauss(0,size*.9),R.gauss(0,size*.9),R.gauss(0,size*.9))))
        if lv<depth:
            for i in range(4 if lv==0 else R.randint(3,4)):
                t=P[R.randint(3,6)] if lv==0 else P[R.randint(2,6)]
                a=R.uniform(0,6.28); s=Vector((math.cos(a),math.sin(a),R.uniform(-.1,.55)))
                nd=(d*.55+s*(1.0 if lv==0 else .8)); grow(t,nd,l*R.uniform(.62,.82) if lv else spread*R.uniform(.5,.7),r*.52,lv+1)
    grow(Vector(base),Vector((lean[0],lean[1],1)),h*start,trunk,0)
    if pf: pts=[p for p in pts if pf(p)]
    blossoms(pts,size,cols,w); return pts
def petals(n,bx,by,z,size=.035,cols=PINK[:3],lie=True):
    for c in cols: scatter(petal_mesh(mat(c,.8,.1,0,idx=1,trans=.4),True),[(R.uniform(*bx),R.uniform(*by),z if lie else R.uniform(*z)) for _ in range(n//len(cols))],size*.8,size*1.6,up=.12 if lie else None)
# ---- sky image
def fbm(h,w,s,seed,oct=6,ax=1.0):
    from scipy.ndimage import zoom
    g=np.random.RandomState(seed); o=np.zeros((h,w)); a=1;t=0
    for i in range(oct):
        ny,nx=int(3+s*2**i*h/w*ax),int(3+s*2**i); k=g.rand(ny+2,nx+2); z=zoom(k,(h/(ny-1)*1.0,w/(nx-1)*1.0),order=3)[:h,:w]; 
        if z.shape!=(h,w): z=np.pad(z,((0,h-z.shape[0]),(0,w-z.shape[1])),mode='edge')
        o+=a*z;t+=a;a*=.52
    return o/t
def sky_img(name,stops,cloud='#ffffff',shade='#b9d3ec',amt=.5,seed=3,w=2048,h=1152,scale=5,ax=1.7):
    y=np.linspace(0,1,h)[:,None]; S=[(p,np.array(rgb(c)[:3])) for p,c in stops]
    xs=[p for p,_ in S]; im=np.stack([np.interp(y,xs,[c[k] for _,c in S]) for k in range(3)],-1)*np.ones((1,w,1))
    n=fbm(h,w,scale,seed,7,ax); n=(n-n.mean())/n.std(); n2=np.roll(n,(14,10),(0,1)); th=np.interp(amt,[0,1],[2.2,-1.2])
    a=np.clip((n-th)/.55,0,1); a=a*a*(3-2*a); lit=np.clip(.55+(n-n2)*1.4,0,1)[...,None]
    c=np.array(rgb(shade)[:3])*(1-lit)+np.array(rgb(cloud)[:3])*lit; a=(a*.95)[...,None]; im=im*(1-a)+c*a
    px=np.ones((h,w,4),np.float32); px[...,:3]=im; i=bpy.data.images.new(name,w,h,float_buffer=True); i.colorspace_settings.name='Linear Rec.709'; i.pixels.foreach_set(px[::-1].ravel()); i.pack(); return i
def backdrop(img,cx,y,cz,w,strength=1.0,rotz=0,h=None):
    h=h or w*img.size[1]/img.size[0]; o=obj('sky',[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],None); o.location=(cx,y,cz); o.rotation_euler=(0,0,rotz)
    uv=o.data.uv_layers.new(); [uv.data[i].__setattr__('uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])]
    m=bpy.data.materials.new('sky'); m.use_nodes=True; N=m.node_tree.nodes; N.clear(); e=N.new('ShaderNodeEmission'); t=N.new('ShaderNodeTexImage'); t.image=img; u=N.new('ShaderNodeOutputMaterial'); e.inputs[1].default_value=strength
    m.node_tree.links.new(t.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],u.inputs[0]); m.pass_index=3; o.data.materials.append(m)
    o.visible_shadow=False; o.visible_diffuse=False; return o
def sun(az,el,strength,col='#ffe6c0',ang=.6):
    """az: direction light comes FROM, degrees, 0=+y 90=+x"""
    l=bpy.data.lights.new('s','SUN'); l.energy=strength; l.color=rgb(col)[:3]; l.angle=math.radians(ang); o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o)
    a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def area(x,y,z,sx,sy,power,col,rot=(0,0,0),cam=False):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=power; l.color=rgb(col)[:3]; o=bpy.data.objects.new('a',l); o.location=(x,y,z); o.rotation_euler=rot; bpy.context.collection.objects.link(o); o.visible_camera=cam; o.visible_glossy=False; return o
def point(x,y,z,power,col,r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=rgb(col)[:3]; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); o.location=(x,y,z); bpy.context.collection.objects.link(o); return o
def world(col,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=rgb(col); b.inputs[1].default_value=s
def camera(loc,fx,vx=.5,vy=.5,yaw=0,pitch=0,dof=None):
    """fx: focal in image widths; vx,vy vanishing point (fraction from left/top)"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; c.sensor_width=36; c.lens=36*fx; c.shift_x=.5-vx; c.shift_y=(vy-.5)*9/16; c.clip_end=2000; c.clip_start=.02
    o.location=loc; o.rotation_euler=(math.radians(90+pitch),0,math.radians(-yaw))
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof[0]; c.dof.aperture_fstop=dof[1]
    return o
def render(name,w=1920,samples=96,bounces=8):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=bounces; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=w*9//16; s.render.resolution_percentage=100; s.render.threads_mode='AUTO'
    v=s.view_layers[0]; v.use_pass_normal=True; v.use_pass_z=True; v.use_pass_material_index=True
    im=s.render.image_settings
    if hasattr(im,'media_type'): im.media_type='MULTI_LAYER_IMAGE'
    im.file_format='OPEN_EXR_MULTILAYER'; im.color_depth='32'; s.render.filepath=os.path.abspath(f'out/{name}.exr'); t=time.time(); bpy.ops.render.render(write_still=True); print(name,'render',round(time.time()-t),'s')
# distant school
def school(ox,oy,oz,s,rot=0,lit=0):
    sw=mat('#f3f1ec',.8,.2,.03) if not lit else mat('#8d86a8',.8,.2,.03); gl=mat('#7f9fc0',.2,.6,.1) if not lit else mat('#ffd58c',emit=1.6)

    o=[box(-14,14,0,8,0,14,sw),box(-2.6,2.6,-1.2,7,0,20,sw),box(-3,3,-1.6,7.4,20,20.7,mat('#cfd3da',.8,.2,0)),box(-14.3,14.3,-.3,8.3,14,14.6,mat('#cfd3da',.8,.2,0))]
    for f in range(4):
        for k in range(-6,7):
            if abs(k)<2: continue
            gk=gl if not lit or R.random()<.5 else mat('#5a5f92',.3,.5,0)
            o+=[box(k*2.05-.8,k*2.05+.8,-.05,.1,1.3+f*3.3,3.2+f*3.3,gk),box(k*2.05-.05,k*2.05+.05,-.09,.1,1.3+f*3.3,3.2+f*3.3,sw)]
        o+=[box(-1.7,1.7,-1.25,0,1.3+f*3.3,3.2+f*3.3,gl)]
        for q in(-.6,.6): o+=[box(q-.06,q+.06,-1.3,0,1.3+f*3.3,3.2+f*3.3,sw)]
    c=cyl(0,0,0,.2,1.5,mat('#ffffff',.6,.2,0)); c.matrix_basis=Matrix.Translation((0,-1.2,17))@Matrix.Rotation(math.pi/2,4,'X'); o.append(c)
    c=cyl(0,0,0,.12,1.7,mat('#77859c',.6,.2,0)); c.matrix_basis=Matrix.Translation((0,-1.2,17))@Matrix.Rotation(math.pi/2,4,'X'); o.append(c)
    k=mat('#3b4660',.6,.2,0); o+=[box(-.08,.08,-1.5,-1.42,17,18.1,k),box(0,.8,-1.5,-1.42,16.93,17.07,k)]
    M=Matrix.Translation((ox,oy,oz))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)
    bpy.context.view_layer.update()
    for q in o: q.matrix_world=M@q.matrix_basis
