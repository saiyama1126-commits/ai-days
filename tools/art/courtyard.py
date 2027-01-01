from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]);late=sys.argv[3]=='late'; reset(21)
wd=mat('#dcc3a0',.85,.2,.22,2.2,stretch=(.3,1,5)); wd2=mat('#cdb08a',.85,.2,.22,2.2,stretch=(.3,1,5)); trim=mat('#f4ead8',.6,.3,.06); roof=mat('#5f5f78',.6,.35,.25,2); dwood=mat('#7d5238',.5,.4,.25,3,stretch=(4,4,.4)); stone=mat('#cfc4b6',.9,.1,.2,2)
Y=17
def wall(x0,x1,z0,z1):
    box(x0,x1,Y,Y+.3,z0,z1,wd)
# clapboard siding in strips, leaving windows; build as boards behind windows boxes
for i in range(36):
    z=.5+i*.2; box(-12.5,12.5,Y-.035,Y+.3,z,z+.192,wd if i%3 else wd2,rot=(-.14,0,0))
box(-12.7,12.7,Y-.12,Y+.3,0,.55,stone); box(-12.7,12.7,Y-.1,Y+.1,3.95,4.12,trim); box(-12.8,12.8,Y-.2,Y+.1,7.55,7.8,trim)
for x in(-12.5,-4.2,4.2,12.5): box(x-.13,x+.13,Y-.13,Y+.1,.5,7.6,trim)
obj('roof',[(-13.3,Y-.8,7.7),(13.3,Y-.8,7.7),(11.3,Y+4,10.6),(-11.3,Y+4,10.6)],[(0,1,2,3)],roof)
for i in range(1,16): 
    t=i/16; box(-13.3+2*t,13.3-2*t,Y-.84+4.8*t,Y-.78+4.8*t,7.71+2.9*t,7.76+2.9*t,mat('#4a4a62',.6,.3,.1))
# gable with round window
obj('gb',[(-2.1,Y-.5,7.6),(2.1,Y-.5,7.6),(2.1,Y-.5,9.1),(0,Y-.5,10.7),(-2.1,Y-.5,9.1),(-2.1,Y+4,7.6),(2.1,Y+4,7.6),(2.1,Y+4,9.1),(0,Y+4,10.7),(-2.1,Y+4,9.1)],[(0,1,2,3,4),(1,6,7,2),(5,0,4,9)],wd)
obj('gr',[(-2.6,Y-.85,8.8),(0,Y-.85,10.95),(0,Y+4,10.95),(-2.6,Y+4,8.8),(2.6,Y-.85,8.8),(2.6,Y+4,8.8)],[(0,1,2,3),(1,4,5,2)],roof).modifiers.new('s','SOLIDIFY').thickness=.14
def disc(x,y,z,r,d,m):
    c=cyl(0,0,0,d,r,m); c.matrix_basis=Matrix.Translation((x,y,z))@Matrix.Rotation(math.pi/2,4,'X'); return c
disc(0,Y-.5,9.1,.72,.1,trim); disc(0,Y-.5,9.1,.6,.13,mat('#fdfaf2',.5,.3,0)); 
nk=mat('#3f3a4a',.5,.3,0)
def hand(a,l,w):
    a=math.radians(a); d=(math.sin(a),math.cos(a)); n=(d[1],-d[0]); y=Y-.66; quad(*[(d[0]*u+n[0]*v,y,9.1+d[1]*u+n[1]*v) for u,v in((-.06,-w),(l,-w*.5),(l,w*.5),(-.06,w))],nk)
hand(36 if late else 0,.48,.03); hand(153 if late else 150,.32,.045)
# windows
def grad(name,cols):
    im=bpy.data.images.new(name,64,64,float_buffer=True); im.colorspace_settings.name='Linear Rec.709'; a=np.ones((64,64,4),np.float32); yy,xx=np.mgrid[0:64,0:64]/63; t=(xx*.55+yy*.45)
    xs=np.linspace(0,1,len(cols)); C=np.array([rgb(c)[:3] for c in cols]); 
    for k in range(3): a[...,k]=np.interp(t,xs,C[:,k])
    im.pixels.foreach_set(a.ravel()); im.pack(); m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; N.clear(); e=N.new('ShaderNodeEmission'); tx=N.new('ShaderNodeTexImage'); tx.image=im; u=N.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(tx.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],u.inputs[0]); return m,e
if late: side,e1=grad('w1',['#55627f','#8b99b5','#5f6c8c','#a2a7bd']); main,e2=grad('w2',['#5a6685','#97a3bf','#69769a','#b3aec0'])
else: side,e1=grad('w1',['#b0793f','#ffcf7a','#d9964c','#ffd98f']); main,e2=grad('w2',['#ff9a2e','#ffd27a','#ffb648','#ffe9b8']); e2.inputs[1].default_value=1.45; e1.inputs[1].default_value=.9
def win(x0,x1,z0,z1,nx,nz,m):
    o=obj('g',[(x0,Y-.06,z0),(x1,Y-.06,z0),(x1,Y-.06,z1),(x0,Y-.06,z1)],[(0,1,2,3)],m); uv=o.data.uv_layers.new()
    for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=u
    for a,b in((x0-.12,x0),(x1,x1+.12)): box(a,b,Y-.2,Y,z0-.1,z1+.12,trim)
    box(x0-.18,x1+.18,Y-.24,Y,z1,z1+.15,trim); box(x0-.22,x1+.22,Y-.34,Y,z0-.14,z0,trim)
    for i in range(1,nx): x=x0+(x1-x0)*i/nx; w=.045 if i%2==0 or nx<3 else .025; box(x-w,x+w,Y-.14,Y-.05,z0,z1,trim)
    for i in range(1,nz): z=z0+(z1-z0)*i/nz; box(x0,x1,Y-.13,Y-.05,z-.025,z+.025,trim)
for x in(-11,-8.7,-6.4,6.4,8.7,11):
    for z in(1.3,4.75): win(x-.72,x+.72,z,z+2.1,2,3,side)
win(-3.3,3.3,4.55,7.15,8,3,main)
# entrance
box(-1.5,1.5,Y-.1,Y+.05,0.45,3.0,trim)
for s in(-1,1):
    a,b=sorted((s*.04,s*1.3)); box(a,b,Y-.16,Y,.45,2.85,dwood); q,r_=sorted((s*.25,s*1.08)); o=obj('g',[(q,Y-.17,1.6),(r_,Y-.17,1.6),(r_,Y-.17,2.6),(q,Y-.17,2.6)],[(0,1,2,3)],side); uv=o.data.uv_layers.new(); [uv.data[i].__setattr__('uv',u) for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)])]
    box((q+r_)/2-.02,(q+r_)/2+.02,Y-.2,Y-.16,1.6,2.6,dwood); box(q,r_,Y-.2,Y-.16,2.08,2.12,dwood); sphere(s*.14,Y-.2,1.45,.04,mat('#d9b25a',.3,.6,0,metal=.8)); box(q,r_,Y-.18,Y-.15,.7,1.35,mat('#8d6043',.5,.4,.2,3))
    cyl(s*2.0,Y-1.6,.3,3.2,.11,trim)
obj('pr',[(-2.6,Y-2,3.2),(2.6,Y-2,3.2),(0,Y-2,4.15),(-2.6,Y,3.2),(2.6,Y,3.2),(0,Y,4.15)],[(0,1,2)],trim); obj('pr2',[(-2.75,Y-2.1,3.18),(0,Y-2.1,4.25),(0,Y,4.25),(-2.75,Y,3.18),(2.75,Y-2.1,3.18),(2.75,Y,3.18)],[(0,1,2,3),(1,4,5,2)],roof).modifiers.new('s','SOLIDIFY').thickness=.1
for i in range(3): box(-2.4+i*.15,2.4-i*.15,Y-2.5+i*.35,Y,0,.15*(i+1),stone,.01)
# ground
grass=mat('#8fae62',.95,.1,.35,1.2); quad((-40,-5,0),(40,-5,0),(40,Y,0),(-40,Y,0),grass); quad((-1.9,-5,.012),(1.9,-5,.012),(1.9,Y-2.4,.012),(-1.9,Y-2.4,.012),mat('#d9cbbd',.92,.1,.22,1.6))
for s in(-1,1): 
    for i in range(36): y=-4+i*.52; box(s*2.0-.1,s*2.0+.1,y,y+.49,0,.07,stone,.015)
# grass blades
bl=lambda c:obj('bl',[(-.1,0,0),(.1,0,0),(.03,.03,1),(-.02,.03,1)],[(0,1,2,3)],mat(c,.8,.1,0,idx=1,trans=.4))
for c in(['#8fb45e','#a9c86e','#739a50']):
    v=[];f=[]
    pts=[(R.choice((-1,1))*R.uniform(2.15,12),R.uniform(0,1)**1.6*16,0) for _ in range(9000)]
    b=bl(c); v=[];f=[]
    for p in pts:
        s=R.uniform(.06,.17); a=R.uniform(0,6.28); e=Euler((R.gauss(0,.3),R.gauss(0,.3),a)).to_matrix(); i=len(v); v+=[Vector(p)+e@Vector(q)*s for q in((-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0))]; f.append((i,i+1,i+2,i+3))
    o=obj('in',v,f,None); o.instance_type='FACES'; o.use_instance_faces_scale=True; o.show_instancer_for_render=False; b.parent=o
for x in [q*.95 for q in range(-13,14)]:
    if abs(x)>2.7: leaves(bush((x,Y-.75,.5),.62,650),.075,['#5f8a4c','#7ba357','#4e7547'])
tree((-5.9,6.2,0),6.6,(.12,0),3.9,1.5,.06,.25,seed=5); tree((5.9,6.6,0),6.8,(-.14,0),3.9,1.5,.06,.25,seed=9); tree((-14,14,0),7.5,(0,0),4,.8,.09,.25,seed=7); tree((14,14,0),7.5,(0,0),4,.8,.09,.25,seed=8)
# bench
for z,y in((.45,8.3),(.45,8.45),(.45,8.6),(.7,8.72),(.84,8.76)): box(3.1,4.7,y,y+.11,z,z+.035,mat('#b98757',.5,.3,.2,3,stretch=(.4,4,4)))
for x in(3.3,4.45): box(x,x+.05,8.3,8.75,0,.45,mat('#4c5260',.5,.4,0)); box(x,x+.05,8.74,8.8,.3,.9,mat('#4c5260',.5,.4,0))
petals(900,(-7,7),(0,14),.03,.04)
for c in PINK[:3]: scatter(petal_mesh(mat(c,.8,.1,0,idx=1,trans=.4),True),[(R.uniform(-5,5),R.uniform(3,10),R.uniform(.5,5)) for _ in range(26)],.035,.06)
if late:
    world('#9fa9d8',.95); sun(-118,9,.9,'#ffb7a0',4); sk=sky_img('s',[(0,'#6f86c4'),(.45,'#b3a8cf'),(.75,'#f0bdb4'),(1,'#f8d3b8')],cloud='#f7d3cc',shade='#9a93bd',amt=.5,seed=30,scale=4,ax=2.6)
else:
    world('#c9cfe6',.75); sun(-142,24,5.4,'#ffbf72',.8); sk=sky_img('s',[(0,'#78aee0'),(.4,'#b9d4e6'),(.7,'#fbe0b0'),(1,'#ffcb86')],cloud='#fff3dc',shade='#e9b98f',amt=.5,seed=30,scale=4,ax=2.6)
    for x in(-2,0,2): area(x,Y-.5,5.6,2,2,60,'#ffc14d',(math.radians(-90),0,0))
backdrop(sk,0,300,95,560,1.0)
camera((0,-3.6,1.6),.83,.5,.71)
render('courtyard_'+('late' if late else 'gold'),W,S)
