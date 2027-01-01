from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(31)
wall=mat('#e3d0bb',.9,.15,.06,1.5); wood=mat('#b07a4a',.38,.4,.25,2,stretch=(.4,5,5),coat=.15); dw=mat('#8a5a38',.45,.35,.25,2.5,stretch=(4,4,.4)); floor=mat('#9c7350',.35,.4,.25,1.6,stretch=(.4,4,1)); dark=mat('#26272f',.35,.5,0); fr=mat('#5c4a46',.5,.4,.1)
Y=3.3
# window hole x .75..2.55 z 1.05..2.2
x0,x1,z0,z1=.72,2.62,1.02,2.18
box(-3,x0,Y,Y+.12,0,2.8,wall);box(x1,3.6,Y,Y+.12,0,2.8,wall);box(x0,x1,Y,Y+.12,0,z0,wall);box(x0,x1,Y,Y+.12,z1,2.8,wall)
box(-3,3.6,-2,Y,-.1,0,floor); box(-3,3.6,-2,Y,2.6,2.7,mat('#cbb9aa',.9,.1,.05)); box(-3,-2.9,-2,Y,0,2.8,wall); box(3.3,3.4,-2,Y,0,2.8,wall); box(-3,3.3,Y-.02,Y,0,.09,dw)
for a,b,c,d in((x0-.05,x0+.03,z0-.05,z1+.05),(x1-.03,x1+.05,z0-.05,z1+.05),(x0+.031,x1-.031,z1-.03,z1+.049),((x0+x1)/2-.025,(x0+x1)/2+.025,z0+.001,z1-.031)): box(a,b,Y-.03,Y+.08,c,d,fr)
box(x0-.1,x1+.1,Y-.14,Y+.1,z0-.06,z0,dw)
# curtains
def curtain(a,b,col):
    n=90; v=[];f=[]
    for i in range(n+1):
        t=i/n; x=a+(b-a)*t; y=Y-.13+.035*math.sin(t*math.pi*2*6)+.01*math.sin(t*41)
        for z,k in((2.42,1),(1.5,.94),(.35,1.0)): v.append(((a+b)/2+(x-(a+b)/2)*k,y,z))
    for i in range(n):
        for k in(0,1): q=i*3+k; f.append((q,q+3,q+4,q+1))
    obj('cu',v,f,mat(col,.9,.1,.06,trans=.25),True)
curtain(x0-.3,x0+.08,'#9c94b4'); curtain(x1-.08,x1+.32,'#9c94b4'); tube([(x0-.35,Y-.13,2.44),(x1+.4,Y-.13,2.44)],.014,dw)
# bookshelf left
bx0,bx1=-2.9,-1.72
box(bx0,bx1,Y-.02,Y,0,1.95,dw)
for x in(bx0,bx1-.03): box(x,x+.03,Y-.34,Y,0,1.97,dw,.004)
COL=['#7f9fc8','#8ea6c4','#c9a25a','#b35f5f','#e3dac6','#6f8f7c','#4b5f86','#d8b9a0','#87698c','#efe8da']
def books(xa,xb,y0,y1,z,hmax):
    x=xa
    while x<xb-.03:
        w=R.uniform(.016,.042); h=hmax*R.uniform(.68,.97); m=mat(R.choice(COL),.7,.25,.08); 
        if R.random()<.05: x+=.05
        box(x,x+w-.001,y0+R.uniform(0,.02),y1,z,z+h,m,.003)
        if R.random()<.6: box(x+.002,x+w-.003,y0-.002,y0+.02,z+h*.72,z+h*.8,mat('#efe3c4',.7,.2,0))
        x+=w
for k,z in enumerate((.06,.42,.8,1.17,1.55)):
    box(bx0,bx1,Y-.33,Y,z,z+.022,dw,.003); books(bx0+.04,bx1-(.25 if k%2 else .05),Y-.27,Y-.04,z+.022,.3)
    if k%2: box(bx1-.24,bx1-.05,Y-.28,Y-.05,z+.022,z+.06,mat('#b35f5f',.7,.2,0),.003); box(bx1-.23,bx1-.06,Y-.28,Y-.05,z+.06,z+.1,mat('#5f7fa8',.7,.2,0),.003)
box(bx0-.02,bx1+.02,Y-.35,Y,1.95,1.975,dw,.004)
# desk
dx0,dx1,dy0,dz=-1.62,.62,2.45,.74
box(dx0,dx1,dy0,Y-.02,dz-.035,dz,wood,.006); 
for x in(dx0+.03,dx1-.07): box(x,x+.04,dy0+.03,Y-.05,0,dz-.035,dw,.004)
box(dx0+.07,dx1-.07,Y-.1,Y-.08,.3,dz-.03,dw); box(dx0+.07,dx0+.55,dy0+.03,Y-.1,.05,dz-.035,wood,.004)
for z in(.08,.3,.5): box(dx0+.09,dx0+.53,dy0+.015,dy0+.04,z,z+.19,wood,.006); tube([(dx0+.25,dy0,z+.12),(dx0+.37,dy0,z+.12)],.008,mat('#c9a765',.3,.5,0,metal=.7))
# lamp
lx,ly=-1.38,2.98
cyl(lx,ly,dz,dz+.025,.1,dark,.095); tube([(lx,ly,dz+.02),(lx-.08,ly,dz+.34)],.011,dark); sphere(lx-.08,ly,dz+.34,.022,dark); tube([(lx-.08,ly,dz+.34),(lx+.3,ly-.06,dz+.62)],.011,dark)
o=cyl(0,0,-.1,.07,.115,dark,.05); o.modifiers.new('s','SOLIDIFY').thickness=.004
me=o.data; 
import bmesh
bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if len(f.verts)>4 and f.calc_center_median().z<-.05],context='FACES_ONLY'); bm.to_mesh(me)
M=Matrix.Translation((lx+.34,ly-.08,dz+.57))@Matrix.Rotation(-.28,4,'Y'); o.matrix_basis=M
b=sphere(0,0,0,.035,mat('#fff0c8',emit=14)); b.matrix_basis=M@Matrix.Translation((0,0,-.05)); point(lx+.325,ly-.08,dz+.45,26,'#ffbe6e',.04)
# notebook, pens, books, laptop, mug candle
def openbook(cx,cy,z,s,rot):
    v=[];f=[];n=14;pg=mat('#fbf6ea',.8,.15,.03)
    for i in range(-n,n+1):
        t=i/n; h=.022*math.sin(min(1,abs(t)*1.0)*math.pi)**.8*.8+.006
        for y in(-.5,.5): v.append((t*.21*s,y*.29*s,z+h*s))
    for i in range(2*n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    o=obj('bk',v,f,pg,True); o.rotation_euler=(0,0,rot); o.location=(cx,cy,0); c=box(-.22*s,.22*s,-.15*s,.15*s,z,z+.006,mat('#3d5577',.6,.3,0)); M=Matrix.Translation((cx,cy,0))@Matrix.Rotation(rot,4,'Z'); c.matrix_basis=M@c.matrix_basis
    for i in range(7):
        for sd in(-1,1):
            q=box(sd*.1*s-.075*s,sd*.1*s+.075*s*(1 if i%3 else .5),.1*s-i*.03*s,.102*s-i*.03*s,z+.0265*s,z+.027*s,mat('#8d93a8',.9,0,0)); q.matrix_basis=M@q.matrix_basis
openbook(-.72,2.72,dz,1.15,.12)
pen=box(-.07,.07,-.004,.004,0,.008,mat('#2f3b58',.3,.5,0),.003); pen.location=(-.42,2.6,dz+.006); pen.rotation_euler=(0,0,.6)
cyl(-1.08,3.05,dz,dz+.11,.045,mat('#7f94b5',.5,.4,.05)); 
for i,c in enumerate(['#d7a02e','#c5596a','#5f8f74','#efe7d8','#3d5577']): a=i*1.3; tube([(-1.08+.02*math.cos(a),3.05+.02*math.sin(a),dz+.02),(-1.08+.05*math.cos(a),3.05+.05*math.sin(a),dz+.2)],.005,mat(c,.5,.3,0))
for i,(c,w) in enumerate((('#c46f74',.2),('#e3dac6',.19),('#5f7fa8',.17))): box(-.95,-.95+w,2.96,3.12,dz+i*.032,dz+i*.032+.03,mat(c,.7,.25,.05),.003)
lap=mat('#aab0ba',.35,.5,0,metal=.5); M=Matrix.Translation((-.12,2.86,dz))@Matrix.Rotation(.22,4,'Z')
def L(o): o.matrix_basis=M@o.matrix_basis
L(box(-.17,.17,-.12,.12,0,.014,lap,.004)); L(box(-.15,.15,-.03,.1,.014,.0155,mat('#4b5060',.6,.2,0))); 
T=Matrix.Translation((0,.12,.012))@Matrix.Rotation(-.25,4,'X')
for q in(box(-.17,.17,0,.008,0,.23,lap,.004),): q.matrix_basis=M@T@q.matrix_basis
sc=sky_img('scr',[(0,'#3f8fdd'),(.7,'#a9d5f2'),(1,'#f2c6cf')],amt=.5,seed=4,w=256,h=160); q=obj('scr',[(-.158,-.001,.012),(.158,-.001,.012),(.158,-.001,.218),(-.158,-.001,.218)],[(0,1,2,3)],None); uv=q.data.uv_layers.new(); [uv.data[i].__setattr__('uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])]
mm=bpy.data.materials.new('sc'); mm.use_nodes=True; N=mm.node_tree.nodes; N.clear(); e=N.new('ShaderNodeEmission'); e.inputs[1].default_value=.9; t=N.new('ShaderNodeTexImage'); t.image=sc; u=N.new('ShaderNodeOutputMaterial'); mm.node_tree.links.new(t.outputs[0],e.inputs[0]); mm.node_tree.links.new(e.outputs[0],u.inputs[0]); q.data.materials.append(mm); q.matrix_basis=M@T
cyl(.3,3.1,dz,dz+.075,.036,mat('#efe3cf',.5,.4,0)); 
# hanging plants
def vine(x,y,z,n,l,sd):
    R.seed(sd); pts=[]; vm=mat('#5f7a4c',.8,.1,0,idx=1)
    for i in range(n):
        a=R.uniform(0,6.28); P=[Vector((x,y,z))]; d=Vector((math.cos(a)*.05,math.sin(a)*.03,.03))
        for k in range(9): P.append(P[-1]+d); d=Vector((d.x*.72+R.gauss(0,.01),min(d.y,.01)*.6,d.z-.035 if d.z>-.075*l else d.z))
        tube(smoothpts(P,3),.003,vm,res=1); pts+=[p+Vector((R.gauss(0,.018),R.gauss(0,.015),R.gauss(0,.015))) for p in smoothpts(P,3)]
    pts=[p for p in pts if p[1]<Y-.02]; leaves(pts,.062,['#6f9a5a','#8fb36c','#56804c','#a5c07c'])
cyl(.3,Y-.14,2.06,2.2,.075,mat('#b9795a',.8,.2,.1),.095); box(-.15,.56,Y-.24,Y-.01,2.03,2.055,dw); vine(.3,Y-.15,2.2,26,1.9,1)
cyl(2.98,Y-.2,1.0,1.13,.06,mat('#d9cbb8',.7,.3,.05),.075); R.seed(3); vine(2.98,Y-.2,1.13,16,.5,5); box(2.72,3.3,Y-.4,Y-.02,.5,1.0,dw,.005)
# frames
for a,b,c,d,s in((-1.35,-.93,1.75,2.1,11),(-.62,-.34,1.5,1.86,12)):
    box(a,b,Y-.025,Y,c,d,dw,.004); im=sky_img('p%d'%s,[(0,'#6db4ee'),(.55,'#d5ecf8'),(.6,'#8fb6c9'),(1,'#a5c69a')] if s==11 else [(0,'#a9cdea'),(.6,'#f3d6de'),(1,'#e7a9bd')],amt=.35,seed=s,w=200,h=160); backdrop(im,(a+b)/2,Y-.028,(c+d)/2,(b-a)*.86,.4,h=(d-c)*.84)
# chair + backpack
cx,cy=.28,2.0; cm=mat('#4d5470',.85,.15,.12,6); 
o=box(cx-.23,cx+.23,cy-.2,cy+.24,.42,.5,cm,.035)
v=[];f=[];n=12
for i in range(n+1):
    a=(i/n-.5)*1.1
    for z,k in((.56,.9),(.75,1),(.95,.92)): v.append((cx+.27*k*math.sin(a)/.52*.5*1.7,cy-.24+.09*(1-math.cos(a))*3,z))
for i in range(n):
    for k in(0,1): q=i*3+k; f.append((q,q+3,q+4,q+1))
o=obj('cb',v,f,cm,True); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; s=o.modifiers.new('b','BEVEL'); s.width=.02; s.segments=3
tube([(cx,cy-.22,.48),(cx,cy-.26,.7)],.022,dark); tube([(cx,cy,.1),(cx,cy,.43)],.025,dark)
for i in range(5): a=i*1.2566+.3; tube([(cx,cy,.1),(cx+.27*math.cos(a),cy+.27*math.sin(a),.055)],.018,dark); sphere(cx+.27*math.cos(a),cy+.27*math.sin(a),.03,.03,dark)
# bed
bd0,bd1=1.15,3.15; by0,by1=1.75,2.95
box(bd0,bd1,by0,by1,.12,.32,dw,.01); box(bd1-.03,bd1+.05,by0-.02,by1+.02,0,.98,dw,.02); box(bd0,bd1-.03,by0+.02,by1-.02,.32,.5,mat('#eee6e0',.9,.1,.05),.05)
def plaid():
    w=256; a=np.ones((w,w,4),np.float32); base=np.array(rgb('#50649a')[:3]); im=np.ones((w,w,3))*base
    for ax in(0,1):
        for p,t,c,al in((32,44,'#26335f',.5),(140,30,'#a9b9dc',.38),(214,7,'#f0eef2',.6),(98,5,'#f0eef2',.5)):
            s=[slice(None)]*2; s[ax]=slice(p,p+t); im[tuple(s)]=im[tuple(s)]*(1-al)+np.array(rgb(c)[:3])*al
    a[...,:3]=im; i=bpy.data.images.new('pl',w,w,float_buffer=True); i.colorspace_settings.name='Linear Rec.709'; i.pixels.foreach_set(a.ravel()); i.pack()
    m=bpy.data.materials.new('pl'); m.use_nodes=True; N=m.node_tree.nodes; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); t=N.new('ShaderNodeTexImage'); t.image=i; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1; return m
nx,ny=90,70; v=[];f=[];uvs=[]; from mathutils import noise
qx0,qx1=bd0-.04,bd1-.55
for i in range(nx+1):
    for j in range(ny+1):
        u=i/nx; w=j/ny; x=qx0+(qx1-qx0)*u; s=w*1.75  # arc length from front bottom
        drop=.42
        if s<drop: y=by0-.05-.015*math.sin(x*16+1)*(1-s/drop)-.02*(1-s/drop); z=.16+s
        else: y=by0-.05+(s-drop); z=.58
        y=min(y,by1)
        r=.06
        if s<drop+r and s>drop-r: t=(s-drop+r)/(2*r); z-= .035*(1-abs(2*t-1)); 
        zz=.03*noise.noise((x*3.2,y*3.2,1))+.014*noise.noise((x*8,y*8,3)); z+=zz+(.05 if u>.94 else 0); 
        if u<.05: z-=.10*(1-u/.05)**2
        v.append((x,y,z)); uvs.append((x*2.1,s*2.1))
for i in range(nx):
    for j in range(ny): q=i*(ny+1)+j; f.append((q,q+ny+1,q+ny+2,q+1))
o=obj('quilt',v,f,plaid(),True); ul=o.data.uv_layers.new()
for p in o.data.polygons:
    for li,vi in zip(p.loop_indices,p.vertices): ul.data[li].uv=uvs[vi]
for (x,y,z,c,rz_,ry) in((2.84,2.25,.68,'#efe8e6',.1,-.35),(2.88,2.72,.7,'#c9cfe4',-.1,-.5)):
    o=sphere(0,0,0,1,mat(c,.95,.1,.05)); 
    for vv in o.data.vertices:
        p=vv.co; sx=abs(p.x)**.55*math.copysign(1,p.x); sy=abs(p.y)**.55*math.copysign(1,p.y); vv.co=Vector((sx*.2,sy*.3,p.z*.085+.012*noise.noise(p*3)))
    o.location=(x,y,z); o.rotation_euler=(0,ry,rz_)
# own plain grey bag by the chair (protagonist, not Ren's mustard one)
gb=mat('#8f97ac',.85,.2,.12,8,bump=.1); o=box(.78,1.06,1.62,1.82,.01,.44,gb,.08); box(.82,1.02,1.55,1.68,.04,.24,mat('#7d859c',.85,.2,.1,8),.04); tube(smoothpts([(.86,1.74,.43),(.88,1.74,.5),(.96,1.74,.5),(.98,1.74,.43)],5),.011,mat('#5f6782',.8,.2,0))
# rug
box(.55,2.9,.7,1.6,0,.012,mat('#b9aebb',.98,.05,.15,20),.004)
# outside dusk
sk=sky_img('d',[(0,'#333a78'),(.35,'#5d5a9a'),(.6,'#a86f9f'),(.8,'#ee9a86'),(1,'#ffc08a')],cloud='#e79aa5',shade='#7d6297',amt=.48,seed=9,scale=4,ax=3.2)
backdrop(sk,16,60,11,100,.8)
school(13.5,42,-4.4,.5,math.radians(-8),lit=1)
for i in range(70):
    x=R.uniform(2,40); y=R.uniform(34,56); h=R.uniform(1.5,5)-4; w=R.uniform(.9,2); box(x-w,x+w,y,y+2,-6,h,mat(R.choice(['#4a4a78','#3d4070','#5a527f']),.9,0,.05)); 
    for k in range(5):
        if R.random()<.7: a=x+R.uniform(-w*.8,w*.7); z=R.uniform(-3.6,max(-3.4,h-.4)); 
        if z<h-.3: box(a,a+.22,y-.03,y,z,z+.3,mat(R.choice(['#ffdf9a','#ffc873','#ffe9c0']),emit=1.5))
for k in range(10): leaves(bush((R.uniform(4,24),R.uniform(24,31),-3.9),1.9,500),.2,['#3f5a5c','#4f6e62','#34506a'])
tree((2.1,8.6,-2.6),6.2,(.1,0),2.6,1.1,.07,.16,seed=77,pf=lambda p:p[1]>Y+.6,cols=['#f2cfe0','#e5b2cf','#cf94b9','#b57aa6'])
world('#6f6fb0',.8); area((x0+x1)/2,Y-.2,1.6,1.8,1.1,30,'#b79ad8',(math.radians(-90),0,0)); area(.3,.2,2.5,3,2,30,'#e8a987'); area(2.2,1.6,2.45,1.6,1.4,16,'#b6a6e0')
camera((.18,-1.75,1.32),.78,.51,.42)
render('room',W,S)
