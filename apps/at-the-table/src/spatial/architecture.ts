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

export function buildChapel(scene:T.Scene, invalidate:()=>void) {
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
  const glazes = new Map<string,T.MeshBasicMaterial>();
  const loader = new T.TextureLoader();
  function windowBay(id:string, x:number,z:number,yaw:number,bayWidth:number,front=false) {
    const w = bayWidth*.686, h=w*1.345;
    const y = 1.44+(id==='consecration'?.28:0);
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
    glazes.set(id,glass);
    place(lancet(w,h),glass,X(.128),y,Z(.128),yaw);
  }
  const west=['entrance','cross','gloria','first','psalm'];
  const east=['amen','communion','peace','blessing','dismissal'];
  for(let i=0;i<5;i++) {
    windowBay(west[i],-5,-6+3*i,pi/2,3);
    windowBay(east[i],5,-6+3*i,-pi/2,3);
  }
  for(let i=-1;i<=1;i++){
    windowBay(['gospel','consecration','gifts'][i+1],i*10/3,-7.5,0,10/3,true);
    windowBay(['scripture','pentecost','rosary'][i+1],i*10/3,7.5,pi,10/3);
  }
  for(const dir of [-1,1]) {
    for(const x of [-5/3,5/3]) pier(x,dir*7.24);
    // Join the capitals above the three sanctuary windows.
    for(const i of [-1,0,1]) {
      const mid=i*3.23;
      const rise=i===0?6.4:5.76;
      for(const side of [-1,1]) {
        const foot=mid+side*1.61;
        const arch=new T.QuadraticBezierCurve3(
          new T.Vector3(foot,4.43,0),new T.Vector3(foot,5.21,0),new T.Vector3(mid,rise,0)
        );
        place(new T.TubeGeometry(arch,20,.105,10,false),stone,0,0,dir*7.25);
        place(new T.TubeGeometry(arch,20,.027,8,false),gilt,0,-.085,dir*7.18);
      }
      const cy=i===0?5.57:5.03;
      const r=i===0?.335:.23;
      place(new T.CircleGeometry(r,36),navy,mid,cy,dir*7.42);
      for(const rad of [r,r*.84]) place(new T.TorusGeometry(rad,.017,6,36),gilt,mid,cy,dir*7.39);
      for(let j=0;j<6;j++){
        const a=j*pi/3;
        place(new T.TorusGeometry(.267*r,.012,6,20),gilt,mid+r*.54*Math.sin(a),cy+r*.54*Math.cos(a),dir*7.38);
      }
      place(new T.SphereGeometry(r*.22,10,8),gilt,mid,cy,dir*7.37);
    }
  }

  // A pointed barrel vault with continuous ribs running into the piers.
  for(const side of [-1,1]){
    const curve=new T.QuadraticBezierCurve3(new T.Vector3(side*4.8,4.46,0),new T.Vector3(side*4.6,6.44,0),new T.Vector3(0,7.56,0));
    const pts=curve.getPoints(28);
    const vertices:number[]=[];
    for(let i=0;i<pts.length-1;i++){
      const a=pts[i],b=pts[i+1];
      vertices.push(a.x,a.y,-7.5,a.x,a.y,7.5,b.x,b.y,7.5,a.x,a.y,-7.5,b.x,b.y,7.5,b.x,b.y,-7.5);
    }
    const vault=new T.BufferGeometry();
    vault.setAttribute('position',new T.Float32BufferAttribute(vertices,3));vault.computeVertexNormals();
    vault.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices.length/3*2),2));
    place(vault,navy,0,0,0);
    block(dark,.27,.24,15,4.91*side,4.44,0);
    for(let i=0;i<6;i++){
      const z=i*2.9-7.25;
      pier(4.79*side,z);
      place(new T.TubeGeometry(curve,28,.119,10,false),stone,0,0,z);
      place(new T.TubeGeometry(curve,28,.043,8,false),gilt,0,-.106,z);
    }
  }
  block(gilt,.075,.09,15,0,7.48,0);
  for(let z=-7.25;z<7.5;z+=2.9) place(new T.SphereGeometry(.17,12,8),gilt,0,7.42,z);
  function pavement(y:number,z:number,depth:number) {
    const floor = new T.PlaneGeometry(10,depth);
    const uv=floor.getAttribute('uv');
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*2,uv.getY(i)*depth/5);
    place(floor.rotateX(-pi/2),tile,0,y,z);
  }
  pavement(0,0,15); pavement(.18,-5.25,4.5);
  block(dark,10,.18,.12,0,.089,-3.05);
  block(stone,10,.09,.32,0,.044,-2.85);
  block(gilt,10,.017,.033,0,.165,-2.985);
  for(const s of [-1,1]) {
    block(gilt,.022,.004,9.9,s*.95,.002,2.4);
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
  // Bake the fifty overlapping pools of coloured light into one draw call.
  const panes:T.PlaneGeometry[]=[];
  for(const side of [-1,1]) for(let i=0;i<5;i++) for(let j=0;j<5;j++){
    const pane=new T.PlaneGeometry(1.64,2.72);
    const tint = new T.Color(colors[j]);
    pane.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill(tint.toArray()).flat(),3));
    pane.rotateX(-pi/2).rotateY(-side*.42).translate(side*(2.43+j*.42),i===0?.182:.003,i*3-5.75+.22*j);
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
  return {furniture, focus(ambo:boolean) {
    glazes.get('gospel')!.color.setScalar(ambo?1.45:.45);
    glazes.get('gifts')!.color.setScalar(ambo?.45:1.45);
    pools[0].opacity=ambo?.58:0;pools[1].opacity=ambo?0:.58;
    invalidate();
  }};
}
