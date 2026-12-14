// Little-endian PMX 2.0 for the five verified model archives.
function parseModel(bytes,meta){
 const d=new DataView(bytes),decoder=new TextDecoder('utf-16le')
 let p=17
 const n=(k=4)=>{const i=p;p+=k;return k===4?d.getUint32(i,true):k===2?d.getUint16(i,true):d.getUint8(i)}
 const f=()=>{p+=4;return d.getFloat32(p-4,true)}
 const str=()=>{let size=n();p+=size;return decoder.decode(new Uint8Array(bytes,p-size,size))}
 const [,uv,v,t,m,b,h]=new Uint8Array(bytes,9,8)
 const name=str();str();str();str()
 const N=n(),vertices=new Float32Array(N*8),skin=new Float32Array(N*8)
 const vec=()=>{let x=f(),y=f(),z=f();return [x,z,y]}
 for(let i=0;i<N;i++){
  vertices.set([...vec(),...vec(),f(),f()],8*i);p+=16*uv
  const type=n(1),len=[1,2,4,2,4][type]
  for(let j=0;j<len;j++)skin[i*8+j*2]=n(b)
  for(let j=0;j<len;j++)skin[i*8+j*2+1]=len===1?1:len===2&&j===1?1-skin[i*8+1]:f()
  p+=type===3?40:4
 }
 const indices=new Uint32Array(n())
 for(let i=0;i<indices.length;i++)indices[i]=n(v)
 const images=Array.from({length:n()},()=>str().split(/[\\/]/).pop())
 const materials=[]
 for(let i=n();i;i--){
  const label=str();str();p+=12;const alpha=f();p+=28;const flags=n(1);p+=20
  const tex=n(t);p+=t+1;const toon=n(1);p+=toon?1:t;str()
  materials.push({label,alpha,flags,tex,file:images[tex],count:n()})
 }
 const bones=[]
 for(let i=n();i;i--){
  const label=str();str();const pos=vec(),parent=n(b);bones.push({label,pos,parent})
  p+=4;const k=n(2);p+=(k&1?b:12)+(k&768?b+4:0)+(k&1024?12:0)+(k&2048?24:0)+(k&8192?4:0)
  if(k&32){p+=b+8;for(let j=n();j;j--){p+=b;if(n(1))p+=24}}
 }
 const morphs=[]
 for(let i=n();i;i--){
  const label=str();str();p++;const type=n(1),count=n(),start=p
  morphs.push({label,type,count,start});p+=count*[h+4,v+12,b+28,v+16,v+16,v+16,v+16,v+16,m+113][type]
 }
 return {name,N,vertices,skin,indices,images,materials,bones,morphs}
}
