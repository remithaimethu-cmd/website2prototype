import * as T from '../three.js'
export function start(root){
const box=root.querySelector('.scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.02,80),group=new T.Group()
box.append(renderer.domElement);renderer.setPixelRatio(Math.min(2,devicePixelRatio))
scene.add(group,new T.HemisphereLight(0xffffff,0x789cbd,2.1))
for(let [x,y,z,c,p] of [[-3,5,4,0xffffff,3],[4,-3,1,0x29aaff,3],[2,2,-2,0x62efff,5]]){let light=new T.DirectionalLight(c,p);light.position.set(x,y,z);scene.add(light)}
function piece(radius,inside,length,color){
let a=length/2,points=[[inside,-a],[radius-.025,-a],[radius,-a+.025],[radius,a-.025],[radius-.025,a],[inside,a],[inside,-a]].map(v=>new T.Vector2(...v))
let mesh=new T.Mesh(new T.LatheGeometry(points,96),new T.MeshPhysicalMaterial({color,roughness:.24,clearcoat:.75,side:T.DoubleSide,transparent:true}));group.add(mesh);return mesh}
let pipe1=piece(.78,.65,2.85,0x67839f),pipe2=piece(.78,.65,2.85,0x67839f),socket=piece(.92,.79,1.7,0x1c93ff),rings=[-1,1].map(()=>piece(.965,.91,.12,0x023790)),water=piece(.625,.001,5.6,0x02cafa)
let dots=new Float32Array(1200)
for(let i=0;i<400;i++){let a=Math.random()*6.28,d=Math.sqrt(Math.random())*.61;dots.set([d*Math.cos(a),Math.random()*5.6-2.8,d*Math.sin(a)],i*3)}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(dots,3));let spray=new T.Points(geo,new T.PointsMaterial({color:0xdcffff,size:.028,transparent:true}));group.add(spray)
const titles=['Inside a pressure pipe','A precise connection','See the flow'],copy=['Scroll to follow the open bore of a uPVC pipe.','Two lengths align with a connecting socket.','The outer wall fades to reveal the water path.'],clamp=n=>Math.min(1,Math.max(0,n)),smooth=n=>n*n*(3-2*n)
let visible=false,now=0,last=-1
function frame(){
if(!visible)return
let rect=root.getBoundingClientRect(),v=clamp((-rect.top/(rect.height-innerHeight)-.27)/.73),t=smooth(clamp(v*2)),assemble=smooth(clamp((v-.35)*3)),flow=smooth(clamp((v-.65)*3.4)),index=v<.32?0:v<.69?1:2
if(index!==last){root.querySelector('.caption small').textContent='0'+(index+1)+' / Pipe anatomy';root.querySelector('h2').textContent=titles[index];root.querySelector('.caption p').textContent=copy[index];last=index}
camera.position.z=1.3+t*(camera.aspect<1?10:7);group.rotation.x=Math.PI/2-t*1.25;group.rotation.z=t*1.19
pipe1.position.y=-1.45-(1-assemble)*1.12;pipe2.position.y=-pipe1.position.y
socket.material.opacity=1-flow*.83;rings.forEach((r,i)=>{r.position.y=(i?1:-1)*(.65+(1-assemble)*.35);r.material.opacity=1-.6*flow})
pipe1.material.opacity=pipe2.material.opacity=1-flow*.79
water.material.opacity=flow*.65;spray.material.opacity=flow
if(flow){for(let i=1;i<dots.length;i+=3)dots[i]=dots[i]>2.8?-2.8:dots[i]+.035;geo.attributes.position.needsUpdate=true}
renderer.render(scene,camera);now=requestAnimationFrame(frame)}
new ResizeObserver(()=>{let w=box.clientWidth,h=box.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}).observe(box)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;cancelAnimationFrame(now);if(visible)frame()}).observe(root)
}

