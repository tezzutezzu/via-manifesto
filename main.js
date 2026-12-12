import * as T from 'three/webgpu';
import {pass,screenUV,positionGeometry,positionWorld,texture3D,vec2,vec3,vec4,float,mix,smoothstep,exp,mx_noise_float,luminance,rand,step,uniform} from 'three/tsl';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildStreet} from './street.js';
import {physicalNodes,loadScans} from './surfaces.js';

const el=id=>document.getElementById(id),canvas=el('view');
const PHOTO={exposure:1.12,saturation:.97,vignette:.13,bloomStrength:.15,bloomRadius:.32,bloomThreshold:1.35,bloomResolution:.35};
async function start(){
  const renderer=new T.WebGPURenderer({canvas,antialias:true,powerPreference:'high-performance'});
  await renderer.init();renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=PHOTO.exposure;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.035,105),moonDir=new T.Vector3(.060,.272,-1).normalize();
  scene.fog=new T.FogExp2(0x172237,.028);
  const skyMat=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false});
  const d=positionGeometry.normalize(),a=d.sub(vec3(moonDir)).length(),skyUV=d.xz.div(d.y.add(.19).max(.13)).mul(vec2(2.4,4.3));
  const cloud=smoothstep(-.38,.55,mx_noise_float(skyUV).add(mx_noise_float(skyUV.mul(3.8)).mul(.27)));
  const dusk=mix(vec3(.044,.067,.104),vec3(.007,.016,.038),smoothstep(0,.85,d.y));
  const halo=exp(a.mul(-9)).mul(.33).add(exp(a.mul(-45)).mul(.47));
  const starUV=d.xz.div(d.y.max(0).add(1)).mul(680),stars=step(.997,rand(starUV.floor())).mul(smoothstep(.04,.32,starUV.fract().sub(.5).length()).oneMinus());
  const moon=smoothstep(.011,.013,a).oneMinus().mul(cloud.mul(-.48).add(1));
  skyMat.colorNode=dusk.add(vec3(.64,.76,1).mul(halo)).mul(cloud.mul(-.4).add(1)).add(vec3(5,6,7).mul(moon)).add(stars.mul(.26).mul(cloud.oneMinus()));
  const sky=new T.Mesh(new T.SphereGeometry(85,48,32),skyMat);sky.frustumCulled=false;scene.add(sky);
  const props=[
    {id:'potted_plant_02',x:-4.15,z:1.18,yaw:.48},
    {id:'plastic_crate_01',x:4.17,z:-2.58,yaw:-.19}
  ];
  const loader=new GLTFLoader();
  const [,models]=await Promise.all([loadScans(renderer.getMaxAnisotropy()),Promise.all(props.map(({id})=>{
    const url=`${import.meta.env.BASE_URL}models/${id}/${id}.gltf`;
    return loader.loadAsync(url).catch(cause=>{throw new Error(`Cannot load model: ${id}`,{cause});});
  }))]);
  const stoneView=new URLSearchParams(location.search).get('stones');
  const {lamps,obstacles,probes,posterCount,setPosterCount}=buildStreet(scene,stoneView!=='before');
  for(const [i,{scene:model}] of models.entries()){
    const {x,z,yaw}=props[i];model.rotation.y=yaw;
    const bounds=new T.Box3().setFromObject(model,true),center=bounds.getCenter(new T.Vector3());
    model.position.set(x-center.x,.132-bounds.min.y,z-center.z);bounds.translate(model.position);
    model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
    obstacles.push([bounds.min.x,bounds.max.x,bounds.min.z,bounds.max.z]);scene.add(model);
  }
  const physical=new Map();function upgrade(m){if(!physical.has(m))physical.set(m,physicalNodes(renderer,m));return physical.get(m);}
  scene.traverse(o=>{if(o.isMesh&&o!==sky)o.material=Array.isArray(o.material)?o.material.map(upgrade):upgrade(o.material);});
  const bounce=texture3D(probes,positionWorld.sub(vec3(-5,0,-11)).div(vec3(10,9,22)).saturate()).rgb;
  renderer.contextNode.value.getGI=()=>bounce;
  scene.add(new T.HemisphereLight(0xaabfdc,0x6b5042,.26));
  const key=new T.DirectionalLight(0xc4d8ff,1.12);key.position.copy(moonDir).multiplyScalar(27);key.castShadow=true;Object.assign(key.shadow.camera,{left:-13,right:13,top:12,bottom:-12,far:55});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.028;scene.add(key);
  for(const p of lamps){const l=new T.SpotLight(0xffd4a3,18,15,1.39,.54,2);l.position.copy(p);l.target.position.copy(p).add(new T.Vector3(-Math.sign(p.x)*.20,-1,0));l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.00025;l.shadow.normalBias=.012;l.shadow.camera.near=.08;scene.add(l,l.target);}
  // Capture this actual alley in floating point so glass, metal and wet aggregate reflect it.
  const rt=new T.CubeRenderTarget(128,{type:T.HalfFloatType}),probe=new T.CubeCamera(.06,100,rt);probe.position.set(.2,1.65,0);probe.update(renderer,scene);const pmrem=new T.PMREMGenerator(renderer);const env=pmrem.fromCubemap(rt.texture);scene.environment=env.texture;scene.environmentIntensity=.62;rt.dispose();pmrem.dispose();
  scene.traverse(o=>{if(o.isLight&&o.castShadow){o.shadow.autoUpdate=false;o.shadow.needsUpdate=true;}});
  const pipeline=new T.RenderPipeline(renderer),scenePass=pass(scene,camera),hdr=scenePass.getTextureNode('output');
  const glow=bloom(hdr,PHOTO.bloomStrength,PHOTO.bloomRadius,PHOTO.bloomThreshold);glow.setResolutionScale(PHOTO.bloomResolution);
  const light=hdr.rgb.add(glow.rgb),edge=smoothstep(.21,.70,screenUV.sub(.5).length());
  const saturation=uniform(PHOTO.saturation),vignette=uniform(PHOTO.vignette);
  pipeline.outputNode=vec4(mix(vec3(luminance(light)),light,saturation).mul(float(1).sub(edge.mul(vignette))),1);
  el('posters').max=posterCount;
  const defaults={...PHOTO,posters:12};
  const adjust={exposure:v=>renderer.toneMappingExposure=v,saturation:v=>saturation.value=v,bloomStrength:v=>glow.strength.value=v,vignette:v=>vignette.value=v,posters:setPosterCount};
  function setGrade(key,value){const input=el(key);input.value=value;input.labels[0].querySelector('output').value=value.toFixed(key==='posters'?0:2);adjust[key](value);}
  function resetGrade(){for(const key of Object.keys(adjust))setGrade(key,defaults[key]);}
  for(const key of Object.keys(adjust))el(key).oninput=e=>setGrade(key,e.target.valueAsNumber);
  el('resetGrade').onclick=resetGrade;resetGrade();el('grade').disabled=false;
  function resize(){const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio,1.5,1550/Math.max(w,h));renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}resize();addEventListener('resize',resize);
  const stonePreview=stoneView!==null;
  let walking=false,locked=false,drag=null,yaw=stonePreview?.64:.037,pitch=stonePreview?-.62:.074,time=0,last=0,phase=0,lift=0;const touch=matchMedia('(pointer: coarse)').matches;document.body.classList.toggle('touch',touch);
  const pos=stonePreview?new T.Vector2(-2.24,3.12):new T.Vector2(-.58,6.1),vel=new T.Vector2(),wish=new T.Vector2(),stick=new T.Vector2(),held=new Set();
  function active(on){walking=on;held.clear();stick.set(0,0);vel.set(0,0);drag=null;if(on)el('settings').open=false;document.body.classList.toggle('walking',on);if(!on&&document.pointerLockElement===canvas)document.exitPointerLock();}
  el('settings').ontoggle=()=>{if(el('settings').open&&walking)active(false);};
  function look(dx,dy){yaw-=dx*.0021;pitch=T.MathUtils.clamp(pitch-dy*.0021,-1.30,1.35);}
  el('enter').onclick=async()=>{active(true);canvas.focus();if(!touch&&canvas.requestPointerLock){try{await canvas.requestPointerLock();}catch{el('intro').querySelector('small').textContent='WASD to walk · Drag to look · Esc to pause';}}};
  document.addEventListener('pointerlockchange',()=>{const now=document.pointerLockElement===canvas;if(locked&&!now)active(false);locked=now;});document.addEventListener('mousemove',e=>{if(walking&&locked)look(e.movementX,e.movementY);});
  canvas.onpointerdown=e=>{if(walking&&!locked){drag=e.pointerId;canvas.setPointerCapture(drag);}};canvas.onpointermove=e=>{if(drag===e.pointerId)look(e.movementX,e.movementY);};canvas.onlostpointercapture=()=>drag=null;
  const pad=el('pad');function padMove(e){const r=pad.getBoundingClientRect();stick.set((e.clientX-r.left-r.width/2)/35,(e.clientY-r.top-r.height/2)/35).clampLength(0,1);}pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);padMove(e);};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))padMove(e);};pad.onlostpointercapture=()=>stick.set(0,0);el('pause').onclick=()=>active(false);
  addEventListener('keydown',e=>{if(!walking)return;if(e.code==='Escape'){active(false);return;}if(/^Key[WASD]$|^Arrow/.test(e.code)){e.preventDefault();held.add(e.code);}});addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>active(false));
  const test=(x,z)=>x*x+z*z<=100&&Math.abs(x)<4.37&&z> -10.18&&!obstacles.some(([a,b,c,d])=>x>a-.21&&x<b+.21&&z>c-.21&&z<d+.21);
  function frame(ms){const dt=Math.min(.05,(ms-last)*.001);last=ms;const key=(a,b)=>Number(held.has(a)||held.has(b));wish.set(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stick.x,key('KeyS','ArrowDown')-key('KeyW','ArrowUp')+stick.y).clampLength(0,1).rotateAround(origin,-yaw).multiplyScalar(1.47);vel.lerp(wish,1-Math.exp(-dt*8));const dx=vel.x*dt,dz=vel.y*dt;let dist=0;if(test(pos.x+dx,pos.y)){pos.x+=dx;dist+=dx*dx;}if(test(pos.x,pos.y+dz)){pos.y+=dz;dist+=dz*dz;}phase+=Math.sqrt(dist)*5.6;time+=walking?dt:0;const motion=Math.min(1,Math.sqrt(dist)/Math.max(.001,dt));lift=T.MathUtils.damp(lift,pos.x>3.39||pos.x< -3.13+Math.max(0,-pos.y-3)**2*.025?.14:0,14,dt);
    camera.position.set(pos.x+Math.sin(phase)*.024*motion,1.57+lift+.027*Math.sin(phase*2)*motion+.003*Math.sin(ms*.0017),pos.y);camera.rotation.order='YXZ';camera.rotation.set(pitch+.004*Math.cos(phase*2)*motion,yaw,.009*Math.sin(phase)*motion);sky.position.copy(camera.position);el('time').textContent=new Date(Math.floor(time)*1000).toISOString().slice(11,19);pipeline.render();requestAnimationFrame(frame);}
  const origin=new T.Vector2();el('enter').disabled=false;el('enter').textContent='Enter the street  →';if(touch)el('intro').querySelector('small').textContent='Thumb pad to walk · Swipe to look';requestAnimationFrame(frame);
}
start().catch(e=>{el('error').textContent=`The street could not start: ${e.message}`;console.error(e);});
