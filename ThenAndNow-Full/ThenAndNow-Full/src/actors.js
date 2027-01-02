import * as T from 'three'
export const V=(...a)=>new T.Vector3(...a), L=T.MathUtils.lerp,S=T.MathUtils.smoothstep
const sphere=new T.SphereGeometry(1,24,16),materials=new Map()
export function mesh(p,g,c,x=0,y=0,z=0){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:0.73}))
 let m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);p.add(m);m.castShadow=true;return m
}
function oval(p,c,x,y,z,w,h,d){const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m}
function group(parent,x=0,y=0,z=0){const p=new T.Group();p.position.set(x,y,z);parent.add(p);return p}
function shaft(o,a,b){
 const v=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=v.length()
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
}
function limb(p,c,r,r2){return mesh(p,new T.CylinderGeometry(r2,r,1,16),c)}
function joint(a,b,lenA,lenB,pole){
 const axis=b.clone().sub(a),d=axis.length();axis.normalize()
 const x=(lenA**2-lenB**2+d*d)/(2*d)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 return a.clone().addScaledVector(axis,x).addScaledVector(pole,Math.sqrt(Math.max(0,lenA**2-x*x)))
}
export function actor(scene,f){
 // Camera looks towards -Z. Swathine is on screen left.
 const root=group(scene),body=group(root),k=f?.93:1,side=f?-1:1
 const cloth=f?0xa44331:0x182944,skin=f?0xc17a51:0x955437,hair=0x19131a,trouser=f?0x652835:0x111d32
 const head=group(body,0,1.65*k,0)
 oval(head,skin,0,0,0,.093,.127,.1)
 oval(body,skin,0,1.49*k,0,.064,.132,.065)
 for(let s of [-1,1]){
  oval(head,skin,s*.092,-.01,0,.014,.03,.018)
  if(f){mesh(head,new T.TorusGeometry(.017,.003,8,18),0xffbb4e,s*.1,-.045,0);mesh(head,new T.TorusGeometry(.031,.002,6,24),0x55321e,s*.038,.006,-.094);oval(head,0x493129,s*.086,.013,-.047,.003,.003,.063)}
 }
 oval(head,hair,0,.04,.025,.111,.112,.106)
 for(let i=0;i<20;i++){
 const a=i*2.4
 oval(head,hair,Math.sin(a)*.073,.092+.018*Math.cos(i*6),.014+Math.cos(a)*.063,.044,.046,.046)
 }
 if(f)for(let i=-9;i<=9;i++){
 const h=.42-.095*Math.abs(i/9)+.023*Math.sin(i*2)
 const line=new T.CatmullRomCurve3([V(i*.009,.065,.056),V(i*.011,-.065,.103),V(i*.013,-.19,.16),V(i*.013+.021,-h,.15),V(i*.012+.024,-h-.07,.147)])
 mesh(head,new T.TubeGeometry(line,14,.019,8),i%4?hair:0x261820)
 }
 const profile=(f?[[.24,.48],[.20,.75],[.168,.94],[.13,1.11],[.16,1.31],[.18,1.39],[.12,1.44],[.062,1.46]]:[[.181,.82],[.175,.95],[.153,1.08],[.19,1.29],[.213,1.4],[.15,1.45],[.065,1.47]]).map(([x,y])=>new T.Vector2(x,y*k))
 mesh(body,new T.LatheGeometry(profile,48),cloth).scale.z=.68
 for(const [h,r] of (f?[[.49,.237],[.52,.23]]:[[1.47,.07],[1.49,.066]]))mesh(body,new T.CylinderGeometry(r,r+.004,.014,40),f?0xdd914c:0xfef2d9,0,h*k).scale.z=f?.69:1
 const parts=[-1,1].map(s=>{
 const hand=group(root),inner=s===-side
 oval(hand,skin,0,-.022,0,.024,.05,.038)
 const digits=[]
 for(let j=0;j<4;j++)digits.push(oval(hand,skin,0,-.076,(j-1.5)*.016,.009,.038-Math.abs(j-1)*.003,.009))
 oval(hand,skin,.014*s,-.04,-.034,.013,.033,.014).rotation.z=.45*s
 const band=mesh(hand,new T.TorusGeometry(.036,f?.0035:.008,8,32),f?0xf3d9b5:0x211d1f,0,.034,0);band.rotation.x=Math.PI/2
 const shoe=oval(root,0x21171b,0,0,0,.057,.05,.126)
 return {s,hand,inner,digits,shoe,upper:limb(root,cloth,.067,.052),elbow:oval(root,cloth,0,0,0,.053,.057,.053),lower:limb(root,f?skin:cloth,.049,.031),cuff:limb(root,f?skin:0xfff5dd,.031,.03),thigh:limb(root,trouser,.087,.065),shin:limb(root,trouser,.065,.056),knee:oval(root,trouser,0,0,0,.065,.066,.065)}
 })
 return function(t,distance,reach,walk){
 const phase=distance/.59,bob=.019*Math.sin(Math.PI*phase)**2*walk+.003*Math.sin(t*2+side)
 root.position.set(side*.355,0,3.9-distance)
 body.position.y=bob
 head.rotation.y=(f?-.2:.46)*S(t,11,14)*(1-S(t,16,19))+.07*Math.sin(t)
 head.rotation.x=-.17*S(t,11,13)*(1-S(t,14,16))
 for(const o of parts){
 const {s,inner,hand}=o, cycle=((phase+(s<0?1:0))%2)
 const swing=cycle>1, u=cycle-1
 const stride=(swing?.295+.59*u-1.18*S(u,0,1):.295-.59*cycle)*walk
 const foot=V(.095*s,.083+(swing?.108*Math.sin(Math.PI*u)**2*walk:0),stride)
 const hip=V(.085*s,.925*k+bob,0),knee=joint(hip,foot,.438*k,.435*k,V(.08*s,0,-1))
 shaft(o.thigh,hip,knee);shaft(o.shin,knee,foot);o.knee.position.copy(knee);o.shoe.position.copy(foot).add(V(0,-.034,-.04))
 const a=V(s*.165*k,1.378*k+bob,0),h=V(.246*s,.795*k+bob,-.041-stride*.48)
 const take=inner?reach:0
 h.lerp(V(-side*.332,.869+.019*Math.sin(t*2)*walk+(f?.012:0),.014*side-.052),take)
 const elbow=joint(a,h,.332*k,.312*k,V(s*.32,0,1))
 shaft(o.upper,a,elbow);shaft(o.lower,elbow,h);shaft(o.cuff,h.clone().lerp(elbow,.09),h)
 o.elbow.position.copy(elbow);hand.position.copy(h);hand.rotation.z=s*.16*take
 for(const finger of o.digits){finger.rotation.z=s*.35*take;finger.position.x=s*.009*take}
 }
 }
}
