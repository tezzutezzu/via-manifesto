import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {material,seeded} from './surfaces.js';
import {createPrints} from './posters.js';
import {occupiedWindow} from './apartment.js';

export function buildStreet(scene,stoneTrial=true) {
  const rand=seeded(2424), batches=new Map(),lamps=[],obstacles=[];
  const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,14),ball=new T.SphereGeometry(1,24,16),ring=new T.TorusGeometry(1,.14,8,48);
  const shade=new T.LatheGeometry([[.209,-.048],[.251,-.054],[.257,-.045],[.253,-.033],[.221,-.018],[.179,.010],[.145,.048],[.114,.107],[.079,.128],[.074,.158],[.035,.165]].map(([r,y])=>new T.Vector2(r,y)),48);
  const M=material, plaster=['#c2b69d','#ddcfb3','#d7be91','#af9983'].map(c=>M(c,'plaster')),
    limestone=M('#e2d4b8','stone'),trim=M('#cdbfa6','plaster'),base=M('#807e75','plaster'),salmon=M('#ac7259','plaster'),pave=M('#f4f0e8','paving'),asphalt=M('#c8d5e1','road'),
    iron=M('#29443f','',{roughness:.55,clearcoat:.22,clearcoatRoughness:.38}),wire=M('#322e29'),black=M('#151817'),wood=M('#594032','wood'),blue=M('#495b60'),glass=M('#293946','',{ior:1.52,roughness:.34}),
    windowLight=M('#a58965','',{emissive:'#ffb675',emissiveIntensity:.35}),hot=M('#ede0bf','',{emissive:'#ffe3b1',emissiveIntensity:3.3}),copper=M('#ba8a6d','',{metalness:.96,roughness:.65});
  const mat4=new T.Matrix4(),rot=new T.Euler(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();let frame=new T.Matrix4();
  function part(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){q.setFromEuler(rot.set(rx,ry,rz));mat4.compose(p.set(x,y,z),q,s.set(w,h,d)).premultiply(frame);let by=batches.get(g);if(!by)batches.set(g,by=new Map());if(!by.has(m))by.set(m,[]);by.get(m).push(mat4.clone());}
  const B=(...v)=>part(box,...v), C=(...v)=>part(tube,...v), E=(...v)=>part(ball,...v);
  const prints=createPrints(),posters=[];
  function poster(index,x,y,z,width,tilt){const print=prints[index],sheet=new T.Mesh(print.geometry,print.material);sheet.position.set(x,y,z);sheet.rotation.z=tilt;sheet.scale.set(width,width*736/512,1);sheet.applyMatrix4(frame);sheet.receiveShadow=true;sheet.visible=false;posters.push(sheet);scene.add(sheet);}
  function line(m,a,b,r=.025){const A=new T.Vector3(...a),Bv=new T.Vector3(...b),v=Bv.clone().sub(A);q.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());const e=new T.Euler().setFromQuaternion(q);A.lerp(Bv,.5);C(m,A.x,A.y,A.z,r,v.length(),r,e.x,e.y,e.z);}
  function cable(m,points,r){const pts=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))).getPoints(18);for(let i=1;i<pts.length;i++)line(m,pts[i-1].toArray(),pts[i].toArray(),r);}
  const profiles=new Map();let facade=null;
  function rounded(m,x,y,z,w,h,d,r){const key=[w,h,d,r].join('/');if(!profiles.has(key))profiles.set(key,new RoundedBoxGeometry(w,h,d,2,r));part(profiles.get(key),m,x,y,z,1,1,1);}
  function aperture(x,y,w,h,r=0){const path=new T.Path();path.moveTo(x-w/2,y);path.lineTo(x+w/2,y);path.lineTo(x+w/2,y+h);if(r)path.absarc(x,y+h,r,0,Math.PI,false);else path.lineTo(x-w/2,y+h);path.closePath();facade.holes.push(path);}
  function arch(m,x,y,z,r,t,depth){const key=`arch/${r}/${t}/${depth}`;if(!profiles.has(key)){const path=new T.Shape(),gap=.004,a=Math.PI/15;path.absarc(0,0,r+t,gap,a-gap,false);path.absarc(0,0,r,a-gap,gap,true);path.closePath();profiles.set(key,new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:32}));}for(let k=0;k<15;k++)part(profiles.get(key),m,x,y,z-depth/2,1,1,1,0,0,k*Math.PI/15);}
  const brass=M('#c9a163','',{metalness:.97,roughness:.52}),enamel=M('#7b8280','',{clearcoat:.35,clearcoatRoughness:.32,roughness:.5});
  function door(x,style){const r=.62,top=1.92,off=facade?-.32:0;if(facade)aperture(x,.09,2*r,style?top-.09:1.96,style?r:0);B(wood,x,1.02,.055+off,1.24,style?1.82:2.02,.10);for(const j of [-1,1]){rounded(trim,x+j*.72,1.03,.035,.19,2.06,.15,.009);for(let k=0;k<3;k++)rounded(wood,x+j*.285,.46+k*.56,.121+off,.47,.46,.044,.012);}rounded(brass,x+.17,1.05,.16+off,.045,.18,.035,.006);rounded(brass,x+.21,1.09,.196+off,.11,.019,.041,.008);
    rounded(trim,x,.144,-.04,1.33,.055,.55,.009);B(enamel,x-.90,1.46,.085,.128,.28,.039);for(let i=0;i<5;i++)B(black,x-.90,1.53+i*.009,.107,.081,.003,.002);for(let i=0;i<2;i++){B(trim,x-.91,1.45-i*.034,.108,.064,.020,.005);E(brass,x-.862,1.45-i*.034,.109,.009,.009,.005);}
    if(style){E(glass,x,top,.026+off,r,r,.035);B(wood,x,top,.10+off,1.24,.076,.065);arch(trim,x,top,.035,r,.20,.15);for(let i=1;i<6;i++){const a=i*Math.PI/6;line(iron,[x,top,.09+off],[x+r*Math.cos(a),top+r*Math.sin(a),.09+off],.011);}}
    else B(trim,x,2.09,.09,1.6,.15,.19);
  }
  const linen=M('#948674'),pane=new T.PlaneGeometry();
  const glazing=M('#c4d3df','',{ior:1.52,roughness:.34,transparent:true,opacity:.18,depthWrite:false});
  let updateWindow;
  function window(x,y,w,h,lit,shutter,occupied=false){const depth=occupied?-.075:facade?-.24:.14;if(facade)aperture(x,y-h/2,w,h);for(const j of [-1,1]){B(trim,x+j*(w+.062)/2,y,.015,.063,h+.1,.09);B(iron,x+j*(w-.038)/2,y,depth,.038,h,.055);}B(trim,x,y+h/2,.019,w+.13,.076,.09);B(black,x,y,depth-.12,w,h,.025);
    if(occupied){B(windowLight,x,y,depth-.105,w-.06,h-.06,.02);const {room,update}=occupiedWindow(w,h,seeded(241));room.position.set(x,y,depth);room.applyMatrix4(frame);scene.add(room);updateWindow=update;}
    else if(lit){B(windowLight,x,y,depth-.105,w-.06,h-.06,.02);for(let k=0;k<8;k++){const j=k<4?-1:1;E(linen,x+j*(w*.45-(k%4)*.043),y,depth-.069,.031,h*.49,.027);}}
    else B(glass,x,y,depth-.08,w-.06,h-.05,.03);
    part(pane,glazing,x,y,depth+.005,w-.05,h-.05,1);B(iron,x,y,depth+.021,.037,h,.048);B(iron,x,y+.22*h,depth+.021,w,.032,.041);rounded(trim,x,y-h/2,-.035,w+.22,.08,.43,.012);
    if(shutter){const drop=.24+rand()*.57,len=h*(occupied?.10:drop),z=facade?-.075:.21;B(blue,x,y+h/2-len/2,z,w,len,.036);for(let t=.028;t<len;t+=.052)B(iron,x,y+h/2-t,z+.022,w,.008,.012);}}
  function balcony(x,y,w){B(trim,x,y,.53,w,.17,1.13);B(base,x,y-.09,1.07,w,.06,.09);for(const k of [-1,1]){B(iron,x+k*w/2,y+.55,.57,.035,.038,1.12);B(iron,x+k*w/2,y+.94,.57,.046,.045,1.12);for(let j=0;j<6;j++)B(iron,x+k*w/2,y+.51,.12+j*.195,.026,.84,.026);}for(const h of [.14,.83,.96])B(iron,x,y+h,1.10,w,.033,.04);for(let j=0;j<=Math.ceil(w/.145);j++)B(iron,x-w/2+w*j/Math.ceil(w/.145),y+.54,1.1,.023,.86,.028);}
  const grille=new T.TorusGeometry(1,.028,5,40);
  function ac(x,y){B(enamel,x,y,.22,.65,.43,.40);E(black,x-.10,y,.425,.171,.171,.01);for(let k=0;k<5;k++){const a=k*Math.PI*.4;E(iron,x-.1+.075*Math.cos(a),y+.075*Math.sin(a),.438,.069,.034,.009,0,0,a+.4);}for(const r of [.045,.087,.13,.163])part(grille,enamel,x-.10,y,.454,r,r,r);for(const a of [-.2,.2])B(iron,x+a,y-.26,.20,.045,.06,.45);for(let i=0;i<8;i++)B(base,x+.17,y-.125+i*.033,.425,.13,.011,.01);cable(trim,[[x+.29,y-.12,.27],[x+.36,y-.28,.18],[x+.38,y-.37,.05]],.020);}
  function sign(txt,w,h,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.strokeRect(9,9,c.width-18,c.height-18);ctx.fillStyle=fg;ctx.font=`bold ${Math.floor(c.height*.46)}px Georgia`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,c.width/2,c.height*.52,484);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return M('#f3efe4','',{map:t,clearcoat:.2,clearcoatRoughness:.35});}
  function lamp(x,y){rounded(iron,x,y-.28,.09,.13,.60,.12,.023);cable(iron,[[x,y-.36,.12],[x,y+.26,.82],[x,y+.38,1.24],[x,y+.20,1.48]],.026);C(iron,x,y+.167,1.48,.043,.088,.043);part(shade,iron,x,y,1.48,1,1,1);E(hot,x,y-.045,1.48,.205,.036,.205);for(const dz of [-.18,.18])B(iron,x,y-.060,1.48+dz,.045,.024,.046);lamps.push(new T.Vector3(x,y-.105,1.48).applyMatrix4(frame));}
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const z=(i-1.5)*5.5,sg=-side;frame.makeRotationY(sg*Math.PI/2).setPosition(side*4.68,0,z);
    const h=(side<0?[8.7,8.1,8.6,7.8]:[8.1,9.3,7.8,7.8])[i],wall=plaster[(i+(side>0?2:0))%4];facade=new T.Shape();facade.moveTo(-2.75,0);facade.lineTo(-2.75,h);facade.lineTo(2.75,h);facade.lineTo(2.75,0);facade.closePath();B(wall,0,h/2,-.99,5.50,h,1.1);for(const [a,b] of [[-2.75,-1.74],[-.50,2.75]])B(base,(a+b)/2,.32,.015,b-a,.64,.03);B(trim,0,h-.12,.10,5.58,.18,.27);B(side>0&&i===2?salmon:trim,0,3.0,.06,5.50,.15,.16);door(-1.12,i%2===0);
    if(side<0){const hole=new T.Path();hole.absarc(1.2,2.04,.425,0,Math.PI*2,false);facade.holes.push(hole);E(glass,1.20,2.04,-.24,.425,.425,.025);part(ring,trim,1.20,2.04,.022,.48,.48,.33);}
    else window(1.12,1.62,.99,1.35,false,true);
    for(let floor=0;floor<2;floor++){const y=3.32+floor*2.28;for(const j of [-1,1])window(j*1.18,y+.91,.93,1.82,rand()<.18,true,side===1&&i===1&&floor===0&&j===1);balcony(i%2===0?0:-1.04,y-.07,i%2===0?4.72:2.65);if(i%2||floor===0)ac(2.18,y+.45);}
    part(new T.ExtrudeGeometry(facade,{depth:.44,bevelEnabled:false,curveSegments:28}),wall,0,0,-.44,1,1,1);facade=null;
    for(let k=0;k<3;k++)cable(wire,[[-2.75,2.78+k*.048,.14],[-.8,2.70+k*.048,.17],[2.75,2.8+k*.048,.12]],.012);
    C(copper,-2.51,h*.5,.095,.06,h,.06);for(let k=.3;k<h;k+=1.3)C(iron,-2.51,k,.095,.072,.042,.072);
    B(base,2.2,.79,.085,.53,.69,.07);for(let k=0;k<6;k++)B(black,2.2,.59+k*.055,.129,.38,.012,.012);
    if(i===0||(side<0&&i===2))lamp(1.98,2.97);
    if(side>0&&(i===1||i===2))lamp(i===1?.80:1.20,2.90);
    if(side>0&&i===1)poster(1,.06,1.58,.009,.72,-.018);
    if(side<0&&i===2)poster(2,.18,1.47,.009,.54,.014);
    if(side<0&&i===2){B(sign('24',.25,.22,'#e0d9bf','#404b49'),-.24,1.89,.12,.25,.22,.025);B(sign('VIA MANIFESTO',1.35,.36,'#c6bdab','#343735'),.57,2.70,.12,1.35,.36,.03);}
    poster(3+(i+(side>0?1:0))%3,2.13,1.65,.009,.55,(i-1)*.012);
    if(i!==2&&!(side>0&&i===1))poster((i+(side<0?1:0))%3,.10,1.41,.010,.57,-.018);
    if(i%2===0){line(iron,[1,h,0],[1,h+1.27,0],.018);line(iron,[.4,h+1.15,0],[1.6,h+1.15,0],.014);}
  }
  frame.identity();B(asphalt,0,-.12,0,10,.24,22);
  const curbStone=M('#a79d8a','curb'),paintLine=M('#baaa79','paint');
  const curbBlock=new RoundedBoxGeometry(.16,.148,.6875,2,.009);
  const sampleRand=seeded(2401),sample=[];
  function cutStone(left,right,near,far,baseY,topY,isCurb){
    const r=sampleRand,corner=()=>.003+r()**3*.012;
    const path=new T.Shape();path.moveTo(left+corner(),-near);path.lineTo(right-corner(),-near);
    path.lineTo(right,-near-corner());
    if(isCurb){const at=near+(far-near)*(.28+.40*r());path.lineTo(right,-at+.034);path.lineTo(right-.006-.009*r(),-at);path.lineTo(right-.003,-at-.023);}
    path.lineTo(right,-far+corner());path.lineTo(right-corner(),-far);path.lineTo(left+corner(),-far);path.lineTo(left,-far+corner());path.lineTo(left+.002*r(),-(near+far)/2);path.lineTo(left,-near-corner());path.closePath();
    const stone=new T.ExtrudeGeometry(path,{depth:topY-baseY-.002,bevelEnabled:true,bevelSegments:1,bevelSize:.002,bevelThickness:.002});
    stone.rotateX(-Math.PI/2).translate(0,baseY,0);sample.push(stone);
  }
  for(const side of [-1,1])for(let k=0;k<32;k++){
    const z0=-11+k*.6875,z1=z0+.6875,z=(z0+z1)/2,edge=t=>side<0?-3.13+Math.max(0,-t-3)**2*.025:3.39;
    const a=edge(z0),b=edge(z1),mid=(a+b)/2,outer=side*4.69;
    if(stoneTrial&&side===-1&&k>=16&&k<19){
      B(base,(outer+a)/2,.058,z,a-outer,.116,z1-z0);
      for(let row=0;row<2;row++){
        let left=outer;const end=a-.08;
        while(left<end){let right=Math.min(end,left+.41+.23*sampleRand());if(end-right<.20)right=end;
          cutStone(left+.004,right-.004,z0+row*.34375+.004,z0+(row+1)*.34375-.004,.115,.132+.002*(sampleRand()-.5),false);left=right;
        }
      }
      cutStone(a-.077,a+.077,z0+.006,z1-.006,.003,.148+.002*(sampleRand()-.5),true);continue;
    }
    const slab=new T.Shape();slab.moveTo(outer,-z0);slab.lineTo(a,-z0);slab.lineTo(b,-z1);slab.lineTo(outer,-z1);slab.closePath();
    part(new T.ShapeGeometry(slab),pave,0,.132,0,1,1,1,-Math.PI/2);
    part(curbBlock,curbStone,mid,.074+.002*Math.sin(1.63*k),z,1,1,(Math.hypot(b-a,z1-z0)-.009)/.6875,0,Math.atan2(b-a,z1-z0));
    if(side>0)B(paintLine,2.84,.002,z,.062,.003,.688);
  }
  if(sample.length){const sampleStone=M('#b1a38e','cutstone');sampleStone.bumpScale=.003;part(mergeGeometries(sample),sampleStone,0,0,0,1,1,1);}
  const cast=M('#85817a','',{metalness:.95,roughness:.76}),rim=M('#a39b8d','',{metalness:.98,roughness:.54});
  for(const z of [-6.2,3.4]){C(black,-1.48,.004,z,.345,.008,.345);C(cast,-1.48,.010,z,.324,.010,.324);for(const r of [.315,.197])part(grille,rim,-1.48,.017,z,r,r,r,Math.PI/2);for(let row=-5;row<=5;row++)for(let col=-5;col<=5;col++){const dx=row*.051,dz=col*.051;if(Math.hypot(dx,dz)<.278)B(cast,-1.48+dx,.019,z+dz,.037,.006,.010,0,(row%2?1:-1)*.64);}for(const dx of [-.256,.256])B(black,-1.48+dx,.024,z,.018,.002,.045);}
  for(const z of [-7.8,-3.4,4.6]){B(cast,3.10,.012,z,.38,.024,.66);B(black,3.10,.025,z,.34,.005,.61);for(let k=-5;k<=5;k++)B(cast,3.10,.032,z+k*.054,.34,.016,.024);B(rim,3.10,.035,z,.018,.016,.61);}
  // The far end is a scenic elevation, not another traversable block.
  frame.makeTranslation(0,0,-10.7);B(limestone,-1.2,2.0,-.50,7.2,4,1);B(trim,-1.2,3.84,.055,7.25,.19,.20);B(limestone,-1.55,4.34,-.45,4.72,.88,.92);
  for(let k=0;k<4;k++)B(limestone,-.2-k*.35,4.87-k*.15,-.5,.38,.51,.94);
  B(limestone,.58,3.12,-.57,1.63,6.24,1.18);for(const y of [4.78,5.92,6.24])B(trim,.58,y,-.55,1.78,.135,1.32);
  B(black,.58,5.49,.05,.47,.62,.07);E(black,.58,5.80,.05,.235,.24,.038);arch(trim,.58,5.80,.10,.235,.08,.085);for(const x of [.29,.87])B(trim,x,5.5,.10,.08,.6,.10);C(copper,.58,5.51,.13,.13,.23,.12);B(limestone,2.94,1.67,-.35,3.15,3.34,.75);B(trim,2.94,3.32,-.28,3.33,.14,.95);door(2.82,true);B(trim,-2.76,2.93,.08,.19,.73,.17);B(trim,-2.76,3.12,.08,.49,.15,.17);
  B(plaster[0],-2.12,1.24,.085,5.10,2.48,.16);B(trim,-2.12,2.45,.19,5.17,.14,.23);B(base,-2.12,.19,.19,5.1,.38,.16);
  poster(0,-2.53,1.56,.174,.79,-.012);poster(1,-1.84,1.45,.179,.55,.022);
  for(const x of [-4.05,-1.05]){B(trim,x,1.39,.20,.61,1.26,.12);B(black,x,1.39,.27,.44,1.1,.05);for(let k=-1;k<=1;k++)B(iron,x+k*.13,1.39,.315,.023,1.1,.023);}
  for(let k=0;k<8;k++)B(trim,.30,.16+k*.3,.20,.42,.28,.18);for(const x of [1.66,4.25]){B(trim,x,1.60,.10,.23,3.2,.21);B(trim,x,3.11,.15,.35,.19,.26);}
  C(iron,-3.15,1.28,.25,.039,2.56,.039);cable(wire,[[-4.6,2.69,.19],[-2.1,2.52,.21],[-.32,2.70,.21],[1.23,2.68,.14]],.016);
  frame.makeRotationY(Math.PI).setPosition(0,0,11);for(const j of [-1,1]){const x=j*2.34;B(plaster[j+1],x,3.58,-.58,4.68,7.16,1.15);B(trim,x,7.13,.08,4.69,.2,.27);door(x,true);for(let k=0;k<2;k++){window(x-.87,3.5+k*2,.85,1.40,false,true);window(x+1,3.5+k*2,1.0,1.4,k===1,false);}balcony(x,2.76,3.6);B(base,x+1.65,.63,.08,.45,.80,.09);}
  frame.identity();cable(wire,[[-4.7,5.86,-5],[.3,5.32,-5.66],[4.7,5.64,-6]],.011);cable(wire,[[-4.7,6.08,7],[0,5.76,6.5],[4.7,6.41,5]],.012);
  const red=M('#a33828','',{roughness:.36}),ivory=M('#e1d9bf','',{roughness:.48});
  const band=new T.Shape();band.moveTo(-.09,0);band.lineTo(.09,-.104);band.lineTo(.09,-.018);band.lineTo(-.09,.086);band.closePath();const stripe=new T.ShapeGeometry(band);
  for(const z of [-1.44,-6.47]){const x=3.01;B(black,x,.044,z,.43,.088,.32);B(black,x,.103,z,.32,.046,.22);C(enamel,x,.67,z,.025,1.08,.025);B(ivory,x,.75,z,.18,1.09,.044);
    for(let i=0;i<5;i++){const y=.34+i*.192;part(stripe,red,x,y,z+.023,1,1,1);part(stripe,red,x,y,z-.023,1,1,1,0,Math.PI);}
    for(const y of [.236,1.261])E(enamel,x,y,z+.026,.009,.009,.005);obstacles.push([x-.215,x+.215,z-.16,z+.16]);}
  const probes=bakeBounce(lamps);
  for(const [g,by] of batches)for(const [m,matrices] of by){const mesh=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((a,i)=>mesh.setMatrixAt(i,a));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);}
  // Interleave facades so low counts still distribute prints along the street.
  const ordered=posters.filter((_,i)=>i%2===0).concat(posters.filter((_,i)=>i%2===1).reverse());
  return {lamps,obstacles,probes,updateWindow,posterCount:ordered.length,setPosterCount(n){ordered.forEach((sheet,i)=>sheet.visible=i<n);}};
}

// Single diffuse bounce from lamp-lit patches of road, pavement and facade.
function bakeBounce(lamps){const patches=[],step=.8;
  function patch(x,y,z,n,albedo){const pos=new T.Vector3(x,y,z),flux=new T.Vector3();for(const l of lamps){const d=l.clone().sub(pos),d2=d.lengthSq(),cos=Math.max(0,d.normalize().dot(n));const cone=T.MathUtils.smoothstep((d.y+.20*Math.sign(l.x)*d.x)/Math.sqrt(1.04),Math.cos(1.39),Math.cos(1.39*.46));if(cos>0)flux.addScaledVector(albedo,18*cone*cos*step*step/(Math.PI*Math.max(.5,d2)));}patches.push([pos,n,flux]);}
  for(let z=-10.6;z<11;z+=step){for(let x=-4.4;x<4.7;x+=step)patch(x,.10,z,new T.Vector3(0,1,0),new T.Vector3(.18,.14,.10));for(const side of [-1,1])for(let y=.4;y<8.7;y+=step)patch(side*4.65,y,z,new T.Vector3(-side,0,0),new T.Vector3(.52,.32,.16));}
  const W=12,H=9,D=24,data=new Uint16Array(W*H*D*4),pt=new T.Vector3(),d=new T.Vector3(),f=new T.Vector3();let i=0;
  for(let z=0;z<D;z++)for(let y=0;y<H;y++)for(let x=0;x<W;x++){pt.set(-5+10*x/(W-1),9*y/(H-1),-11+22*z/(D-1));f.set(0,0,0);for(const [p,n,flux] of patches){d.subVectors(pt,p);const r=d.lengthSq();f.addScaledVector(flux,Math.max(0,d.dot(n))/(Math.max(.42,r)*Math.sqrt(r+.001)));}for(const a of [f.x,f.y,f.z,1])data[i++]=T.DataUtils.toHalfFloat(a);}
  const t=new T.Data3DTexture(data,W,H,D);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
