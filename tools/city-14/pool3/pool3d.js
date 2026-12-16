/* ============ version 3: the table in real 3D ============
   The same world builder as Sand Cup (window.SRW) and the shared car kit (window.TrackCars): a giant table stands in the desert
   and real-size cars are the balls. The rules, the physics and the computer player above are the 2D game's, unchanged:
   a table unit is S3 metres, table x runs east (world x) and table y runs south (world z).
   The picture fills the whole window (canvas #gl); the table is fitted inside #stage, between the top bar and the buttons. */
const S3=0.135,TOP=5,RAILH=2.3,PUCK=0.34;
const wx=x=>(x-W/2)*S3,wz=y=>(y-H/2)*S3;
/* which kit body plays which ball (Sand Billiards 4, 16 Dec 2026: every car has its own model now, so no stand-ins). */
const MODEL={0:['tamn'],1:['ruf_y'],2:['zarqa'],3:['ruf_r'],4:['banafsaji'],5:['burtuqali'],6:['suburban'],7:['a70'],8:['sawda'],9:['saab']};
const STANDIN={};
let T3=null;
function init3d(){
 const SRW=window.SRW,env=SRW.makeEnv(),KIT=window.TrackCars(THREE,env,SRW.DOOR_96),stage=$('#stage');
 const hW=W/2*S3,hH=H/2*S3,rl=RL*S3,oW=hW+rl,oH=hH+rl;
 const DEF={id:'pool',ar:'بلياردو الرمل',en:'Sand Billiards',laps:1,width:14,music:'',qibla:250,
  pts:[[-104,-48],[-104,48],[-78,74],[0,74],[78,74],[104,48],[104,-48],[78,-74],[0,-74],[-78,-74]],
  cut:{from:2,to:4,pts:[[-42,108],[42,108]],surface:'sand',width:11,ar:'طريق الرمل',en:'Sand road',side:1},
  sky:{top:'#3F86BF',mid:'#73B2D5',hor:'#FDD9A0',fog:'#F3C98F',sun:[0.55,0.56,0.42],sunCol:'#FFE2A8',light:'#FFF1D6',amb:'#C9D8E6',gnd:'#D9A265'},
  land:{a:'#E9A24A',b:'#D48741',c:'#A65E22',hill:0,hillWl:330,dune:30},palms:120,rocks:46,tents:4,arches:0,city:34};
 const T=SRW.buildTrack(DEF),d0=T.distTo;
 T.distTo=(x,z,st)=>(Math.abs(x)<oW+7&&Math.abs(z)<oH+7)?0:d0(x,z,st);       // nothing grows where the table stands, and the sand is flat under it
 SRW.buildGround(T);
 const world=SRW.makeWorld(T,KIT),scene=world.scene;
 scene.fog.near=520;scene.fog.far=2600;
 const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:(window.devicePixelRatio||1)<2.5,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));renderer.setClearColor(scene.fog.color);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const cam=new THREE.PerspectiveCamera(30,1,4,7000);
 const sun=scene.children.find(o=>o.isDirectionalLight);
 if(sun){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-100;c.right=100;c.top=100;c.bottom=-100;c.near=40;c.far=560;
  sun.position.copy(world.sunDir).multiplyScalar(290).add(new THREE.Vector3(0,TOP,0));sun.target.position.set(0,TOP,0);scene.add(sun.target);sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.09}
 scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.vertexColors&&o.material.isMeshLambertMaterial)o.receiveShadow=true});   // the sand takes the table's shadow

 /* ---- the table ---- */
 const tbl=new THREE.Group();scene.add(tbl);
 const phong=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,specular:0x554433,shininess:40,envMap:env,reflectivity:0.06,combine:THREE.AddOperation},o||{}));
 { const m=new THREE.Mesh(new THREE.BoxGeometry((oW-1.7)*2,TOP+8,(oH-1.7)*2),new THREE.MeshLambertMaterial({color:'#3A2418'}));m.position.y=(TOP-8)/2-0.04;m.castShadow=true;m.receiveShadow=true;tbl.add(m);
   const band=new THREE.Mesh(new THREE.BoxGeometry((oW-1.5)*2,0.7,(oH-1.5)*2),new THREE.MeshLambertMaterial({color:'#FDBF6A'}));band.position.y=TOP-1.6;tbl.add(band);
   const lid=new THREE.Mesh(new THREE.PlaneGeometry(oW*2-0.6,oH*2-0.6),new THREE.MeshLambertMaterial({color:'#1E120B'}));lid.rotation.x=-Math.PI/2;lid.position.y=TOP-0.05;tbl.add(lid); }
 const cloth=new THREE.Mesh(new THREE.PlaneGeometry(hW*2,hH*2),new THREE.MeshLambertMaterial({map:SRW.tex(SRW.cnv(2048,1024,(c,w)=>{const k=w/W;c.scale(k,k);
   const cg=c.createRadialGradient(W/2,H/2,60,W/2,H/2,W*.62);cg.addColorStop(0,'#63402B');cg.addColorStop(1,'#372212');c.fillStyle=cg;c.fillRect(0,0,W,H);
   const r=SRW.rng(77);for(let i=0;i<9000;i++){c.fillStyle='rgba(255,224,186,'+(r()*.05)+')';c.fillRect(r()*W,r()*H,1.4,1.4+r()*2.2)}
   c.save();c.strokeStyle='rgba(253,191,106,.45)';c.lineWidth=4;c.setLineDash([26,22]);c.beginPath();c.moveTo(W*.25,0);c.lineTo(W*.25,H);c.stroke();c.restore();
   c.strokeStyle='rgba(253,191,106,.32)';c.lineWidth=9;c.beginPath();c.arc(W*.72,H/2,95,Math.PI,0,false);c.stroke();
   c.strokeStyle='rgba(115,178,213,.32)';c.lineWidth=9;c.beginPath();c.arc(W*.72,H/2,75,Math.PI,0,false);c.stroke();
   c.fillStyle='rgba(253,191,106,.55)';for(const x of[W*.25,W*.72]){c.beginPath();c.arc(x,H/2,4,0,7);c.fill()}
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=10;c.strokeRect(0,0,W,H)}))}));
 cloth.rotation.x=-Math.PI/2;cloth.position.y=TOP;cloth.receiveShadow=true;tbl.add(cloth);
 { /* the rails: one frame round the cloth, with a bite at each pocket (shape y = north) */
  const rv=37.8*S3,rs=31.5*S3,sy=8*S3,dx=Math.sqrt(rs*rs-sy*sy),a=Math.atan2(sy,dx),PI=Math.PI,rc=38*S3;
  const sh=new THREE.Shape();sh.moveTo(-oW+rc,-oH);sh.lineTo(oW-rc,-oH);sh.absarc(oW-rc,-oH+rc,rc,-PI/2,0,false);sh.lineTo(oW,oH-rc);sh.absarc(oW-rc,oH-rc,rc,0,PI/2,false);
  sh.lineTo(-oW+rc,oH);sh.absarc(-oW+rc,oH-rc,rc,PI/2,PI,false);sh.lineTo(-oW,-oH+rc);sh.absarc(-oW+rc,-oH+rc,rc,PI,1.5*PI,false);
  const p=new THREE.Path();p.moveTo(-hW+rv,hH);p.lineTo(-dx,hH);p.absarc(0,hH+sy,rs,PI+a,-a,true);p.lineTo(hW-rv,hH);p.absarc(hW,hH,rv,PI,-PI/2,true);
  p.lineTo(hW,-hH+rv);p.absarc(hW,-hH,rv,PI/2,-PI,true);p.lineTo(dx,-hH);p.absarc(0,-hH-sy,rs,a,-PI-a,true);p.lineTo(-hW+rv,-hH);p.absarc(-hW,-hH,rv,0,-1.5*PI,true);
  p.lineTo(-hW,hH-rv);p.absarc(-hW,hH,rv,-PI/2,-2*PI,true);sh.holes.push(p);
  const g=new THREE.ExtrudeGeometry(sh,{depth:RAILH-0.56,bevelEnabled:true,bevelThickness:0.28,bevelSize:0.28,bevelOffset:-0.28,bevelSegments:2,curveSegments:16});g.rotateX(-PI/2);
  const m=new THREE.Mesh(g,[phong('#E28A30',{shininess:70,reflectivity:0.1}),phong('#9A4E16')]);m.position.y=TOP+0.28;m.castShadow=true;m.receiveShadow=true;tbl.add(m);
  const dm=[];const dia=(x,y,along)=>{const b=new THREE.BoxGeometry(along?1.5:0.8,0.05,along?0.8:1.5).toNonIndexed();b.rotateY(PI/4);b.scale(along?1.25:0.8,1,along?0.8:1.25);b.translate(wx(x),TOP+RAILH+0.04,wz(y));dm.push(b)};
  for(let i=1;i<8;i++){if(i===4)continue;dia(W*i/8,-RL/2,true);dia(W*i/8,H+RL/2,true)}
  for(let i=1;i<4;i++){dia(-RL/2,H*i/4,false);dia(W+RL/2,H*i/4,false)}
  tbl.add(new THREE.Mesh(KIT.merge(dm),new THREE.MeshLambertMaterial({color:'#FFE9CC'})));
  const pt=SRW.tex(SRW.cnv(128,128,(c)=>{c.fillStyle='#E8832A';c.beginPath();c.arc(64,64,63,0,7);c.fill();const gr=c.createRadialGradient(64,64,6,64,64,55);gr.addColorStop(0,'#000');gr.addColorStop(1,'#1E0F08');c.fillStyle=gr;c.beginPath();c.arc(64,64,55,0,7);c.fill()}));
  const pm=new THREE.MeshBasicMaterial({map:pt,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  for(const q of POCKETS){const me=new THREE.Mesh(new THREE.CircleGeometry((q.r*.78+5)*S3,40),pm);me.rotation.x=-PI/2;me.position.set(wx(q.x),TOP+0.04,wz(q.y));tbl.add(me)} }

 /* ---- the cars (balls) ---- */
 const cars={},puckGeo=new THREE.CylinderGeometry(R*S3,R*S3*1.03,PUCK,44),dimOf={};
 function makeCar(num){
  const [id,paint,flag]=MODEL[num],base=KIT.build(id),car=base.clone(true),info=num?CARS[num]:CUECAR;
  if(!dimOf[id]){const bx=new THREE.Box3().setFromObject(base);dimOf[id]={len:bx.max.z-bx.min.z,top:bx.max.y}}
  if(paint){let main=null,n=0;base.traverse(o=>{if(o.isMesh&&o.material&&o.material.shininess===90&&Math.abs(o.material.reflectivity-0.11)<1e-6){const c=o.geometry.attributes.position.count;if(c>n){n=c;main=o.material}}});
   if(main){const nm=main.clone();nm.color.set(paint);car.traverse(o=>{if(o.isMesh&&o.material===main)o.material=nm})}}
  if(flag==='plain')car.traverse(o=>{if(o.isMesh&&o.material&&o.material.map)o.visible=false});
  car.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const k=Math.min(1,4.5/dimOf[id].len),ride=KIT.ride(id),grp=new THREE.Group(),turn=new THREE.Group();
  car.scale.setScalar(k);car.position.y=PUCK+ride*k;turn.add(car);grp.add(turn);
  const colr=info.cue||info.stripe?'#FFF1DE':info.col;
  const face=SRW.tex(SRW.cnv(128,128,(c)=>{c.fillStyle=colr;c.fillRect(0,0,128,128);if(info.stripe){c.fillStyle=info.col;c.fillRect(0,34,128,60)}c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=8;c.beginPath();c.arc(64,64,58,0,7);c.stroke()}));
  const side=new THREE.MeshPhongMaterial({color:info.stripe?info.col:colr,specular:0x333333,shininess:50}),puck=new THREE.Mesh(puckGeo,[side,new THREE.MeshPhongMaterial({map:face,specular:0x222222,shininess:30}),side]);
  puck.position.y=PUCK/2;puck.castShadow=true;puck.receiveShadow=true;grp.add(puck);
  if(num){const bt=SRW.tex(SRW.cnv(128,128,(c)=>{c.fillStyle='#FFFFFF';c.beginPath();c.arc(64,64,56,0,7);c.fill();c.lineWidth=12;c.strokeStyle=info.col;c.stroke();c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(64,64,62,0,7);c.stroke();
    c.fillStyle='#14100C';c.font='900 78px system-ui,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(num),64,69)}));
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bt,depthTest:false,transparent:true,fog:false}));sp.scale.set(2.9,2.9,1);sp.position.y=PUCK+(dimOf[id].top+ride)*k+1.6;sp.renderOrder=6;grp.add(sp)}
  const spins=car.children.slice(1).map(p=>p.children[0]).filter(Boolean);
  grp.visible=false;scene.add(grp);
  return cars[num]={grp,turn,car,spins,px:0,pz:0,wr:0.36*k};
 }
 for(let n=0;n<=9;n++)makeCar(n);

 /* ---- the aim: dashed line, ghost ring, where the hit car will go, and the cue ---- */
 const aimG=new THREE.Group();scene.add(aimG);
 const strip=(map,colr,op)=>{const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:map||null,color:colr,transparent:true,opacity:op,depthWrite:false,fog:false}));m.renderOrder=3;aimG.add(m);return m};
 const dashT=SRW.tex(SRW.cnv(64,8,(c)=>{c.clearRect(0,0,64,8);c.fillStyle='#fff';c.fillRect(0,0,36,8)}),true);
 const line=strip(dashT,'#FFE0B8',0.95),objLine=strip(null,'#73B2D5',0.95);
 const setStrip=(m,x0,y0,x1,y1,wd,h)=>{const l=hyp(x1-x0,y1-y0)*S3;m.position.set(wx((x0+x1)/2),TOP+(h||0.07),wz((y0+y1)/2));m.scale.set(Math.max(0.01,l),1,wd);m.rotation.y=-Math.atan2(y1-y0,x1-x0);return l};
 const ghost=new THREE.Mesh((()=>{const g=new THREE.RingGeometry(R*S3-0.24,R*S3,56);g.rotateX(-Math.PI/2);return g})(),new THREE.MeshBasicMaterial({color:'#FFE0B8',transparent:true,opacity:0.95,depthWrite:false,fog:false}));ghost.renderOrder=3;aimG.add(ghost);
 const tgtRing=new THREE.Mesh((()=>{const g=new THREE.RingGeometry(R*S3*1.12,R*S3*1.36,56);g.rotateX(-Math.PI/2);return g})(),new THREE.MeshBasicMaterial({color:'#FDBF6A',transparent:true,opacity:0.8,depthWrite:false,fog:false}));tgtRing.renderOrder=2;tgtRing.visible=false;scene.add(tgtRing);
 const stickT=SRW.tex(SRW.cnv(8,256,(c)=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#F6D9A8');g.addColorStop(0.02,'#F6D9A8');g.addColorStop(0.021,'#73B2D5');g.addColorStop(0.05,'#73B2D5');g.addColorStop(0.051,'#E8832A');g.addColorStop(1,'#4A240E');c.fillStyle=g;c.fillRect(0,0,8,256)}));
 const SL=300*S3,stick=new THREE.Mesh((()=>{const g=new THREE.CylinderGeometry(0.26,0.62,SL,14);g.rotateZ(-Math.PI/2);return g})(),new THREE.MeshPhongMaterial({map:stickT,specular:0x443322,shininess:60}));stick.castShadow=true;aimG.add(stick);

 /* ---- the camera: a table view fitted inside #stage (the table stands upright when that shows it bigger), and a slow circle behind the menu ---- */
 const D2R=Math.PI/180,FOV=30;
 const play={pos:new THREE.Vector3(0,200,120),tgt:new THREE.Vector3(0,TOP,0)},cur={pos:new THREE.Vector3(150,60,150),tgt:new THREE.Vector3(0,TOP+2,0),fov:FOV},want={pos:new THREE.Vector3(),tgt:new THREE.Vector3(),fov:FOV};
 const corners=[];for(const sx of[-1,1])for(const sz of[-1,1])for(const y of[TOP,TOP+RAILH+0.6])corners.push(new THREE.Vector3(sx*(oW+0.5),y,sz*(oH+0.5)));
 /* the part of the window the table may use: #stage, less the lesson card when it stands beside the table (short wide screens) */
 const lessonEl=$('#lesson');let lastSig='';
 function safe(){
  const w=window.innerWidth,h=window.innerHeight,s=stage.getBoundingClientRect();let L=s.left,Rt=s.right,Tp=s.top,Bt=s.bottom;
  if(Rt-L<40||Bt-Tp<40){L=0;Rt=w;Tp=0;Bt=h}
  try{const cs=getComputedStyle(lessonEl);if(cs.position==='fixed'&&cs.display!=='none'){const q=lessonEl.getBoundingClientRect();
   if(q.width>0&&q.bottom>Tp&&q.top<Bt){if(q.left+q.width/2>w/2)Rt=Math.min(Rt,q.left-6);else L=Math.max(L,q.right+6)}}}catch(e){}
  if(Rt-L<60){L=s.left;Rt=s.right}
  return{left:L,right:Rt,top:Tp,bottom:Bt,width:Rt-L,height:Bt-Tp,sig:[w,h,L,Rt,Tp,Bt].map(Math.round).join()};
 }
 function fit(){
  const w=window.innerWidth,h=window.innerHeight;if(w<8||h<8)return;
  renderer.setPixelRatio(Math.min(prCap,window.devicePixelRatio||1));renderer.setSize(w,h,false);
  const s=safe();lastSig=s.sig;
  const sa=s.width/s.height,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const elL=Math.asin(cl((oW/oH)/sa,Math.sin(38*D2R),Math.sin(48*D2R))),elU=Math.asin(cl((oH/oW)/sa,Math.sin(42*D2R),Math.sin(52*D2R)));
  const scL=Math.min(s.width/(2*oW),s.height/(2*oH*Math.sin(elL))),scU=Math.min(s.width/(2*oH),s.height/(2*oW*Math.sin(elU)));
  const up=scU>scL*1.04,el=up?elU:elL,mg=0.022;
  const x0=s.left/w*2-1+mg,x1=s.right/w*2-1-mg,y1=1-s.top/h*2-mg,y0=1-s.bottom/h*2+mg,ym=(y0+y1)/2,xm=(x0+x1)/2;
  const dir=up?new THREE.Vector3(-Math.cos(el),Math.sin(el),0):new THREE.Vector3(0,Math.sin(el),Math.cos(el)),fwd=up?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,-1),rgt=up?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0);
  const pc=new THREE.PerspectiveCamera(FOV,w/h,4,7000),v=new THREE.Vector3(),tg=new THREE.Vector3(),tn=Math.tan(FOV/2*D2R)*w/h;let best=null;
  /* the nearest view that holds the whole table, then a little further back when that lets the table sit in the middle of its room */
  let dMax=1700;
  for(let d=70;d<dMax;d+=2){const lat=-xm*d*tn;for(let o=-90;o<=90;o+=2){tg.copy(fwd).multiplyScalar(o).addScaledVector(rgt,lat);tg.y=TOP;pc.position.copy(dir).multiplyScalar(d).add(tg);pc.lookAt(tg);pc.updateMatrixWorld();
   let ok=true,lo=9,hi=-9;for(const q of corners){v.copy(q).project(pc);if(v.x<x0||v.x>x1||v.y>y1||v.y<y0){ok=false;break}if(v.y<lo)lo=v.y;if(v.y>hi)hi=v.y}
   if(ok){if(dMax===1700)dMax=Math.min(1700,d*1.3);const off=Math.abs((hi+lo)/2-ym),cost=d*(1+1.1*off);if(!best||cost<best.cost)best={d,o,lat,off,cost}}}}
  if(!best)best={d:460,o:0,lat:0};
  play.tgt.copy(fwd).multiplyScalar(best.o).addScaledVector(rgt,best.lat);play.tgt.y=TOP;play.pos.copy(dir).multiplyScalar(best.d).add(play.tgt);
  T3.up=up;T3.el=el/D2R;T3.fitD=best.d;T3.wide=w/h;T3.room=s;
 }
 const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
 function toTable(e){const w=window.innerWidth,h=window.innerHeight;ndc.set(e.clientX/w*2-1,-(e.clientY/h)*2+1);ray.setFromCamera(ndc,cam);
  const o=ray.ray.origin,d=ray.ray.direction,t=Math.abs(d.y)<1e-6?0:(TOP-o.y)/d.y;return{x:(o.x+d.x*t)/S3+W/2,y:(o.z+d.z*t)/S3+H/2}}
 /* where a table point is on the screen (for the tests) */
 function toScreen(x,y){const v=new THREE.Vector3(wx(x),TOP,wz(y)).project(cam);return{x:(v.x+1)/2*window.innerWidth,y:(1-v.y)/2*window.innerHeight}}
 function dust(x,y,pw){if(!world.puff)return;for(let i=0;i<4;i++)world.puff(wx(x)+(Math.random()-.5)*2,TOP+0.5,wz(y)+(Math.random()-.5)*2,'#E9C39A',2.2+2.6*(pw||.5),(Math.random()-.5)*3,1.2+Math.random()*1.5,(Math.random()-.5)*3,0.7)}

 let clock=0,first=true,poll=0,prCap=1.75,mT=0,mN=0,mWait=2.5,light=0;
 function lighter(){
  light++;
  if(light===1){prCap=1.25;fit()}
  else if(light===2){renderer.shadowMap.enabled=false;scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.needsUpdate=true})}})}
  else if(light===3){prCap=1;fit()}
  T3.light=light;
 }
 function render(now,dt){
  clock+=dt;
  if(light<3&&!document.hidden){if(mWait>0)mWait-=dt;else{mT+=dt;if(++mN>=70){if(mT/mN>1/27)lighter();mT=0;mN=0;mWait=1}}}   // under about 27 pictures a second: lighten
  if((poll-=dt)<=0){poll=0.35;if(safe().sig!==lastSig)fit()}          // the room changed (a card came or went, the phone turned)
  for(const n in cars)cars[n].grp.visible=false;
  const placing=G.state==='place'&&!isCpu();
  for(const b of G.balls){const c=cars[b.num];if(!c)continue;
   if(b.out&&(!b.fall||b.fall.t>=.3)&&!(placing&&b.num===0))continue;
   let x=b.x,y=b.y,sc=1,lift=0;
   if(b.out&&b.fall){sc=Math.max(0,1-b.fall.t/.3);x+=(b.fall.px-b.x)*(1-sc)*.8;y+=(b.fall.py-b.y)*(1-sc)*.8;lift=-(1-sc)*1.2}
   if(placing&&b.num===0){const hv=G.hover||{x:W*.25,y:H/2};x=Math.max(R,Math.min(W-R,hv.x));y=Math.max(R,Math.min(H-R,hv.y));lift=0.7+0.35*Math.sin(clock*5);sc=1}
   const g=c.grp;g.visible=sc>0.02;g.position.set(wx(x),TOP+lift,wz(y));g.scale.setScalar(Math.max(0.02,sc));c.turn.rotation.y=Math.PI/2-b.ang;
   const dd=hyp(g.position.x-c.px,g.position.z-c.pz);c.px=g.position.x;c.pz=g.position.z;if(dd>1e-4&&dd<30)for(const sp of c.spins)sp.rotation.x+=Math.min(1.2,dd/c.wr);
  }
  const cb=cueBall(),show=cb&&!cb.out&&((G.state==='aim'&&!isCpu())||G.state==='cpu');
  aimG.visible=!!show;
  if(show){const ang=G.aim,hit=castRay(cb.x,cb.y,ang,cb),ex=cb.x+Math.cos(ang)*hit.t,ey=cb.y+Math.sin(ang)*hit.t;
   const l=setStrip(line,cb.x,cb.y,ex,ey,0.5);dashT.repeat.set(Math.max(1,l/3.2),1);dashT.offset.x=-clock*0.8;
   ghost.position.set(wx(ex),TOP+0.08,wz(ey));
   if(hit.ball){const ax=hit.ball.x-ex,ay=hit.ball.y-ey,al=hyp(ax,ay)||1;objLine.visible=true;setStrip(objLine,hit.ball.x,hit.ball.y,hit.ball.x+ax/al*74,hit.ball.y+ay/al*74,0.7,0.09)}else objLine.visible=false;
   const pull=24+G.power*120,cx=cb.x-Math.cos(ang)*(R+6+pull+150),cy=cb.y-Math.sin(ang)*(R+6+pull+150);
   stick.position.set(wx(cx),TOP+2.9,wz(cy));stick.rotation.set(0,-ang,-0.035)}
  /* the car to hit first wears a slow peach ring while you aim */
  const lw=(G.state==='aim'||G.state==='place')&&!isCpu()?lowest():0,lb=lw?G.balls.find(b=>b.num===lw&&!b.out):null;
  tgtRing.visible=!!lb;if(lb){tgtRing.position.set(wx(lb.x),TOP+0.06,wz(lb.y));const q=1+0.07*Math.sin(clock*4);tgtRing.scale.set(q,1,q);tgtRing.material.opacity=0.55+0.3*Math.sin(clock*4)}
  const menu=G.state==='menu';
  if(menu){const a=clock*0.06+0.9,rad=T3.wide<0.8?150:176;want.pos.set(Math.cos(a)*rad,TOP+30,Math.sin(a)*rad);want.tgt.set(0,TOP+7,0);want.fov=40}else{want.pos.copy(play.pos);want.tgt.copy(play.tgt);want.fov=FOV}
  const k=first?1:1-Math.exp(-dt*(menu?1.6:4.2));first=false;cur.pos.lerp(want.pos,k);cur.tgt.lerp(want.tgt,k);cur.fov+=(want.fov-cur.fov)*k;
  cam.aspect=window.innerWidth/Math.max(1,window.innerHeight);cam.fov=cur.fov;cam.updateProjectionMatrix();
  cam.position.copy(cur.pos);cam.lookAt(cur.tgt);cam.updateMatrixWorld();
  world.tick(dt,clock,cam);renderer.render(scene,cam);
 }
 /* a small picture of one car for the menu's line-up (kept once made) */
 const thumbs={};
 function thumb(num,cn){
  try{let t=thumbs[num];
   if(!t){const c=cars[num],S=192,rt=T3.rt||(T3.rt=new THREE.WebGLRenderTarget(S,S)),sc=T3.tsc||(T3.tsc=(()=>{const s=new THREE.Scene();s.add(new THREE.HemisphereLight('#DCE9F4','#D9A265',0.95));const d=new THREE.DirectionalLight('#FFF1D6',0.85);d.position.set(4,8,6);s.add(d);return s})());
    const tc=T3.tcam||(T3.tcam=new THREE.PerspectiveCamera(26,1,0.5,60)),copy=c.turn.clone(true);copy.rotation.set(0,-0.75,0);copy.position.set(0,-0.75,0);sc.add(copy);
    tc.position.set(0,3.6,10.6);tc.lookAt(0,0.05,0);
    const oc=new THREE.Color();renderer.getClearColor(oc);const oa=renderer.getClearAlpha();renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(sc,tc);
    const px=new Uint8Array(S*S*4);renderer.readRenderTargetPixels(rt,0,0,S,S,px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);sc.remove(copy);
    const id=new ImageData(S,S);for(let y=0;y<S;y++)id.data.set(px.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);
    t=document.createElement('canvas');t.width=t.height=S;t.getContext('2d').putImageData(id,0,0);thumbs[num]=t}
   const x=cn.getContext('2d');x.clearRect(0,0,cn.width,cn.height);x.drawImage(t,0,0,cn.width,cn.height);return true}catch(e){return false}
 }
 T3={fit,render,toTable,toScreen,dust,thumb,cam,scene,cars,renderer,world,up:false,play,el:0,fitD:0,wide:1,light:0,lighter};
 fit();
}
