const el=s=>document.querySelector(s)
const info={
 noelle:['诺艾尔','Noelle','原神 · 蒙德','https://activity.hdslb.com/blackboard/static/20240621/d32c2bb79f59192cb072d7bf79b61c6d/ULlGITsyJm.zip'],
 odette:['奥黛塔','Odette','原神','https://www.aplaybox.com/details/model/rYV8y6Ai3yyZ'],
 feixiao:['飞霄','Feixiao','崩坏：星穹铁道','https://activity.hdslb.com/blackboard/maxfiles/6a116206859e3782d423a9fed488a27d/1725879800506.zip'],
 grace:['格莉丝','Grace','绝区零 · 白祇重工','https://www.aplaybox.com/details/model/BowfeY5JQE7v'],
 robin:['知更鸟','Robin','崩坏：星穹铁道','https://activity.hdslb.com/blackboard/maxfiles/d0f1584af802138e3e94a47e7d419635/1715061714157.zip']
}
const variants={
 noelle:{noelle:'原神 · 原版',cyan:'Cyan小萌新',happy:'happiness'},
 robin:{robin:'星穹铁道 · 原版',zzz:'绝区零 · 常服',skin:'绝区零 · 皮肤',salt:'盐汽水的猫咪',hira:'hiragara · FBX'}
}
const family={}
for(const [base,options] of Object.entries(variants)){
 for(const [id,label] of Object.entries(options)){
  family[id]=base
  if(id!==base)info[id]=[info[base][0],info[base][1],label,'']
 }
}
const versions=el('#versions'),board=el('#board')
versions.onchange=()=>location.hash=versions.value
function showRenders(){
 const dialog=el('#renders')
 for(const img of dialog.querySelectorAll('img'))if(!img.hasAttribute('src'))img.src='motion/salt/'+img.dataset.file
 dialog.showModal()
}
el('#renders button').onclick=()=>el('#renders').close()
function updateVersions(base,id){
 const group=variants[base]
 el('#switcher').hidden=!group
 if(!group)return
 versions.setAttribute('aria-label',info[base][0]+'版本')
 versions.replaceChildren(...Object.entries(group).map(([key,label])=>new Option(label,key)))
 versions.value=id
}
function renderGrid(pose){
 const base=family[active],grid=el('#grid')
 grid.replaceChildren()
 for(const [id,label] of Object.entries(variants[base])){
  const button=document.createElement('button'),img=new Image()
  img.src=(id===base?'stills/':'motion/')+id+'/'+pose+'.webp?v=4'
  img.alt=label;img.draggable=false
  button.append(img,document.createTextNode(label))
  button.setAttribute('aria-pressed',id===active)
  button.onclick=()=>{board.close();location.hash=id}
  grid.append(button)
 }
 for(const b of el('#poses').children)b.setAttribute('aria-pressed',b.dataset.pose===pose)
 grid.classList.toggle('faces',pose==='face0')
}
el('#showGrid').onclick=()=>{
 el('#boardTitle').textContent=info[active][0]+' · 版本对比'
 renderGrid('turn0');board.showModal()
}
el('#dismiss').onclick=()=>board.close()
for(const b of el('#poses').children)b.onclick=()=>renderGrid(b.dataset.pose)
const memory=new Map(),poster=el('#poster'),panel=el('#panel'),choices=el('#choices')
let active,controller,angle=0,drag
function saved(id,blob){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('character-archives',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('files',blob?'readwrite':'readonly'),store=tx.objectStore('files')
   const op=blob?store.put(blob,id):store.get(id)
   tx.oncomplete=()=>{db.close();resolve(op.result)}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
function message(text,options=false){
 panel.hidden=false;choices.hidden=!options;el('#status').textContent=text
}
function showAngle(){
 const i=((Math.round(angle)%24)+24)%24
 if(!info[active][3].endsWith('.zip')){
  poster.src='motion/'+active+'/turn'+(2*i)+'.webp?v=3';return
 }
 poster.src='views/'+active+'/'+i+'.webp'
}
poster.onpointerdown=e=>{poster.setPointerCapture(e.pointerId);drag=[e.clientX,angle]}
poster.onpointermove=e=>{if(drag){angle=drag[1]+(e.clientX-drag[0])/16;showAngle()}}
poster.onlostpointercapture=()=>drag=null
function toggleFullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen()
 else message('当前浏览器不支持全屏')
}
function compare(enabled){
 document.body.classList.toggle('dual',enabled)
 el('#original').replaceChildren()
 el('#split').textContent=enabled?'退出对比':'左右对比'
 if(enabled){
  const ref=document.createElement('iframe')
  ref.src=el('#compare').href;ref.title='Robin in C 原项目';ref.referrerPolicy='no-referrer'
  el('#original').append(ref)
 }
}
el('#split').onclick=()=>compare(!document.body.classList.contains('dual'))
window.addEventListener('resize',()=>{if(innerWidth<=1120||innerHeight<=780)compare(false)})
function loadFailed(reason,id=active){
 if(id!==active)return
 el('#stage').replaceChildren()
 poster.hidden=false;showAngle()
 if(!info[id][3])return message('暂时无法加载动画 · 左右拖动预览')
 message(reason+' · 左右拖动预览',true)
}
function loaded(id){
 if(id!==active)return
 panel.hidden=true;poster.hidden=true;el('iframe').style.opacity='1'
}
async function getArchive(id){return memory.get(id).arrayBuffer()}
async function select(id){
 if(!Object.hasOwn(info,id))id='noelle'
 board.close();el('#renders').close()
 const base=family[id]||id,robin=base==='robin'
 compare(false);el("#split").hidden=!robin
 updateVersions(base,id)
 el('#choices a').hidden=!info[id][3]
 active=id;controller?.abort();controller=new AbortController()
 const {signal}=controller
 const [cn,en,game,url]=info[id]
 el('#stage').replaceChildren()
 document.title=cn+' · '+game+' · 角色图鉴'
 el('h1').textContent=en;el('h2').textContent=cn;el('small').textContent=game
 el('#compare').hidden=!robin;el('#choices a').href=url
 for(const b of el('#cast').children)b.setAttribute('aria-current',b.dataset.id===base)
 angle=0;poster.hidden=false;showAngle();message('正在加载'+cn+'…')
 try{
  let file=memory.get(id)||await saved(id).catch(()=>null)
  if(signal.aborted)return
  const motion=!file&&!url.endsWith('.zip')
  if(!file&&!motion){
   const response=await fetch(url,{referrerPolicy:'no-referrer',signal:AbortSignal.any([signal,AbortSignal.timeout(30000)])})
   if(!response.ok)throw Error('网络不可用')
   const data=await response.arrayBuffer()
   if(id==='feixiao'){
    if(await digest(data)!=='288bf841b0112c32aa095cc97648e5d380cee8e6a368e86f4618558c95478eee')throw Error('飞霄版本不匹配')
    file=new Blob([await entry(data,1)])
   }else file=new Blob([data])
  }
  if(signal.aborted)return
  if(file)memory.set(id,file)
  const frame=document.createElement('iframe')
  frame.title=cn+(motion?' · 多角度动画':' · 3D');frame.allowFullscreen=true;frame.style.opacity='0'
  frame.src='stage.html?v=5'+(motion?'&mode=motion':'')+'#'+id;el('#stage').replaceChildren(frame)
 }catch(e){if(!signal.aborted)loadFailed('自动加载失败，请导入本地 ZIP')}
}
for(const [id,[name]] of Object.entries(info)){
 if(family[id]&&family[id]!==id)continue
 const b=document.createElement('button');b.dataset.id=id
 b.innerHTML='<img alt="" src="views/'+id+'/avatar.webp">'+name
 b.onclick=()=>{if(location.hash==='#'+id)select(id);else location.hash=id}
 el('#cast').append(b)
}
el('#import').onclick=el('#choices button').onclick=()=>el('input').click()
el('input').onchange=async e=>{
 const files=[...e.target.files];e.target.value=''
 let ids=[],bad=0
 for(let file of files){
  if(file.size>32*1024*1024){bad++;continue}
  let data=await file.arrayBuffer(),hash=await digest(data)
  if(hash==='288bf841b0112c32aa095cc97648e5d380cee8e6a368e86f4618558c95478eee'){
   data=await entry(data,1);hash=await digest(data);file=new Blob([data])
  }
  const id=Object.keys(catalog).find(k=>catalog[k].hash===hash)
  if(!id){bad++;continue}
  ids.push(id);memory.set(id,file)
  await saved(id,file).catch(()=>{})
 }
 if(bad)alert('有 '+bad+' 个文件与支持的原版 ZIP 不匹配。已识别 '+ids.length+' 个。')
 if(ids.length){
  const key=ids.includes(active)?active:ids[0]
  history.replaceState(null,'','#'+key);select(key)
 }
}
window.onhashchange=()=>select(location.hash.slice(1))
select(location.hash.slice(1))
