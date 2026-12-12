import * as T from 'three';
import {seeded,material} from './surfaces.js';

const editions=[
  ['CINEMA','DI LUNA','RASSEGNA DI CINEMA','12 — 14 LUGLIO','PROIEZIONI IN CORTILE  /  ORE 21.30','#243f47','#c45138'],
  ['LE VIE','DEL TUFO','MOSTRA DI INCISIONI','03 — 26 OTTOBRE','STAMPE E MATRICI  /  INGRESSO LIBERO','#923e30','#bf9761'],
  ['CORDE','DI NOTTE','CONCERTI DA CAMERA','18 SETTEMBRE','DUO PER ARCHI  /  ORE 20.45','#293e42','#657d60'],
  ['FORNO','DEL VICO','PANIFICIO DI QUARTIERE','PANE DI GRANO DURO','PRIMA SFORNATA  /  DALLE 6.30','#86402e','#d3a35d'],
  ['CAFFÈ','LUCANO','TORREFAZIONE ARTIGIANA','MISCELA DELLA CASA','IN GRANI O MACINATO  /  AL BANCO','#344741','#c48152'],
  ['CICLI','RAGGIO','OFFICINA DI BICICLETTE','RIPARA. RIPARTI.','CAMERE D’ARIA  /  FRENI  /  RICAMBI','#254756','#d78952']
];

export const createPrints=()=>editions.map((_,i)=>printedPoster(i));

export function printedPoster(index){
  const random=seeded(720+index),[title,second,type,date,detail,ink,accent]=editions[index];
  const paper='#dfd0a9',c=document.createElement('canvas');c.width=512;c.height=736;
  const g=c.getContext('2d');g.fillStyle=paper;g.fillRect(0,0,512,736);
  function text(str,x,y,font,color=ink){g.fillStyle=color;g.font=font;g.fillText(str,x,y,454);}
  function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
  rect(27,28,458,3,ink);text(index<3?'MATERA   /   QUADERNI DI QUARTIERE':'VIA MANIFESTO   /   BOTTEGHE',28,55,'bold 15px monospace');
  text(`N. 0${index+1}`,427,55,'bold 15px monospace');text(type,26,99,'bold 21px monospace',accent);
  text(title,23,176,'bold 91px Georgia');text(second,23,250,'bold 83px Georgia');
  g.save();g.beginPath();g.rect(27,272,458,310);g.clip();rect(27,272,458,310,ink);
  if(index===0){
    g.fillStyle=paper;g.beginPath();g.arc(320,377,75,0,2*Math.PI);g.fill();
    for(let i=0;i<18;i++){const x=16+i*30,roof=488+24*Math.sin(i*.63)-i*2+random()*18;rect(x,roof,33,582-roof,accent);rect(x+4,roof-5,25,6,accent);for(let j=0;j<2;j++)rect(x+6+j*13,roof+12,5,10,ink);}
  }else if(index===1){
    for(let row=0;row<56;row++){g.strokeStyle=row%6===0?accent:paper;g.lineWidth=1.5;g.beginPath();for(let x=20;x<492;x+=4){const y=260+row*6+31*Math.sin(x*.014+row*.032)+42*Math.exp(-((x-270)**2)/3800)+random()*2;if(x===20)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();}
  }else if(index===2){
    g.translate(256,426);g.rotate(-.32);for(let i=-1;i<=1;i++){g.strokeStyle=i===0?paper:accent;for(let j=0;j<7;j++){g.lineWidth=3;g.beginPath();g.ellipse(i*112,0,43+j*3,87+j*4,0,0,2*Math.PI);g.stroke();}}
    for(let i=0;i<4;i++)rect(-220,-14+i*9,450,2,paper);
  }else if(index===3){
    g.translate(250,435);g.rotate(-.23);g.fillStyle=accent;g.beginPath();g.ellipse(0,0,175,76,0,0,2*Math.PI);g.fill();
    for(let x=-92;x<=92;x+=46){g.fillStyle=paper;g.beginPath();g.ellipse(x,-12,7,41,.48,0,2*Math.PI);g.fill();}
  }else if(index===4){
    g.strokeStyle=accent;g.lineWidth=16;g.beginPath();g.arc(342,430,39,-Math.PI/2,Math.PI/2);g.stroke();g.fillStyle=paper;g.beginPath();g.arc(247,412,95,0,Math.PI);g.fill();rect(151,519,196,7,accent);
    for(const x of [203,246,289]){g.beginPath();g.moveTo(x,391);g.bezierCurveTo(x+34,363,x-19,352,x+9,317);g.lineWidth=5;g.stroke();}
  }else{
    for(const x of [141,364]){g.strokeStyle=paper;g.lineWidth=8;g.beginPath();g.arc(x,476,65,0,2*Math.PI);g.stroke();for(let k=0;k<12;k++){const a=k*Math.PI/6;g.beginPath();g.moveTo(x,476);g.lineTo(x+64*Math.cos(a),476+64*Math.sin(a));g.lineWidth=1.5;g.stroke();}}
    g.strokeStyle=accent;g.lineWidth=11;g.beginPath();g.moveTo(141,476);g.lineTo(207,397);g.lineTo(242,476);g.closePath();g.moveTo(242,476);g.lineTo(320,386);g.lineTo(207,397);g.moveTo(364,476);g.lineTo(311,367);g.lineTo(337,361);g.moveTo(207,397);g.lineTo(197,373);g.lineTo(174,373);g.stroke();
  }
  g.restore();text(date,25,638,'bold 43px Georgia');rect(27,657,458,2,ink);text(detail,28,685,'bold 16px monospace');
  text('BASILICATA   /   EDIZIONE LOCALE',28,712,'13px monospace');
  for(let i=0;i<8000;i++){g.fillStyle=i%3?'rgba(222,208,173,.24)':'rgba(66,49,36,.10)';g.fillRect(random()*512,random()*736,.5+random()*2,.5+random()*2);}
  const crease=g.createLinearGradient(0,360,0,373);crease.addColorStop(0,'transparent');crease.addColorStop(.45,'#624d3428');crease.addColorStop(.53,'#eadfc18a');crease.addColorStop(1,'transparent');g.fillStyle=crease;g.fillRect(0,360,512,13);
  g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(0,736);for(let x=0;x<=512;x+=4)g.lineTo(x,730-random()*4-19*Math.exp(-((x-380-index*30)**2)/90));g.lineTo(512,736);g.fill();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const geometry=new T.PlaneGeometry(1,1,12,16),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.0018*Math.sin(28*x+7*y)+.003*Math.exp(-Math.abs(y)*65)+.024*Math.exp(-17*(.5-x)-18*(.5+y)));}geometry.computeVertexNormals();
  return {geometry,material:material('#f4eee2','',{map,roughness:.98,alphaTest:.5,specularIntensity:.48})};
}
