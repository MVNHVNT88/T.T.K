const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a), UP=V(0,1,0);
const renderer=new T.WebGLRenderer({antialias:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
document.body.prepend(renderer.domElement);
const camera=new T.PerspectiveCamera(75,innerWidth/innerHeight,.05,300);
camera.rotation.order='YXZ';
onresize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};

const mats={},geos={};
const mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const geo=(w,h,d)=>geos[w+','+h+','+d]||(geos[w+','+h+','+d]=new T.BoxGeometry(w,h,d));
function box(par,w,h,d,c,x=0,y=0,z=0){const m=new T.Mesh(geo(w,h,d),mat(c));m.position.set(x,y,z);par.add(m);return m;}

/* ---------- sound ---------- */
let AC,noiseBuf;
function snd(freq,dur,vol){
  if(!AC){AC=new AudioContext();noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq;
  g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
  s.connect(f);f.connect(g);g.connect(AC.destination);s.start(0,Math.random()*.4,dur);
}

/* ---------- maps ---------- */
let scene,solids=[],SIZE=40;
function solid(x,z,w,d,h,c,y=0){
  box(scene,w,h,d,c,x,y+h/2,z);
  solids.push({min:V(x-w/2,y,z-d/2),max:V(x+w/2,y+h,z+d/2)});
}
function scatter(n,fn){for(let i=0;i<n;i++){const x=rnd(-SIZE+3,SIZE-3),z=rnd(-SIZE+3,SIZE-3);if(Math.hypot(x,z)>6)fn(x,z);}}
const tree=(x,z,leaf)=>{solid(x,z,.7,.7,3,0x5b3a1e);box(scene,3,2,3,leaf,x,3.8,z);box(scene,1.8,1.5,1.8,leaf,x,5.4,z);};
const crates=(n,c)=>scatter(n,(x,z)=>{const s=rnd(1,2.2);solid(x,z,s,s,s,c);});
function house(x,z,c){solid(x-3,z,.4,6,3,c);solid(x+3,z,.4,6,3,c);solid(x,z-3,6,.4,3,c);solid(x-2,z+3,2,.4,3,c);solid(x+2,z+3,2,.4,3,c);box(scene,7,.3,7,0x552222,x,3.2,z);}
const MAPS=[
 ['City',0x8fb4d9,0x444448,45,()=>{for(let x=-32;x<=32;x+=16)for(let z=-32;z<=32;z+=16)if(x||z)solid(x,z,8,8,rnd(6,18),[0x888899,0x996655,0x667788][Math.random()*3|0]);}],
 ['Desert',0xf2c98a,0xd9b36c,50,()=>{scatter(25,(x,z)=>{solid(x,z,.6,.6,rnd(2,4),0x2f7d32);box(scene,1.8,.4,.4,0x2f7d32,x,1.6,z);});crates(12,0xb8894d);}],
 ['Forest',0x9ccc9c,0x3d6b2e,45,()=>scatter(80,(x,z)=>tree(x,z,0x1f5c25))],
 ['Snow Base',0xcfe3f5,0xf4f8ff,45,()=>{[[-18,-18],[18,-15],[-15,20],[20,18]].forEach(p=>house(p[0],p[1],0x778899));scatter(25,(x,z)=>tree(x,z,0xdde8ee));}],
 ['Warehouse',0x222228,0x55504a,30,()=>{crates(35,0x9a6b35);for(let x=-18;x<=18;x+=12){solid(x,-14,1.5,10,3.5,0x335577);solid(x,14,1.5,10,3.5,0x773333);}}],
 ['Arena',0xe8b070,0xc2a477,28,()=>{for(let a=0;a<6.28;a+=.524)solid(Math.cos(a)*18,Math.sin(a)*18,2,2,5,0xaa9977);}],
 ['Rooftop',0x1b2140,0x3a3a40,25,()=>{crates(10,0x777780);for(let i=0;i<8;i++)solid(rnd(-20,20),rnd(8,20),3,2,1.2,0x99a0a8);}],
 ['Maze',0x303040,0x5a5a50,35,()=>{for(let x=-28;x<=28;x+=8)for(let z=-28;z<=28;z+=8)if(x||z){Math.random()<.5?solid(x,z,6,.6,3,0x3d5c3d):solid(x,z,.6,6,3,0x3d5c3d);}}],
 ['Bunker',0x101010,0x3c3c38,28,()=>{[-10,10].forEach(x=>{solid(x,-12,.8,14,4,0x666660);solid(x,12,.8,14,4,0x666660);});crates(14,0x4b5320);}],
 ['Beach',0x87ceeb,0xeeda9a,45,()=>{box(scene,90,.1,20,0x1e90ff,0,.03,-35);scatter(18,(x,z)=>{solid(x,z,.5,.5,4,0x8b6b3d);box(scene,3.5,.3,1,0x2e8b57,x,4.1,z);box(scene,1,.3,3.5,0x2e8b57,x,4.2,z);});}],
 ['Graveyard',0x2a2438,0x2f3a2a,35,()=>{for(let x=-24;x<=24;x+=6)for(let z=-24;z<=24;z+=8)if(x||z){solid(x,z,1,.35,1.3,0x8a8a92);box(scene,1,.08,2,0x3b2a1a,x,.05,z+1.3);}scatter(8,(x,z)=>solid(x,z,.6,.6,4,0x2b1d12));}],
 ['Farm',0xaed6f1,0x7a9a3a,45,()=>{house(-16,-16,0xa52a2a);house(18,14,0xa52a2a);crates(22,0xd4b43c);scatter(12,(x,z)=>tree(x,z,0x3f8f3f));}],
 ['Moon',0x000008,0x777777,50,()=>{scatter(45,(x,z)=>{const s=rnd(1,4);solid(x,z,s,s,s*.6,0x5f5f66);});solid(10,-12,3,3,6,0xddddee);}],
 ['Lava Pit',0x2b0800,0x2a1a18,35,()=>{scatter(30,(x,z)=>box(scene,rnd(2,6),.06,rnd(2,6),0xff5a00,x,.03,z));crates(18,0x1c1210);}],
 ['Prison',0x9aa4ad,0x6a6a6a,32,()=>{for(let x=-24;x<=24;x+=8)[-20,20].forEach(z=>{solid(x,z,.5,8,3.5,0x888888);for(let i=1;i<7;i+=1.5)solid(x+i,z-Math.sign(z)*4,.15,.15,3,0x333333);});solid(0,-10,3,3,7,0x777777);}]
];
function buildMap(i){
  const [,sky,ground,size,gen]=MAPS[i];
  scene=new T.Scene();solids=[];SIZE=size;
  scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,30,110);
  scene.add(new T.HemisphereLight(0xffffff,0x444444,.85));
  const sun=new T.DirectionalLight(0xffffff,.5);sun.position.set(10,20,5);scene.add(sun);
  box(scene,size*2,1,size*2,ground,0,-.5,0);
  [[0,-size,size*2,1],[0,size,size*2,1],[-size,0,1,size*2],[size,0,1,size*2]].forEach(w=>solid(w[0],w[1],w[2],w[3],4,0x55555a));
  gen();
}
function rayBox(o,d,b){
  let t0=0,t1=1e9,ax='x';
  for(const k of ['x','y','z']){
    let a=(b.min[k]-o[k])/(d[k]||1e-9),c=(b.max[k]-o[k])/(d[k]||1e-9);
    if(a>c)[a,c]=[c,a];
    if(a>t0){t0=a;ax=k;}
    t1=Math.min(t1,c);if(t0>t1)return null;
  }
  return{t:t0,ax};
}
function rayWorld(o,d,max){
  let best={t:max,n:null};
  for(const b of solids){const h=rayBox(o,d,b);if(h&&h.t<best.t){best={t:h.t,n:V()};best.n[h.ax]=-Math.sign(d[h.ax]);}}
  if(d.y<0){const t=-o.y/d.y;if(t<best.t)best={t,n:V(0,1,0)};}
  return best;
}

/* ---------- blood ---------- */
const MP=1200,MD=900;
let parts=[],pIM,dIM,di=0,pools=[],gibs=[];
const dum=new T.Object3D();
function initFX(){
  parts=[];pools=[];gibs=[];di=0;
  pIM=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x9a0000}),MP);
  dIM=new T.InstancedMesh(new T.CircleGeometry(1,8),new T.MeshBasicMaterial({color:0x6e0000,polygonOffset:true,polygonOffsetFactor:-2}),MD);
  dum.scale.set(0,0,0);dum.updateMatrix();
  for(let i=0;i<MD;i++)dIM.setMatrixAt(i,dum.matrix);
  pIM.count=0;pIM.frustumCulled=dIM.frustumCulled=false;scene.add(pIM,dIM);
}
function decal(p,n,s){
  dum.position.copy(p).addScaledVector(n,.012+Math.random()*.008);
  dum.quaternion.setFromUnitVectors(V(0,0,1),n);dum.rotateZ(rnd(0,6));
  dum.scale.set(s,s*rnd(.5,1.4),1);dum.updateMatrix();
  dIM.setMatrixAt(di,dum.matrix);di=(di+1)%MD;dIM.instanceMatrix.needsUpdate=true;
}
function spray(p,dir,n,spd){
  for(let i=0;i<n&&parts.length<MP;i++)
    parts.push({p:p.clone(),v:V(rnd(-1,1),rnd(-.4,1.4),rnd(-1,1)).addScaledVector(dir,rnd(.5,2)).multiplyScalar(spd*rnd(.4,1)),s:rnd(.025,.07),l:3});
}
function pool(pt,max){
  if(pools.length>40)scene.remove(pools.shift().m);
  const m=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x4a0000}));
  m.rotation.x=-Math.PI/2;m.scale.set(.1,.1,1);scene.add(m);
  pools.push({m,pt,r:.1,max});
}
function gib(p,n,c,spd){
  for(let i=0;i<n;i++){
    if(gibs.length>160)scene.remove(gibs.shift().m);
    const s=rnd(.05,.15),m=new T.Mesh(geo(1,1,1),mat(c));m.scale.set(s,s*rnd(.5,1.5),s);m.position.copy(p);scene.add(m);
    gibs.push({m,v:V(rnd(-1,1),rnd(0,1.5),rnd(-1,1)).multiplyScalar(spd),s});
  }
}
function updateFX(dt){
  let n=0;
  for(let i=parts.length-1;i>=0;i--){
    const q=parts[i];q.v.y-=12*dt;q.l-=dt;
    const len=q.v.length()*dt;
    const h=rayWorld(q.p,q.v.clone().normalize(),len+.01);
    if(h.n){decal(q.p.clone().addScaledVector(q.v.clone().normalize(),h.t),h.n,q.s*rnd(1.5,4));parts.splice(i,1);continue;}
    q.p.addScaledVector(q.v,dt);
    if(q.l<0){parts.splice(i,1);continue;}
  }
  for(const q of parts){dum.position.copy(q.p);dum.quaternion.identity();dum.scale.setScalar(q.s);dum.updateMatrix();pIM.setMatrixAt(n++,dum.matrix);}
  pIM.count=n;pIM.instanceMatrix.needsUpdate=true;
  pools.forEach((o,i)=>{o.r=Math.min(o.max,o.r+dt*.18);o.m.scale.set(o.r,o.r,1);o.m.position.set(o.pt.p.x,.008+i*.0001,o.pt.p.z);if(o.r>=o.max)o.pt={p:o.m.position.clone()};});
  for(const g of gibs){
    if(g.rest)continue;
    g.v.y-=12*dt;g.m.position.addScaledVector(g.v,dt);g.m.rotation.x+=dt*8;g.m.rotation.z+=dt*5;
    if(g.m.position.y<g.s/2){g.m.position.y=g.s/2;decal(V(g.m.position.x,0,g.m.position.z),UP,g.s*1.6);g.v.multiplyScalar(.4);g.v.y*=-.6;if(g.v.length()<.5)g.rest=true;}
  }
}

/* ---------- NPC ---------- */
const BASE={HD:[0,1.83,0],NK:[0,1.52,0],MD:[0,1.22,0],PV:[0,.93,0],SL:[-.29,1.46,0],SR:[.29,1.46,0],HL:[-.13,.9,0],HR:[.13,.9,0],
 LE:[-.35,1.16,0],LH:[-.38,.84,0],RE:[.35,1.16,0],RH:[.38,.84,0],LK:[-.14,.49,0],LF:[-.15,.07,0],RK:[.14,.49,0],RF:[.15,.07,0]};
// name, start, end, width, depth, parent, colour, health
const BONES=[['belly','PV','MD',.38,.22,null,'shirt',90],['chest','MD','NK',.46,.26,'belly','shirt',110],['head','NK','HD',.3,.3,'chest','skin',45],
 ['ua1','SL','LE',.14,.14,'chest','shirt',40],['la1','LE','LH',.12,.12,'ua1','skin',30],['ua2','SR','RE',.14,.14,'chest','shirt',40],['la2','RE','RH',.12,.12,'ua2','skin',30],
 ['ul1','HL','LK',.18,.18,'belly','pants',55],['ll1','LK','LF',.16,.16,'ul1','pants',40],['ul2','HR','RK',.18,.18,'belly','pants',55],['ll2','RK','RF',.16,.16,'ul2','pants',40]];
let npcs=[];
class NPC{
  constructor(x,z){
    this.pos=V(x,0,z);this.h=rnd(0,6.28);this.hp=100;this.alive=true;this.bleed=0;this.ko=0;this.ph=rnd(0,6);
    this.turn=0;this.atk=0;this.scare=0;this.em=[];this.still=0;this.blend=1;
    const col={skin:[0xe8b48c,0xc68c5a,0x8d5a3a][Math.random()*3|0],shirt:[0x2e6fbd,0x3a8f3a,0xb0b0b0,0xc8a020,0x555577,0xdddddd][Math.random()*6|0],pants:[0x222a44,0x3b3b3b,0x5a4632][Math.random()*3|0]};
    this.pt={};for(const k in BASE){const p=this.world(BASE[k]);this.pt[k]={p,o:p.clone()};}
    this.b={};
    for(const [name,s,e,w,d,par,c,hp] of BONES){
      const a=this.pt[s],b=this.pt[e],len=a.p.distanceTo(b.p);
      const m=box(scene,w,len,d,col[c]);
      this.b[name]={name,an:s,bn:e,a,b,len,m,par,hp,w,d,r:Math.max(w,d)*.62,det:false,wounds:0,ex:[]};
    }
    const h=this.b.head.m;
    box(h,.05,.04,.02,0x111111,-.07,.03,.152);box(h,.05,.04,.02,0x111111,.07,.03,.152);
    box(h,.12,.025,.02,0x7a3b30,0,-.08,.152);box(h,.32,.08,.32,0x2a1a0e,0,.14,0);
    const link=(bn,x,y)=>{const B=this.b[bn],g=k=>k=='a'?B.a:k=='b'?B.b:this.pt[k];B.ex.push([x,y,g(x).p.distanceTo(g(y).p)]);};
    for(const s of ['SL','SR']){link('chest','a',s);link('chest','b',s);}
    for(const s of ['HL','HR']){link('belly','a',s);link('belly','b',s);}
    link('chest','SL','SR');link('belly','HL','HR');
    this.place();
  }
  world(l){const s=Math.sin(this.h),c=Math.cos(this.h);return V(this.pos.x+c*l[0]+s*l[2],l[1],this.pos.z-s*l[0]+c*l[2]);}
  lost(n){return this.b[n].det;}
  crawling(){return ['ul1','ll1','ul2','ll2'].some(n=>this.lost(n));}
  pose(){
    const o={};for(const k in BASE)o[k]=BASE[k].slice();
    const s=Math.sin(this.ph),m=this.moving?1:0;
    if(this.crawling()){
      const set=(k,x,y,z)=>o[k]=[x,y,z];
      set('PV',0,.16,-.35);set('MD',0,.2,-.07);set('NK',0,.3,.22);set('HD',0,.48,.45);
      set('SL',-.29,.27,.18);set('SR',.29,.27,.18);set('HL',-.13,.15,-.37);set('HR',.13,.15,-.37);
      set('LE',-.45,.14,.35+s*.15);set('LH',-.3,.06,.62+s*.25);set('RE',.45,.14,.35-s*.15);set('RH',.3,.06,.62-s*.25);
      set('LK',-.18,.1,-.8);set('LF',-.22,.08,-1.22);set('RK',.18,.1,-.8);set('RF',.22,.08,-1.22);
    }else{
      for(const [p,sg] of [['L',1],['R',-1]]){
        o[p+'K'][2]=s*sg*.22*m;o[p+'F'][2]=s*sg*.4*m;o[p+'F'][1]+=Math.max(0,Math.cos(this.ph)*sg)*.15*m;
        o[p+'E'][2]=-s*sg*.15*m;o[p+'H'][2]=-s*sg*.28*m;
        if(this.atk>0||(mode=='wave')){o[p+'E']=[-.31*sg,1.34,.28];o[p+'H']=[-.24*sg,1.38+(this.atk>0?s*.15*sg:0),.6];}
      }
      if(this.hp<65&&mode!='wave'){o.LE=[-.34,1.15,.12];o.LH=[-.07,1.15,.2];o.HD[2]=.08;o.NK[2]=.05;}
    }
    return o;
  }
  place(){
    const o=this.pose();
    for(const k in this.b){const B=this.b[k];if(B.det)continue;
      const names=[[B.a,B.an],[B.b,B.bn]];
      if(k=='chest')names.push([this.pt.SL,'SL'],[this.pt.SR,'SR']);
      if(k=='belly')names.push([this.pt.HL,'HL'],[this.pt.HR,'HR']);
      for(const [q,n] of names){q.o.copy(q.p);q.p.lerp(this.world(o[n]),this.blend);}
    }
  }
  simulate(dt){
    const list=Object.values(this.b).filter(B=>B.det||!this.alive||this.ko>0);
    if(!list.length||this.still>2)return;
    const set=new Set(),cons=[];
    for(const B of list){
      set.add(B.a);set.add(B.b);cons.push([B.a,B.b,B.len]);
      for(const [x,y,l] of B.ex){const g=k=>k=='a'?B.a:k=='b'?B.b:this.pt[k];const p=g(x),q=g(y);set.add(p);set.add(q);cons.push([p,q,l]);}
    }
    let motion=0;
    for(const q of set){
      const vx=(q.p.x-q.o.x)*.99,vy=(q.p.y-q.o.y)*.99,vz=(q.p.z-q.o.z)*.99;
      q.o.copy(q.p);q.p.x+=vx;q.p.y+=vy-14*dt*dt;q.p.z+=vz;
      motion=Math.max(motion,Math.abs(vx)+Math.abs(vy)+Math.abs(vz));
    }
    const keep=(a,b,min)=>{const d=b.p.distanceTo(a.p);if(d<min&&d>0){const v=b.p.clone().sub(a.p).multiplyScalar((min-d)/d*.1);a.p.sub(v);b.p.add(v);}};
    for(let it=0;it<5;it++){
      for(const [a,b,l] of cons){const v=b.p.clone().sub(a.p),d=v.length()||.001;v.multiplyScalar((d-l)/d*.5);a.p.add(v);b.p.sub(v);}
      if(!this.lost('chest'))keep(this.b.belly.a,this.b.chest.b,.54);
      if(!this.lost('head'))keep(this.b.chest.a,this.b.head.b,.56);
      for(const s of ['1','2']){
        if(!this.lost('ll'+s))keep(this.b['ul'+s].a,this.b['ll'+s].b,.55);
        if(!this.lost('la'+s))keep(this.b['ua'+s].a,this.b['la'+s].b,.3);
      }
      for(const q of set)collidePoint(q);
    }
    this.still=motion<.006?this.still+dt:0;
  }
  draw(){
    const right=V(Math.cos(this.h),0,-Math.sin(this.h)),mx=new T.Matrix4();
    for(const k in this.b){const B=this.b[k];if(B.gone)continue;
      const y=B.b.p.clone().sub(B.a.p).normalize();
      let x=right.clone().addScaledVector(y,-right.dot(y));
      if(x.lengthSq()<.01)x.set(y.y,-y.x,0);
      x.normalize();const z=x.clone().cross(y);
      mx.makeBasis(x,y,z);B.m.quaternion.setFromRotationMatrix(mx);
      B.m.position.copy(B.a.p).add(B.b.p).multiplyScalar(.5);
    }
  }
  update(dt){
    if(this.alive){
      if(this.bleed>0){this.hp-=this.bleed*dt;if(this.hp<=0)this.die();}
    }
    if(this.alive){
      if(this.ko>0){
        this.ko-=dt;
        if(this.ko<=0){this.pos.set(this.b.belly.a.p.x,0,this.b.belly.a.p.z);this.blend=.08;}
      }else{
        this.blend=Math.min(1,this.blend+dt*.8);
        this.ai(dt);this.place();
      }
    }
    this.simulate(dt);this.draw();
    for(let i=this.em.length-1;i>=0;i--){
      const e=this.em[i];e.t-=dt;e.c-=dt;
      if(e.c<0){const beat=this.alive&&Math.sin(e.t*9)>0;e.c=.04;
        spray(e.pt.p,e.dir||UP,beat?5:1,beat?2.2:.7);
        if(e.pt.p.y<.5&&Math.random()<.2)decal(V(e.pt.p.x+rnd(-.2,.2),0,e.pt.p.z+rnd(-.2,.2)),UP,rnd(.06,.18));}
      if(e.t<0)this.em.splice(i,1);
    }
  }
  ai(dt){
    this.moving=false;this.atk-=dt;
    if(!aiOn||this.blend<.9)return;
    const dx=player.pos.x-this.pos.x,dz=player.pos.z-this.pos.z,dist=Math.hypot(dx,dz);
    let sp=0;
    if(mode=='wave'){
      this.h=Math.atan2(dx,dz)+(this.turn>0?this.side:0);this.turn-=dt;
      if(dist>1.1)sp=3.2;
      if(dist<1.6&&player.pos.y<3){this.atk=.3;if(!god)damagePlayer(3*dt);}
    }else{
      this.scare-=dt;this.turn-=dt;
      if(this.turn<0){this.turn=rnd(1,4);this.h+=rnd(-2,2);this.walk=Math.random()<.7;}
      if(this.scare>0){if(dist<12&&this.turn<.5){this.h=Math.atan2(-dx,-dz);this.turn=.5;}sp=3.5;}else if(this.walk)sp=1.1;
    }
    if(this.crawling())sp=Math.min(sp,.6);
    if(!sp)return;
    this.moving=true;this.ph+=dt*sp*3.2;
    const nx=this.pos.x+Math.sin(this.h)*sp*dt,nz=this.pos.z+Math.cos(this.h)*sp*dt;
    const p=V(nx,0,nz);
    if(pushOut(p,.35)){
      if(mode=='wave'){if(this.turn<=0){this.turn=.8;this.side=Math.random()<.5?1.5:-1.5;}}
      else this.h+=2.2;
    }
    this.pos.x=p.x;this.pos.z=p.z;
    if(this.hp<80&&Math.random()<dt*4)decal(V(p.x,0,p.z),UP,rnd(.04,.12));
  }
  knock(t){if(this.alive){this.ko=Math.max(this.ko,t);}this.still=0;}
  stump(B,p,dir){
    B.m.updateMatrixWorld();
    const l=B.m.worldToLocal(p.clone());
    box(B.m,.13,.05,.13,0x8b0000,l.x,l.y,l.z);box(B.m,.045,.11,.045,0xeeeadd,l.x,l.y,l.z);
    box(B.m,.07,.07,.05,0xb51515,l.x+.04,l.y,l.z+.03);
  }
  sever(name,dir){
    const B=this.b[name];if(!B||B.det||!B.par)return;
    const joint=B.a.p.clone(),par=this.b[B.par];
    this.stump(par,joint,dir);
    B.a={p:joint.clone(),o:B.a.o.clone()};
    B.det=true;
    for(const n of BONES){const c=this.b[n[0]];if(c.par&&this.b[c.par].det)c.det=true;}
    for(const q of [B.a,B.b]){q.o.x-=dir.x*.07+rnd(-.03,.03);q.o.z-=dir.z*.07+rnd(-.03,.03);q.o.y-=rnd(.02,.08);}
    B.m.updateMatrixWorld();this.stump(B,B.a.p);
    this.still=0;
    const anchor=par.name=='belly'?(name=='chest'?par.b:par.a):par.b;
    this.em.push({pt:anchor,t:7,c:0,dir:B.b.p.clone().sub(joint).normalize()},{pt:B.a,t:4,c:0});
    spray(joint,dir,60,3);gib(joint,6,0x8b0000,2.5);snd(900,.25,.6);
    if(name=='head'||name=='chest'){if(name=='chest'){gib(joint,14,0xc25b5b,2);pool(anchor,1.3);}this.die();}
    else{this.bleed+=4;this.hp-=20;if(name[1]=='l')this.knock(1.5);}
  }
  burstHead(dir){
    const B=this.b.head;if(B.gone||B.det)return;
    const p=B.a.p.clone().lerp(B.b.p,.6);
    B.gone=true;B.det=true;scene.remove(B.m);
    this.stump(this.b.chest,B.a.p);
    gib(p,12,0x8b0000,3.5);gib(p,6,0xd98a8a,3);gib(p,5,0xeeeadd,4);spray(p,dir,110,3.5);snd(600,.35,.8);
    this.em.push({pt:this.b.chest.b,t:6,c:0});this.die();
  }
  explodeBody(){
    const c=this.b.belly.b.p.clone();
    gib(c,28,0x8b0000,6);gib(c,8,0xeeeadd,6);gib(c,10,0xc25b5b,4);spray(c,UP,200,5);
    for(const n of ['head','ua1','ua2','ul1','ul2','chest'])this.sever(n,V(rnd(-2,2),0,rnd(-2,2)));
    this.die();
  }
  die(){
    if(!this.alive)return;
    this.alive=false;this.ko=0;this.still=0;kills++;
    pool(this.b.belly.b,rnd(.7,1.2));
    if(mode=='mass'&&npcs.filter(n=>n.alive).length<30)spawnRandom();
  }
  hit(B,p,dir,w){
    const first=this.alive;
    this.still=0;this.scare=8;
    B.hp-=w.dmg;
    const mult=B.name=='head'?3:B.name=='chest'?1.1:B.name=='belly'?.9:.45;
    if(B.wounds<14){B.wounds++;B.m.updateMatrixWorld();
      const l=B.m.worldToLocal(p.clone());
      l.x=T.MathUtils.clamp(l.x,-B.w/2,B.w/2);l.y=T.MathUtils.clamp(l.y,-B.len/2,B.len/2);l.z=T.MathUtils.clamp(l.z,-B.d/2,B.d/2);
      if(w.blade){const cut=box(B.m,B.w*1.04,.028,B.d*1.04,0x7a0000,0,l.y,0);cut.rotation.z=rnd(-.4,.4);}
      else{const s=w.blunt?.09:.055;box(B.m,s*1.7,s*1.7,s*.6,0x9b1111,l.x,l.y,l.z);box(B.m,s,s,s*.9,0x2a0000,l.x,l.y,l.z);}
      if(B.hp<15){box(B.m,B.w*.6,B.len*.35,B.d*1.03,0x8b0000,rnd(-.04,.04),l.y*.5,0);box(B.m,.035,B.len*.3,B.d*1.07,0xeeeadd,0,l.y*.5,0);}
    }
    spray(p,dir,w.blunt?14:28,w.blunt?1.6:2.6);
    const back=rayWorld(p,dir,4);
    if(back.n&&!w.blunt)for(let i=0;i<4;i++)decal(p.clone().addScaledVector(dir,back.t).add(V(rnd(-.2,.2),back.n.y?0:rnd(-.2,.2),rnd(-.2,.2))),back.n,rnd(.05,.2));
    for(const q of [B.a,B.b]){q.o.addScaledVector(dir,-w.push);}
    if(B.hp<=0&&!B.det){
      if(B.name=='head'&&(w.dmg>=45||w.blunt))this.burstHead(dir);
      else if(B.par&&!w.blunt&&(w.blade||w.sever||B.hp<-35))this.sever(B.name,dir);
      else if(B.name=='belly'&&!this.gutted){this.gutted=true;gib(p,16,0xd07070,1.2);this.bleed+=8;pool(B.a,1);}
    }
    if(this.alive){
      this.hp-=w.dmg*mult;this.bleed+=w.blunt?0:w.dmg*.012;
      if(!w.blunt&&this.em.length<6)this.em.push({pt:Math.random()<.5?B.a:B.b,t:2.5,c:0,dir:dir.clone().negate()});
      if(w.blunt||w.push>.08)this.knock(2);
      if(this.hp<=0)this.die();
    }
    if(first)snd(500,.12,.35);
  }
  remove(){for(const k in this.b)scene.remove(this.b[k].m);}
}
function collidePoint(q){
  const p=q.p,r=.08;
  if(p.y<r){p.y=r;q.o.x+=(p.x-q.o.x)*.35;q.o.z+=(p.z-q.o.z)*.35;}
  for(const b of solids){
    if(p.x<b.min.x||p.x>b.max.x||p.z<b.min.z||p.z>b.max.z||p.y<b.min.y||p.y>b.max.y)continue;
    const l=[[p.x-b.min.x,'x',b.min.x],[b.max.x-p.x,'x',b.max.x],[p.z-b.min.z,'z',b.min.z],[b.max.z-p.z,'z',b.max.z],[b.max.y-p.y,'y',b.max.y]].sort((a,c)=>a[0]-c[0])[0];
    p[l[1]]=l[2];q.o.lerp(p,.3);
  }
  p.x=T.MathUtils.clamp(p.x,-SIZE+.6,SIZE-.6);p.z=T.MathUtils.clamp(p.z,-SIZE+.6,SIZE-.6);
}
function pushOut(p,r){
  let hit=false;
  for(const b of solids){
    if(p.y>b.max.y-.3||p.y+1.6<b.min.y)continue;
    const x0=b.min.x-r,x1=b.max.x+r,z0=b.min.z-r,z1=b.max.z+r;
    if(p.x<=x0||p.x>=x1||p.z<=z0||p.z>=z1)continue;
    const m=Math.min(p.x-x0,x1-p.x,p.z-z0,z1-p.z);
    if(m==p.x-x0)p.x=x0;else if(m==x1-p.x)p.x=x1;else if(m==p.z-z0)p.z=z0;else p.z=z1;
    hit=true;
  }
  return hit;
}
function spawnAt(x,z){const p=V(x,0,z);pushOut(p,.5);const n=new NPC(p.x,p.z);npcs.push(n);return n;}
function spawnRandom(){
  let x,z,i=0;
  do{x=rnd(-SIZE+3,SIZE-3);z=rnd(-SIZE+3,SIZE-3);}while(Math.hypot(x-player.pos.x,z-player.pos.z)<12&&i++<20);
  spawnAt(x,z);
}

/* ---------- weapons ---------- */
// dmg, rate(s), range, type, extras
const W=(name,icon,dmg,rate,range,o={})=>Object.assign({name,icon,dmg,rate,range,push:.035},o);
const WEAPONS=[
 W('Fists','👊',12,.35,2,{melee:1,blunt:1,push:.06}),
 W('Knife','🔪',24,.3,2.1,{melee:1,blade:1}),
 W('Machete','🗡️',45,.45,2.5,{melee:1,blade:1}),
 W('Katana','⚔️',80,.5,3,{melee:1,blade:1,len:1}),
 W('Axe','🪓',95,.8,2.6,{melee:1,blade:1,push:.08}),
 W('Bat','🏏',40,.55,2.6,{melee:1,blunt:1,push:.13}),
 W('Sledge','🔨',85,1,2.6,{melee:1,blunt:1,push:.2}),
 W('Chainsaw','🪚',14,.07,2.3,{melee:1,blade:1,auto:1}),
 W('Pistol','🔫',28,.25,80,{mag:12}),
 W('Revolver','🎯',55,.55,90,{mag:6,push:.07}),
 W('SMG','💥',17,.07,60,{mag:35,auto:1,spread:.035}),
 W('Rifle','🪖',30,.11,100,{mag:30,auto:1,spread:.015}),
 W('Shotgun','🧨',20,.8,35,{mag:8,pellets:9,spread:.07,sever:1,push:.06}),
 W('Sniper','🔭',130,1.2,200,{mag:5,sever:1,push:.1}),
 W('Minigun','⚙️',20,.035,80,{mag:200,auto:1,spread:.04,sever:1}),
 W('Rocket','🚀',200,1.3,0,{mag:4,rocket:1}),
 W('Grenade','💣',200,1,0,{mag:6,grenade:1}),
 W('Grabber','🧲',0,.2,14,{grab:1})
];
let weapon,gun,flash,shots=[],ammo={},cool=0,reloadT=0,recoil=0,firing=false,grabbed=null;
function equip(w){
  weapon=w;reloadT=0;grabbed=null;
  if(gun)camera.remove(gun);
  gun=new T.Group();camera.add(gun);
  const g=(a,b,c,col,x=0,y=0,z=0)=>box(gun,a,b,c,col,x,y,z);
  if(w.name=='Fists'){g(.12,.12,.25,0xe8b48c);g(.12,.12,.25,0xe8b48c,-.55);}
  else if(w.melee){
    g(.05,.05,.25,0x3b2414);
    const n=w.name;
    if(n=='Bat')g(.09,.09,.75,0xb5854a,0,0,-.45);
    else if(n=='Axe'){g(.05,.05,.6,0x6b4423,0,0,-.35);g(.04,.28,.18,0xaab0b8,0,.08,-.6);}
    else if(n=='Sledge'){g(.05,.05,.6,0x6b4423,0,0,-.35);g(.3,.17,.17,0x555a60,0,0,-.68);}
    else if(n=='Chainsaw'){g(.18,.18,.3,0xdd6600,0,0,-.1);g(.03,.13,.65,0x999999,0,0,-.55);}
    else{const l=n=='Knife'?.28:n=='Machete'?.55:.9;g(.025,.08,l,0xdde2e8,0,0,-.12-l/2);g(.14,.1,.03,0x222222,0,0,-.12);}
  }else if(!w.grenade){
    const big=w.rocket?.16:.08,l=w.mag<13&&!w.pellets&&!w.rocket&&w.name!='Sniper'?.3:.65;
    g(big,.1,l,w.rocket?0x4b5320:0x2b2b30,0,0,-l/2);g(.06,.18,.09,0x3b2a1a,0,-.12,-.03);
    if(w.name=='Sniper')g(.06,.06,.25,0x111111,0,.1,-.25);
    if(w.name=='Minigun')for(const x of[-.06,0,.06])g(.035,.035,.5,0x888888,x,.02,-.85);
  }else g(.14,.17,.14,0x3d5c2a);
  flash=g(.14,.14,.04,0xffee66,0,0,-.75);flash.material=new T.MeshBasicMaterial({color:0xffdd55});flash.visible=false;
}
function eye(){return camera.position.clone();}
function aim(spread=0){return V(rnd(-spread,spread),rnd(-spread,spread),-1).normalize().applyQuaternion(camera.quaternion);}
function segHit(o,d,a,b){ // closest approach of ray and bone
  const v=b.clone().sub(a),w=o.clone().sub(a);
  const B=d.dot(v),C=v.dot(v),D=d.dot(w),E=v.dot(w),den=C-B*B;
  let s=den>1e-6?(E-B*D)/den:0;s=T.MathUtils.clamp(s,0,1);
  const t=Math.max(0,B*s-D);
  return{t,dist:o.clone().addScaledVector(d,t).distanceTo(a.clone().addScaledVector(v,s))};
}
function rayNPC(o,d,max,extra=0){
  let best=null;
  for(const n of npcs)for(const k in n.b){
    const B=n.b[k];if(B.gone)continue;
    const h=segHit(o,d,B.a.p,B.b.p);
    if(h.dist<B.r+extra&&h.t<max){max=h.t;best={n,B,t:h.t,p:o.clone().addScaledVector(d,h.t-B.r*.6)};}
  }
  return best;
}
function attack(){
  const w=weapon;
  if(w.grab){
    if(!grabbed){const h=rayNPC(eye(),aim(),w.range,.15);if(h){grabbed={n:h.n,q:h.B.b,d:h.t};}}
    return;
  }
  if(cool>0||reloadT>0)return;
  if(w.mag){if(ammo[w.name]<=0)return reload();ammo[w.name]--;}
  cool=w.rate;recoil=1;
  for(const n of npcs)n.scare=Math.max(n.scare,n.pos.distanceTo(player.pos)<18?5:0);
  if(w.rocket||w.grenade){
    const d=aim(),m=box(scene,.16,.16,w.rocket?.45:.16,0x3d5c2a);
    m.position.copy(eye()).addScaledVector(d,.6);
    shots.push({m,v:d.multiplyScalar(w.rocket?30:14),g:w.grenade?12:0,t:w.grenade?2:4,rocket:w.rocket});
    m.lookAt(m.position.clone().add(d));snd(800,.3,.4);return;
  }
  if(w.melee){
    snd(w.name=='Chainsaw'?350:1500,.08,w.name=='Chainsaw'?.3:.12);
    const o=eye(),h=rayNPC(o,aim(),Math.min(w.range,rayWorld(o,aim(),w.range).t),.28);
    if(h)h.n.hit(h.B,h.p,aim(),w);
    return;
  }
  flash.visible=true;snd(w.dmg>45?1200:2500,w.dmg>45?.35:.12,.5);
  for(let i=0;i<(w.pellets||1);i++){
    const o=eye(),d=aim(w.spread||0),wall=rayWorld(o,d,w.range),h=rayNPC(o,d,wall.t);
    if(h)h.n.hit(h.B,h.p,d,w);
    else if(wall.n)gib(o.addScaledVector(d,wall.t-.05),1,0x999999,1);
  }
}
function reload(){if(weapon.mag&&reloadT<=0&&ammo[weapon.name]<weapon.mag){reloadT=1.3;snd(3000,.1,.2);}}
function explode(p){
  snd(250,1,1);
  const fx=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xff8800,transparent:true}));
  fx.position.copy(p);scene.add(fx);shots.push({fx,m:fx,t:.3});
  for(const n of npcs.slice()){
    const c=n.b.belly.b.p,d=c.distanceTo(p);if(d>7)continue;
    const dir=c.clone().sub(p).normalize();
    for(const k in n.b)for(const q of[n.b[k].a,n.b[k].b]){q.o.addScaledVector(dir,-.25*(1-d/8));q.o.y-=.09*(1-d/8);}
    n.knock(3);
    if(d<2.2)n.explodeBody();
    else{for(const k of['ua1','ua2','ul1','ll2','la1'])if(Math.random()<(1-d/7)*.55)n.sever(k,dir);
      n.hit(n.b.chest,n.b.chest.b.p.clone(),dir,{dmg:130*(1-d/7),push:.05});}
  }
  if(mode!='sand'&&!god){const d=player.pos.distanceTo(p);if(d<5)damagePlayer(40*(1-d/5));}
}
function updateShots(dt){
  for(let i=shots.length-1;i>=0;i--){
    const s=shots[i];s.t-=dt;
    if(s.fx){s.m.scale.setScalar(1+(.3-s.t)*14);s.m.material.opacity=Math.max(0,s.t*3);if(s.t<0){scene.remove(s.m);shots.splice(i,1);}continue;}
    s.v.y-=s.g*dt;
    const len=s.v.length()*dt,d=s.v.clone().normalize(),w=rayWorld(s.m.position,d,len);
    let boom=s.t<0||(s.rocket&&(w.n||rayNPC(s.m.position,d,len,.2)));
    if(w.n&&!s.rocket){const k=Math.abs(w.n.x)>.5?'x':Math.abs(w.n.z)>.5?'z':'y';s.v[k]*=-.5;s.v.multiplyScalar(.75);}
    else s.m.position.addScaledVector(s.v,dt);
    if(boom){scene.remove(s.m);shots.splice(i,1);explode(s.m.position.clone().addScaledVector(d,-.2));}
  }
}

/* ---------- game state ---------- */
let mode='sand',mapI=0,running=false,paused=false,god=false,aiOn=true,kills=0,wave=0,queue=0,spawnT=0;
const player={pos:V(),vy:0,yaw:0,pitch:0,hp:100,hurt:0};
let joy={x:0,y:0};
function show(id){document.querySelectorAll('.screen').forEach(e=>e.classList.toggle('on',e.id==id));}
function pickMode(m){mode=m;show('mapsel');}
MAPS.forEach((m,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+m[0];b.onclick=()=>start(i);$('maps').appendChild(b);});
function start(i){
  mapI=i;buildMap(i);initFX();scene.add(camera);
  npcs=[];shots=[];kills=0;wave=0;queue=0;spawnT=0;god=false;aiOn=true;firing=false;joy={x:0,y:0};grabbed=null;
  Object.assign(player,{vy:0,yaw:0,pitch:0,hp:100,hurt:0});player.pos.set(0,0,0);pushOut(player.pos,.5);
  WEAPONS.forEach(w=>ammo[w.name]=w.mag);equip(WEAPONS[8]);
  if(mode=='mass')for(let k=0;k<35;k++)spawnRandom();
  for(const id of['spawn','spawn5'])$(id).style.display=mode=='sand'?'':'none';
  $('hpbox').style.display=mode=='wave'?'':'none';
  $('wmenu').style.display='none';$('knob').style.transform='';
  show('');$('hud').style.display='block';running=true;paused=false;
}
function damagePlayer(d){
  player.hp-=d;player.hurt=1;
  if(player.hp<=0&&running){running=false;firing=false;$('score').textContent='Wave '+wave+'  •  Kills '+kills;show('over');}
}
function pauseGame(){
  if(!running)return;
  paused=true;firing=false;
  $('god').style.display=mode=='wave'?'':'none';$('god').textContent='GODMODE: '+(god?'ON':'OFF');
  $('ai').style.display=mode=='sand'?'':'none';$('ai').textContent='NPC AI: '+(aiOn?'ON':'OFF');
  $('clean').style.display=mode=='sand'?'':'none';
  show('pause');
}
function quit(){running=false;$('hud').style.display='none';show('main');}
const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();f(e);});
tap('pbtn',pauseGame);
$('resume').onclick=()=>{paused=false;show('');};
$('god').onclick=()=>{god=!god;pauseGame();};
$('ai').onclick=()=>{aiOn=!aiOn;pauseGame();};
$('clean').onclick=()=>{npcs.forEach(n=>n.remove());npcs=[];gibs.forEach(g=>scene.remove(g.m));pools.forEach(o=>scene.remove(o.m));scene.remove(pIM,dIM);initFX();grabbed=null;paused=false;show('');};
$('restart').onclick=$('again').onclick=()=>start(mapI);
$('quit').onclick=$('quit2').onclick=quit;
tap('wbtn',()=>{const m=$('wmenu');firing=false;m.style.display=m.style.display=='flex'?'none':'flex';});
WEAPONS.forEach(w=>{const d=document.createElement('div');d.innerHTML='<b>'+w.icon+'</b>'+w.name;
  d.onclick=()=>{equip(w);$('wmenu').style.display='none';};$('wmenu').appendChild(d);});
const spawnFront=n=>{for(let i=0;i<n&&npcs.length<50;i++){
  const d=aim();d.y=0;d.normalize();
  const x=player.pos.x+d.x*4+rnd(-1.5,1.5)*(n>1),z=player.pos.z+d.z*4+rnd(-1.5,1.5)*(n>1);
  const c=spawnAt(T.MathUtils.clamp(x,-SIZE+1,SIZE-1),T.MathUtils.clamp(z,-SIZE+1,SIZE-1));c.h=player.yaw;c.walk=false;c.turn=4;c.place();}};
tap('spawn',()=>spawnFront(1));tap('spawn5',()=>spawnFront(5));
tap('reload',reload);
tap('jump',()=>{if(player.grounded)player.vy=6;});

/* ---------- touch controls ---------- */
let stickId=null,looks={};
const moveStick=e=>{
  const r=$('stick').getBoundingClientRect(),R=r.width/2;
  let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
  joy={x,y};$('knob').style.transform=`translate(${x*R*.65}px,${y*R*.65}px)`;
};
tap('stick',e=>{stickId=e.pointerId;moveStick(e);});
tap('look',e=>looks[e.pointerId]=[e.clientX,e.clientY]);
tap('fire',e=>{looks[e.pointerId]=[e.clientX,e.clientY];firing=e.pointerId;attack();});
addEventListener('pointermove',e=>{
  if(e.pointerId===stickId)return moveStick(e);
  const l=looks[e.pointerId];if(!l)return;
  player.yaw-=(e.clientX-l[0])*.006;
  player.pitch=T.MathUtils.clamp(player.pitch-(e.clientY-l[1])*.006,-1.45,1.45);
  looks[e.pointerId]=[e.clientX,e.clientY];
});
const up=e=>{
  delete looks[e.pointerId];
  if(e.pointerId===stickId){stickId=null;joy={x:0,y:0};$('knob').style.transform='';}
  if(e.pointerId===firing){firing=false;grabbed=null;}
};
addEventListener('pointerup',up);addEventListener('pointercancel',up);

/* ---------- loop ---------- */
function floorAt(p){let f=0;for(const b of solids)if(p.x>b.min.x-.3&&p.x<b.max.x+.3&&p.z>b.min.z-.3&&p.z<b.max.z+.3&&b.max.y<=p.y+.35)f=Math.max(f,b.max.y);return f;}
function update(dt){
  const s=Math.sin(player.yaw),c=Math.cos(player.yaw),p=player.pos;
  p.x+=(c*joy.x+s*joy.y)*6*dt;p.z+=(-s*joy.x+c*joy.y)*6*dt;
  pushOut(p,.35);
  player.vy-=16*dt;p.y+=player.vy*dt;
  const f=floorAt(p);player.grounded=p.y<=f+.01;
  if(p.y<f){p.y=f;player.vy=0;player.grounded=true;}
  camera.position.set(p.x,p.y+1.65,p.z);camera.rotation.set(player.pitch,player.yaw,0);
  cool-=dt;recoil=Math.max(0,recoil-dt*7);
  if(reloadT>0){reloadT-=dt;if(reloadT<=0)ammo[weapon.name]=weapon.mag;}
  flash.visible=flash.visible&&cool>weapon.rate-.05;
  if(firing!==false&&(weapon.auto||weapon.grab))attack();
  if(grabbed){
    const t=eye().addScaledVector(aim(),grabbed.d),q=grabbed.q;
    grabbed.n.knock(1);q.o.copy(q.p);q.p.lerp(t,.25);
  }
  const k=weapon.melee?recoil:0;
  gun.position.set(.28-k*.22,-.25+(reloadT>0?-.2:0),-.45-(weapon.melee?k*.3:-recoil*.08));
  gun.rotation.set(weapon.melee?-k*1.1+(weapon.blade&&!weapon.auto?.4:.2):recoil*.12,weapon.melee?k*.8:0,0);
  if(weapon.name=='Chainsaw'){gun.rotation.set(0,0,0);gun.position.x+=firing!==false?rnd(-.015,.015):0;}
  if(mode=='wave'){
    if(queue==0&&!npcs.some(n=>n.alive)){wave++;queue=8+wave*5;player.hp=Math.min(100,player.hp+25);}
    spawnT-=dt;
    if(queue>0&&spawnT<0&&npcs.filter(n=>n.alive).length<35){spawnT=.25;queue--;spawnRandom();}
  }
  for(const n of npcs)n.update(dt);
  let dead=npcs.filter(n=>!n.alive);
  while(dead.length>25){const n=dead.shift();n.remove();npcs.splice(npcs.indexOf(n),1);}
  updateShots(dt);updateFX(dt);
  player.hurt=Math.max(0,player.hurt-dt*2);
  $('hurt').style.opacity=player.hurt;
  $('hp').style.width=Math.max(0,player.hp)+'%';
  $('info').textContent=mode=='mass'?'KILLED: '+kills:mode=='wave'?'WAVE '+wave+'  •  KILLS '+kills+(god?'  •  GOD':''):'';
  $('ammo').textContent=weapon.mag?(reloadT>0?'RELOADING':ammo[weapon.name]+' / '+weapon.mag):weapon.name;
}
let last=performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.033,(now-last)/1000);last=now;
  if(!scene)return;
  if(running&&!paused)update(dt);
  renderer.render(scene,camera);
}
requestAnimationFrame(loop);
