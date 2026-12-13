// ===== Umgebungen
const R=19;
const leafShape=new THREE.Shape();leafShape.moveTo(0,0);leafShape.quadraticCurveTo(0.55,0.45,0,1);leafShape.quadraticCurveTo(-0.55,0.45,0,0);
Object.assign(G,{rock:new THREE.DodecahedronGeometry(1,0),cyl6:new THREE.CylinderGeometry(1,1,1,7),cone8:new THREE.ConeGeometry(1,1,8),
  sphLow:new THREE.SphereGeometry(1,10,8),plane:new THREE.PlaneGeometry(1,1),frond:new THREE.ShapeGeometry(leafShape)});
const SHARED=new Set(Object.values(G).map(g=>g.uuid));
const env={group:null,cur:null,flames:[],emit:[],tex:[],mats:[],upd:[],sunOff:[10,22,8]};
let bx=null,nextEnv=null;
const newCtx=()=>({group:new THREE.Group(),flames:[],emit:[],tex:[],mats:[],upd:[],lights:[],cur:null});
const em=(c,o)=>{const m=mat(c,Object.assign({roughness:0.9},o));bx.mats.push(m);return m;};

// --- Leinwand-Texturen
const cvCache=new Map();
function cv(size,draw){const key=size+draw.toString();if(cvCache.has(key))return cvCache.get(key);const c=cvRaw(size,draw);cvCache.set(key,c);return c;}
function cvRaw(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return c;}
function tex(c,rx,ry){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry??rx);
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());t.encoding=THREE.sRGBEncoding;bx.tex.push(t);return t;}
function specks(x,s,n,cols,r0,r1,a=1){x.globalAlpha=a;for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.beginPath();x.arc(Math.random()*s,Math.random()*s,r0+Math.random()*(r1-r0),0,7);x.fill();}x.globalAlpha=1;}
function rr(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();}
const shade=(hex,k)=>{const c=new THREE.Color(hex);return `rgb(${Math.min(255,c.r*255*k)|0},${Math.min(255,c.g*255*k)|0},${Math.min(255,c.b*255*k)|0})`;};
function cracks(x,cr,col,w){x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';for(const c of cr){x.beginPath();c.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();}}
const PAINT={
  sand(x,s){x.fillStyle='#d6bb88';x.fillRect(0,0,s,s);specks(x,s,90,['#c9aa76','#e2cb9c'],10,40,0.25);specks(x,s,4000,['#c4a571','#e6d2a6','#b8996a','#dcc391'],0.6,2,0.8);
    x.strokeStyle='rgba(140,110,70,.14)';x.lineWidth=3;for(let i=0;i<16;i++){const y0=Math.random()*s,ph=Math.random()*9;x.beginPath();for(let px=-10;px<=s+10;px+=12)x.lineTo(px,y0+Math.sin(px/45+ph)*8);x.stroke();}},
  packed(x,s){x.fillStyle='#c6a676';x.fillRect(0,0,s,s);specks(x,s,80,['#b39466','#d4b888'],10,36,0.35);specks(x,s,3500,['#b8996a','#d9c091','#a8895c'],0.5,1.8,0.8);},
  arena(x,s){x.fillStyle='#dcc597';x.fillRect(0,0,s,s);specks(x,s,70,['#c8ae80','#ead8b0'],12,40,0.25);specks(x,s,4000,['#cdb383','#ecdcb6','#bfa475'],0.5,1.8,0.8);
    x.strokeStyle='rgba(150,120,80,.16)';x.lineWidth=2;for(let i=0;i<40;i++){const y0=i*s/40+rand(-2,2);x.beginPath();x.moveTo(0,y0);x.lineTo(s,y0+rand(-3,3));x.stroke();}
    specks(x,s,10,['rgba(110,30,20,.6)'],3,9,0.3);},
  grass(x,s,dark){const c=dark?['#2f3d26','#26331f','#3a4a2c','#1f2a1a','#34442a']:['#6c8b3c','#4a6328','#7f9c49','#3d5323','#5e7a34'];
    x.fillStyle=dark?'#29351f':'#55702f';x.fillRect(0,0,s,s);specks(x,s,40,[dark?'#3a3326':'#6a5a3c'],10,34,0.25);
    x.lineWidth=1.5;for(let i=0;i<7000;i++){x.strokeStyle=c[i%5];const px=Math.random()*s,py=Math.random()*s;x.beginPath();x.moveTo(px,py);x.lineTo(px+rand(-2.5,2.5),py-rand(3,8));x.stroke();}},
  dirt(x,s,dark){x.fillStyle=dark?'#3b3026':'#6e5842';x.fillRect(0,0,s,s);specks(x,s,70,dark?['#2f261e','#4a3d30']:['#5e4a36','#806a52'],8,30,0.4);
    specks(x,s,2500,dark?['#4d4033','#231c16','#5a4c3e']:['#8a755c','#55432f','#9a8a74'],0.6,2.4,0.8);},
  cobble(x,s){x.fillStyle='#33302c';x.fillRect(0,0,s,s);const n=10,w=s/n;
    for(let j=0;j<n;j++)for(let i=0;i<=n;i++){const o=(j%2)*w/2,px=i*w-o+rand(1,3),py=j*w+rand(1,3),ww=w-rand(4,7),hh=w-rand(4,7),v=88+Math.random()*55|0;
      x.fillStyle=`rgb(${v},${v-3},${v-9})`;rr(x,px,py,ww,hh,ww*0.3);x.fill();x.fillStyle='rgba(255,255,255,.07)';rr(x,px+3,py+3,ww*0.55,hh*0.35,6);x.fill();}
    specks(x,s,1500,['rgba(0,0,0,.25)','rgba(255,255,255,.1)'],0.5,1.5,1);},
  bricks(x,s,base,mortar){x.fillStyle=mortar;x.fillRect(0,0,s,s);const rows=16,h=s/rows,w=s/8;
    for(let j=0;j<rows;j++)for(let i=-1;i<=8;i++){const o=(j%2)*w/2;x.fillStyle=shade(base,0.8+Math.random()*0.32);x.fillRect(i*w+o+1.5,j*h+1.5,w-3,h-3);}
    specks(x,s,2500,['rgba(0,0,0,.18)','rgba(255,255,255,.1)'],0.5,1.6,1);},
  stone(x,s,base){x.fillStyle=base;x.fillRect(0,0,s,s);specks(x,s,90,[shade(base,0.85),shade(base,1.12)],8,34,0.35);specks(x,s,3500,[shade(base,0.7),shade(base,1.2)],0.5,1.8,0.6);
    x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=2;for(let i=0;i<12;i++){const y=i*s/12;x.beginPath();x.moveTo(0,y);x.lineTo(s,y);x.stroke();}},
  marble(x,s){x.fillStyle='#e8e2d4';x.fillRect(0,0,s,s);x.strokeStyle='rgba(120,110,100,.22)';
    for(let i=0;i<14;i++){x.lineWidth=rand(0.6,2.2);x.beginPath();x.moveTo(rand(0,s),0);x.bezierCurveTo(rand(0,s),s*0.3,rand(0,s),s*0.7,rand(0,s),s);x.stroke();}specks(x,s,1500,['#d8d0c0','#f4efe6'],0.5,1.5,0.7);},
  arches(x,s){x.fillStyle='#cdb893';x.fillRect(0,0,s,s);specks(x,s,2200,['#bba57e','#dccaa4','#a8916c'],0.6,2,0.8);
    for(let r=0;r<2;r++){const y0=r*s/2;x.fillStyle='#ad9670';x.fillRect(0,y0,s,s*0.045);
      const aw=s*0.5,ah=s*0.34,ax=(s-aw)/2,ay=y0+s*0.11;x.fillStyle='#20170f';x.beginPath();x.moveTo(ax,ay+ah);x.lineTo(ax,ay+aw/2);x.arc(ax+aw/2,ay+aw/2,aw/2,Math.PI,0);x.lineTo(ax+aw,ay+ah);x.closePath();x.fill();
      x.fillStyle='rgba(255,240,210,.3)';x.fillRect(s*0.07,y0+s*0.07,s*0.07,s*0.42);x.fillRect(s*0.86,y0+s*0.07,s*0.07,s*0.42);}},
  planks(x,s){const n=8,w=s/n;for(let i=0;i<n;i++){x.fillStyle=shade('#7a5535',0.75+Math.random()*0.4);x.fillRect(i*w,0,w,s);
      x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(let l=0;l<6;l++){const px=i*w+rand(3,w-3);x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+rand(-4,4),s*0.3,px+rand(-4,4),s*0.7,px,s);x.stroke();}
      x.fillStyle='rgba(0,0,0,.55)';x.fillRect(i*w,0,2,s);}},
  thatch(x,s){x.fillStyle='#8f7340';x.fillRect(0,0,s,s);const c=['#b8964f','#7a6033','#cfae66','#9c7f45'];x.lineWidth=2;
    for(let i=0;i<4000;i++){x.strokeStyle=c[i%4];const px=rand(0,s),py=rand(0,s);x.beginPath();x.moveTo(px,py);x.lineTo(px+rand(-3,3),py+rand(10,22));x.stroke();}},
  snow(x,s,packed){x.fillStyle=packed?'#dbe3ea':'#f1f5f9';x.fillRect(0,0,s,s);specks(x,s,60,['rgba(150,175,205,.18)'],14,50,1);specks(x,s,3000,['#ffffff','#d6e1ec','#e8eff6'],0.5,1.8,0.9);
    if(packed){x.fillStyle='rgba(120,140,165,.22)';for(let i=0;i<40;i++){x.beginPath();x.ellipse(rand(0,s),rand(0,s),4,8,rand(0,3),0,7);x.fill();}}},
  moss(x,s){x.fillStyle='#4a5c2b';x.fillRect(0,0,s,s);specks(x,s,90,['#5e7236','#3a4921','#6a5a3a'],8,34,0.4);specks(x,s,4000,['#6c843c','#2f3c1b','#7e9446','#55602e'],0.6,2.2,0.8);},
  ruins(x,s){x.fillStyle='#2e2f26';x.fillRect(0,0,s,s);const n=4,w=s/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=shade('#8a8774',0.75+Math.random()*0.3);x.fillRect(i*w+3,j*w+3,w-6,w-6);}
    specks(x,s,2500,['rgba(0,0,0,.2)','rgba(255,255,255,.1)'],0.5,1.8,1);specks(x,s,60,['rgba(80,110,40,.55)','rgba(60,90,30,.5)'],6,26,0.7);
    x.strokeStyle='rgba(20,20,15,.6)';x.lineWidth=1.5;for(let i=0;i<10;i++){let px=rand(0,s),py=rand(0,s);x.beginPath();x.moveTo(px,py);for(let k=0;k<5;k++){px+=rand(-20,20);py+=rand(-20,20);x.lineTo(px,py);}x.stroke();}},
  lava(x,s){x.fillStyle='#3a0800';x.fillRect(0,0,s,s);for(let i=0;i<70;i++){const px=rand(0,s),py=rand(0,s),r=rand(15,60);const g=x.createRadialGradient(px,py,0,px,py,r);
      g.addColorStop(0,i%3?'rgba(255,120,20,.9)':'rgba(255,220,90,.95)');g.addColorStop(1,'rgba(160,20,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}},
  basalt(x,s,cr){x.fillStyle='#2a2624';x.fillRect(0,0,s,s);specks(x,s,60,['#3a3431','#1e1b1a'],10,40,0.4);specks(x,s,3000,['#45403c','#1a1716','#57504a'],0.5,2,0.8);cracks(x,cr,'#110d0b',5);},
  glow(x,s,cr){x.fillStyle='#000';x.fillRect(0,0,s,s);cracks(x,cr,'#d83a08',3.5);cracks(x,cr,'#ffb030',1.2);},
  stripes(x,s,base){x.fillStyle=base;x.fillRect(0,0,s,s);for(let i=0;i<16;i++){x.fillStyle='rgba(0,0,0,.22)';x.fillRect(i*s/16,0,3,s);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(i*s/16+8,0,4,s);}}
};
const dotTex=new THREE.CanvasTexture(cv(64,(x,s)=>{const g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.35,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s);}));
const smokeTex=new THREE.CanvasTexture(cv(128,(x,s)=>{for(let i=0;i<9;i++){const px=s/2+rand(-22,22),py=s/2+rand(-22,22),r=rand(25,45);const g=x.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s);}}));

