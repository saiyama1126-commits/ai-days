from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(5)
X,Rr,H,Z=-3.0,4.4,2.95,8.2
wall=mat('#efe6d8',.85,.2,.05,1.2); fr=mat('#a3a19e',.4,.5,.05); sill=mat('#e0d8cc',.6,.3,.05); floor=mat('#c79f76',.25,.45,.18,1.6,stretch=(5,.5,1),coat=.25); ceil=mat('#dcd6cd',.9,.1,.04); wood=mat('#d6a871',.32,.45,.2,2.2,stretch=(.5,6,6),coat=.3); dwood=mat('#8d6342',.5,.35,.2,3); metal=mat('#9aa3ad',.3,.6,0,metal=.6); base=mat('#8b7362',.6,.3,.1)
box(X-.3,Rr,-3,Z,-.1,0,floor); box(X-.3,Rr,-3,Z,H,H+.1,ceil)
for i in range(40): box(X+i*.19,X+.004+i*.19,-3,Z,0,.001,mat('#9a7350',.5,.2,0))
SILL,TOP=.88,2.62
box(X-.2,X,-3,Z,0,SILL,wall); box(X-.2,X,-3,Z,TOP,H,wall); box(X,X+.02,-3,Z,0,.1,base); box(X-.22,X+.1,-3,Z,SILL-.03,SILL+.03,sill,.008)
y=-2.0;pitch,ww=2.5,2.14
while y<Z-.5:
    box(X-.2,X+.04,y+ww,y+pitch,0,H,wall); g=X-.1
    for q in(0,ww/2-.03,ww-.05): box(g-.03,g+.03,y+q,y+q+.05,SILL,TOP,fr)
    for zz in(SILL+.02,2.02,TOP-.05): box(g-.036,g+.036,y,y+ww,zz,zz+.05,fr)
    # curtain bundle
    for k in range(6): cyl(X+.13+.03*(k%2),y+ww+.05+k*.055,.78,2.7,.035,mat('#efe9df',.9,.1,.05,trans=.3),.03,seg=12)
    y+=pitch
box(X-.3,Rr,Z,Z+.1,0,H,wall); box(Rr,Rr+.1,-3,Z,0,H,wall); box(X,Rr,Z-.02,Z,0,.1,base)
# blackboard
box(-1.35,3.35,Z-.06,Z,.86,2.3,dwood); box(-1.28,3.28,Z-.07,Z-.03,.93,2.23,mat('#2f5d50',.85,.15,.18,1.4)); box(-1.3,3.3,Z-.18,Z-.03,.83,.87,wood)
chalk=mat('#dfe8e0',.95,0,0)
def scr(x,z,n,s=.05):
    for k in range(n): 
        p=[(x+k*s*1.3+R.uniform(0,s),Z-.075,z+R.uniform(-s/2,s/2)) for _ in range(4)]; tube(p,.0035,chalk,res=1)
scr(-1.0,2.0,9,.07);scr(-1.0,1.84,14);scr(-1.0,1.72,11);scr(2.7,2.05,6);scr(2.7,1.93,5)
for k in range(4): box(.2+k*.16,.3+k*.16,Z-.15,Z-.09,.87,.89,mat(['#fff','#ffffff','#f2c4cf','#f3e3a0'][k] if k else '#fdfdfd',.9,0,0))
box(-2.5,-1.7,Z-.03,Z,1.1,2.1,mat('#c9a878',.9,.1,.1)); 
for a,b,c in((-2.42,1.55,'#fbf7ea'),(-2.08,1.5,'#f6dbe2'),(-2.4,1.15,'#dce8f2'),(-2.05,1.18,'#fbf7ea')): box(a,a+.28,Z-.04,Z,b,b+.34,mat(c,.9,.1,0))
cyl(1.0,Z-.05,2.5,2.5,.01,fr)
o=cyl(0,0,0,.05,.16,mat('#f7f5f0',.5,.3,0)); o.rotation_euler=(math.pi/2,0,0); o.location=(1.0,Z,2.63)
box(.98,1.02,Z-.07,Z-.05,2.63,2.74,mat('#333a48',.6,.2,0)); box(1.0,1.09,Z-.07,Z-.05,2.62,2.645,mat('#333a48',.6,.2,0))
# speaker, teacher desk, platform
box(-2.2,4.2,Z-1.3,Z,0,.14,dwood,.01); box(.35,1.65,Z-1.1,Z-.55,.14,1.0,wood,.01); box(.28,1.72,Z-1.16,Z-.5,1.0,1.05,dwood,.01)
for y in(.5,3.2,5.9):
    for x in(-1.2,2.0): box(x-.1,x+1.3,y,y+.3,H-.07,H,mat('#f3f1ea',.6,.2,0)); box(x-.06,x+1.26,y+.05,y+.25,H-.08,H-.069,mat('#fffaf0',emit=1.3))
def desk(x,y,a):
    obs=[box(-.33,.33,-.21,.21,.68,.715,wood,.008),box(-.3,.3,-.19,.17,.55,.67,mat('#8f989f',.45,.5,.05,metal=.4),.01)]
    for s in(-1,1):
        obs+=[tube(smoothpts([(s*.3,.17,.67),(s*.3,.17,.03),(s*.3,.15,.015),(s*.3,-.17,.015),(s*.3,-.19,.03),(s*.3,-.17,.67)],3),.013,metal)]
    c=-.52
    obs+=[box(-.2,.2,c-.18,c+.2,.42,.445,wood,.012),box(-.19,.19,c-.235,c-.215,.62,.83,wood,.02)]
    for s in(-1,1): obs+=[tube(smoothpts([(s*.185,c-.225,.83),(s*.185,c-.2,.42),(s*.19,c-.22,.015),(s*.19,c+.2,.015),(s*.19,c+.18,.41),(s*.19,c-.18,.41)],4),.011,metal)]
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z')
    for o in obs: o.matrix_world=M@o.matrix_basis
    return M
bag=0
for r,y in enumerate((1.55,2.85,4.1,5.3)):
    for c,x in enumerate((-2.3,-1.2,-.1,1.0,2.1,3.2)):
        M=desk(x+R.uniform(-.03,.03),y+R.uniform(-.04,.04),R.uniform(-.05,.05))
        if R.random()<.3: 
            b=box(-.15,.05,-.1,.13,.716,.74,mat(R.choice(['#e8dcc4','#7f95b8','#c9808c']),.7,.2,0),.004); b.matrix_world=M@b.matrix_basis
# mustard backpack on the near left chair
bp=mat('#dba32c',.8,.2,.15,8,bump=.15)
bx=box(-2.44,-2.12,.72,.92,.42,.84,bp,.08); bx=box(-2.4,-2.16,.64,.76,.46,.64,mat('#cf9724',.8,.2,.15,8),.04)
# outside
world('#b4d2f4',1.0); sun(-50,30,7.5,'#ffdfae',.5)
for x in(-1.5,1.5): 
  for y in(1,4.5): area(x,y,2.85,2.6,3,26,'#fff0dc')
area(X+.2,3,1.8,1.6,10,130,'#e6ecfa',(0,math.radians(-90),0))
sk=sky_img('s',[(0,'#5aa4e6'),(.45,'#8cc6f1'),(.8,'#d5ecf8'),(1,'#eef6f6')],amt=.45,seed=8)
backdrop(sk,-60,24,12,150,1.0,math.radians(58))
if __name__=='__main__':
    school(-25,36,-6,.72,math.radians(28))
    for k,(x,y) in enumerate([(-6.8,1.4),(-8.4,14.5),(-7.5,-3)]): tree((x,y,-3.6),8.4 if k!=1 else 6.6,(0,0),4.0,1.15,.07,.2,seed=40+k,pf=lambda p:p[0]<X-.8)
    R.seed(4); leaves(sum([bush((-8+R.uniform(-1,1),y,-.9),1.5,900) for y in range(0,26,3)],[]),.13)
    petals(24,(X+.1,-.5),(.5,5),.004,.03)
    camera((.55,-1.75,1.5),.58,.56,.42,yaw=-12)
    render('classroom',W,S)
