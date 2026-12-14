const motionMode=new URLSearchParams(location.search).get('mode')==='motion'
const $=s=>document.querySelector(s),canvas=$('#model'),gl=motionMode?null:canvas.getContext('webgl2',{antialias:true,alpha:true})
const gpu=gl?.getExtension('WEBGL_debug_renderer_info')
const slow=!!(gpu&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL)))
const eyes=['M8 10v1m8-1v1M9 15h6','M6 11q2-4 4 0m4 0q2-4 4 0M8 14q4 6 8 0','M7 10v1m7 0 3-1M9 15q4 3 7-1','M7 9v2m10-2v2M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0','M6 9l4 2m4 0 4-2M9 16q3-2 6 0']
const icons=['M4 8V4h4m8 0h4v4m0 8v4h-4M8 20H4v-4M12 8a2 2 0 1 0 .01 0M8 17q4-7 8 0','M3 21a9 8 0 0 1 18 0M12 3a4 4 0 1 0 .01 0','M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M9 10v1m6-1v1m-5 3q2 2 4 0','M5 8a8 8 0 1 1 0 9M2 4v5h5M10 9l5 3-5 3Z','M5 8a8 8 0 1 1 0 9M2 4v5h5','M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5']
let current=0,spin=false,target=[-1.39,0,.50,0,0],view=target.slice(),weights=[0,0,0,0],dirty=true
function buttons(parent,names,action){
 names.forEach((name,i)=>{
 const el=document.createElement('button'),face=parent=='nav'
 el.title=name;el.setAttribute('aria-label',name)
 el.innerHTML='<svg viewBox="0 0 24 24">'+(face?'<circle cx="12" cy="12" r="9.5"/>':'')+'<path d="'+(face?eyes[i]:icons[i])+'"/></svg>'+(face?name:'')
 el.onclick=()=>action(i);$(parent).append(el)
 })
}
function mark(index,parent='aside'){[...$(parent).children].forEach((el,i)=>el.classList.toggle('on',index==i||(parent=='aside'&&i==3&&spin)))}
function preset(i){
 if(i==5)return parent.toggleFullscreen()
 if(i==3){spin=!spin;return $('aside').children[3].classList.toggle('on',spin)}
 spin=false;if(i==4){i=0;current=0;mark(0,'nav')}
 target=[i?-Math.PI/2:-1.39,0,[0,.51,1][i],0,0];mark(i)
}
buttons('aside',['全身','半身','面部','自动旋转','重置','全屏'],preset)
buttons('nav',['自然','微笑','眨眼','惊讶','认真'],i=>{current=i;mark(i,'nav');if(target[2]<.46)preset(1)})
mark(1);mark(0,'nav')
$('footer').textContent=matchMedia('(pointer:coarse)').matches?'单指旋转　·　双指缩放或平移':'左键旋转　·　滚轮缩放　·　右键平移'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pts=new Map()
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
function zoom(d){target[2]=clamp(target[2]+d,-.28,1.17);mark(-1)}
canvas.onwheel=e=>{e.preventDefault();zoom(-.001*e.deltaY)}
canvas.onpointermove=e=>{
 const old=pts.get(e.pointerId);if(!old)return
 spin=false;mark(-1);let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
 if(pts.size>1||e.buttons!=1||e.shiftKey){
 if(pts.size>1){
 const other=[...pts.values()].find(a=>a!==old),dist=a=>Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY)
 zoom((dist(e)-dist(old))*.003);dx/=2;dy/=2}
 let s=23*Math.pow(.216,target[2])/innerHeight
 target[3]-=dx*s;target[4]+=dy*s
 }else{target[0]-=dx*.006;target[1]=clamp(target[1]+dy*.006,-1.3,1.3)}
 pts.set(e.pointerId,e)
}
canvas.ondblclick=()=>preset(4)
function resize(){
 const ratio=Math.min(Math.max(1.2,devicePixelRatio),1.8,(slow?800:1920)/Math.max(innerWidth,innerHeight)),w=canvas.width=$('#stars').width=innerWidth*ratio,h=canvas.height=$('#stars').height=innerHeight*ratio
 if(gl)gl.viewport(0,0,w,h);dirty=true
 const c=$('#stars').getContext('2d');c.translate(w/2,h*.494);let seed=45,r=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<330;i++){
 const x=w*(r()-.5),y=h*(r()-.46),a=(i%11?1:4)*ratio*r()+.45
 c.fillStyle='rgba(255,235,182,'+(.18+r()*.74)+')';c.beginPath()
 for(let j=0;j<8;j++){const t=j*Math.PI/4,l=j%2?a*.29:a;c.lineTo(x+l*Math.cos(t),y+l*Math.sin(t)*1.44)}c.fill()
 }
 let R=Math.min(h*.352,w*.4)
 c.strokeStyle='#f9e2a655';c.lineWidth=ratio*.8
 for(let k of [1,1.027,.87]){c.beginPath();c.arc(0,0,R*k,0,7);c.stroke()}
 for(let i=0;i<120;i++){
 c.rotate(Math.PI/60);c.beginPath();c.moveTo(R,0);c.lineTo(R*(i%5?.988:.953),0);c.stroke()
 if(i%15==0){c.fillStyle='#ebd397';c.beginPath();c.moveTo(R*.93,0);c.lineTo(R*1.01,5*ratio);c.lineTo(R*1.075,0);c.lineTo(R*1.01,-5*ratio);c.closePath();c.fill()}
 }
 c.setTransform(1,0,0,1,w/2,h*.822);c.scale(1,.15)
 const g=c.createRadialGradient(0,0,0,0,0,R*.85);g.addColorStop(0,'#05171fd9');g.addColorStop(1,'#86fff600');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R)
}
async function start(){
 if(!gl)throw Error('需要启用 WebGL 2')
 const id=location.hash.slice(1)
 const [wasm,obj]=await Promise.all([
 fetch('view.wasm?v=2').then(r=>r.arrayBuffer()).then(a=>WebAssembly.instantiate(a,{env:Math})),
 decode(await parent.getArchive(id),id)])
 const {N,vertices:raw,indices,parts:materials,images,skin,rig,groups,ids,focus,delta,cap}=obj
 const C=wasm.instance.exports,mem=C.memory.buffer
 C.init(N,groups.length,...focus)
 new Int32Array(mem,C.ids(),ids.length).set(ids)
 new Int32Array(mem,C.group(),groups.length).set(groups)
 new Float32Array(mem,C.base(),N*8).set(raw)
 new Float32Array(mem,C.shapes(),N*15).set(delta)
 new Float32Array(mem,C.bones(),rig.length).set(rig)
 new Float32Array(mem,C.weights(),skin.length).set(skin)
 const program=gl.createProgram()
 function shader(type,src){
 let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec2 uv;
 uniform mat4 cam;
 uniform float asp;
 uniform float framing;
 uniform float pixel;
 uniform int mat;
 out vec2 v;out vec3 n;out vec3 shadowCoord;
 uniform int pass;
 const vec3 L=vec3(-.47,-.67,.74);
 void main(){
 vec3 p=(pos-cam[3].xyz)*mat3(cam);
 n=norm*mat3(cam);v=uv;
 vec3 light=normalize(L),right=normalize(cross(vec3(0,0,1),light)),up=cross(light,right);
 vec3 q=pos-vec3(0,0,9);
 shadowCoord=vec3(dot(q,right)/8.,dot(q,up)/11.,-dot(q,light)/14.);
 if(pass==1){gl_Position=vec4(shadowCoord,1.);return;}
 float z=-p.z;
 gl_Position=vec4(p.x/(framing*asp),p.y/framing+.02*z,z*1.002-.2,z);
 // PMX triangles are clockwise after converting to Z-up.
 if(pass==2){
  float thickness=mat==3?.72:1.;
  gl_Position.xy+=pixel*thickness*n.xy*vec2(1./asp,1.)*z;
  gl_Position.z+=.00017;
 }
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec2 v;in vec3 n;in vec3 shadowCoord;
 uniform int pass;
 uniform int lighting;
 uniform mat4 cam;
 uniform highp sampler2DShadow depth;
 float shade(){
 vec3 uv=shadowCoord*.5+.5;
 float result=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
 result+=texture(depth,uv+vec3(vec2(i,j)/1024.,-.002));
 return result/9.;
 }
 uniform sampler2D tex;
 uniform int mat;
 uniform sampler2D matcap;
 uniform int classic;
 out vec4 color;
 // The PMX only has color maps. Estimate surface type per texel so red
 // ribbons and dark cloth sharing the armor atlas don't reflect like steel.
 vec3 toon(vec3 base,vec3 N,vec3 key,float visibility){
  float lum=dot(base,vec3(.25,.65,.10));
  vec3 albedo=mix(vec3(lum),base,1.16);
  vec3 L=lighting==1?normalize(key+vec3(-.19,.08,.36)):normalize(vec3(-.5,.6,.72));
  float nl=dot(N,L),facing=clamp(abs(N.z),0.,1.);
  float band=smoothstep(.08,.155,nl);
  float lit=band*mix(.12,1.,smoothstep(.16,.87,visibility));
  float rim=pow(1.-facing,3.)*smoothstep(-.42,.44,N.y+.72*N.x);
  vec3 rgb;
  if(mat==0){
   vec2 iris=(v-vec2(.5885,.408)) / vec2(.0585,.100);
   float gleam=1.-smoothstep(.073,.105,length(iris-vec2(-.37,-.30)));
   float glow=smoothstep(.08,.7,iris.y)*(1.-smoothstep(.65,1.,length(iris)));
   rgb=albedo*vec3(1.,1.08,.94)+glow*vec3(.13,.18,.035);
   return mix(rgb,vec3(1.,.993,.90),gleam*.96);
  }
  if(mat==2||mat==10)return base*mix(vec3(.89,.86,.94),vec3(1.),visibility);
  if(mat==1||mat==3){
   // Smooth the face terminator and keep hair shadows warm.
   float soft=smoothstep(-.58,.05,nl);
   float skinLight=mat==3?soft:band;
   skinLight*=mix(mat==3?.60:.25,1.,smoothstep(.05,.94,visibility));
   rgb=base*mix(vec3(.96,.775,.81),vec3(1.,.983,.986),skinLight);
   return rgb+vec3(.05,.025,.015)*rim;
  }
  float red=smoothstep(.12,.32,base.r-base.g);
  float gold=smoothstep(.04,.14,base.r-base.b)*(1.-red);
  float bright=smoothstep(.40,.69,lum);
  float metal=0.;
  if(mat==5||mat==6||mat==8||mat==9||mat==4)
   metal=max(gold,bright*(mat==4?0.:1.))*(1.-red);
  vec3 cool=vec3(.665,.655,.80);
  vec3 warm=vec3(1.01,.985,.985);
  rgb=albedo*mix(cool,warm,lit);
  if(mat==4){
   float silver=smoothstep(.001,.044,base.b-base.r)*bright;
   float ribbon=1.-smoothstep(.036,.108,abs(N.y-.38+.13*N.x));
   rgb+=silver*lit*ribbon*vec3(.148,.15,.164);
   rgb+=silver*vec3(.035,.03,.06)*(1.-lit);
  }
  if(metal>.0){
   vec3 R=reflect(vec3(0.,0.,-1.),N);
   float env=smoothstep(-.09,.06,R.y+.21*R.x);
   float glint=texture(matcap,vec2(.5)+N.xy*vec2(.486,-.486)).r;
   float spec=max(0.,dot(N,normalize(L+vec3(0.,0.,1.))));
   float sheen=.12*pow(spec,9.)+.50*smoothstep(.969,.99,spec);
   vec3 steel=albedo*mix(vec3(.59,.56,.70),vec3(1.,.984,.988),lit);
   steel*=mix(vec3(.78,.79,.88),vec3(1.03,1.04,1.05),env);
   steel+=gold*vec3(.075,.038,.006)*lit;
   steel+=(.27+visibility*.73)*(sheen+glint*.78)*mix(vec3(.92,.98,1.),vec3(1.,.79,.46),gold);
   rgb=mix(rgb,steel,metal*.86);
  }
  rgb+=rim*vec3(.26,.32,.34);
  return rgb;
 }

 void main(){
 vec4 t=texture(tex,v);if(t.a<.45)discard;
 if(pass==1){color=vec4(1.);return;}
 if(pass==2){
  if(mat==0||mat==2||mat==10)discard;
  vec3 ink=mat==3?vec3(.47,.235,.22):vec3(.14,.086,.159);
  color=vec4(ink+t.rgb*.14,1.);return;
 }
 vec3 N=normalize(n);
 float visibility=lighting==1?shade():1.;
 vec3 key=normalize(vec3(-.47,-.67,.74)*mat3(cam));
 if(classic==0){color=vec4(toon(t.rgb,N,key,visibility),1.);return;}
 float l=dot(N,lighting==1?key:normalize(vec3(-.52,.8,.65)));
 float light=smoothstep(-.15,.06,l);
 vec3 rgb=t.rgb*mix(vec3(.77,.76,.88),vec3(1.05,1.03,1.02),light);
 if(mat==3||mat==1)rgb=mix(rgb,t.rgb*vec3(1.06,1.02,1.02),.78);
 if(mat==0||mat==2||mat==10)rgb=t.rgb;
 else{
 float rim=pow(1.-abs(N.z),3.)*smoothstep(-.3,.35,N.y+N.x);
 rgb+=vec3(.95,.96,.82)*rim*.32;
 if(mat==5||mat==8||mat==6)rgb+=.22*pow(max(dot(N,normalize(vec3(-.35,.48,1))),0.),28.);
 }
 if(lighting==1){
 float metal=mat==5?1.:(mat==6||mat==8?.52:0.);
 float spec=pow(max(0.,dot(N,normalize(key+vec3(0,0,1)))),42.);
 float hair=mat==4?.11*pow(max(0.,1.-abs(N.y-.33)),9.):0.;
 float strength=mat<=3?.105:.31;
 rgb*=mix(vec3(1.)-strength*vec3(1.,.98,.62),vec3(1.),visibility);
 rgb+=visibility*(vec3(1.,.89,.67)*metal*spec*.48+vec3(.8,.87,1.)*hair);
 rgb+=vec3(.38,.78,.84)*pow(1.-abs(N.z),4.)*.18;
 }
 color=vec4(rgb,1.);
 }`)
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k)
 const cam=loc('cam'),asp=loc('asp'),mat=loc('mat')
 const tex=images.map(im=>{
 const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);im.close();return x})
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tex[cap]);gl.uniform1i(loc('matcap'),2)
 gl.activeTexture(gl.TEXTURE0)
 const framing=loc('framing'),classic=loc('classic'),pixel=loc('pixel')
 const bind=(target,src)=>{gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,src,gl.STATIC_DRAW)}
 const attrib=(i,size,stride,off)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride,off)}
 bind(gl.ELEMENT_ARRAY_BUFFER,indices)
 bind(gl.ARRAY_BUFFER,raw);attrib(1,3,32,12);attrib(2,2,32,24)
 bind(gl.ARRAY_BUFFER,N*24);attrib(0,3,24,0);attrib(1,3,24,12)
 const shadow=gl.createTexture(),fb=gl.createFramebuffer()
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow)
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024)
 for(const [key,val] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,val)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 const supported=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0)
 gl.uniform1i(loc('depth'),1)
 const pass=loc('pass'),lighting=loc('lighting')
 function draw(ink=false){
  let offset=0
  materials.forEach(([idx,flags,count,kind])=>{
   if(idx>=0){
    if(!ink){
     if(flags&1)gl.disable(gl.CULL_FACE)
     else {gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT)}
    }
    gl.uniform1i(mat,kind);gl.bindTexture(gl.TEXTURE_2D,tex[idx])
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,offset)
   }
   offset+=4*count
  })
  gl.disable(gl.CULL_FACE)
 }
 const opts={old:false,look:true,hair:true,light:supported&&!slow,pause:false}
 if(!supported)$('#light').disabled=true
 let action='',age=0,elapsed=0,pointer=[0,0],blend=[0,0,1]
 canvas.addEventListener('pointermove',e=>{pointer=[e.clientX/innerWidth-.5,.5-e.clientY/innerHeight]})
 canvas.addEventListener('pointerleave',()=>pointer=[0,0])
 function controls(){
  for(const b of document.querySelectorAll('#actions button')){
   const on=!!opts[b.id]||action===b.id
   b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)
   if(b.id==="old")b.title=on?"正在显示旧版，点击恢复新版":"切换上一版材质和光照"
   if(b.id==="pause")b.textContent=on?'继续':'暂停'
  }
 }
 $('#actions').onclick=e=>{
  const id=e.target.id
  if(id in opts)opts[id]=!opts[id]
  else if(id==='wave'||id==='bow'){age=0;action=id;opts.pause=false;if(view[2]>.32)preset(0)}
  controls();dirty=true
 }
 controls()
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 onresize=resize;resize()
 let last=0,prev=-1
 function frame(t){
 if(last&&t-last<(slow?80:15)){requestAnimationFrame(frame);return}
 const dt=Math.min(.15,(t-last)*.001);last=t
 if(spin)target[0]+=dt*.52;view[0]+=Math.round((target[0]-view[0])/(2*Math.PI))*2*Math.PI
 function ease(a,i,to){
 let d=to-a[i];if(d==0)return false
 a[i]+=Math.abs(d)<.0001?d:d*(1-Math.exp(-dt*14));return true
 }
 view.forEach((_,i)=>{if(ease(view,i,target[i]))dirty=true})
 if(!opts.pause){age+=dt;elapsed+=dt}
 const duration=action==='wave'?3.4:2.6
 if(age>duration&&action){action='';controls()}
 const x=clamp(Math.min(age,duration-age)/.64,0,1),fade=x*x*(3-2*x)
 const wave=action==='wave'?fade:0,bow=action==='bow'?fade:0
 const blink=current?0:Math.max(.96*bow,1-Math.abs((elapsed%4.35)-3.28)/.116,0)
 let changed=prev!=blink;prev=blink
 weights.forEach((_,i)=>{if(ease(weights,i,+(i+1==current)))changed=true})
 if(!opts.pause||changed||dirty){
 const yaw=view[0]+Math.PI/2,front=clamp(Math.cos(yaw)*2,0,1)
 const follow=opts.look?front*(1-bow):0
 if(!opts.pause){
 ease(blend,0,wave);ease(blend,1,bow);ease(blend,2,+opts.hair)
 }
 C.motion(opts.pause?0:dt,blend[0],blend[1],follow*(Math.sin(yaw)+pointer[0]*.9),follow*(view[1]+pointer[1]*.56),blend[2])
 gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(mem,C.deform(blink,...weights),N*6));dirty=true
 }
 if(dirty){
 const a=canvas.width/canvas.height;
 gl.uniformMatrix4fv(cam,false,new Float32Array(mem,C.camera(...view,a),16));gl.uniform1f(asp,a)
 const tall=id==='feixiao'||id==='robin'||id==='odette'
 const portrait=clamp(view[2]*2,0,1)
 gl.uniform1f(framing,.40+portrait*(tall?.052:.006)+(innerHeight<550?.06:0))
 gl.uniform1i(classic,+opts.old)
 gl.uniform1f(pixel,Math.max(.00155,1.82/canvas.height)*(1+.46*view[2]))
 gl.uniform1i(lighting,+opts.light)
 if(opts.light){
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,1024,1024);gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.uniform1i(pass,1);draw()
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow);gl.activeTexture(gl.TEXTURE0)
 }
 gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1i(pass,0)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw()
 if(!opts.old&&(!slow||opts.light)){
  gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
  gl.uniform1i(pass,2);draw(true);gl.disable(gl.CULL_FACE)
 }
 dirty=false
 }
 requestAnimationFrame(frame)
 }
 $('#msg').hidden=true;frame(performance.now());parent.loaded(id)
}
if(motionMode) startMotion()
else start().catch(e=>{console.error(e);if(parent!==window)parent.loadFailed(e.message,location.hash.slice(1))})
