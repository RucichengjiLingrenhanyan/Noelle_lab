// Only rendered frames are served. A locally cached archive takes precedence.
function startMotion(){
 const id=location.hash.slice(1),base='motion/'+id+'/'
 const badge=document.createElement('span')
 badge.textContent='多角度动画'
 badge.style.cssText='color:#f7e7c7;align-self:center;font-size:12px;grid-column:1/-1;flex-basis:100%;text-align:left'
 if(id==='odette'||id==='grace')badge.title='导入原版 ZIP 可启用实时 3D'
 for(const key of ['look','hair','light','old','pause'])$('#'+key).remove()
 $('#actions').prepend(badge)
 if(id==='salt'){
  const button=document.createElement('button')
  button.id='studio';button.textContent='Blender';button.title='查看 Blender 工程渲染'
  $('#actions').append(button)
  button.onclick=()=>parent.showRenders()

 }
 $('#msg').hidden=true
 onresize=resize;resize()
 let shown=null,request=0,displayed=0,angle=0,size=1,x=0,y=0,timer,mode=''
 function layout(){
  if(!shown)return
  const h=innerHeight
  const height=shown.dataset.face?Math.min(.84*h,innerWidth*1.12):h
  Object.assign(shown.style,{height:height*size+'px',left:innerWidth/2+x+'px',top:h*.53+y+'px'})
 }
 addEventListener('resize',layout)
 function show(name,duration=0){
  if(name===mode&&!duration)return
  mode=name
  clearTimeout(timer)
  const n=++request,img=new Image()
  img.draggable=false;img.alt=''
  img.style.cssText='position:absolute;transform:translate(-50%,-50%);pointer-events:none'
  if(name.startsWith('face')){
   img.dataset.face='1'
   img.style.maskImage='linear-gradient(black 83%,transparent)'
  }
  img.onload=()=>{
   // Keep dragging responsive when several angles are still downloading.
   if(n!==request&&!(n>displayed&&name.startsWith('turn')&&mode.startsWith('turn')))return
   displayed=n
   shown?.remove();shown=img;layout();canvas.before(img)
   parent.loaded(id)
   if(n===request&&(name==='idle'||name.startsWith('turn'))){
    const index=Number(name.slice(4))||0
    for(const offset of [-1,1]){
     const next=new Image()
     next.fetchPriority='low'
     next.src=base+'turn'+((index+offset+48)%48)+'.webp?v=3'
    }
   }
   if(duration)timer=setTimeout(()=>show('idle'),duration)
  }
  img.onerror=()=>{
   if(n!==request)return
   if(name==='turn0')parent.loadFailed('画面加载失败',id)
   else{spin=false;show('turn0')}
  }
  img.src=base+name+'.webp?v=3'
 }
 function reset(){
  spin=false;angle=x=y=0;size=1;mark(0);mark(0,'nav')
 }
 function turn(){
  const i=(Math.round(angle)%48+48)%48
  show('turn'+i);mark(0,'nav')
 }
 function choose(i){
  if(i===5)return parent.toggleFullscreen()
  if(i===3){
   spin=!spin;mark(-1)
   if(spin){if(mode.startsWith('face')){size=1.85;y=innerHeight*.32}turn()}
   return
  }
  reset()
  if(i===1){size=1.85;y=innerHeight*.32}
  show(i===2?'face0':i===1?'turn0':'idle');layout();mark(i===4?0:i)
 }
 ;[...$('aside').children].forEach((b,i)=>b.onclick=()=>choose(i))
 ;[...$('nav').children].forEach((b,i)=>b.onclick=()=>{
  reset();mark(2);mark(i,'nav');show('face'+i);layout()
 })
 for(const [name,count] of [['wave',48],['bow',40]]){
  $('#'+name).onclick=()=>{reset();show(name,count*67)}
 }
 function zoomBy(factor){
  const next=clamp(size*factor,.55,3.8)
  if(!mode.startsWith('face'))y+=(next-size)*innerHeight*.34
  size=next
  if(mode==='idle'&&next>1.03)show('turn0')
  if(mode==='turn0'&&next<=1.03&&!spin)show('idle')
  mark(-1);layout()
 }
 canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))}
 canvas.ondblclick=()=>choose(4)
 canvas.onpointermove=e=>{
  const old=pts.get(e.pointerId);if(!old)return
  spin=false;mark(-1)
  let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
  if(pts.size>1||e.buttons!==1||e.shiftKey){
   if(pts.size>1){
    const other=[...pts.values()].find(p=>p!==old)
    const dist=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
    zoomBy(dist(e)/dist(old));dx/=2;dy/=2
   }
   x+=dx
  }else if(dx){
   if(mode.startsWith('face')){size=1.85;y=innerHeight*.32}
   angle+=dx/Math.min(12,innerWidth/45);turn()
  }
  y+=dy;layout();pts.set(e.pointerId,e)
 }
 // Advance only after the last image loaded, even on a slow connection.
 setInterval(()=>{
  if(!spin||document.hidden||!shown?.src.endsWith('/'+mode+'.webp?v=3'))return
  angle++;turn()
 },115)
 choose(0)
}
