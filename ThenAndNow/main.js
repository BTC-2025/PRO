import {software} from "./soft.js"
import * as T from 'three'

const $=s=>document.querySelector(s),stage=$('#stage'),q=window.story,slow=matchMedia('(prefers-reduced-motion: reduce)').matches,pi=Math.PI
let n=0,k=0,locked=false,answer='',open=0,goal=0,enter=0,start=0,prevT=0
let render,flap,seal,letterCard,petals=[],halves=[],hands=[],wings=[],butterflies=[],model
let px=0,py=0,tx=0,ty=0,paperTex=null,wingTexCache={}

const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,30)
camera.position.z=9

try{
 render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 render.toneMapping=T.ACESFilmicToneMapping
 render.toneMappingExposure=1.08
 render.setPixelRatio(Math.min(devicePixelRatio,2))
 stage.append(render.domElement)
 // Procedural soft studio environment for realistic metallic, wax, and crystal reflections
 const pmrem=new T.PMREMGenerator(render)
 const envCv=document.createElement('canvas');envCv.width=128;envCv.height=64
 const ec=envCv.getContext('2d'),eg=ec.createLinearGradient(0,0,0,64)
 eg.addColorStop(0,'#fff8ef');eg.addColorStop(.45,'#f9c5d1');eg.addColorStop(.75,'#5e3052');eg.addColorStop(1,'#18102b')
 ec.fillStyle=eg;ec.fillRect(0,0,128,64)
 const envTex=new T.CanvasTexture(envCv);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace
 scene.environment=pmrem.fromEquirectangular(envTex).texture
 envTex.dispose();pmrem.dispose()
}catch{render=software(stage)}

scene.add(new T.HemisphereLight(0xfff6ec,0xf2a8b8,1.35))
for(let [x,y,z,c,p] of [[-4,6,6,0xfff2dc,2.1],[4.5,2.5,-3,0xff8cb8,2.6],[1,-1,5,0xffede6,.7]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const glint=new T.PointLight(0xffcfa8,.85,14);glint.position.set(0,.6,3.8);scene.add(glint)

const group=(parent)=>{let g=new T.Group();parent.add(g);return g}
function mesh(geo,color,x=0,y=0,z=0,parent=model,opts={},Mat=T.MeshStandardMaterial){
 let m=new T.Mesh(geo,new Mat({color,side:T.DoubleSide,...opts}))
 m.position.set(x,y,z);parent.add(m);return m
}
const box=(w,h,d,...a)=>mesh(new T.BoxGeometry(w,h,d),...a)
function shape(points,color,z,parent=model,opts={}){
 let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(new T.ShapeGeometry(s),color,0,0,z,parent,opts)
}
function texture(fn,w=1024,h=600){
 let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t
}
function getPaperTex(){
 if(paperTex)return paperTex
 paperTex=texture((c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  const g=c.createRadialGradient(w/2,h/2,w*.15,w/2,h/2,w*.72)
  g.addColorStop(0,'rgba(255,250,242,0)');g.addColorStop(1,'rgba(165,112,82,.14)')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<18000;i++){c.fillStyle=i%2?'rgba(89,41,17,.08)':'rgba(255,255,255,.18)';c.fillRect(Math.random()*w,Math.random()*h,2,1)}
 },512,512)
 return paperTex
}
function paper(m){m.material.map=getPaperTex();m.material.roughness=.86;m.material.needsUpdate=true}

function heart(){
 let s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(-.24,-.66,-1.19,-.17,-1,.53)
 s.bezierCurveTo(-.88,1.06,-.31,1.11,0,.65);s.bezierCurveTo(.31,1.11,.88,1.06,1,.53)
 s.bezierCurveTo(1.19,-.17,.24,-.66,0,-1);return s
}

function envelope(){
 let w=2.43,h=1.45
 paper(box(w*2,h*2,.13,0xe8b89b))
 // Inner cream letter card that peeks upward as the flap opens
 letterCard=box(w*1.76,h*1.64,.025,0xfffaf2,0,-.04,.072,model,{roughness:.9})
 paper(shape([[-w,h],[-w,-h],[0,-.04]],0xf8d7b4,.09))
 paper(shape([[w,h],[w,-h],[0,-.04]],0xf7d4b6,.09))
 for(let [z,c,y] of [[.10,0xc79479,.25],[.11,0xffdfbf,.21]])paper(shape([[-w,-h],[0,y],[w,-h]],c,z))
 flap=group(model);flap.position.set(0,h,.135)
 for(let [z,d,c] of [[0,.09,0xac7665],[.01,.04,0xe4b493],[.02,0,0xffe6c9],[.03,-.09,0xc79257],[.04,-.115,0xffe5c7]]){
  let a=shape([[-w,0],[w,0],[.12,-1.72-d],[0,-1.75-d],[-.12,-1.72-d]],c,z,flap);if(z===.04)paper(a)
 }
 seal=group(flap);seal.position.set(0,-1.58,.11)
 let wax=new T.Shape()
 for(let i=0;i<=90;i++){let a=i*pi/45,r=.47+.016*Math.cos(7*a)+.02*Math.sin(5*a);wax[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}
 mesh(new T.ExtrudeGeometry(wax,{depth:.09,bevelThickness:.04,bevelSize:.032,bevelSegments:4}),0x9e0724,0,0,0,seal,{metalness:.24,roughness:.24,clearcoat:.45},T.MeshPhysicalMaterial)
 mesh(new T.TorusGeometry(.37,.027,12,64),0xb81d34,0,0,.14,seal,{metalness:.32,roughness:.26})
 mesh(new T.ExtrudeGeometry(heart(),{depth:.06,bevelSize:.04,bevelThickness:.03}),0xffc57e,0,0,.15,seal,{metalness:.68,roughness:.2}).scale.setScalar(.23)
}

function book(){
 box(5.18,3.07,.2,0x7c2031,0,0,0,model,{roughness:.55,metalness:.08})
 // Rounded leather spine + subtle gold bands
 const spine=mesh(new T.CylinderGeometry(.12,.12,3.07,20),0x631625,0,0,0,model,{roughness:.48,metalness:.12})
 spine.rotation.z=0
 for(let y of [-1.22,1.22])box(.28,.05,.24,0xe8b974,0,y,.02,model,{metalness:.68,roughness:.26})
 // Crimson silk bookmark ribbon
 shape([[-.07,0],[.07,0],[.07,-.52],[0,-.41],[-.07,-.52]],0xb81c38,0,model,{roughness:.6}).position.set(.24,-1.44,.04)
 for(let j of [-1,1]){
  let m=box(2.46,2.9,.13,0xffffff,1.245*j,0,.16,model,{roughness:.88})
  m.material.userData={isBookPage:true}
  m.material.map=texture((c,w,h)=>{
   let g=c.createLinearGradient(0,0,w,0);g.addColorStop(j<0?1:0,'#b99976');g.addColorStop(.48,'#fff4d9');g.addColorStop(j>0?1:0,'#f6e1c2')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#a0877438';for(let i=170;i<h-80;i+=78)c.fillRect(42,i,w-84,2)
   c.fillStyle='#532630';c.textAlign='center';c.font='italic 76px C, serif'
   let lines=[''];for(let word of (j<0?'Dear you,':q.pages[k]).split(' ')){let i=lines.length-1;if(c.measureText(lines[i]+word).width>610)lines.push('');lines[lines.length-1]+=word+' '}
   lines.forEach((l,i)=>c.fillText(l.trim(),w/2,460+96*(i-(lines.length-1)/2)))
   c.font='48px C, serif';c.fillText(j<0?'♡':String(k+1),w/2,805)
  },768,900)
 }
}

function clockModel(){
 mesh(new T.CircleGeometry(1.36,64),0xfff0db,0,0,0,model,{roughness:.75})
 mesh(new T.TorusGeometry(1.4,.095,16,72),0xd49442,0,0,0,model,{metalness:.72,roughness:.24})
 mesh(new T.TorusGeometry(1.27,.02,10,64),0xe8bd78,0,0,.02,model,{metalness:.75,roughness:.22})
 for(let i=0;i<12;i++){
  let a=i*pi/6,major=i%3===0
  box(major?.046:.026,major?.19:.13,.02,0x4f2330,1.15*Math.sin(a),1.15*Math.cos(a),.03,model,{metalness:.2,roughness:.5}).rotation.z=-a
 }
 for(let [len,w,col,z] of [[.68,.062,0x57273b,.06],[.98,.042,0x57273b,.08],[1.08,.018,0xc44b62,.1]]){
  let g=group(model)
  shape([[-w/2,0],[w/2,0],[w*.22,len],[-w*.22,len]],col,z,g,{metalness:.35,roughness:.35})
  hands.push(g)
 }
 mesh(new T.CylinderGeometry(.075,.075,.06,24),0xd49442,0,0,.1,model,{metalness:.75,roughness:.22}).rotation.x=pi/2
 // Subtle watch glass cover
 mesh(new T.CircleGeometry(1.35,64),0xffffff,0,0,.14,model,{transparent:true,opacity:.12,roughness:.06,clearcoat:1,depthWrite:false},T.MeshPhysicalMaterial)
}

function rose(){
 mesh(new T.CylinderGeometry(.034,.023,1.72,12),0x32623f,0,-.61,0,model,{roughness:.68})
 for(let [y,r] of [[-.32,1],[-.68,-1],[-1.05,1]]){
  let thorn=mesh(new T.ConeGeometry(.026,.09,6),0x486e46,r*.04,y,0,model,{roughness:.6})
  thorn.rotation.z=-r*1.1
 }
 for(let j of [-1,1]){
  let leaf=mesh(new T.SphereGeometry(.31,14,10),0x41774b,j*.24,-.7+j*.19,0,model,{roughness:.45,sheen:.2,sheenColor:0x8bc28c},T.MeshPhysicalMaterial)
  leaf.scale.set(1.18,.36,.12);leaf.rotation.z=j*.62
 }
 for(let i=0;i<34;i++){
  let a=group(model);a.rotation.y=i*2.399;a.position.y=.02+(1-i/34)*.31
  let p=mesh(new T.SphereGeometry(1,12,8,0,pi),new T.Color().setHSL(.95+i*.001,.88,.25+i*.0085),0,.38,0,a,{roughness:.42,sheen:.45,sheenColor:0xffb8c6},T.MeshPhysicalMaterial)
  p.scale.set(.22+i*.011,.56,.23+i*.006);petals.push(a)
 }
}

function getWingTex(c1,c2){
 const key=c1+c2;if(wingTexCache[key])return wingTexCache[key]
 const t=texture((c,w,h)=>{
  const g=c.createRadialGradient(w*.2,h*.5,10,w*.6,h*.5,w*.85)
  g.addColorStop(0,c1);g.addColorStop(.75,c2);g.addColorStop(1,'#fff4eb')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=3
  for(let y of [40,80,120,165]){c.beginPath();c.moveTo(0,h*.5);c.quadraticCurveTo(w*.5,y,w,y*.95);c.stroke()}
 },128,192)
 t.userData={cached:true};wingTexCache[key]=t;return t
}

function butterflyModel(){
 const palettes=[['#ff9d76','#ffd1a8'],['#ff6e9c','#ffb8d2'],['#9e82ff','#d8c8ff']]
 const fore=new T.Shape();fore.moveTo(0,0);fore.bezierCurveTo(.22,.48,.78,.54,.84,.2);fore.bezierCurveTo(.88,-.04,.46,-.16,0,-.06)
 const hind=new T.Shape();hind.moveTo(0,-.04);hind.bezierCurveTo(.42,-.08,.62,-.36,.38,-.52);hind.bezierCurveTo(.18,-.64,.04,-.38,0,-.14)
 for(let i=0;i<3;i++){
  let g=group(model),baseX=(i-1)*1.86,baseY=i===1?.42:-.42
  g.position.set(baseX,baseY,0);g.rotation.z=(1-i)*.32;g.userData={baseX,baseY,phase:i*2.1}
  butterflies.push(g)
  // Slender body
  mesh(new T.CapsuleGeometry(.032,.34,6,10),0x4f2335,0,-.04,0,g,{roughness:.4})
  const tex=getWingTex(palettes[i][0],palettes[i][1])
  for(let j of [-1,1]){
   let a=group(g);wings.push(a)
   let fm=mesh(new T.ShapeGeometry(fore,12),0xffffff,0,0,0,a,{map:tex,emissive:palettes[i][0],emissiveIntensity:.35,roughness:.35})
   let hm=mesh(new T.ShapeGeometry(hind,12),0xffffff,0,0,0,a,{map:tex,emissive:palettes[i][0],emissiveIntensity:.3,roughness:.35})
   fm.scale.x=j;hm.scale.x=j
  }
 }
}

function crystal(){
 for(let j of [-1,1]){
  let s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(.24*j,-.66,1.19*j,-.17,j,.53);s.bezierCurveTo(.88*j,1.06,.31*j,1.11,0,.65)
  let a=mesh(new T.ExtrudeGeometry(s,{depth:.39,bevelThickness:.22,bevelSize:.08,bevelSegments:5,curveSegments:18}),0xff9ec0,0,0,-.28,model,{
   transparent:true,opacity:.36,flatShading:true,roughness:.08,metalness:.05,clearcoat:1,clearcoatRoughness:.06,iridescence:.45,depthWrite:false
  },T.MeshPhysicalMaterial)
  a.scale.setScalar(1.53);halves.push(a)
  let line=new T.Line(new T.BufferGeometry().setFromPoints(s.getPoints(64).map(p=>new T.Vector3(p.x,p.y,.52))),new T.LineBasicMaterial({color:0xffe8de,transparent:true,opacity:.85}))
  a.add(line)
 }
}

function objects(){
 if(model){
  scene.remove(model)
  model.traverse(m=>{
   m.geometry?.dispose()
   if(m.material?.map&&m.material.map!==paperTex&&!m.material.map.userData?.cached)m.material.map.dispose()
   m.material?.dispose()
  })
 }
 model=group(scene);hands=[];wings=[];butterflies=[];petals=[];halves=[];letterCard=null
 if(n===0)envelope()
 if(n===2)book()
 if(n===3)clockModel()
 if(n===4||n===6)rose()
 if(n===6)crystal()
 if(n===5)butterflyModel()
}

function size(){
 if(!render||!stage.clientHeight)return
 let r=stage.clientWidth/stage.clientHeight,h=Math.max(2,3.06/r)
 camera.left=-r*h;camera.right=r*h;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix()
 render.setSize(stage.clientWidth,stage.clientHeight,false)
}
new ResizeObserver(size).observe(stage)

onpointermove=e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}
onpointerup=e=>{if(e.pointerType==='touch'){tx=0;ty=0}}

const dust=$('#dust'),ctx=dust.getContext('2d'),dots=Array.from({length:120},()=>[Math.random(),Math.random(),Math.random()])
function frame(t){
 requestAnimationFrame(frame)
 const dt=prevT?Math.min((t-prevT)*.001,.05):.016;prevT=t
 if(document.hidden)return
 if(dust.width!==innerWidth||dust.height!==innerHeight){dust.width=innerWidth;dust.height=innerHeight}
 let w=dust.width,h=dust.height,s=slow?0:t*.001
 ctx.clearRect(0,0,w,h)
 dots.forEach(([x,y,r],i)=>{
  let X=(x*w+Math.sin(s*.4+i)*18),Y=((y+1-s*(.004+.009*r)%1)%1)*h
  ctx.globalAlpha=.55+.38*Math.sin(s*1.8+i);ctx.fillStyle=i%3?'#ffdfae':'#fff'
  ctx.beginPath();ctx.arc(X,Y,r*1.55+.32,0,7);ctx.fill()
  if(i%9===0){ctx.fillRect(X-4,Y,8,.8);ctx.fillRect(X,Y-5,.8,10)}
  if(answer==='yes'&&!slow){
   let d=(s*.54+x*.05+Math.floor(i/30)*.31)%1,a=i*2.4
   ctx.globalAlpha=1-d;ctx.fillStyle=['#ff9ab3','#ffe298','#d2adff'][i%3]
   ctx.fillRect((.14+Math.floor(i/30)*.21)*w+Math.cos(a)*d*180,h*.23+Math.sin(a)*d*180+d*d*90,3.5,3.5)
  }
 })
 if(!render||stage.hidden)return
 const ease=slow?1:1-Math.exp(-dt*5.5)
 open+=(goal-open)*ease
 enter+=(1-enter)*(slow?1:1-Math.exp(-dt*7))
 px+=(tx-px)*ease;py+=(ty-py)*ease

 const sc=.88+.12*enter
 model.scale.setScalar(sc)
 model.rotation.set(slow?0:-py*.14,slow?0:Math.sin(s*.7)*.09+px*.2,n===0?-.065:0)
 model.position.y=.08*Math.sin(s*1.4)-(1-enter)*.12
 if(n===0){
  flap.rotation.x=-open*2.8
  model.position.y-=open*.75
  if(letterCard)letterCard.position.y=-.04+open*.55
 }
 if(n===2&&!slow)model.rotation.y+=.52*Math.exp(-(t-start)/160)
 if(hands.length){
  hands[0].rotation.z=-s*.16
  hands[1].rotation.z=-s*1.2
  if(hands[2])hands[2].rotation.z=-s*pi*2/10
 }
 wings.forEach((a,i)=>a.rotation.y=Math.sin(s*7+Math.floor(i/2)*2.1)*1.05)
 butterflies.forEach(b=>{
  if(slow)return
  const {baseX,baseY,phase}=b.userData
  b.position.x=baseX+Math.sin(s*1.1+phase)*.12
  b.position.y=baseY+Math.sin(s*2.2+phase)*.14
 })
 petals.forEach((a,i)=>a.rotation.x=(.16+i*.013)*(n===4?2.3:1+open*1.6))
 halves.forEach((a,i)=>{
  a.position.x=(i?1:-1)*open*1.58
  a.rotation.z=(i?-1:1)*open*.16
  a.material.opacity=.36-.28*open
  a.scale.setScalar(1.5+.04*Math.sin(s*3.5))
 })
 render.render(scene,camera)
}

let audio=$('audio'),sound=$('#sound'),chosen=false
async function music(){
 chosen=true;audio.volume=.38
 if(audio.paused){try{await audio.play()}catch{}}else audio.pause()
 $('#sound span').textContent=audio.paused?'Sound off':'Sound on'
}
sound.onclick=music
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()

function show(){
 let gallery=q.photos.length>0
 let [label,title,msg,btn]=[
  ['A letter for you','Somewhere Between<br><i>Then & Now</i>','','Open the letter'],
  ['The beginning','Back to <i>college</i>','Somewhere between ordinary days'+(q.college?' at '+q.college:'')+', I began looking forward to seeing you.','Find my notebook'],
  ['Between the lines','Words I <i>kept</i>',render?'':q.pages[k],k+1<q.pages.length?'Turn the page':'Let time pass'],
  ['After college','Time <i>passed.</i>','Life changed. The feeling stayed.','Follow the rose'],
  ['A little keepsake','What <i>remained</i>',gallery?q.photos[k]?.caption:'If I could tuck one thing between those pages today, it would be this rose.',gallery&&k+1<q.photos.length?'Next memory':'Into the garden'],
  ['The garden','Little <i>thoughts</i>',q.thoughts[k],k+1<q.thoughts.length?'Another thought':'One last secret'],
  ['My secret','Inside my <i>heart</i>',k?'No more waiting for tomorrow.':'There’s something I’ve wanted to tell you since college.',k?'Read my confession':'Reveal the rose'],
  ['At last','I love <i>you.</i>',q.letter,''],
  ['A new beginning','You said <i>yes.</i>','Thank you for giving us a chance. Can I take you out for coffee?','Replay the story'],
  ['Whenever you’re ready','Take your <i>time.</i>','You don’t have to answer today. I’m glad I finally told you.','Return to the letter'],
  ['Thank you','For your <i>honesty.</i>','I respect how you feel. Thank you for hearing me out.','Return to the letter']
 ][n]
 if(q.name&&(n===0||n===7))label='For '+q.name
 document.body.className=n?'':'intro';$('#campus').className=n===1||n===2?'show':''
 $('#label').textContent=label;$('h1').innerHTML=title;$('p').textContent=msg
 const photo=$('#photo');photo.hidden=!(n===4&&gallery);if(!photo.hidden)photo.src=q.photos[k].src
 stage.hidden=![0,2,3,4,5,6].includes(n)||!photo.hidden
 stage.setAttribute('aria-label',btn);stage.onclick=next
 if(!render)stage.innerHTML='<span style="font:110px C;color:#ffd1c5">'+(['✉','','✎','◷','⚘','✧','♡'][n]||'')+'</span>'
 goal=open=n===6&&k?1:0;enter=slow?1:0;start=performance.now();objects();size()
 $('#back').hidden=!n||n>7;$('#num').textContent='0'+Math.min(8,n+1)
 $('#progress').innerHTML=Array.from({length:8},(_,i)=>'<span class="'+(i===Math.min(7,n)?'active':'')+'"></span>').join('')
 let actions=$('#actions');actions.replaceChildren()
 function add(txt,fn,arrow=false){
  let b=document.createElement('button');b.className='cta';b.textContent=txt
  if(arrow)b.innerHTML+='<svg viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>'
  b.onclick=fn;actions.append(b)
 }
 if(n===7){
  let question=document.createElement('p');question.textContent=q.question;question.style.color='#ffdfc6';$('p').append(question)
  ;['Yes, I’d love to','I need some time','I don’t feel the same'].forEach((a,i)=>add(a,()=>go(8+i)))
 }else add(btn,next,true)
 if(n===8)add('Save a keepsake',()=>{
  let a=document.createElement('canvas');a.width=1080;a.height=1400;let c=a.getContext('2d'),im=new Image()
  im.onload=()=>{c.drawImage(im,0,0,1080,1400);c.textAlign='center';c.fillStyle='#fff2dc';c.font='italic 94px C';c.fillText('A beautiful beginning',540,640,960);c.font='42px C';c.fillText(new Date().toLocaleDateString('en-GB',{dateStyle:'long'}),540,740);let l=document.createElement('a');l.href=a.toDataURL();l.download='a-beginning.png';l.click()}
  im.src='phone.webp'
 })
}

function go(i){
 if(locked)return;locked=true
 if(!n&&i===1){goal=1;if(!chosen)music()}
 setTimeout(()=>{$('main').classList.add('fade');setTimeout(()=>{n=i;k=0;answer=n===8?'yes':'';show();$('main').classList.remove('fade');locked=false;scrollTo(0,0)},slow?0:455)},!n&&!slow?530:0)
}
function next(){
 if(locked)return
 if(n===6&&!k){goal=1;locked=true;setTimeout(()=>{k=1;show();locked=false},slow?0:860);return}
 if(k+1<({2:q.pages.length,4:q.photos.length,5:q.thoughts.length}[n]||0)){k++;show();return}
 go(n>=8?0:n+1)
}
$('#back').onclick=()=>{if(!locked){if(k){k--;show()}else go(n-1)}}
$('#brand').onclick=()=>go(0)
if(document.fonts?.ready)document.fonts.ready.then(()=>{if(n===2)objects()})
show();requestAnimationFrame(frame)
