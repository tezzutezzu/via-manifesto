import * as T from 'three';
import {float,vec2,vec3,vec4,positionWorld as p,normalWorldGeometry,materialColor,materialNormal,materialRoughness,mix,select,sin,cos,smoothstep,texture} from 'three/tsl';

function hash(x,y) {
  let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;
  n=Math.imul(n^(n>>>13),1274126177); return ((n^(n>>>16))>>>0)/4294967296;
}
function noise(x,y,size) {
  const i=Math.floor(x),j=Math.floor(y); let u=x-i,v=y-j;
  u=u*u*(3-2*u); v=v*v*(3-2*v);
  const h=(a,b)=>hash((a+size)%size,(b+size)%size);
  return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;
}
export function seeded(seed) {return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
const maps=new Map();
const scans={plaster:'white_plaster_02',road:'worn_asphalt',stone:'white_sandstone_blocks_02',paving:'floor_pavement'};
const scannedMaps=new Map();
export async function loadScans(maxAnisotropy){
  const loader=new T.TextureLoader();
  await Promise.all(Object.entries(scans).map(async ([kind,id])=>{
    const textures=await Promise.all(['color','normal','roughness'].map(async name=>{
      const url=`${import.meta.env.BASE_URL}textures/${id}/${name}.webp`;
      const t=await loader.loadAsync(url).catch(cause=>{throw new Error(`Cannot load texture: ${url}`,{cause});});
      t.colorSpace=name==='color'?T.SRGBColorSpace:T.NoColorSpace;
      t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,maxAnisotropy);return t;
    }));
    scannedMaps.set(kind,textures);
  }));
}
function surface(kind) {
  if(maps.has(kind))return maps.get(kind);
  const N=512,bytes=new Uint8Array(N*N*4),rough=new Uint8Array(bytes.length);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++) {
    const u=x/N,v=y/N, grain=hash(x,y), fog=noise(u*4,v*4,4), fleck=noise(u*32,v*32,32);
    let b=181+35*fog+23*fleck+33*(grain-.5),r=.69+.13*fleck;
    if(kind==='brushed'){const striation=noise(u*3,v*240,240);b=183+36*striation+13*grain;r=.47+.44*striation;}
    if(kind==='curb'){const pit=noise(u*80,v*80,80);b=172+33*fog+26*(grain-.5)-64*Math.max(0,(.39-pit)*3);r=.61+.22*fleck;}
    if(kind==='paint'){const bare=fleck+.36*(grain-.5)+.24*(fog-.5)<.44;b=bare?57+30*grain:172+47*grain;r=bare?.71:.84;}
    if(kind==='wood')b-=55*noise(u*90,v*3,128)+30*(Math.abs(Math.sin(u*Math.PI*16))<.06);
    const i=(x+y*N)*4; bytes.set([b,b*(.96+.035*fog),b*(.90+.09*fleck),255].map(k=>Math.max(0,Math.min(255,k))),i);rough.set([255,r*255,b,255],i);
  }
  const tex=(data,color)=>{const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;};
  const result=[tex(bytes,T.SRGBColorSpace),tex(rough,T.NoColorSpace)];maps.set(kind,result);return result;
}
export function material(color,kind='',opts={}) {
  const m=new T.MeshPhysicalMaterial({color,roughness:.78,ior:1.48,...opts});
  if(kind in scans){
    const [map,normalMap,roughnessMap]=scannedMaps.get(kind);Object.assign(m,{map,normalMap,roughnessMap,roughness:1});
    m.normalScale.setScalar({stone:.78,road:.45,plaster:.20,paving:.82}[kind]);
  }
  else if(kind){const [map,rough]=surface(kind);Object.assign(m,{map,bumpMap:map,bumpScale:.026,roughnessMap:rough,roughness:1});}
  else {const [height,rough]=surface(m.metalness>.9?'brushed':'finish');m.roughnessMap=rough;m.bumpMap=height;m.bumpScale=m.metalness>.9?.00055:.00025;}
  m.userData.surface=kind;
  return m;
}
export function physicalNodes(renderer,source){
  let mat=source;
  if(!mat.isMeshPhysicalMaterial){mat=new T.MeshPhysicalMaterial();T.MeshStandardMaterial.prototype.copy.call(mat,source);}
  const node=renderer.library.fromMaterial(mat),kind=mat.userData.surface;
  let rough=materialRoughness;
  if(kind){
    const n=normalWorldGeometry.abs(),scale=kind==='plaster' ? 1 : (kind in scans ? .5 : .34);
    let coords=select(n.y.greaterThan(n.x.max(n.z)),p.xz,select(n.x.greaterThan(n.z),p.zy,p.xy)).mul(scale);
    if(kind==='paving')coords=coords.add(select(p.x.greaterThan(0),vec2(.31,.67),vec2(0)));
    const projection={getUV:()=>coords};rough=rough.context(projection);node.normalNode=materialNormal.context(projection);
    let albedo=materialColor.context(projection).rgb;
    if(kind==='road'){
      const basin=sin(p.x.mul(2.3).add(sin(p.z.mul(.9)))).mul(.38).add(cos(p.z.mul(1.4).sub(p.x)).mul(.25));
      const wet=smoothstep(-.2,.24,basin.add(rough.sub(.55).mul(.55)));rough=mix(rough.max(.57),.25,wet);albedo=albedo.mul(wet.mul(-.24).add(1));
    }else if(kind==='plaster'||kind==='stone'){
      if(kind==='plaster')albedo=mix(vec3(mat.color).mul(.78),albedo,.35);
      const damp=float(1).sub(smoothstep(.22,1.05,p.y)),streak=texture(mat.map,vec2(p.x.add(p.z).mul(.79),p.y.mul(.027))).r;
      albedo=albedo.mul(mix(vec3(1),vec3(.58,.62,.51),damp.mul(streak.add(.5)).saturate()));
    }
    node.colorNode=vec4(albedo,1);
  }
  node.roughnessNode=rough.clamp(.25,.85);return node;
}
