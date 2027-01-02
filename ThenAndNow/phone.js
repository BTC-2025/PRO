import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export async function mount(el){
 if(!el.isConnected)return;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,0.68,.01,10);
 cam.position.z=2.05;
 const rig=new T.Group();scene.add(rig);
 const model=(await new GLTFLoader().loadAsync('../film/Phone.glb')).scene;
 if(!el.isConnected)return;
 const box=new T.Box3().setFromObject(model);
 model.position.sub(box.getCenter(new T.Vector3()));
 model.traverse(m=>{if(m.isMesh)m.material=new T.MeshStandardMaterial({color:0xd2b087,metalness:.45,roughness:.26})});
 rig.add(model);
 const frame=new T.Mesh(new RoundedBoxGeometry(.447,.931,.073,6,.035),new T.MeshStandardMaterial({color:0xd2b087,metalness:.65,roughness:.23}));
 frame.scale.set(.93,.96,.73);rig.add(frame);
 const border=new T.Mesh(new RoundedBoxGeometry(.44,.925,.024,5,.012),new T.MeshStandardMaterial({color:0x101016}));border.position.z=.032;rig.add(border);
 const canvas=document.createElement('canvas');canvas.width=620;canvas.height=1340;
 const c=canvas.getContext('2d'),im=new Image();im.src='s.webp';await im.decode();
 c.beginPath();c.roundRect(0,0,620,1340,36);c.clip();
 const g=c.createLinearGradient(0,0,500,1340);g.addColorStop(0,'#27243a');g.addColorStop(.43,'#ab6554');g.addColorStop(1,'#170e24');c.fillStyle=g;c.fillRect(0,0,620,1340);
 c.drawImage(im,-380,285,1380,2070);
 const shade=c.createLinearGradient(0,700,0,1340);shade.addColorStop(0,'#170d1c00');shade.addColorStop(.9,'#160f20ed');c.fillStyle=shade;c.fillRect(0,700,620,640);
 c.fillStyle='#09070b';c.beginPath();c.roundRect(221,18,178,43,24);c.fill();
 c.textAlign='center';c.fillStyle='#ffeedb';c.font='28px sans-serif';c.fillText('Incoming call',310,144);c.font='72px sans-serif';c.fillText('Swathine',310,228);
 c.fillStyle='#25b87b';c.beginPath();c.arc(310,1117,72,0,Math.PI*2);c.fill();
 c.fillStyle='white';c.font='30px sans-serif';c.fillText('Tap to answer',310,1252);
 c.translate(310,1117);c.rotate(-.76);c.scale(3.6,3.6);c.translate(-12,-12);c.fill(new Path2D('M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.58a1 1 0 01-.25 1.01z'));
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const panel=new T.Mesh(new T.PlaneGeometry(.418,.901),new T.MeshBasicMaterial({map,transparent:true}));panel.position.z=.045;rig.add(panel);
 scene.add(new T.HemisphereLight(0xffe7df,0x8e96ad,2));const light=new T.DirectionalLight(0xffffee,4);light.position.set(-3,4,1);scene.add(light);
 const surface=document.createElement('canvas');const gl=surface.getContext('webgl2',{alpha:true,antialias:true}); if(!gl){canvas.className='flat';el.replaceChildren(canvas);return} const r=new T.WebGLRenderer({canvas:surface,context:gl,alpha:true,antialias:true});r.setSize(680,1000,false);
 if(!el.isConnected){r.dispose();return}
 const start=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function tick(){
 if(!el.isConnected){rig.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});map.dispose();r.dispose();return}
 let t=(performance.now()-start)/1000;
 if(!still){rig.rotation.y=-.16+.17*Math.cos(t*1.45)-.85*Math.exp(-5*t);rig.rotation.z=-.05+Math.sin(t*48)*.009*(t%2<.6);rig.rotation.x=-.06;}
 r.render(scene,cam);requestAnimationFrame(tick)
 }
 tick();el.replaceChildren(r.domElement);
}
