import {raster} from "./raster.js"
import * as T from 'three'
import {actor,V,S,L,mesh} from './actors.js'
const $=q=>document.querySelector(q)
const world=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.025,100)
let r
try{const canvas=document.createElement("canvas"),context=canvas.getContext("webgl2",{alpha:true,antialias:true});r=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):raster()}catch(e){
 r=raster()}
$('main').append(r.domElement)
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight}
resize();window.onresize=resize
world.add(new T.HemisphereLight(0xfff3e3,0xf3b192,1.65))
const sun=new T.DirectionalLight(0xffda97,4)
sun.position.set(-4,4,-6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:30});sun.shadow.normalBias=.012
world.add(sun);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const floor=new T.Mesh(new T.PlaneGeometry(45,35),new T.ShadowMaterial({opacity:.46}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;world.add(floor)
const ravi=actor(world,false),sw=actor(world,true)
// Foreground flower strings on the near kerb
const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(.046,1),new T.MeshStandardMaterial({roughness:.95}),8*36*5)
let idx=0
for(let i=0;i<8;i++)for(let j=0;j<36;j++)for(let h=0;h<5;h++){
 const a=h*1.257+j*.3,x=-1.55-i*.18+.033*Math.cos(a),y=2.6-j*.053+.008*Math.sin(i*j+h),z=4.8+.04*Math.sin(a)
 flowers.setMatrixAt(idx,new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
 flowers.setColorAt(idx++,new T.Color([0xffa407,0xf4bd36,0xfde8bc,0xbb2314][Math.floor(j/5+i)%4]))
}
world.add(flowers)
const dustGeo=new T.BufferGeometry(),pts=[]
for(let i=0;i<230;i++)pts.push(Math.sin(i*13)*3,1.4+1.6*Math.sin(i*7),5*Math.sin(i*1.47))
dustGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffedbc,transparent:true,opacity:.45,size:.009}));world.add(dust)
// Lens, physical camera start / finish and target, relative to the pair
const shots=[
 [0,34,[-1.68,1.48,4.9],[-.59,1.34,3.95],[0,1.13,0]],
 [4,62,[-.32,1.24,2.48],[.12,1.06,2],[0,.895,0]],
 [7,54,[.1,.94,1.95],[.02,.86,1.78],[0,.823,-.04]],
 [8.32,85,[0,1,1.6],[0,1,1.6],[0,.84,0]],
 [13,56,[1.65,1.61,1.55],[1.18,1.58,1.88],[.12,1.49,0]],
 [17,37,[-1.52,1.13,4.35],[.13,1.73,5.75],[0,1.21,0]]]
const beats=[0,4,7,8.32,13,17,18.5,21.7,24.6,28]
let clock=Math.max(0,Math.min(28,Number(new URLSearchParams(location.search).get('t'))||0)),running=false,started=false,previous=0
let ctx,gain,muted=false
function sound(){
 if(ctx||!window.AudioContext)return
 ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination)
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 air.buffer=buffer;air.loop=true;filter.frequency.value=380;air.connect(filter).connect(gain);air.start()
}
function play(v){
 running=v;$('#pause').textContent=v?'Pause':'Play'
 if(v){sound();ctx?.resume()}
 $('#mute').textContent=muted||!ctx?'Sound off':'Sound on'
}
function begin(){
 if(clock>=28)clock=0
 started=true;$('#title').hidden=true;$('footer').hidden=false;$('.dusk').style.opacity=0;play(true)
}
$('#start').onclick=begin
$('#mute').onclick=()=>{muted=ctx?!muted:false;sound();play(running)}
$('#pause').onclick=()=>play(!running)
function skip(back){clock=back?[...beats].reverse().find(q=>q<clock-.35)??0:beats.find(q=>q>clock+.15)??28}
$('#back').onclick=()=>skip(true);$('#next').onclick=()=>skip(false)
document.body.onclick=e=>{if(started&&!e.target.closest('button,footer'))skip(false)}
document.onvisibilitychange=()=>{if(document.hidden)play(false)}
const lines=['Traffic naduvula nee en kaiya pidicha…','Andha oru second…','En ulagame ninnuduchu.']
function render(t){
 const index=shots.findLastIndex(c=>c[0]<=t),[start,lens,a,b,c]=shots[index]
 const u=S(t,start,shots[index+1]?.[0]??28),p=S(t,13,27.6),distance=8.26*(p*.5+S(t,13.5,27)*.5)
 const reach=S(t,4.45,8.4),walk=S(distance,0,.55)*(1-S(distance,7.71,8.26))
 ravi(t,distance,reach,walk);sw(t,distance,reach,walk)
 const aim=V(...c),pos=V(...a).lerp(V(...b),u)
 const widen=Math.max(1,[.62,.88,.91,1,1.17,.65][index]/cam.aspect)
 pos.sub(aim).multiplyScalar(widen).add(aim)
 cam.position.copy(pos);cam.position.z+=3.9-distance;aim.z+=3.9-distance;cam.lookAt(aim)
 cam.fov=2*Math.atan(12/lens)*180/Math.PI;cam.updateProjectionMatrix()
 dust.position.y=Math.sin(t*.4)*.13
 const sky=$('.sky')
 sky.style.transform='translateX('+(-pos.x*.71)+'%) scale('+(1.09+.16*p+(index===4?.2:0))+')'
 sky.style.filter='blur('+[1,6,10,8,6,1.5][index]+'px)'
 $('#insert').style.opacity=index===3?1:0
 const line=beats.slice(6,9).findLastIndex(n=>t>=n)
 $('#quote').style.opacity=line>=0&&t<27.95?1:0
 if(line>=0)$('#quote').textContent=lines[line]
 $('progress').value=t
 r.render(world,cam)
}
let last=-1
r.setAnimationLoop(ms=>{
 if(running)clock=Math.min(28,clock+Math.min(.09,(ms-previous)/1000));previous=ms
 if(clock>=28&&started){if(parent!==window)parent.postMessage('crossed',location.origin);
 started=false;play(false);$('#title').hidden=false;$('#start').textContent='Replay ↻';$('footer').hidden=true;$('.dusk').style.opacity=1
 }
 if(gain)gain.gain.setTargetAtTime(!running||muted?0:.12*(1-S(clock,8.5,9.6))+.08*S(clock,11.1,14),ctx.currentTime,.055)
 if(last!==clock){render(clock);last=clock}
})
window.onresize=()=>{resize();last=-1}
if(parent!==window){muted=true;begin()}
