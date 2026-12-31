import {software} from "./soft.js"
import * as T from 'three'
const $=s=>document.querySelector(s),stage=$('#stage'),q=window.story,slow=matchMedia('(prefers-reduced-motion: reduce)').matches,pi=Math.PI
let n=0,k=0,locked=false,answer='',open=0,goal=0,start=0,render,flap,seal,petals=[],halves=[],hands=[],wings=[],model,px=0,py=0
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,2,-2,.1,30)
camera.position.z=9
try{render=new T.WebGLRenderer({alpha:true,antialias:true});stage.append(render.domElement);render.setPixelRatio(Math.min(devicePixelRatio,2))}catch{render=software(stage)}
scene.add(new T.HemisphereLight(0xfff4ea,0xf7b6ac,1.7))
for(let [x,y,z,c,p] of [[-4,6,5,0xfff6dd,2],[4,2,-2,0xff94bb,3],[1,0,4,0xffece4,.55]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const group=(parent)=>{let g=new T.Group();parent.add(g);return g}
function mesh(geo,color,x=0,y=0,z=0,parent=model,opts={}){
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,...opts}));m.position.set(x,y,z);parent.add(m);return m
}
const box=(w,h,d,...a)=>mesh(new T.BoxGeometry(w,h,d),...a)
function shape(points,color,z,parent=model){
 let s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(new T.ShapeGeometry(s),color,0,0,z,parent)
}
function texture(fn,w=1024,h=600){
 let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t
}
function paper(m){
 m.material.map=texture((c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let i=0;i<60000;i++){c.fillStyle='rgba(89,41,17,.12)';c.fillRect(Math.random()*w,Math.random()*h,2,1)}})
}
function heart(){
 let s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(-.24,-.66,-1.19,-.17,-1,.53);s.bezierCurveTo(-.88,1.06,-.31,1.11,0,.65);s.bezierCurveTo(.31,1.11,.88,1.06,1,.53);s.bezierCurveTo(1.19,-.17,.24,-.66,0,-1);return s
}
function envelope(){
 let w=2.43,h=1.45
 paper(box(w*2,h*2,.13,0xe8b89b))
 paper(shape([[-w,h],[-w,-h],[0,-.04]],0xf8d7b4,.08))
 paper(shape([[w,h],[w,-h],[0,-.04]],0xf7d4b6,.08))
 for(let [z,c,y] of [[.09,0xc79479,.25],[.10,0xffdfbf,.21]])paper(shape([[-w,-h],[0,y],[w,-h]],c,z))
 flap=group(model);flap.position.set(0,h,.13)
 for(let [z,d,c] of [[0,.09,0xac7665],[.01,.04,0xe4b493],[.02,0,0xffe6c9],[.03,-.09,0xc79257],[.04,-.115,0xffe5c7]]){
 let a=shape([[-w,0],[w,0],[.12,-1.72-d],[0,-1.75-d],[-.12,-1.72-d]],c,z,flap);if(z===.04)paper(a)}
 seal=group(flap);seal.position.set(0,-1.58,.1)
 let wax=new T.Shape()
 for(let i=0;i<=90;i++){let a=i*pi/45,r=.47+.015*Math.cos(7*a)+.02*Math.sin(5*a);wax[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}
 mesh(new T.ExtrudeGeometry(wax,{depth:.09,bevelThickness:.04,bevelSize:.032,bevelSegments:4}),0x9e0724,0,0,0,seal,{metalness:.26,roughness:.28})
 mesh(new T.TorusGeometry(.37,.027,10,64),0xb51c30,0,0,.14,seal,{metalness:.28})
 mesh(new T.ExtrudeGeometry(heart(),{depth:.06,bevelSize:.04,bevelThickness:.03}),0xffc178,0,0,.15,seal,{metalness:.54,roughness:.24}).scale.setScalar(.23)
}
function book(){
 box(5.18,3.07,.2,0x7c2031)
 for(let j of [-1,1]){
 let m=box(2.46,2.9,.13,0xffffff,1.245*j,0,.16)
 m.material.map=texture((c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,0);g.addColorStop(j<0?1:0,'#b99976');g.addColorStop(.5,'#fff3d5');g.addColorStop(j>0?1:0,'#f6e1c2');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#a0877440';for(let i=120;i<h;i+=53)c.fillRect(0,i,w,2)
 c.fillStyle='#532630';c.textAlign='center';c.font='italic 52px C, serif'
 let lines=[''];for(let word of (j<0?'Dear you,':q.pages[k]).split(' ')){let i=lines.length-1;if(c.measureText(lines[i]+word).width>415)lines.push('');lines[lines.length-1]+=word+' '}
 lines.forEach((l,i)=>c.fillText(l,w/2,310+65*(i-(lines.length-1)/2)))
 c.font='34px C';c.fillText(j<0?'♡':String(k+1),w/2,537)
 },512,600)
 }
}
function rose(){
 let stem=mesh(new T.CylinderGeometry(.034,.023,1.68),0x346441,0,-.59)
 for(let j of [-1,1]){let leaf=mesh(new T.SphereGeometry(.3,12,8),0x42774c,j*.23,-.7+j*.19);leaf.scale.set(1.16,.36,.13);leaf.rotation.z=j*.62}
 for(let i=0;i<31;i++){
 let a=group(model);a.rotation.y=i*2.4;a.position.y=.03+(1-i/31)*.29
 let p=mesh(new T.SphereGeometry(1,10,7,0,pi),new T.Color().setHSL(.95+i*.001,.87,.26+i*.008),0,.39,0,a,{roughness:.35})
 p.scale.set(.23+i*.011,.55,.24+i*.006);petals.push(a)
 }
}
function crystal(){
 for(let j of [-1,1]){
 let s=new T.Shape();s.moveTo(0,-1);s.bezierCurveTo(.24*j,-.66,1.19*j,-.17,j,.53);s.bezierCurveTo(.88*j,1.06,.31*j,1.11,0,.65)
 let a=mesh(new T.ExtrudeGeometry(s,{depth:.39,bevelThickness:.22,bevelSize:.08,bevelSegments:5,curveSegments:16}),0xff94b5,0,0,-.28,model,{transparent:true,opacity:.29,flatShading:true,roughness:.12,depthWrite:false})
 a.scale.setScalar(1.53);halves.push(a)
 let line=new T.Line(new T.BufferGeometry().setFromPoints(s.getPoints(60).map(p=>new T.Vector3(p.x,p.y,.52))),new T.LineBasicMaterial({color:0xffe3d8}));a.add(line)
 }
}
function objects(){
 if(model){scene.remove(model);model.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})}
 model=group(scene);hands=[];wings=[];petals=[];halves=[]
 if(n===0)envelope()
 if(n===2)book()
 if(n===3){
 let face=mesh(new T.CircleGeometry(1.36,64),0xffe8c8)
 mesh(new T.TorusGeometry(1.4,.09,12,60),0xcd8a38,0,0,0,model,{metalness:.52})
 for(let i=0;i<12;i++){let a=i*pi/6;box(.032,.16,.02,0x4f2330,1.18*Math.sin(a),1.18*Math.cos(a),.04).rotation.z=-a}
 for(let l of [.72,1.04]){let g=group(model);box(.05,l,.04,0x57273b,0,l/2,.08,g);hands.push(g)}
 }
 if(n===4||n===6)rose()
 if(n===6)crystal()
 if(n===5)for(let i=0;i<3;i++){
 let g=group(model);g.position.set((i-1)*1.88,i===1?.42:-.44,0);g.rotation.z=(1-i)*.35
 for(let j of [-1,1]){
 let a=group(g);wings.push(a)
 for(let d of [-1,1]){let m=mesh(new T.SphereGeometry(1,12,8),[0xffab81,0xff82ac,0xb39aff][i],.35*j,d*.27,0,a,{emissive:0x7f2b34});m.scale.set(d>0?.56:.37,.25,.055);m.rotation.z=j*d*.74}
 }
 }
}
function size(){if(!render||!stage.clientHeight)return
 let r=stage.clientWidth/stage.clientHeight,h=Math.max(2,3.06/r);camera.left=-r*h;camera.right=r*h;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();render.setSize(stage.clientWidth,stage.clientHeight,false)}
new ResizeObserver(size).observe(stage)
onpointermove=e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}
const dust=$('#dust'),ctx=dust.getContext('2d'),dots=Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()])
function frame(t){
 requestAnimationFrame(frame)
 if(dust.width!==innerWidth||dust.height!==innerHeight){dust.width=innerWidth;dust.height=innerHeight}
 let w=dust.width,h=dust.height,s=slow?0:t*.001
 ctx.clearRect(0,0,w,h)
 dots.forEach(([x,y,r],i)=>{
 let X=(x*w+Math.sin(s*.4+i)*18),Y=((y+1-s*(.004+.009*r)%1)%1)*h
 ctx.globalAlpha=.6+.36*Math.sin(s*1.8+i);ctx.fillStyle=i%3?'#ffdfae':'#fff'
 ctx.beginPath();ctx.arc(X,Y,r*1.55+.32,0,7);ctx.fill()
 if(i%9===0){ctx.fillRect(X-4,Y,8,.8);ctx.fillRect(X,Y-5,.8,10)}
 if(answer==='yes'&&!slow){let d=(s*.54+x*.05+Math.floor(i/32)*.31)%1,a=i*2.4;ctx.globalAlpha=1-d;ctx.fillStyle=['#ff9ab3','#ffe298','#d2adff'][i%3];ctx.fillRect((.14+Math.floor(i/32)*.21)*w+Math.cos(a)*d*180,h*.23+Math.sin(a)*d*180+d*d*90,3,3)}
 })
 if(!render||stage.hidden)return
 open+=(goal-open)*(slow?1:.08)
 model.rotation.set(slow?0:-py*.1,slow?0:Math.sin(s*.7)*.085+px*.15,n===0?-.075:0);model.position.y=.08*Math.sin(s*1.4)
 if(n===0){flap.rotation.x=-open*2.8;model.position.y-=open*.85}
 if(n===2&&!slow)model.rotation.y+=.55*Math.exp(-(t-start)/145)
 hands.forEach((a,i)=>a.rotation.z=-s*(i?2:.16))
 wings.forEach((a,i)=>a.rotation.y=Math.sin(s*5+Math.floor(i/2))*1.1)
 petals.forEach((a,i)=>a.rotation.x=(.16+i*.013)*(n===4?2.3:1+open*1.6))
 halves.forEach((a,i)=>{a.position.x=(i?1:-1)*open*1.55;a.material.opacity=.28-.22*open;a.scale.setScalar(1.5+.04*Math.sin(s*4))})
 render.render(scene,camera)
}
let audio=$('audio'),sound=$('#sound'),chosen=false
async function music(){chosen=true;audio.volume=.38;if(audio.paused){try{await audio.play()}catch{}}else audio.pause();$('#sound span').textContent=audio.paused?'Sound off':'Sound on'}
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
 goal=open=n===6&&k?1:0;start=performance.now();objects();size()
 $('#back').hidden=!n||n>7;$('#num').textContent='0'+Math.min(8,n+1)
 $('#progress').innerHTML=Array.from({length:8},(_,i)=>'<span class="'+(i===Math.min(7,n)?'active':'')+'"></span>').join('')
 let actions=$('#actions');actions.replaceChildren()
 function add(txt,fn,arrow=false){let b=document.createElement('button');b.className='cta';b.textContent=txt;if(arrow)b.innerHTML+='<svg viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>';b.onclick=fn;actions.append(b)}
 if(n===7){
 let question=document.createElement('p');question.textContent=q.question;question.style.color='#ffdfc6';$('p').append(question)
 ;['Yes, I’d love to','I need some time','I don’t feel the same'].forEach((a,i)=>add(a,()=>go(8+i)))
 }else add(btn,next,true)
 if(n===8)add('Save a keepsake',()=>{
 let a=document.createElement('canvas');a.width=1080;a.height=1400;let c=a.getContext('2d'),im=new Image();im.onload=()=>{c.drawImage(im,0,0,1080,1400);c.textAlign='center';c.fillStyle='#fff2dc';c.font='italic 94px C';c.fillText('A beautiful beginning',540,640,960);c.font='42px C';c.fillText(new Date().toLocaleDateString('en-GB',{dateStyle:'long'}),540,740);let l=document.createElement('a');l.href=a.toDataURL();l.download='a-beginning.png';l.click()};im.src='phone.webp'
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
show();requestAnimationFrame(frame)
