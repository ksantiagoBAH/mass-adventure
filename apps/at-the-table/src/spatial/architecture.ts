import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addFurniture} from './furniture';

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D)=>void) {
  const canvas = document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  draw(canvas.getContext('2d')!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// A repeatable limestone bay, with carved dado and gilt stars above the arch.
function bay() {
  return paint(512,1024,c=>{
    const wash = c.createLinearGradient(0,0,0,1024);
    for (const [i,color] of ['#0e182c','#273349','#504439','#665244','#302824','#181a22'].entries())
      wash.addColorStop(i/5,color);
    c.fillStyle=wash; c.fillRect(0,0,512,1024);
    for(let y=0;y<1024;y+=44) for(let x=-(y%88);x<512;x+=112) {
      c.fillStyle='rgba(239,211,185,'+(.021+.018*Math.cos(x+y*15))+')';
      c.fillRect(x,y,111,43);
      c.fillStyle='#090e191e'; c.fillRect(x,y,112,1.6);
    }
    for (let y=30;y<490;y+=59) for(let x=y%2 ? 35 : 67;x<512;x+=64) {
      c.fillStyle='#d2ab64'; c.beginPath();
      for (let i=0;i<8;i++) {
        const r=i%2?1.6:5;
        c.lineTo(x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r*1.3);
      }
      c.fill();
    }
    c.fillStyle='#291e1b'; c.fillRect(0,841,512,183);
    for (let x=0;x<512;x+=64) {
      c.strokeStyle='#795035'; c.lineWidth=3;
      c.strokeRect(x+6,860,52,132);
      c.strokeStyle='#513425'; c.strokeRect(x+11,866,42,120);
    }
    const shade=c.createLinearGradient(0,0,512,0);
    shade.addColorStop(0,'#070917cb');shade.addColorStop(.5,'#18203a00');shade.addColorStop(1,'#070917cb');
    c.fillStyle=shade;c.fillRect(0,0,512,1024);
    for(const y of [840,847,997]) { c.fillStyle='#96724a'; c.fillRect(0,y,512,3); }
  });
}

function floorPattern() {
  return paint(1024,1024,c=>{
    c.fillStyle='#1b1b22'; c.fillRect(0,0,1024,1024);
    for(let i=0;i<8;i++) for(let j=0;j<8;j++){
      const x=i*128, y=j*128;
      const sheen=c.createLinearGradient(x,y,x+130,y+130);
      sheen.addColorStop(0,(i+j)%2?'#806e62':'#666371');
      sheen.addColorStop(1,(i+j)%2?'#645a54':'#474650');
      c.fillStyle=sheen;c.fillRect(x+1,y+1,126,126);
      c.lineWidth=1;c.strokeStyle='#c3a47870';c.strokeRect(x+6,y+6,116,116);
      c.save(); c.translate(x+64,y+64); c.rotate(Math.PI/4); c.fillStyle='#302e36'; c.fillRect(-9,-9,18,18);
      c.strokeStyle='#c9aa70';c.strokeRect(-6,-6,12,12);c.restore();
    }
  });
}

export function buildChapel(scene:T.Scene, invalidate:()=>void, sections:{title:string;ids:string[]}[]) {
  const pi=Math.PI;
  const stone=new T.MeshLambertMaterial({color:0xab9173});
  const dark=new T.MeshLambertMaterial({color:0x4d3d36});
  const gilt=new T.MeshStandardMaterial({color:0xe4ae5b,metalness:.26,roughness:.44});
  const oak=new T.MeshLambertMaterial({color:0x5e3522});
  const navy=new T.MeshLambertMaterial({color:0x23314a,side:T.DoubleSide});
  const wall = new T.MeshBasicMaterial({map:bay()});
  const tile = new T.MeshStandardMaterial({map:floorPattern(),roughness:.54});
  tile.map!.wrapS=tile.map!.wrapT=T.RepeatWrapping;
  const staticParts = new Map<T.Material,T.BufferGeometry[]>();
  // Combine immovable stonework by finish so each eye needs few draw calls.
  function place(g:T.BufferGeometry, mat:T.Material, x:number,y:number,z:number,yaw=0) {
    const data=g.index?g.toNonIndexed():g;
    data.rotateY(yaw); data.translate(x,y,z);
    if(!staticParts.has(mat)) staticParts.set(mat,[]);
    staticParts.get(mat)!.push(data);
  }
  function block(m:T.Material,w:number,h:number,d:number,x:number,y:number,z:number,yaw=0) {
    place(new T.BoxGeometry(w,h,d),m,x,y,z,yaw);
  }
  function pier(x:number,z:number) {
    for(const [r,y,h,m] of [
      [.29,.17,.34,dark],[.275,.375,.08,stone],[.235,.44,.055,gilt],[.196,2.35,3.8,stone],
      [.214,4.21,.06,gilt],[.23,4.29,.1,dark],[.264,4.37,.07,stone],[.29,4.43,.05,gilt],
    ] as const) place(new T.CylinderGeometry(r,r,h,12),m,x,y,z);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      place(new T.CylinderGeometry(.039,.044,3.72,8),stone,x+.187*Math.cos(a),2.34,z+.187*Math.sin(a));
    }
  }
  function lancet(w:number,h:number) {
    const a=new T.Shape();
    a.moveTo(-w/2,0);a.lineTo(-w/2,h*.72);
    a.quadraticCurveTo(-w/2,h*.90,0,h);
    a.quadraticCurveTo(w/2,h*.90,w/2,h*.72);
    a.lineTo(w/2,0);a.closePath();
    const g=new T.ShapeGeometry(a,24);
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h);
    return g;
  }
  const windows:T.Mesh<T.ShapeGeometry,T.MeshBasicMaterial>[]=[];
  const loader = new T.TextureLoader();
  function windowBay(id:string, x:number,z:number,yaw:number,bayWidth:number,front=false) {
    const w = bayWidth*.754, h=w*1.39;
    const y = 1.79;
    const X=(d:number)=>x+d*Math.sin(yaw), Z=(d:number)=>z+d*Math.cos(yaw);
    place(new T.PlaneGeometry(bayWidth+.005,7.7),wall,x,3.85,z,yaw);
    for(const [depth,edge,m] of [[.018,.21,dark],[.034,.184,stone],[.055,.145,gilt],[.075,.12,dark],[.096,.062,gilt],[.11,.04,navy]] as const)
      place(lancet(w+2*edge,h+2*edge),m,X(depth),y-edge,Z(depth),yaw);
    block(stone,w+.49,.125,.32,X(.115),y-.12,Z(.115),yaw);
    block(gilt,w+.41,.035,.34,X(.115),y-.19,Z(.115),yaw);
    const url=import.meta.env.BASE_URL+'windows/'+(front?'':'small/')+id+'.webp';
    const map=loader.load(url,invalidate);
    map.colorSpace=T.SRGBColorSpace;
    const glass=new T.MeshBasicMaterial({map,toneMapped:false});
    const pane=new T.Mesh(lancet(w,h),glass);
    pane.name=id;
    pane.userData.fullResolution=front;
    pane.position.set(X(.128),y,Z(.128));
    pane.rotation.y=yaw;
    pane.updateMatrixWorld();
    scene.add(pane);
    windows.push(pane);
  }
  // Each facet faces the same seated viewpoint. Keep the consecration
  // on the sanctuary axis and follow the lesson order clockwise.
  const order=sections.flatMap(section=>section.ids);
  const radius=10.8, step=2*pi/order.length;
  const span=2*radius*Math.tan(step/2);
  const angle=(i:number)=>(i-order.indexOf('consecration'))*step;
  const finishes=[0x752d39,0x23466a,0x4c305e,0x1b5046];
  const ring=(r:number,y:number,gauge:number,m:T.Material)=>{
    place(new T.TorusGeometry(r,gauge,8,112).rotateX(pi/2),m,0,y,0);
  };
  const drum=10.36;
  const shell=new T.SphereGeometry(10.94,112,36,0,2*pi,0,pi/2);
  shell.scale(1,.56,1);
  const skyMap=paint(2048,512,c=>{
    const blue=c.createLinearGradient(0,0,0,512);
    blue.addColorStop(0,'#61503f');blue.addColorStop(.3,'#263c64');blue.addColorStop(1,'#101931');
    c.fillStyle=blue;c.fillRect(0,0,2048,512);
    c.fillStyle='#efd591';
    for(let row=0;row<13;row++) for(let j=0;j<order.length*3;j++){
      const x=(j+.5+(row%2)*.5)*2048/(order.length*3);
      const y=86+row*32;
      const r=(j%3===1 && row%2===0)?4.8:1.65;
      c.beginPath();
      for(let k=0;k<8;k++){
        const d=k%2?r*.25:r;
        c.lineTo(x+Math.cos(k*pi/4)*d/Math.sin(y*pi/1024),y+Math.sin(k*pi/4)*d);
      }
      c.closePath();c.fill();
    }
  });
  place(shell,new T.MeshBasicMaterial({map:skyMap,side:T.BackSide}),0,6.32,0);
  for(const y of [5.81,6.42]) {
    ring(drum,y,.083,dark);
    ring(drum-.075,y,.037,gilt);
  }
  // The painted frieze wraps the wall without seams between the four sections.
  let start=0;
  for(const [s,section] of sections.entries()){
    const count=section.ids.length;
    const arc=count*step;
    const map=paint(Math.min(4096,512*count),144,c=>{
      const w=c.canvas.width;
      c.fillStyle='#'+finishes[s].toString(16);c.fillRect(0,0,w,144);
      c.fillStyle='#ffe4ab';c.textAlign='center';c.textBaseline='middle';
      const label=section.title.toUpperCase();
      c.font='600 57px Georgia, serif';
      const labelWidth=Math.min(w-110,c.measureText(label).width*4096/Math.max(4096,512*count));
      for(let x=65;x<w/2-labelWidth/2-35;x+=82) {
        for(const u of [x,w-x]){
          c.save();c.translate(u,72);c.rotate(pi/4);c.fillRect(-5,-5,10,10);c.restore();
        }
      }
      c.fillText(label,w/2,75,labelWidth);
      c.save();c.translate(22,72);c.rotate(pi/4);
      c.fillRect(-12,-12,24,24);c.restore();
    });
    // Negative X scale gives text the correct handedness from inside.
    const band=new T.CylinderGeometry(drum,drum,.61,count*8,1,true,0,arc);
    band.scale(-1,1,-1);
    const uv=band.getAttribute('uv');
    for(let n=0;n<uv.count;n++) uv.setX(n,1-uv.getX(n));
    place(band,new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,6.115,0,-angle(start+count-.5));
    start+=count;
  }
  const rib=new T.CubicBezierCurve3(new T.Vector3(0,6.4,-drum),new T.Vector3(0,9.8,-drum),
    new T.Vector3(0,12.17,-5.8),new T.Vector3(0,12.17,0));
  for(const [i,id] of order.entries()){
    const a=angle(i),yaw=-a;
    const sx=Math.sin(a),sz=-Math.cos(a);
    windowBay(id,radius*sx,radius*sz,yaw,span,Math.abs(a)<.68);
    const edge=a-step/2;
    pier(10.6*Math.sin(edge),10.6*-Math.cos(edge));
    for(const side of [-1,1]){
      const foot=side*1.18;
      const arch=new T.QuadraticBezierCurve3(new T.Vector3(foot,4.43,0),
        new T.Vector3(foot*.91,5.12,0),new T.Vector3(0,5.69,0));
      place(new T.TubeGeometry(arch,16,.095,8,false),stone,sx*10.51,0,sz*10.51,yaw);
      place(new T.TubeGeometry(arch,16,.028,6,false),gilt,sx*10.44,-.073,sz*10.44,yaw);
    }
    place(new T.TubeGeometry(rib,24,.086,8,false),dark,0,0,0,-edge);
    place(new T.TubeGeometry(rib,24,.031,6,false),gilt,0,-.077,0,-edge);
    for(const r of [3.1,6.1,8.4]){
      const y=6.32+6.01*Math.sqrt(1-(r/10.63)**2);
      place(new T.OctahedronGeometry(.09),gilt,r*sx,y,r*sz);
    }
  }
  // Gilded oculus with a radiating rose at the crown of the dome.
  for(const r of [1.08,1.22,1.81,1.94]) ring(r,11.95,.047,gilt);
  for(let i=0;i<14;i++){
    const a=i*pi/7;
    const petal=new T.TorusGeometry(.36,.026,6,32).scale(.69,1.91,1).rotateX(pi/2).rotateY(a);
    place(petal,gilt,1.11*Math.sin(a),11.95,1.11*Math.cos(a));
  }
  place(new T.SphereGeometry(.4,24,16),new T.MeshBasicMaterial({color:0xffeabc}),0,11.94,0);
  function pavement(y:number,z:number,width:number,depth:number) {
    const floor = new T.PlaneGeometry(width,depth);
    const uv=floor.getAttribute('uv');
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*width/5,uv.getY(i)*depth/5);
    place(floor.rotateX(-pi/2),tile,0,y,z);
  }
  pavement(0,0,22,22);
  for(const r of [2.08,2.16,9.66,9.75]) ring(r,.004,.018,gilt);
  pavement(.18,-5.7,7.6,5.4);
  block(dark,7.6,.18,5.4,0,.089,-5.7);
  block(stone,7.9,.09,5.7,0,.044,-5.7);
  block(gilt,7.6,.017,.033,0,.165,-2.985);
  for(const s of [-1,1]) {
    block(gilt,.022,.004,12.2,s*.95,.002,3.4);
    // Pews lie behind the visitor so nothing obstructs the initial view.
    for(let i=0;i<6;i++){
      const z=i*1.06+.92;
      block(oak,3.15,.08,.48,2.64*s,.43,z);
      block(oak,3.15,.58,.078,2.64*s,.68,z+.226);
      block(dark,3.2,.055,.113,2.64*s,.98,z+.227);
      for(const x of [1.1,4.18]) block(oak,.09,.78,.55,x*s,.39,z);
    }
  }
  for(const [material,shapes] of staticParts) {
    const merged=mergeGeometries(shapes);
    scene.add(new T.Mesh(merged,material));
    for(const g of shapes) g.dispose();
  }
  const furniture=addFurniture(scene);
  const sky = new T.HemisphereLight(0xfff3e3,0x8d86a3,1.12);
  const key = new T.DirectionalLight(0xffefd2,1.67);
  key.position.set(-3,6,2);
  const fill = new T.DirectionalLight(0x9dcaff,.86);
  fill.position.set(5,3,-3);
  const candlelight=new T.PointLight(0xffc479,3.6,5,2);
  candlelight.position.set(.25,2.28,-3.65);
  scene.add(sky,key,fill,candlelight);

  const haze=paint(128,128,c=>{
    const light=c.createRadialGradient(64,64,0,64,64,64);
    light.addColorStop(0,'#fff');light.addColorStop(.28,'#ffffff91');light.addColorStop(1,'#ffffff00');
    c.fillStyle=light;c.fillRect(0,0,128,128);
  });
  function pool(x:number,z:number,w:number,d:number,y:number,color:number,opacity:number,shadow=false) {
    const mat=new T.MeshBasicMaterial({map:haze,color,opacity,transparent:true,depthWrite:false,
      blending:shadow?T.NormalBlending:T.AdditiveBlending});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat);
    mesh.rotation.x=-pi/2;mesh.position.set(x,y,z);scene.add(mesh);
    return mat;
  }
  pool(-1.75,-3.9,1.78,1.38,.188,0x100d1d,.95,true);
  pool(.65,-4.5,4.3,2.2,.188,0x0b0911,1,true);
  const colors=[0x6653eb,0xa82d4b,0xffa334,0x007fde,0x5133e9];
  // Bake the overlapping pools of coloured light into one draw call.
  const panes:T.PlaneGeometry[]=[];
  for(let i=0;i<order.length;i++) for(let j=0;j<5;j++){
    const pane=new T.PlaneGeometry(.93,4.4);
    const tint=new T.Color(colors[j]);
    pane.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill(tint.toArray()).flat(),3));
    const a=angle(i);
    pane.rotateX(-pi/2).rotateY(.22).translate((j-2)*.37,.006,-8.0+.24*Math.sin(i+j)).rotateY(-a);
    panes.push(pane);
  }
  scene.add(new T.Mesh(mergeGeometries(panes),new T.MeshBasicMaterial({map:haze,vertexColors:true,
    transparent:true,blending:T.AdditiveBlending,opacity:.38,depthWrite:false})));
  panes.forEach(g=>g.dispose());
  for(const sign of [-1,1]) for(const near of [true,false]) {
    const flame=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xffb934,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    flame.position.set(.65+sign*(near?.89:.535),near?1.585:1.635,near?-4.67:-5.475);
    flame.scale.setScalar(.42); scene.add(flame);
  }
  const pools=[pool(-1.76,-3.94,3,2.1,.184,0xffb740,0),pool(.65,-4.52,4,2.6,.184,0xffb740,0)];
  return {furniture, windows, focus(ambo:boolean|null) {
    for (const pane of windows) {
      const selected = pane.name===(ambo?'gospel':'gifts');
      pane.material.color.setScalar(ambo===null?1:selected?1.45:.78);
    }
    pools[0].opacity=ambo===true?.58:0;pools[1].opacity=ambo===false?.58:0;
    invalidate();
  }};
}
