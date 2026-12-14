// Only parse the exact archives from the catalog. Local archives stay in this browser.
async function digest(buffer){
 const bytes=await crypto.subtle.digest('SHA-256',buffer)
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
async function entry(zip,index){
 const d=new DataView(zip)
 let end=d.byteLength-22
 while(d.getUint32(end,true)!==0x06054b50)end--
 let p=d.getUint32(end+16,true)
 for(let i=0;i<index;i++)p+=46+d.getUint16(p+28,true)+d.getUint16(p+30,true)+d.getUint16(p+32,true)
 const local=d.getUint32(p+42,true),start=local+30+d.getUint16(local+26,true)+d.getUint16(local+28,true)
 const compressed=zip.slice(start,start+d.getUint32(p+20,true))
 if(!d.getUint16(p+10,true))return compressed
 return new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()
}
async function picture(bytes,name){
 if(!/\.tga$/i.test(name))return createImageBitmap(new Blob([bytes]),{premultiplyAlpha:'none'})
 const src=new Uint8Array(bytes),d=new DataView(bytes)
 const w=d.getUint16(12,true),h=d.getUint16(14,true),stride=src[16]/8
 if(src[2]!==2)throw Error('TGA 贴图格式错误')
 const im=new ImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=18+src[0]+stride*(y*w+x),b=4*((src[17]&32?y:h-y-1)*w+x)
  im.data[b]=src[a+2];im.data[b+1]=src[a+1];im.data[b+2]=src[a];im.data[b+3]=stride===4?src[a+3]:255
 }
 return createImageBitmap(im,{premultiplyAlpha:'none'})
}
async function decode(zip,id){
 const meta=catalog[id]
 if(await digest(zip)!==meta.hash)throw Error('版本不匹配，请选择对应角色的原始 ZIP')
 const bytes=await entry(zip,meta.pmx)
 const obj=parseModel(bytes,meta)
 const {bones,N,skin,vertices,materials}=obj
 const keys=['上半身','上半身2','頭','右目','左目','右腕','左腕','左ひじ','左手首']
 const ids=keys.map(key=>bones.findIndex(a=>a.label===key))
 if(ids.includes(-1)||N>73000||bones.length>700)throw Error('角色骨架不匹配')
 const scale={noelle:1,odette:.87,feixiao:.804,grace:.86,robin:.855}[id]
 const rig=new Float32Array(bones.length*4)
 const groups=bones.map(({label,parent,pos},i)=>{
  rig.set([...pos.map(x=>x*scale),parent],4*i)
  return /hair|髪|髮|发/i.test(label)?1:/^(裙|下擺|下摆|q_|飘带)/i.test(label)?2:0
 })
 for(let i=0;i<N*8;i+=8){
  for(let k=0;k<3;k++)vertices[i+k]*=scale
  for(let k=i;k<i+8;k+=2)if(skin[k]>=bones.length)skin[k]=skin[k+1]=0
 }
 const names=[],parts=[]
 const kind=label=>/^(颜|颜2)$/.test(label)?3:/肌/.test(label)?1:/^(髪|髮|发|前髪)/.test(label)?4:/金属|金屬|宝珠|饰|宝石/.test(label)?5:/眉|睫|目|口|舌|齿|瞳|眼|二重|biaoq/.test(label)?2:7
 for(const [i,a] of materials.entries()){
  if(!a.alpha||a.label==='目影'||a.label==='髮+'){parts.push([-1,0,a.count,0]);continue}
  if(!names.includes(a.file))names.push(a.file)
  parts.push([names.indexOf(a.file),a.flags,a.count,id==='noelle'?i:kind(a.label)])
 }
 const reflect=['mc3.png','spa.png','sp.tga'].find(x=>x in meta.files)
 if(!names.includes(reflect))names.push(reflect)
 const images=await Promise.all(names.map(async name=>{
  if(!(name in meta.files))throw Error('缺少贴图 '+name)
  const im=await picture(await entry(zip,meta.files[name]),name)
  const limit=slow||id==='odette'||innerWidth<700?1024:2048
  const factor=limit/Math.max(im.width,im.height)
  if(factor>=1)return im
  const small=await createImageBitmap(im,{resizeWidth:Math.round(im.width*factor),resizeHeight:Math.round(im.height*factor),resizeQuality:'high',premultiplyAlpha:'none'})
  im.close()
  return small
 }))
 const eye=bones[ids[4]].pos
 return {...obj,rig,groups,ids,parts,images,cap:names.indexOf(reflect),focus:[eye[2]*scale+.13,eye[1]*scale,7.95*scale],delta:expressions(bytes,obj,scale)}
}
function expressions(bytes,{N,morphs},scale){
 const data=new DataView(bytes),v=data.getUint8(11),h=data.getUint8(15)
 const delta=new Float32Array(N*15)
 const frames=[{'まばたき':1},{'笑い':1,'にこり':.6,'口角上げ':.72,'あ':.27},{'ウィンク':1,'にやり':.62,'にこり':.45},{'びっくり':.85,'上':.5,'お':.55},{'真面目':1,'じと目':.5,'口角下げ':.6}]
 const idx=(p,size)=>size===1?data.getUint8(p):size===2?data.getUint16(p,true):data.getUint32(p,true)
 function add(frame,m,w,level=0){
  if(!m||level>4)return
  let p=m.start
  for(let i=0;i<m.count;i++){
   if(m.type===0){add(frame,morphs[idx(p,h)],w*data.getFloat32(p+h,true),level+1);p+=h+4}
   else if(m.type===1){
    const a=3*(frame*N+idx(p,v));p+=v
    for(const j of [0,2,1]){delta[a+j]+=w*scale*data.getFloat32(p,true);p+=4}
   }
  }
 }
 frames.forEach((map,i)=>Object.entries(map).forEach(([key,w])=>add(i,morphs.find(m=>m.label===key),w)))
 return delta
}
