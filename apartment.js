import * as T from 'three';

export function occupiedWindow(w,h,random){
  const room=new T.Group(),edge=.055;
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide,emissive:0xa76e44,emissiveIntensity:.26});
  function curtain(side){
    const g=new T.PlaneGeometry(1,1,48,12),pos=g.attributes.position,open=pos.clone(),colors=[];
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)+.5,v=pos.getY(i)+.5,fold=Math.cos(u*10*Math.PI+.35*Math.sin(v*4));
      const x=side*w*.48+(edge-side*w*.48)*u,y=(v-.5)*(h-.065),z=.013*fold;
      pos.setXYZ(i,x,y-.009*u*(1-v),z);
      const pull=.34*u*(.32+.68*Math.sin(Math.PI*v)**.75);
      open.setXYZ(i,x-pull,y+.032*u*(1-v),z+.014*u*Math.sin(Math.PI*v));
      const shade=.77+.20*fold+.03*Math.sin(u*31+v*3);
      colors.push(.74*shade,.43*shade,.22*shade);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    if(side<0)g.morphAttributes.position=[open];
    const panel=new T.Mesh(g,fabric);panel.position.z=-.035;room.add(panel);return panel;
  }
  const moving=curtain(-1);curtain(1);
  const silhouette=new T.MeshStandardMaterial({color:0x43342e,roughness:1,side:T.DoubleSide});
  const profile=new T.Shape();profile.moveTo(-.20,-.86);
  profile.bezierCurveTo(-.18,-.42,-.26,.05,-.12,.15);
  profile.quadraticCurveTo(-.04,.19,-.064,.26);
  profile.bezierCurveTo(-.19,.43,-.13,.57,-.012,.57);
  profile.quadraticCurveTo(.099,.57,.092,.465);profile.lineTo(.119,.416);
  profile.lineTo(.094,.405);profile.quadraticCurveTo(.096,.34,.043,.333);
  profile.quadraticCurveTo(.015,.24,.098,.195);profile.quadraticCurveTo(.19,.16,.17,-.13);
  profile.lineTo(.14,-.86);profile.closePath();
  const resident=new T.Mesh(new T.ShapeGeometry(profile),silhouette);resident.position.z=-.075;room.add(resident);
  const hand=new T.Mesh(new T.SphereGeometry(1,12,8),silhouette);hand.scale.set(.029,.047,.011);hand.position.set(edge,.05,-.012);room.add(hand);
  let elapsed=-5,hold=2.8;
  const ease=(t,a,b)=>T.MathUtils.smootherstep(t,a,b);
  function update(dt){
    elapsed+=dt;
    if(elapsed>hold+4.8){elapsed=-(15+random()*23);hold=2+random()*2.5;}
    const pull=ease(elapsed,0,1.3)*(1-ease(elapsed,hold+2.6,hold+4.5));
    const lean=ease(elapsed,.65,2)*(1-ease(elapsed,hold+1.7,hold+2.9));
    moving.morphTargetInfluences[0]=pull;
    resident.position.x=-.36+.235*lean;resident.rotation.z=-.06*lean;resident.visible=lean>0;
    hand.position.x=edge-.339*pull;hand.visible=pull>.01;
  }
  update(0);return {room,update};
}
