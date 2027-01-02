// Small depth-buffered renderer for devices without WebGL2.
import * as T from 'three'
export function raster(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 let w,h,img,zbuf
 const sun=new T.Vector3(-4,4,-6).normalize(),pv=new T.Matrix4(),mat=new T.Matrix4(),norm=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3()
 function render(world,cam){
 cam.updateMatrixWorld();world.updateMatrixWorld()
 pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 img.data.fill(0);zbuf.fill(Infinity)
 world.traverseVisible(o=>{
 if(!o.isMesh||o.isInstancedMesh||o.material.isShadowMaterial)return
 const geo=o.geometry,attr=geo.attributes.position,normals=geo.attributes.normal
 const col=o.material.color.clone().convertLinearToSRGB()
 mat.multiplyMatrices(pv,o.matrixWorld);norm.getNormalMatrix(o.matrixWorld)
 const values=new Float32Array(attr.count*4)
 for(let i=0;i<attr.count;i++){
 v.fromBufferAttribute(attr,i).applyMatrix4(mat)
 n.fromBufferAttribute(normals,i).applyNormalMatrix(norm)
 values[i*4]=(1+v.x)*w*.5;values[i*4+1]=(1-v.y)*h*.5;values[i*4+2]=v.z
 values[i*4+3]=.62+.19*n.y+.77*Math.max(0,n.dot(sun))
 }
 const p=values,ix=geo.index.array
 for(let j=0;j<ix.length;j+=3){
 const a=ix[j]*4,b=ix[j+1]*4,c=ix[j+2]*4
 const x=p[a],y=p[a+1],bx=p[b]-x,by=p[b+1]-y,cx=p[c]-x,cy=p[c+1]-y
 const det=bx*cy-by*cx
 if(det>=0||p[a+2]>1||p[b+2]>1||p[c+2]>1)continue
 const left=Math.max(0,Math.ceil(Math.min(x,p[b],p[c]))),right=Math.min(w-1,Math.max(x,p[b],p[c]))
 const top=Math.max(0,Math.ceil(Math.min(y,p[b+1],p[c+1]))),bottom=Math.min(h-1,Math.max(y,p[b+1],p[c+1]))
 for(let Y=top;Y<=bottom;Y++)for(let X=left;X<=right;X++){
 const u=((X-x)*cy-(Y-y)*cx)/det,q=((Y-y)*bx-(X-x)*by)/det,r=1-u-q
 if(u<0||q<0||r<0)continue
 const z=p[a+2]*r+p[b+2]*u+p[c+2]*q,k=Y*w+X
 if(z>=zbuf[k])continue
 zbuf[k]=z
 const intensity=255*(p[a+3]*r+p[b+3]*u+p[c+3]*q)
 img.data[4*k]=col.r*intensity;img.data[4*k+1]=col.g*intensity*.96;img.data[4*k+2]=col.b*intensity*.92;img.data[4*k+3]=255
 }
 }
 })
 ctx.clearRect(0,0,w,h)
 ctx.putImageData(img,0,0)
 }
 return {domElement:canvas,render,shadowMap:{},setPixelRatio(){},setSize(x,y){let k=Math.min(1,840/Math.max(x,y));w=canvas.width=Math.round(x*k);h=canvas.height=Math.round(y*k);img=ctx.createImageData(w,h);zbuf=new Float32Array(w*h)},setAnimationLoop(fn){function run(t){fn(t);requestAnimationFrame(run)}requestAnimationFrame(run)}}
}
