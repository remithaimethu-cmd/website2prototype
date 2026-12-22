import * as T from '../three.js'
export function mount(tank){
const box=document.querySelector('#model'),capacity=document.querySelector('#capacity'),scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,100),r=new T.WebGLRenderer({alpha:true,antialias:true}),g=new T.Group()
box.append(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,2));cam.position.set(0,1.3,6);cam.lookAt(0,0,0);scene.add(g,new T.HemisphereLight(0xffffff,0x86aeff,2))
let key=new T.DirectionalLight(0xffffff,3);key.position.set(3,4,3);scene.add(key)
const mesh=(geo,color,y=0)=>{let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.32,side:T.DoubleSide}));m.position.y=y;g.add(m);return m}
const cyl=(a,b,h,y,c)=>mesh(new T.CylinderGeometry(a,b,h,96),c,y)
let fill,lid,flow=[],open=false,down=false,last,aim=1
if(tank){
let c=0x141b2b;cyl(1,1,1.95,-.16,c);cyl(.51,1,.33,.98,c);cyl(.48,.48,.14,1.2,c);lid=cyl(.56,.56,.15,1.32,0x0754b6)
for(let j=0;j<7;j++)mesh(new T.TorusGeometry(1,.045,12,80),c,j*.27-1).rotation.x=Math.PI/2
for(let y of [-.91,.65]){let a=cyl(.085,.085,.24,y,0x87949d);a.rotation.z=1.57;a.position.x=1.06}
const control=document.createElement('label')
control.className='fillLevel'
control.innerHTML='Water level <output></output><input type="range" value="60" min="0" max="100" aria-label="Water level">'
box.append(control)
g.children.forEach(part=>{if(part===lid)return;part.material.transparent=true;part.material.opacity=.38;part.material.depthWrite=false})
fill=cyl(.97,.97,1,0,0x03baff)
const slider=control.querySelector('input')
function level(){
 const h=1.93*slider.value/100
 fill.visible=h>0;fill.scale.y=h;fill.position.y=-1.12+h/2
 control.querySelector('output').textContent=slider.value+'% · '+Math.round(capacity.value*slider.value/100)+' L'
}
slider.oninput=level
function size(){level();aim=.68+.38*Math.cbrt(Number(capacity.value)/2000)}size();capacity.addEventListener('change',size)
}else{
g.rotation.y=.8;g.rotation.x=.9
mesh(new T.LatheGeometry([[.65,-1.5],[.72,-1.5],[.72,1.5],[.65,1.5],[.65,-1.5]].map(v=>new T.Vector2(...v)),100),0x1757bd)
for(let j=0;j<65;j++){let x=mesh(new T.SphereGeometry(.045,9,7),0x00c8ff);x.position.set(Math.cos(j)*.44,j*.05-1.5,Math.sin(j)*.44);x.visible=false;flow.push(x)}
}
document.querySelector('#explode').onclick=e=>{open=!open;e.target.textContent=tank?(open?'Close lid':'Lift lid'):(open?'Hide flow':'Show flow');flow.forEach(x=>x.visible=open);if(!tank){g.children[0].material.transparent=true;g.children[0].material.opacity=open?.29:1}}
r.domElement.onpointerdown=e=>{down=true;last=e;r.domElement.setPointerCapture(e.pointerId)}
r.domElement.onpointermove=e=>{if(!down)return;g.rotation.y+=(e.clientX-last.clientX)*.012;g.rotation.x+=(e.clientY-last.clientY)*.012;last=e}
r.domElement.onlostpointercapture=()=>down=false
new ResizeObserver(()=>{let w=box.clientWidth,h=r.domElement.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.position.z=Math.max(6.6,5.3/cam.aspect);cam.updateProjectionMatrix()}).observe(box)
r.setAnimationLoop(()=>{if(box.hidden||!box.getClientRects().length)return;g.scale.setScalar(g.scale.x+(aim-g.scale.x)*.1);if(lid)lid.position.y+=((open?1.98:1.32)-lid.position.y)*.11;else if(open)flow.forEach(x=>x.position.y=x.position.y>1.52?-1.5:x.position.y+.022);r.render(scene,cam)})
}
