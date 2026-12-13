// ===== Renderer / Scene
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch?1.5:2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
document.body.prepend(renderer.domElement);
renderer.domElement.style.touchAction='none';
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xcfd8e3); scene.fog=new THREE.Fog(0xcfd8e3,32,75);
const camera=new THREE.PerspectiveCamera(50,1,0.1,200);
const hemi=new THREE.HemisphereLight(0xffffff,0x80705a,0.75); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2dd,0.95); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});
sun.shadow.bias=-0.0008; scene.add(sun); scene.add(sun.target);

const G={
  cyl:new THREE.CylinderGeometry(1,1,1,10), sph:new THREE.SphereGeometry(1,16,12),
  hemi:new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2), box:new THREE.BoxGeometry(1,1,1),
  cone:new THREE.ConeGeometry(1,1,12), cone4:new THREE.ConeGeometry(1,1,4),
  ring:new THREE.RingGeometry(0.62,0.78,32), torus:new THREE.TorusGeometry(1,0.2,6,18),
  crown:new THREE.CylinderGeometry(1,1,1,8,1,true), club:new THREE.CylinderGeometry(0.09,0.035,0.8,8),
  cape:new THREE.PlaneGeometry(0.5,0.95).translate(0,-0.475,0), bow:new THREE.TorusGeometry(0.5,0.022,6,18,Math.PI),
  spark:new THREE.BoxGeometry(0.08,0.08,0.08), orb:new THREE.SphereGeometry(0.22,14,10)
};
const mat=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.6,metalness:0.1},o));
function M(geo,m,sx,sy,sz,x=0,y=0,z=0){const o=new THREE.Mesh(geo,m);o.scale.set(sx,sy??sx,sz??sx);o.position.set(x,y,z);o.castShadow=true;return o;}

