/* GuleGul new look - additive layer. Safe to remove: delete the 2 tags in index-new.html. */
(function(){
'use strict';
var root=document.documentElement;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var host0=document.querySelector('.hero-art');
function fail(){root.classList.add('no3d');}
if(host0&&!reduce){var rain=document.createElement('div');rain.className='gg-rain';rain.setAttribute('aria-hidden','true');
for(var r=0;r<9;r++){rain.appendChild(document.createElement('i'));}host0.appendChild(rain);}
var fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine&&!reduce){document.querySelectorAll('.cat-card').forEach(function(c){
 c.addEventListener('pointermove',function(e){var b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  c.style.setProperty('--mx',(x*100)+'%');c.style.setProperty('--my',(y*100)+'%');
  c.style.setProperty('--rx',((0.5-y)*7)+'deg');c.style.setProperty('--ry',((x-0.5)*9)+'deg');});
 c.addEventListener('pointerleave',function(){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg');});
});}
document.querySelectorAll('.cat-card').forEach(function(c){var s=document.createElement('span');s.className='gg-go';s.textContent='Explore \u2192';c.appendChild(s);});
var conn=navigator.connection||{};
var low=conn.saveData||/(^|-)2g$/.test(conn.effectiveType||'')||(navigator.deviceMemory&&navigator.deviceMemory<=2);
if(!host0){return;}
if(low){fail();return;}
var THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
function kick(){(window.requestIdleCallback||function(f){setTimeout(f,400);})(function(){
 var s=document.createElement('script');s.src=THREE_URL;
 s.onload=start3D;s.onerror=fail;document.head.appendChild(s);});}
/* Speed: start the 3D scene on the visitor's first touch, scroll, mouse move or key press,
   so three.js and the WebGL frames don't block the page while it first loads
   (PageSpeed 13 Oct: Total Blocking Time 2,310 ms mobile / 22,620 ms desktop with an immediate start).
   No timer: PageSpeed keeps measuring 5+ s after load, so a 3, 5 or 8 s timer still lands inside its test. */
var kicked=false,evs=['pointermove','pointerdown','touchstart','scroll','wheel','keydown'];
function go(){if(kicked)return;kicked=true;evs.forEach(function(e){window.removeEventListener(e,go,{passive:true});});kick();}
/* Download (not run) three.js once the page has loaded, so the flower appears quickly on the first touch.
   A prefetch only fills the cache: it runs no code, so it adds no blocking time. */
function arm(){evs.forEach(function(e){window.addEventListener(e,go,{passive:true});});
 var l=document.createElement('link');l.rel='prefetch';l.as='script';l.href=THREE_URL;document.head.appendChild(l);}
if(document.readyState==='complete')arm();else window.addEventListener('load',arm);
function start3D(){
var host=host0;var canvas=document.createElement('canvas');canvas.id='ggStage';canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);
var small=window.innerWidth<760;
var renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:!small,alpha:true,powerPreference:'low-power'});}catch(err){fail();return;}
renderer.setClearColor(0x000000,0);
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(40,1,0.1,40);
camera.position.set(0,0,8);
scene.add(new THREE.AmbientLight(0xffffff,0.6));
scene.add(new THREE.HemisphereLight(0xffffff,0xffb3d1,0.5));
var key=new THREE.DirectionalLight(0xfff1e0,1.0);key.position.set(2,4,6);scene.add(key);
var l1=new THREE.PointLight(0xe8508c,2.0,18);l1.position.set(-3.5,2.5,4);scene.add(l1);
var l2=new THREE.PointLight(0xffd0e0,1.6,18);l2.position.set(3.5,-2.5,3);scene.add(l2);
function rnd(seed){var x=Math.sin(seed*127.1)*43758.5453;return x-Math.floor(x);}
function petalGeometry(seed){
 var g=new THREE.PlaneGeometry(1,1,small?14:20,small?20:28);
 var pos=g.attributes.position,n=pos.count,tArr=new Float32Array(n),uArr=new Float32Array(n);
 var asym=(rnd(seed)-0.5)*0.16,ph=rnd(seed+3)*6.28,curl=0.16+rnd(seed+7)*0.14,cup=1.1+rnd(seed+9)*0.7;
 for(var i=0;i<n;i++){
  var u=pos.getX(i)*2,t=pos.getY(i)+0.5;
  var w=0.46*Math.pow(Math.sin(Math.PI*Math.pow(t,0.68)),0.62);
  var xp=u*w+asym*t*t;
  var zz=cup*xp*xp*(0.5+t)+curl*t*t+0.05*Math.sin(t*11+ph+u*2)*Math.pow(Math.abs(u),3)*t;
  pos.setXYZ(i,xp,t,zz);tArr[i]=t;uArr[i]=u;
 }
 g.computeVertexNormals();
 g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));
 g.userData.t=tArr;g.userData.u=uArr;
 return g;
}
var geos=[];for(var gi=0;gi<4;gi++)geos.push(petalGeometry(gi+1));
var base=new THREE.Color(0xff86bb),tip=new THREE.Color(0xf5459b),tmp=new THREE.Color();
geos.forEach(function(g){
 var col=g.attributes.color,tt=g.userData.t,uu=g.userData.u;
 for(var i=0;i<tt.length;i++){
  var t=tt[i],k=t*t*(3-2*t);
  tmp.copy(base).lerp(tip,k);
  tmp.lerp(tip,Math.pow(Math.abs(uu[i]),3)*0.3*t);
  var vein=Math.pow(Math.abs(Math.sin(uu[i]*Math.PI*4.5)),10)*Math.min(1,Math.max(0,(t-0.08)/0.4))*(1-k*0.5);
  var shade=(1-0.11*vein)*(0.86+0.14*Math.min(1,t*5));
  col.setXYZ(i,tmp.r*shade,tmp.g*shade,tmp.b*shade);
 }
 col.needsUpdate=true;
});
var petalMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.6,side:THREE.DoubleSide});
petalMat.emissive.copy(tip).multiplyScalar(0.1);
var flower=new THREE.Group(),spinner=new THREE.Group();
flower.add(spinner);scene.add(flower);
var stemCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,-0.12),new THREE.Vector3(0.06,-1.4,-0.5),new THREE.Vector3(-0.16,-3.0,-0.7),new THREE.Vector3(0.05,-5.4,-0.6)]);
flower.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve,30,0.07,8,false),new THREE.MeshStandardMaterial({color:0x0a2e14,roughness:1,emissive:0x000000})));
function leafGeometry(){
 var g=new THREE.PlaneGeometry(1,1,10,14),p=g.attributes.position,n=p.count,c=new Float32Array(n*3);
 var dark=new THREE.Color(0x025a18),light=new THREE.Color(0x079a2e),pale=new THREE.Color(0x2fb050),cc=new THREE.Color();
 for(var i=0;i<n;i++){
  var u=p.getX(i)*2,t=p.getY(i)+0.5,w=0.5*Math.pow(Math.sin(Math.PI*Math.pow(t,0.8)),0.9),xp=u*w;
  p.setXYZ(i,xp,t,Math.abs(xp)*0.35+0.28*t*t);
  cc.copy(dark).lerp(light,0.35+t*0.55);cc.lerp(pale,Math.pow(Math.max(0,1-Math.abs(u)),5)*0.9);var vn=Math.pow(Math.abs(Math.sin((t*9-Math.abs(u)*4)*Math.PI)),14)*0.22*(1-Math.abs(u));cc.lerp(pale,vn);cc.lerp(new THREE.Color(0xbfeccb),Math.pow(Math.abs(u),5)*0.55);
  c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b;
 }
 g.computeVertexNormals();g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;
}
var leafGeo=leafGeometry(),leafMat=(new THREE.MeshPhysicalMaterial({vertexColors:true,color:0x484848,roughness:0.3,metalness:0,clearcoat:1,clearcoatRoughness:0.12,transparent:true,opacity:0.78,side:THREE.DoubleSide,depthWrite:false,emissive:0x021208}));
[[0.05,-2.3,-0.3,-1.2,1.0],[-0.12,-3.1,-0.35,1.2,0.9]].forEach(function(d){
 var lf=new THREE.Mesh(leafGeo,leafMat);
 lf.position.set(d[0],d[1],d[2]);lf.rotation.z=d[3];lf.rotation.x=-0.25;lf.scale.set(d[4]*1.1,d[4]*2.4,d[4]);
 flower.add(lf);
});
var layers=[
 {n:8,len:2.0,wr:0.74,open:0.18,closed:1.38,off:0,z:0,delay:0},
 {n:8,len:1.78,wr:0.72,open:0.42,closed:1.38,off:Math.PI/8,z:0.04,delay:0.12},
 {n:7,len:1.5,wr:0.70,open:0.70,closed:1.40,off:0.2,z:0.08,delay:0.24},
 {n:6,len:1.2,wr:0.66,open:0.98,closed:1.42,off:0.5,z:0.12,delay:0.36},
 {n:5,len:0.88,wr:0.60,open:1.22,closed:1.45,off:0.1,z:0.16,delay:0.48},
 {n:5,len:0.62,wr:0.56,open:1.3,closed:1.46,off:0.3,z:0.2,delay:0.6}
];
var petals=[];
layers.forEach(function(L,li){
 for(var i=0;i<L.n;i++){
  var pivot=new THREE.Group();
  pivot.rotation.z=L.off+i*(Math.PI*2/L.n)+(Math.random()-0.5)*0.12;pivot.position.z=L.z;
  var mesh=new THREE.Mesh(geos[(li*3+i)%geos.length],petalMat),sv=0.93+Math.random()*0.14;
  mesh.scale.set(L.len*L.wr*sv,L.len*sv,L.len*sv);pivot.add(mesh);spinner.add(pivot);
  petals.push({mesh:mesh,L:L,ph:Math.random()*6.28});
 }
});
var core=new THREE.Mesh(new THREE.IcosahedronGeometry(0.17,1),new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffb347,emissiveIntensity:0.9,roughness:0.4}));
core.position.z=0.12;spinner.add(core);
var drift=new THREE.Group();scene.add(drift);
var driftMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.5,side:THREE.DoubleSide});
var loose=[],cnt=small?8:16;
for(var q=0;q<cnt;q++){
 var m=new THREE.Mesh(geos[q%geos.length],driftMat);
 m.scale.setScalar(0.16+Math.random()*0.2);
 m.position.set((Math.random()-0.5)*6,(Math.random()-0.5)*6,-2+Math.random()*3);
 m.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);
 drift.add(m);
 loose.push({m:m,vy:0.2+Math.random()*0.3,rs:(Math.random()-0.5)*1.2,ph:Math.random()*6.28});
}
function resize(){
 var w=host.clientWidth||1,h=host.clientHeight||1;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,small?1.5:2));
 renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 flower.scale.setScalar(Math.min(0.94,0.94*(w/h)/0.95));
}
resize();
if(window.ResizeObserver)new ResizeObserver(resize).observe(host);else window.addEventListener('resize',resize);
var mouse={x:0,y:0,tx:0,ty:0};
window.addEventListener('pointermove',function(e){mouse.tx=(e.clientX/window.innerWidth-0.5)*2;mouse.ty=-(e.clientY/window.innerHeight-0.5)*2;});
function ease(t){return 1-Math.pow(1-t,3);}
function back(t){var c1=1.4,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
var visible=true,running=false,t0=performance.now()/1000,last=t0,spinAcc=0;
function frame(){
 if(!running)return;
 requestAnimationFrame(frame);
 var now=performance.now()/1000,dt=Math.min(0.05,now-last);last=now;
 var el=now-t0,kf=1-Math.exp(-dt*4);
 for(var i=0;i<petals.length;i++){
  var p=petals[i],L=p.L,loc=reduce?1:(clamp(((el%14)-0.3-L.delay*1.6)/2.4,0,1)*(1-clamp(((el%14)-10-(0.6-L.delay))/1.6,0,1))),o=back(loc);
  p.mesh.rotation.x=L.closed+(L.open-L.closed)*o+Math.sin(now*0.9+p.ph)*0.035*loc;
  p.mesh.rotation.y=Math.sin(now*0.6+p.ph)*0.06*loc;
 }
 spinner.scale.setScalar(0.6+0.4*(reduce?1:ease(clamp(el/2.4,0,1))));
 mouse.x+=(mouse.tx-mouse.x)*kf;mouse.y+=(mouse.ty-mouse.y)*kf;
 flower.position.set(0,0.6,0);
 flower.rotation.x=-0.32+mouse.y*0.22+(reduce?0:Math.sin(now*0.5)*0.03);
 flower.rotation.y=mouse.x*0.4+(reduce?0:Math.sin(now*0.4)*0.08);
 if(!reduce){
  spinAcc+=dt*0.15;spinner.rotation.z=spinAcc;
  for(var j=0;j<loose.length;j++){
   var lp=loose[j];
   lp.m.position.y-=lp.vy*dt;lp.m.position.x+=Math.sin(now*0.5+lp.ph)*0.004;
   if(lp.m.position.y<-3.4)lp.m.position.y=3.4;
   lp.m.rotation.x+=lp.rs*dt;lp.m.rotation.z+=lp.rs*0.7*dt;
  }
 }
 renderer.render(scene,camera);if(!host.classList.contains('gg-ready')){host.classList.add('gg-ready');}
}
function sync(){
 var should=visible&&!document.hidden;
 if(should&&!running){running=true;last=performance.now()/1000;frame();}
 else if(!should)running=false;
}
if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;sync();}).observe(host);
document.addEventListener('visibilitychange',sync);
sync();
}
})();
