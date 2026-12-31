import * as T from 'three'
export function software(stage){
 const cv=document.createElement('canvas'),c=cv.getContext('2d')
 stage.append(cv)
 let last=0
 return {setSize(w,h){cv.width=w*1.5;cv.height=h*1.5;last=0},
 render(scene,camera){
 let time=performance.now();if(time-last<52)return;last=time
 const w=cv.width,h=cv.height,scale=h/(camera.top*2),list=[]
 scene.updateMatrixWorld()
 c.clearRect(0,0,w,h)
 scene.traverse(m=>{
 if(!m.isMesh)return
 let g=m.geometry,attr=g.attributes.position,idx=g.index?.array,points=[]
 for(let i=0;i<attr.count;i++)points.push(new T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld))
 const mat=m.material
 if(mat.userData?.isBookPage&&mat.map?.image){
 let [a,b,d]=[16,17,18].map(i=>points[i]),im=mat.map.image
 list.push({img:im,w:im.width,h:im.height,a,b,d,z:20});return}
 for(let i=0;i<(idx?.length||points.length);i+=3){
 const a=points[idx?idx[i]:i],b=points[idx?idx[i+1]:i+1],d=points[idx?idx[i+2]:i+2]
 const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
 if(normal.z<=0&&g.type!=='ShapeGeometry')continue
 let light=.61+.57*Math.max(0,-.45*normal.x+.55*normal.y+.71*normal.z)
 let col=mat.color.clone().multiplyScalar(light).addScalar(.23*Math.pow(Math.max(0,normal.z*.94+normal.y*.3-normal.x*.15),22)*(.99-mat.roughness))
 list.push({a,b,d,z:(a.z+b.z+d.z)/3,color:col.getStyle(),opacity:mat.opacity})
 }
 })
 list.sort((a,b)=>a.z-b.z)
 c.lineWidth=.7;c.lineJoin='round'
 for(let {a,b,d,color,opacity,img,w:iw,h:ih} of list){
 const x=w/2+a.x*scale,y=h/2-a.y*scale
 if(img){c.save();c.setTransform((b.x-a.x)*scale/iw,(a.y-b.y)*scale/iw,(d.x-a.x)*scale/ih,(a.y-d.y)*scale/ih,x,y);c.drawImage(img,0,0);c.restore();continue}
 c.globalAlpha=opacity;c.fillStyle=c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(w/2+b.x*scale,h/2-b.y*scale);c.lineTo(w/2+d.x*scale,h/2-d.y*scale);c.closePath();c.fill();c.stroke()
 }
 c.globalAlpha=1
 }}
}
