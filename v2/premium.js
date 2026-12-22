const asset=s=>s.startsWith('media/')?'/website2prototype/'+s:s
const limit=n=>Math.max(0,Math.min(1,n))
const format=n=>String(n).padStart(2,'0')
function onView(el,fn){
  new IntersectionObserver(([entry])=>fn(entry.isIntersecting)).observe(el)
}
function appear(el){
  if(reduced)return
  el.classList.add('rise')
  onView(el,yes=>{if(yes)el.classList.add('in')})
}
function section(cls,html){
  const s=document.createElement('section')
  s.className=cls;s.innerHTML=html;return s
}
function arrow(dir,fn){
  const b=document.createElement('button')
  b.className='circle '+(dir<0?'prev':'next')
  b.ariaLabel=dir<0?'Previous':'Next'
  b.innerHTML=icon('arr')
  b.onclick=fn
  return b
}
function galleryShow(root,slides,kind){
  const frame=document.createElement('div'),bar=document.createElement('div')
  frame.className='cinema '+kind;bar.className='playbar'
  let n=0,paused=reduced,visible=false,timer,swipe
  const dots=slides.map((x,i)=>{
    const b=document.createElement('button')
    b.ariaLabel=x.title;b.onclick=()=>show(i);return b
  })
  const pause=document.createElement('button')
  pause.className='circle play'
  function run(){
    clearTimeout(timer)
    pause.textContent=paused?'▶':'Ⅱ';pause.ariaLabel=paused?'Play':'Pause'
    bar.classList.toggle('running',visible&&!paused&&!document.hidden)
    if(visible&&!paused&&!document.hidden)timer=setTimeout(()=>show(n+1),7500)
  }
  pause.onclick=()=>{paused=!paused;run()}
  function show(i){
    n=(i+slides.length)%slides.length
    const s=slides[n]
    frame.innerHTML='<div class="film">'+img(s.pic,s.title)+'</div><div class="overlay"><span>'+format(n+1)+' / '+format(slides.length)+'</span><h3>'+s.title+'</h3><p>'+s.text+'</p>'+(s.url?btn(s.url,s.cta):'')+'</div>'
    dots.forEach((d,j)=>{d.className=j===n?'point selected':'point';d.setAttribute('aria-current',String(j===n))})
    run()
  }
  frame.addEventListener('touchstart',e=>swipe=e.touches[0].clientX,{passive:true})
  frame.addEventListener('touchend',e=>{let d=swipe-e.changedTouches[0].clientX;if(Math.abs(d)>55)show(n+Math.sign(d))})
  bar.append(arrow(-1,()=>show(n-1)),...dots,arrow(1,()=>show(n+1)),pause)
  root.append(frame,bar);show(0)
  onView(root,yes=>{visible=yes;run()})
  document.addEventListener('visibilitychange',run)
}
function opening(){
  const hero=$('.hero'),stage=$('.stage'),controls=$('.controls')
  const reel=document.createElement('div')
  reel.className='reel'
  hero.before(reel);reel.append(hero)
  const looks=[['Strength in <br>every <br><em>connection.</em>','National PVC · Sri Lanka'],['Four decades.<br><em>One promise.</em>','Our story'],['Building<br><em>Sri Lanka.</em>','Selected projects']]
  function show(){
    const [_,s,t,u,pic]=heroSlides[slide]
    stage.innerHTML='<div class="back" style="background-image:url('+asset(pic)+')"></div><div class="intro">'+tag(looks[slide][1])+'<h1>'+looks[slide][0].split('<br>').map(x=>'<span>'+x+'</span>').join('')+'</h1><p>'+s+'</p><div class="row">'+btn(u,t)+link(5,'Contact Us','outline')+'</div></div>'
    $('.index').innerHTML=format(slide+1)+'<i style="--step:'+slide+'"></i>03'
    hero.dataset.slide=slide
  }
  controls.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{slide=(slide+(i?1:2))%3;show()})
  show()
  if(reduced)return
  hero.insertAdjacentHTML('beforeend','<div class="cut"><div class="scene"></div><div class="caption">'+tag('01 / Pipe anatomy')+'<h2>Inside a pressure pipe</h2><p>Scroll to see the connection.</p><a href="#collection">Skip to products ↓</a></div></div>')
  const cut=$('.cut')
  const update=()=>{
    const r=limit(-reel.getBoundingClientRect().top/Math.max(1,reel.offsetHeight-hero.offsetHeight))
    const z=limit(r/.32)
    stage.style.setProperty('--depth',1+z*z*5)
    stage.style.setProperty('--copy',1-limit(z*2.3))
    stage.style.opacity=1-limit((z-.6)*2.5)
    controls.style.opacity=1-limit(z*3.5)
    const showing=r>.24
    stage.inert=controls.inert=showing
    cut.inert=!showing
    cut.style.opacity=limit((r-.21)*9)
    cut.style.transform='scale('+(1.35-.35*limit((r-.21)*7))+')'
  }
  update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update)
  import('./journey.js').then(m=>m.start(reel)).catch(()=>{cut.remove();reel.classList.add('flat');removeEventListener('scroll',update);removeEventListener('resize',update);stage.removeAttribute('style');controls.removeAttribute('style');stage.inert=controls.inert=false})
}
function highlights(){
  const collection=$('#collection')
  const highlights=section('highlights',heading('At a glance','The National difference.'))
  collection.before(highlights)
  const panels=all('.reason').map((x,i)=>({title:x.querySelector('h3').textContent,text:x.querySelector('p').textContent,pic:[gallery[1],gallery[4],gallery[3],projects[0][1],gallery[5],gallery[6]][i],url:url([17,1,1,27,5,17][i]),cta:['View certifications','Explore products','Explore products','Find a dealer','Talk to us','Our story'][i]}))
  galleryShow(highlights,panels,'high')
  $('.reason').parentElement.remove()
  $('.clients').nextElementSibling.remove()
  $('#collection > p').insertAdjacentHTML('afterbegin','<strong>Lead the Way with the Best in the Industry.</strong> ')
  const rail=$('.categories'),buttons=document.createElement('div')
  buttons.className='railButtons'
  for(let i of [-1,1])buttons.append(arrow(i,()=>rail.scrollBy({left:i*(rail.firstElementChild.offsetWidth+20),behavior:reduced?'instant':'smooth'})))
  rail.after(buttons)
  let start,origin,drag=false
  rail.onpointerdown=e=>{if(e.pointerType==='mouse'){start=e.clientX;origin=rail.scrollLeft;drag=false}}
  rail.ondragstart=e=>e.preventDefault()
  rail.onpointermove=e=>{if(start==null||!e.buttons)return;if(Math.abs(e.clientX-start)>6){drag=true;rail.setPointerCapture(e.pointerId);rail.classList.add('dragging');rail.scrollLeft=origin+start-e.clientX}}
  rail.onpointerup=rail.onpointercancel=()=>{start=null;rail.classList.remove('dragging');setTimeout(()=>drag=false,50)}
  rail.addEventListener('click',e=>{if(drag)e.preventDefault()},true)
  const blue=$('section.blue');blue.querySelector('.grid').remove()
  galleryShow(blue,projects.map(([s,pic],i)=>({title:s.split('\n')[0],text:s.split('\n')[1],pic,url:url(18)+'?project='+i,cta:'View project'})),'works')
}
function factory(){
  const quote=section('statement','<h2>'+('For over four decades, we’ve been connecting Sri Lanka.'.split(' ').map(s=>'<span>'+s+'</span>').join(' '))+'</h2>')
  $('.story').before(quote)
  const tour=section('factory',heading('Manufacturing','Inside National PVC.',url(17),'Our story')+'<div class="factoryGrid"><div class="steps"></div><div class="factoryPhoto"></div></div>')
  $('.story').after(tour)
  const data=[[7,'Extrusion','Inside the production line, PVC is formed into a continuous pipe.'],[5,'Process control','Operators monitor production on the factory floor.'],[1,'Material testing','The laboratory tests the tensile strength of the material.'],[3,'Quality inspection','Finished products are checked before dispatch.'],[8,'Distribution','Pipe stocks are prepared for projects across Sri Lanka.']]
  function step(n){
    const [p,t,s]=data[n]
    tour.querySelector('.factoryPhoto').innerHTML=img(gallery[p],aboutMedia[31+p][1])
    all('.steps button').forEach((el,i)=>el.setAttribute('aria-expanded',String(n==i)))
  }
  data.forEach(([,t,s],i)=>{
    const b=document.createElement('button')
    b.innerHTML='<b>'+format(i+1)+'</b><span>'+t+'<span>'+s+'</span></span>'
    b.onclick=()=>step(i);$('.steps').append(b)
  })
  step(0)
  if(!reduced){
    let previous=-1
    const animate=()=>{
      const pos=quote.getBoundingClientRect()
      const r=limit((innerHeight*.86-pos.top)/(pos.height*.95))
      quote.querySelectorAll('span').forEach((x,i)=>x.style.opacity=.15+.85*limit(r*10-i))
      const bounds=tour.getBoundingClientRect()
      const k=Math.min(4,Math.floor(limit((innerHeight*.72-bounds.top)/(bounds.height*.82))*5))
      if(k!==previous&&bounds.bottom>0&&bounds.top<innerHeight){step(k);previous=k}
    }
    addEventListener('scroll',animate,{passive:true});animate()
  }
}
function footprint(){
  const s=section('coverage split','<div>'+heading('Islandwide network','Wherever you build, we’re there.')+'<p>Find a distributor across Sri Lanka’s nine provinces.</p>'+btn(url(27),'Find a dealer')+'</div><svg viewBox="310 330 560 820" aria-label="Illustration of National PVC’s Sri Lankan distributor network"><path pathLength="1" d="M395 381 L478 361 Q516 356 520 397 L590 463 Q615 486 619 513 L685 566 706 650 Q751 682 777 746 L809 853 Q807 892 824 941 L780 1006 721 1047 Q632 1078 550 1093 Q466 1094 440 1010 L409 895 Q404 820 393 777 L379 666 415 718 428 612 414 548 447 501 464 422 501 396Z"/>'+join(places,([t,x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="6" style="--delay:'+(.45+i*.028)+'s"><title>'+t+'</title></circle>')+'</svg>')
  $('section.blue').after(s);onView(s,on=>{if(on)s.classList.add('drawn')})
}
function inspect(){
  const panel=section('inspection split','<div>'+heading('Product technology','Look beneath the surface.')+'<p>Drag the slider to reveal the flow path inside a pressure pipe.</p><input aria-label="Reveal pipe cross section" type="range" min="0" max="100" value="45"><div class="ends"><span>Exterior</span><span>Interior</span></div>'+btn(slug(0),'View specifications')+'</div><div class="slice"><div class="shell"></div><div class="bore"></div><div class="edge"></div></div>')
  $('#collection').after(panel)
  panel.querySelector('input').oninput=e=>panel.style.setProperty('--cut',e.target.value+'%')
}
function house(){
  const root=$('.network'),slot=root.querySelector('.split')
  const diagram=slot.querySelector('svg[viewBox="0 0 600 420"]')
  const shell=document.createElement('div');shell.className='house'
  diagram.replaceWith(shell);shell.append(diagram)
  shell.insertAdjacentHTML('beforeend','<button class="outline mode">View in 3D</button>')
  const toggle=shell.querySelector('.mode')
  let viewer,flat=true
  function switchMode(){
    flat=!flat;diagram.style.display=flat?'block':'none';viewer.canvas.hidden=flat
    toggle.textContent=flat?'View in 3D':'View diagram'
    if(!flat)viewer.select(Number($('.branches .on').dataset.zone))
  }
  toggle.hidden=true
  new IntersectionObserver(([entry],o)=>{
    if(!entry.isIntersecting)return
    o.disconnect()
    import('./house.js').then(m=>{
      viewer=m.build(shell,reduced)
      toggle.hidden=false;toggle.onclick=switchMode
      all('[data-zone]').forEach(b=>b.addEventListener('click',()=>viewer.select(Number(b.dataset.zone))))
      switchMode()
    }).catch(()=>{toggle.hidden=true})
  },{rootMargin:'400px'}).observe(root)
}
if(id===0){
  opening();highlights();factory();footprint();inspect();house()
  all('.factory .heading,.statement h2,.coverage .heading,.highlights .heading').forEach(appear)
}
// Carry the selected photo's on-screen position through a normal page navigation.
if(!reduced && id===1){
  document.addEventListener('click',e=>{
    const card=e.target.closest('#results .card a')
    if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
    const from=card.querySelector('img').getBoundingClientRect()
    sessionStorage.v2origin=JSON.stringify({path:card.pathname,from,time:Date.now()})
  })
}
if(!reduced && P[pid] && sessionStorage.v2origin){
  const {path,from,time}=JSON.parse(sessionStorage.v2origin)
  sessionStorage.removeItem('v2origin')
  if(location.pathname.replace(/\/$/,'')===path&&Date.now()-time<8000){
    main.classList.add('arriving')
    const photo=$('.zoom img')
    photo.loading='eager'
    Promise.all([document.fonts.ready,photo.decode()]).then(()=>{
      const to=photo.getBoundingClientRect()
      const dx=from.left+from.width/2-to.left-to.width/2
      const dy=from.top+from.height/2-to.top-to.height/2
      const ratio=Math.min(from.width/to.width,from.height/to.height)
      photo.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')'},{transform:'none'}],{duration:550,easing:'cubic-bezier(.2,.78,.28,1)'})
    }).catch(()=>{})
  }
}
