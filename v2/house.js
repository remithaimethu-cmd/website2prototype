import * as T from '../three.js'
export function build(box,reduced){
 const r=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 const canvas=r.domElement;box.prepend(canvas);r.setPixelRatio(Math.min(devicePixelRatio,1.6))
 camera.position.set(8,7,12);camera.lookAt(0,1.6,0)
 const home=new T.Group(),roof=new T.Group()
 home.add(roof);scene.add(home,new T.HemisphereLight(0xf1fbff,0x9fbbc8,2))
 let sun=new T.DirectionalLight(0xfff6de,2);sun.position.set(5,9,4);scene.add(sun)
 const mesh=(geo,c,x,y,z,g=home)=>{
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.63}))
 m.position.set(x,y,z);g.add(m);return m}
 const block=(x,y,z,w,h,d,c=0xf1eee4,g)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,g)
 const round=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,40),c,x,y,z)
 const blue=0x19436c,wood=0xb17e53
 block(0,-.35,0,7.4,.55,5.7,0x24466c)
 block(0,-.06,0,7.4,.09,5.7,0x87b99e)
 for(let y of [0,1.62]){
 block(-.35,y+.07,0,5.05,.13,3.6)
 block(-.35,y+.87,-1.7,5,1.58,.12)
 block(-2.8,y+.87,0,.12,1.58,3.5)
 block(-.7,y+.85,-.65,.1,1.5,2.05,0xcbdce1)
 for(let x of [-2.75,2])block(x,y+.87,1.7,.13,1.6,.13)
 for(let x of [-1.8,.68]){
 block(x,y+.95,-1.61,1.32,.93,.06,blue)
 block(x,y+.95,-1.56,.05,.95,.05)
 }
 block(1,y+.38,-1.14,1.87,.48,.59,wood)
 block(1,y+.65,-1.14,1.95,.07,.66)
 block(1,y+.7,-1.14,.65,.04,.34,blue)
 block(-1.8,y+.32,.56,1.35,.36,1.5,0x4170a4)
 block(-1.8,y+.54,.17,1.23,.14,.46)
 }
 block(-.35,3.29,0,5.3,.15,3.88,0xb7cfdb,roof)
 for(let i=0;i<2;i++)block(.55,3.4+i*.03,-.7+i*.98,2.5,.07,.87,0x17436a,roof)
 round(-1.75,3.96,0,.57,1.14,0x14283c)
 for(let j=0;j<6;j++)round(-1.75,3.48+j*.18,0,.6,.054,0x3c536c)
 round(-1.75,4.59,0,.42,.15,0x1474c6)
 for(let [x,z] of [[3,-1.7],[3.21,-.95],[-3.23,1.3]]){
 round(x,.48,z,.06,1,wood)
 mesh(new T.IcosahedronGeometry(.48,1),0x2f9779,x,1,z).scale.y=1.45
 }
 const lines=[
 [[-2.95,3.43,1.95],[2.32,3.43,1.95],[2.32,.23,1.95],[3.33,.23,1.95]],
 [[-1.75,4.51,0],[-2.48,4.51,0],[-2.48,.25,0],[-2.48,.25,2.4]],
 [[-1.75,3.58,.56],[.15,3.58,.56],[.15,2.56,.56],[.15,2.56,-1],[1,2.56,-1],[1,.92,-1]],
 [[1,.6,-1],[1,.36,-1],[1,.36,1.45],[1,-.21,1.45],[1,-.21,2.94]],
 [[-2.48,.25,2.4],[2.86,.25,2.4],[2.86,.25,.11],[2.86,1,.11],[3.2,1,.11]]
 ]
 let active=0
 const parts=lines.map((pts,i)=>{
 let path=new T.CurvePath()
 for(let j=1;j<pts.length;j++)path.add(new T.LineCurve3(new T.Vector3(...pts[j-1]),new T.Vector3(...pts[j])))
 let tube=mesh(new T.TubeGeometry(path,140,.075,10,false),blue,0,0,0)
 let dot=mesh(new T.SphereGeometry(.112,16,16),0xffffff,0,0,0)
 return {path,tube,dot}
 })
 let dragging=false,x,visible=false,frame,target=0,manual=false
 canvas.onpointerdown=e=>{dragging=true;x=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(dragging){target+=(e.clientX-x)*.012;x=e.clientX;manual=true}}
 canvas.onlostpointercapture=()=>dragging=false
 function select(i){
 active=i;parts.forEach(({tube,dot},j)=>{tube.material.color.setHex(i===j?0x00faff:0x235998);tube.material.emissive.setHex(i===j?0x00bbef:0x000000);dot.visible=i===j})
 if(!manual)target=[-.35,.31,-.61,-.23,.07][i]
 }
 function loop(time){
 if(!visible)return
 let p=parts[active];p.dot.position.copy(p.path.getPoint(reduced?.54:time%3900/3900))
 home.rotation.y+=(target-home.rotation.y)*(reduced?1:.085)
 roof.position.y+=((active===2||active===3?.97:0)-roof.position.y)*(reduced?1:.08)
 r.render(scene,camera);frame=requestAnimationFrame(loop)
 }
 new ResizeObserver(()=>{let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;let a=w/h,k=Math.max(4.35,5.05/a);camera.left=-k*a;camera.right=k*a;camera.top=k;camera.bottom=-k;camera.updateProjectionMatrix();r.setSize(w,h,false)}).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;cancelAnimationFrame(frame);if(visible)frame=requestAnimationFrame(loop)}).observe(canvas)
 return {canvas,select}
}
