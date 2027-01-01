from lib import *
W=int(sys.argv[1]);S=int(sys.argv[2]); reset(41)
for i in range(6):
    o=box(-1.3,1.3,-.6+i*.22,-.6+i*.2195+.2165,-.03,0,mat(['#8a5d3c','#936443','#825536','#8f6140','#875a3b','#946746'][i],.42,.35,.5,1.3,stretch=(.9,14,9),bump=.25,coat=.12),.0015)
# vase with cherry sprigs, upper left
gm=bpy.data.materials.new('glass'); gm.use_nodes=True; b=next(n for n in gm.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Transmission Weight'].default_value=1; b.inputs['Roughness'].default_value=.02; b.inputs['IOR'].default_value=1.25; b.inputs['Base Color'].default_value=(.96,.99,1,1)
vx,vy=-.60,.33
o=cyl(vx,vy,.001,.15,.05,gm,.056,48); o.modifiers.new('s','SOLIDIFY').thickness=.004; o.data.shade_smooth()
bm=mat(*BARK,idx=2); pts=[]
for k in range(7):
    a=R.uniform(0,6.28); P=[Vector((vx,vy,.02))]; d=Vector((math.cos(a)*.012,math.sin(a)*.012,.05))
    for i in range(6): P.append(P[-1]+d); d=d+Vector((math.cos(a)*.006+R.gauss(0,.003),math.sin(a)*.006+R.gauss(0,.003),-.003))
    tube(smoothpts(P,4),.0035,bm,.001); pts+=[p+Vector((R.gauss(0,.014),R.gauss(0,.014),R.gauss(0,.012))) for p in P[3:] for _ in range(6)]
blossoms(pts,.036)
# tree shadow casters out of frame
q=[]; 
for c in((-.62,.1,1.2),(-.35,.42,1.3),(-.75,.5,1.25),(-.1,.55,1.3),(-.55,-.25,1.3)): q+=blob((c[0]-.55,c[1]+.75,c[2]-.2),.2,150)
leaves(q,.065)
for k in range(5): tube(smoothpts([(-1.7+k*.1,1.0+k*.13,1.05),(-1.2,1.1+k*.06,1.1),(-.6-k*.05,1.2-k*.08,1.15)],6),.008,bm)
petals(11,(-.72,.72),(-.36,.4),.004,.034)
area(-.4,-.3,1.2,.02,.02,0.01,'#ffffff')
world('#b9c6e6',.75); sun(-38,42,5.2,'#ffdba6',.9)
c=camera((0,0,1.5),1.0,.5,.5); c.rotation_euler=(0,0,0)
render('desk',W,S)
