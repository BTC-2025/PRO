import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {actor,mesh,V,S} from './cast.js'
import {raster} from './raster.js'
import {shots} from './story.js'

const $=id=>document.getElementById(id),base='../cinematic-test/',img=n=>base+n+'.webp'
const titles=[
 'Mystery Opening','College Introduction','Ravi & His Dream','How They Met',
 'College & Food Street','Rakki Theatre','Vaishnavi’s Birthday','The Funny Gift',
 'May 5, 2024','Movie, Pizza & Coffee','Instagram & Manali','December 19, 2026',
 'The Unexpected Call','Thiruninravur & Crossing','Perambur Sri Srinivasa',
 'Thanks for Coming','His First Love','The Final Proposal'
]
if(new URLSearchParams(location.search).has('review'))$('jump').innerHTML=titles.map((s,i)=>'<option value="'+(i+1)+'">'+String(i+1).padStart(2,'0')+' · '+s+'</option>').join('')

const beats=shots.flatMap(([n,bg,label,mode,focus,...lines],shot)=>lines.map((line,k)=>({n,bg,label,mode,focus,line,k,shot})))
const deep=Number(new URLSearchParams(location.search).get('scene'))
let shotTime=0,index=Math.max(0,beats.findIndex(a=>a.n===deep)),current,frame,start=0,last=0,enter=0,lock=0

const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.04,70),caster=new T.Group(),decor=new T.Group()
scene.add(caster,decor)
let renderer,soft=false
try{
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)throw Error()
 renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
}catch{renderer=raster();soft=true}
$('stage').append(renderer.domElement)

const fill=new T.HemisphereLight(0xfff3e1,0xf3bd96,1.65),sun=new T.DirectionalLight(0xffdc9f,3.1)
sun.position.set(-4,6,3);sun.castShadow=true;sun.shadow.normalBias=.012
scene.add(fill,sun)
const shadow=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.38}));shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true;scene.add(shadow)

const loader=new GLTFLoader(),cache=new Map()
const models={gift:'Gift_Box',pizza:'Pizza',coffee:'Coffee_Cup',lamp:'Lamp'}
function model(type,width,x,y,z){
 if(soft)return
 const token=enter
 if(!cache.has(type))cache.set(type,loader.loadAsync('models/'+models[type]+'.glb').then(g=>g.scene))
 cache.get(type).then(source=>{
  if(token!==enter)return
  const obj=source.clone(),b=new T.Box3().setFromObject(obj),size=b.getSize(V()),mid=b.getCenter(V()),scale=width/Math.max(size.x,size.y,size.z)
  obj.scale.multiplyScalar(scale);obj.position.set(x-mid.x*scale,y-b.min.y*scale,z-mid.z*scale)
  obj.traverse(o=>{o.castShadow=true;o.userData.asset=true});decor.add(obj)
 }).catch(()=>{$('item').innerHTML='<img alt="" src="'+img(type==='lamp'?'lake':type)+'">'})
}
function block(x,y,z,w,h,d,c){return mesh(decor,new T.BoxGeometry(w,h,d),c,x,y,z)}
function cylinder(x,y,z,r,h,c,r2=r){return mesh(decor,new T.CylinderGeometry(r,r2,h,24),c,x,y,z)}
function clear(g){g.traverse(o=>{if(o.geometry&&!o.userData.asset&&o.geometry.type!=='SphereGeometry')o.geometry.dispose()});g.clear()}

const people=[]
function add(girl,hue,opts={}){
 const group=new T.Group();caster.add(group);const shade=document.createElement('i');$('shadows').append(shade)
 const pose=actor(group,girl,hue,opts)
 const body=group.children[0]
 if(current.n===13||current.mode==='echo'||current.mode==='split-call'){
  const phone=mesh(body,new T.BoxGeometry(.018,.155,.077),0x25212c,.117,girl?1.49:1.57,-.025);phone.rotation.z=.12
 }
 people.push({group,pose,shade,body})
}

function build(a){
 enter++;clear(caster);clear(decor);people.length=0
 const {n,mode:m}=a
 $('shadows').replaceChildren()
 const hideActors=['intro','title','past','college-card','gate','hold','call','dm'].includes(m)
 if(hideActors)return

 // Outfit continuity:
 // College (03-06) & March 2024 (07-08): Ravi 0x365567, Swathine 0x66264b, Vaishnavi 0x994a68, F1 0x607968, F2 0xb48341
 // May 5, 2024 (09-10): Ravi 0x365652, Swathine 0xd66c86 (strict same-day outfit)
 // Dec 19-20, 2026 & Finale (12-18): Ravi 0x182944, Swathine 0xa44331 (strict same-day outfit)
 if(m==='phoneS'||m==='echo')add(true,0xa44331)
 else if(m==='vaishnavi-recall'){
  add(true,0x994a68) // Vaishnavi reminder
 }
 else if(m==='split-call'){
  add(false,0x365567) // Ravi in his room (left/top)
  add(true,0x66264b)  // Swathine in her room (right/bottom)
  // Ravi's desk & laptop in his room (-2.0)
  block(-2.0,.73,.35,1.35,.06,.78,0x6e3d23)
  for(const s of [-1,1])block(-2.0+s*.54,.36,.35,.07,.72,.44,0x3b2113)
  block(-2.0,.79,.28,.34,.02,.24,0x222630)
  block(-2.0,.89,.17,.34,.22,.02,0x2b313e)
 }
 else if(m==='ravi-friends'||m==='recall-risk'){
  add(false,0x365567) // Ravi
  add(false,0x607968) // Friend 1
 }
 else if(m==='meet'){
  add(false,0x365567) // Ravi (left)
  add(true,0x66264b)  // Swathine (right)
  add(false,0x5b7688,{shortHair:true,noBeard:true,noBib:true,height:1.03}) // Distinct mutual friend
 }
 else {
  const raviHue=n<=8?0x365567:n<=10?0x365652:0x182944
  const swathineHue=n<=8?0x66264b:n<=10?0xd66c86:0xa44331
  add(false,raviHue)
  if(![11,12,13,16,17,18].includes(n)||m==='proposal'||m==='end')add(true,swathineHue)
  if(['group','tickets','tickets-inside'].includes(m)){
   add(true,0x994a68)  // Vaishnavi (distinct, consistent)
   add(false,0x607968) // Friend 1
   add(false,0xb48341) // Friend 2
  }
  if(m==='family'){
   add(false,0x607968) // Father
   add(true,0x994a68)  // Mother
   add(false,0xb48341) // Younger brother
  }
 }

 if([2,3,4,9,14].includes(n)&&m!=='meet'&&!['bg_food_street','bg_rakki_theatre','street','road'].includes(a.bg)){
  for(const s of [-1,1]){
   const c=n===9||n===14?0x84634a:0xcd9a63
   cylinder(1.7*s,1.48,.4,.139,2.96,c,.175)
   for(const [y,r,h] of [[.08,.25,.16],[.2,.21,.08],[.26,.19,.04],[2.62,.17,.05],[2.7,.21,.11]])cylinder(1.7*s,y,.4,r,h,c)
  }
 }

 if([8,10,15].includes(n)&&m!=='part'&&m!=='screen'){
  const y=n===8||(n===10&&m==='coffee')?.925:.765
  block(0,y-.034,.35,1.42,.068,.84,0x794226)
  for(const s of [-1,1])block(s*.55,y/2,.35,.075,y,.46,0x422516)
  if(m==='gift')model('gift',.35,0,y,.38)
  if(m==='pizza')model('pizza',.48,0,y,.45)
  if(m==='coffee'||m==='drinks')model('coffee',.18,m==='coffee'?0:-.2,y,.48)
  if(m==='drinks'){cylinder(.2,y+.117,.42,.062,.229,0xe9414c,.044);cylinder(.2,y+.238,.42,.064,.014,0xff9794);cylinder(.215,y+.263,.42,.004,.18,0xf9eacc)}
 }

 if((n===6&&m==='tickets-inside')||(n===10&&m==='screen')){
  for(let j=-3;j<=3;j++){block(j*.72,.58,.23,.61,1,.17,0x701627);block(j*.72,.37,-.08,.63,.15,.58,0x91222e)}
 }

 if(n>=17&&!['hold','recall-risk','echo'].includes(m)){
  for(let j=-2;j<=2;j+=4)model('lamp',.38,j*.53,0,.4)
 }
 sun.intensity=n>=17&&m!=='recall-risk'&&m!=='echo'?1.2:(n===6&&m==='tickets-inside')||(n===10&&m==='screen')?.65:3.1
 fill.color.set(n>=17&&m!=='recall-risk'&&m!=='echo'?0x8ba9ff:0xfff3e1)
}

function layout(){
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 if(current)caption()
}
function caption(){
 const a=current,[who,text]=a.line.split('|'),el=$('words'),right=['S','F','V'].includes(who)
 el.hidden=!text||who==='Swathine,'||a.mode==='past'||a.mode==='crossing'
 if(el.hidden)return
 el.className=who==='S'||who==='V'?'s':who.toLowerCase()
 const speaker=who==='S'?'Swathine':who==='V'?'Vaishnavi':who==='F'?'Friend':'Ravi'
 el.innerHTML='<b>'+speaker+(who==='T'?' · Manasula':a.mode==='dm'?' · DM':'')+'</b>'+text
 const x=people.length===1||a.mode==='hold'?.5:a.mode==='split-call'?(right?.74:.26):right?.69:.31
 const portrait=innerWidth/Math.max(1,innerHeight)<.85
 el.style.left=Math.max(12,Math.min(innerWidth-el.offsetWidth-12,(a.mode==='split-call'&&portrait?.5:x)*innerWidth-el.offsetWidth*(a.mode==='split-call'&&portrait?.5:right?.72:.28)))+'px'
 el.style.top=(a.mode==='split-call'&&portrait?(right?innerHeight*.54:innerHeight*.08):Math.max(innerHeight*.125,innerHeight*.295-el.offsetHeight))+'px'
 el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:280})
}
layout();window.onresize=layout

function display(i){
 if(frame){frame.remove();frame=null;$('exit').hidden=true}
 index=i;const a=beats[i],changed=current?.shot!==a.shot;current=a;start=performance.now()
 const {n,mode:m,bg,focus,k}=a,final=index===beats.length-1
 const splitBg=$('split-bg')
 if(m==='split-call'){
  splitBg.hidden=false
  splitBg.children[0].style.backgroundImage='url('+img('desk')+')'
  splitBg.children[1].style.backgroundImage='url('+img('room')+')'
  $('bg').style.backgroundImage='none'
 }else{
  splitBg.hidden=true
  if(changed){
   shotTime=start;build(a)
   $('bg').style.backgroundImage='url('+img(bg)+')';$('bg').style.backgroundPosition=focus+'% center'
   $('veil').animate([{opacity:.65},{opacity:0}],{duration:440})
   const nextBeat=beats.slice(i+1).find(b=>b.bg!==bg);if(nextBeat)new Image().src=img(nextBeat.bg)
  }
 }
 if(m==='split-call'&&changed){
  shotTime=start;build(a)
  $('veil').animate([{opacity:.65},{opacity:0}],{duration:440})
 }
 $('place').textContent=a.label;$('jump').value=n;$('bar').style.width=(100*i/(beats.length-1))+'%'
 $('back').hidden=i===0
 $('jump').hidden=!new URLSearchParams(location.search).has('review')
 $('bar').hidden=n<3
 document.title=n<2?'Somewhere Between Then & Now':'Balaji’s Story'

 $('next').textContent=final?'Replay ↻':m==='intro'?'Tap to begin':m==='title'?'Continue →':m==='gate'?'Enter →':m==='gift'&&k===3?'Open gift':m==='call'?'Answer ☏':'Next →'
 $('title').classList.remove('fly-through')
 $('title').innerHTML=
  m==='intro'?'<p class="q">“What if one ordinary day could change everything?”</p>':
  m==='title'?'<h1>BALAJI’S STORY</h1><small>Somewhere Between Then &amp; Now</small>':
  m==='past'?'<p class="q">Before everything changed…</p>':
  m==='college-card'?'<h2>S.A. Engineering College</h2><small>MBA · 2021–2023</small>':
  final?'<h1>Swathine…</h1><em>En life long en kaiya pidichuttu en kooda variya?</em>':''
 $('title').style.top=final?'36%':'46%'
 $('title').hidden=!final&&!['intro','title','past','college-card'].includes(m)

  const hideStage=final||['intro','title','past','college-card','gate','hold','call','crossing','dm'].includes(m)
 $('stage').hidden=hideStage
 document.body.dataset.scene=n

 if(m==='intro')$('veil').animate([{background:'#090805',opacity:1},{background:'#090805',opacity:0}],{duration:1600})
 if(m==='gate'||m==='college-card')$('bg').animate([{transform:'scale(1.02)'},{transform:'scale(1.44)'}],{duration:4300,fill:'forwards',id:'gate'})
 if(m!=='gate'&&m!=='college-card')$('bg').getAnimations().filter(x=>x.id==='gate').forEach(x=>x.cancel())

 $('item').style.top=m==='screen'||m==='tickets-inside'?'40%':m==='call'?'46%':m==='dm'?'48%':m==='braid'?'52%':m==='gift'?'53%':m==='coffee'?'54%':'57%'
 $('item').className=m
 const dmHtml=m==='dm'?(
  '<div class="dm-card"><div class="dm-head"><img src="'+img(bg==='bg_manali_story'?'r':'s')+'" alt=""><div><b>'+(bg==='bg_manali_story'?'balaji_ravi':'swathine_')+'</b><span>'+(bg==='bg_manali_story'?'Instagram Story Reply':'Instagram Direct')+'</span></div></div>'+
  (bg==='bg_manali_story'?'<img class="dm-story" src="'+img('bg_manali_story')+'" alt="">':'<span class="dm-tag">'+(n===16?'20 December · Night':'Instagram')+'</span>')+
  '</div>'
 ):''
 $('item').innerHTML=m==='call'?'<div class="msg"><img src="'+img('s')+'">Swathine<br><small>Incoming call</small></div>':m==='dm'?dmHtml:m==='screen'?'<div class="film">Naane Varuvean</div>':m==='braid'||soft&&['gift','coffee','pizza','drinks'].includes(m)?'<img src="'+img(m)+'" alt="'+m+'">':''
 if(m==='braid')$('item').animate([{transform:'translate(-50%,-30%) scale(.1)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:550})
 caption()
 $('shadows').hidden=$('stage').hidden
 if(m==='crossing'){
  $('audio').volume=0
  frame=document.createElement('iframe');frame.src='../crossing/';frame.title='Road crossing';document.body.append(frame);$('exit').hidden=false
 }
}

window.onmessage=e=>{if(frame&&e.source===frame.contentWindow&&e.origin===location.origin&&e.data==='crossed')display(index+1)}

let windCtx=null,windGain=null
function startWind(){
 if(windCtx)return
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return
  windCtx=new AC()
  const buf=windCtx.createBuffer(1,windCtx.sampleRate*2,windCtx.sampleRate),d=buf.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.25
  const src=windCtx.createBufferSource();src.buffer=buf;src.loop=true
  const flt=windCtx.createBiquadFilter();flt.type='lowpass';flt.frequency.value=320
  windGain=windCtx.createGain();windGain.gain.value=.04
  src.connect(flt);flt.connect(windGain);windGain.connect(windCtx.destination);src.start()
 }catch{}
}

function next(){
 if(performance.now()<lock||frame)return
 lock=performance.now()+250
 if(current?.mode==='intro'){
  startWind()
  $('veil').getAnimations().forEach(x=>x.cancel())
  $('veil').animate([{opacity:0},{opacity:.55},{opacity:0}],{duration:900})
  $('bg').animate([{transform:'scale(1.06)'},{transform:'scale(1.42) translateY(-9%)'}],{duration:820})
  lock+=450;setTimeout(()=>display(index+1),550);return
 }
 if(current?.mode==='title'){
  $('title').classList.add('fly-through')
  $('veil').animate([{opacity:0},{opacity:.78}],{duration:720})
  $('bg').animate([{transform:'scale(1.12)'},{transform:'scale(1.65) translateY(-14%)'}],{duration:740})
  lock+=520;setTimeout(()=>display(index+1),700);return
 }
 display((index+1)%beats.length)
}

$('jump').onchange=e=>{if(performance.now()<lock){e.target.value=current.n;return}display(beats.findIndex(b=>b.n===+e.target.value))}
$('back').onclick=()=>{if(index&&performance.now()>lock)display(index-1)}
$('exit').onclick=()=>display(index+1)
$('next').onclick=$('screen').onclick=$('words').onclick=next

let sound=false
$('sound').onclick=()=>{
 sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off'
 const audio=$('audio');audio.volume=.22
 if(sound){startWind();if(windGain&&windCtx)windGain.gain.setTargetAtTime(.04,windCtx.currentTime,.2);audio.play().catch(()=>{$('sound').textContent='Sound off';sound=false})}
 else{audio.pause();if(windGain&&windCtx)windGain.gain.setTargetAtTime(0,windCtx.currentTime,.2)}
}
window.addEventListener('keydown',e=>{if(frame||/BUTTON|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowRight'||e.key===' ')next();if(e.key==='ArrowLeft')$('back').click()})

display(index)
renderer.setAnimationLoop(ms=>{
 if(frame||document.hidden||ms-last<(soft?46:20))return
 last=ms
 const {n,mode:m,line,k}=current,t=(ms-start)/1000,who=line[0],night=n>=17&&m!=='recall-risk'&&m!=='echo'
 const walk=m==='ravi-friends'||m==='group'||m==='part'||n===9
 const sit=[6,10,15].includes(n)&&m!=='part'&&m!=='coffee'&&m!=='tickets'
 const two=people.length>1
 if(sound)$('audio').volume=n===14?0:.22
 if(windGain&&windCtx)windGain.gain.setTargetAtTime(sound&&n<=1?.04:0,windCtx.currentTime,.4)

 const pan=S(t,0,5)
 $('bg').style.transform='scale('+(1.075+.026*pan)+') translate('+(.65*Math.sin(ms/4800))+'%,'+(n<=1?-2+pan*2:0)+'%)'
 if($('stage').hidden)return

 const track=walk?S((ms-shotTime)/1000,0,2.8):0,pace=walk?Math.sin(Math.PI*track):0
 const portrait=camera.aspect<.85
 if(m==='meet'){
  const elSec=(ms-shotTime)/1000
  const tWalk=S(elSec,0,1.75),wPace=tWalk<.98?Math.sin(Math.PI*tWalk):0,wDist=tWalk*.95
  const rx=-1.35+(0.73*tWalk),rz=0.55-(0.41*tWalk)
  const sx=1.35-(0.73*tWalk),sz=-0.45+(0.43*tWalk)
  const fx=-0.92+(0.86*tWalk),fz=0.25-(0.61*tWalk)
  const faceTo=(ax,az,tx,tz)=>Math.atan2(-(tx-ax),-(tz-az))
  const rAng=tWalk<.92?faceTo(-1.35,.55,-.62,.14):faceTo(rx,rz,k<2?fx:sx,k<2?fz:sz)
  const sAng=tWalk<.92?faceTo(1.35,-.45,.62,-.02):faceTo(sx,sz,k===1?fx:rx,k===1?fz:rz)
  const fAng=tWalk<.92?faceTo(-.92,.25,-.06,-.36):faceTo(fx,fz,k===0?sx:rx,k===0?sz:rz)
  const [raviP,swP,frP]=people
  if(raviP)raviP.pose(ms/1000,wDist,0,wPace,{x:rx,z:rz,angle:rAng,talk:who==='R'&&t<2.0,smile:k>=2})
  if(swP)swP.pose(ms/1000,wDist,0,wPace,{x:sx,z:sz,angle:sAng,talk:who==='S'&&t<2.0,smile:k>=2})
  if(frP)frP.pose(ms/1000,wDist,0,wPace,{x:fx,z:fz,angle:fAng,talk:who==='F'&&t<2.0})
  const zoom=S(elSec,0,2.2)
  const mDist=(portrait?4.35:3.85)-zoom*(portrait?.90:.90)-(k>=2?.35:0)
  const focusX=k>=2?(who==='S'?.25:who==='R'?-.25:0):0
  camera.position.set(focusX*.6+.12*Math.sin(ms*.0005),1.38,mDist)
  camera.lookAt(focusX,1.22,0)
  camera.updateMatrixWorld()
  people.forEach(({body,shade})=>{
   const p=V(body.position.x,.006,body.position.z).project(camera)
   shade.style.left=(p.x+1)*50+'%';shade.style.top=(1-p.y)*50+'%'
   shade.style.width=(innerHeight*.95/mDist)+'px'
  })
  const spIdx=who==='F'?2:who==='S'?1:0
  const sp=people[spIdx],el=$('words')
  if(sp&&!el.hidden&&sp.pose.head){
   const wp=V();sp.pose.head.getWorldPosition(wp);wp.y+=.22;wp.project(camera)
   const bx=(wp.x+1)*.5*innerWidth,by=(1-wp.y)*.5*innerHeight
   el.style.left=Math.max(12,Math.min(innerWidth-el.offsetWidth-12,bx-el.offsetWidth*.5))+'px'
   el.style.top=Math.max(58,Math.min(innerHeight-el.offsetHeight-92,by-el.offsetHeight-16))+'px'
  }
  renderer.render(scene,camera)
  return
 }
 people.forEach(({pose},j)=>{
  const s=j===0?-1:1,extra=j>1
  const solo=!two,away=walk||m==='screen'||m==='tickets-inside'||n===17||extra
  const x=m==='split-call'?(j===0?-2.0:2.0):m==='part'?s*(.38+.55*track):extra?(j-2.5)*.56:solo?0:s*(m==='screen'?.36:sit?.48:.43)
  const z=extra?-1.18:walk?.78-track*1.18:0
  const angle=m==='split-call'?(j===0?Math.PI-.22:Math.PI+.22):m==='ravi-friends'?(k<2?0:Math.PI-s*.58):extra?Math.PI:away?0:solo?Math.PI:Math.PI-s*(sit?.86:.54)
  const talkFlag=(m==='split-call'?j===(who==='S'?1:0):m==='ravi-friends'?j===(who==='F'?1:0):m==='meet'?(who==='F'?j===2:who==='S'?j===1:j===0):!away&&j===(who==='S'&&two?1:0))&&who!=='T'&&t<2.1
  const isSeated=m==='split-call'?j===0:sit
  pose(ms/1000,track*1.18,0,pace,{x,z,angle,talk:talkFlag,phone:n===13||m==='echo'||m==='split-call',seat:isSeated})
 })

 if(m==='split-call'){
  const w=innerWidth,h=innerHeight
  renderer.setScissorTest(true)
  // Pass 1: Ravi (left on desktop, top on mobile)
  if(portrait){renderer.setViewport(0,h/2,w,h/2);renderer.setScissor(0,h/2,w,h/2);camera.aspect=w/(h/2)}
  else{renderer.setViewport(0,0,w/2,h);renderer.setScissor(0,0,w/2,h);camera.aspect=(w/2)/h}
  camera.updateProjectionMatrix()
  camera.position.set(-2.0+.08*Math.sin(ms*.0006),1.12,2.45)
  camera.lookAt(-2.0,1.02,0)
  renderer.render(scene,camera)
  // Pass 2: Swathine (right on desktop, bottom on mobile)
  if(portrait){renderer.setViewport(0,0,w,h/2);renderer.setScissor(0,0,w,h/2)}
  else{renderer.setViewport(w/2,0,w/2,h);renderer.setScissor(w/2,0,w/2,h)}
  camera.position.set(2.0+.08*Math.cos(ms*.0006),1.4,2.45)
  camera.lookAt(2.0,1.32,0)
  renderer.render(scene,camera)
  renderer.setScissorTest(false)
  renderer.setViewport(0,0,w,h)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  return
 }
 const close=(m==='pizza'||m==='drinks'||m==='gift'||m==='braid'||m==='coffee'||(m==='ravi-friends'&&k===3))
 const focus=(who==='S'||who==='F'||who==='V'?1:-1)*(two&&!portrait?.115:0)
 const camX=m==='ravi-friends'?(k===0?-.35:k===3?-.65:who==='F'?1.25:-1.05):((close?.03:walk?.38:night?.3:.24)*Math.sin(ms*.00042)+focus*2)
 const camY=close?1.52:1.37
 const lookY=close?1.45:sit?.92:1.15
 const dist=m==='ravi-friends'&&k===3?(portrait?2.35:2.05):Math.max(portrait?3.65:3.35,(two?2.62:1.5)/camera.aspect)
 camera.position.set(camX,camY,dist+.18-.18*pan+(walk?.25:0))
 camera.lookAt(m==='ravi-friends'&&k===3?-.43:focus,lookY+(close&&m!=='ravi-friends'?.075:0),0)
 camera.updateMatrixWorld()
 people.forEach(({body,shade})=>{
  const p=V(body.position.x,.006,body.position.z).project(camera)
  shade.style.left=(p.x+1)*50+'%';shade.style.top=(1-p.y)*50+'%'
  shade.style.width=(innerHeight*.95/dist)+'px'
 })
 renderer.render(scene,camera)
})
