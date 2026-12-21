// ===== Leben und Checkpoints
// 3 Leben pro Durchlauf. Checkpoints liegen 5–10 Level auseinander, versteckt irgendwo in der Arena –
// nur wer darüberläuft, macht nach einem Sturz dort weiter. Ohne gefundenen Checkpoint geht es zurück zu Level 1.
const LIVES=3,CP_GAP=[5,10];
const run={lives:LIVES,peak:1,cpNext:0,cp:null,pend:null};
let cpObj=null;
function cpSchedule(from){run.cpNext=from+randi(CP_GAP[0],CP_GAP[1]);}
// Stand beim Betreten eines Levels – ein Checkpoint übernimmt ihn, ein Neustart stellt ihn wieder her
function runSnapshot(){return{level,hp:P.e.hp,
  p:JSON.parse(JSON.stringify({size:P.size,sizeBuys:P.sizeBuys,maxHp:P.maxHp,sword:P.sword,spd:P.spd,slots:P.slots,gold:P.gold,speedBuys:P.speedBuys,
    blade:P.blade,bladeSel:P.bladeSel,hpBuys:P.hpBuys,ab:P.ab,relics:P.relics})),
  allies:allies.filter(a=>!a.dead).map(a=>a.key),fort:fort.on||fort.tier?{on:fort.on,tier:fort.tier,x:fort.x,z:fort.z}:null};}
function runStart(){run.lives=LIVES;run.peak=1;run.cp=null;run.pend=null;cpSchedule(1);}
function cpLevelStart(n){run.peak=Math.max(run.peak,n);const s=runSnapshot();if(n===1&&!run.cp)run.cp=s;
  if(n===run.cpNext){run.pend=s;spawnCheckpoint();}}
// Verpasst: der nächste Checkpoint folgt 5–10 Level nach dem verpassten
function cpLevelEnd(){if(level>=run.cpNext)cpSchedule(level);}
function spawnCheckpoint(){clearCheckpoint();let x=0,z=0;
  for(let k=0;k<40;k++){const a=rand(0,Math.PI*2),r=rand(R*0.7,R*0.88);x=Math.sin(a)*r;z=Math.cos(a)*r;
    if(Math.hypot(x-P.e.pos.x,z-P.e.pos.z)>10&&(!fort.on||Math.hypot(x-fort.x,z-fort.z)>FT.rOut+2))break;}
  const stone=mat(0x6d685f,{roughness:.95,flatShading:true}),rune=new THREE.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:0,toneMapped:false}),g=new THREE.Group();
  g.add(M(G.cone4,stone,0.32,0.75,0.26,0,0.37,0));g.add(M(G.box,stone,0.5,0.1,0.42,0,0.05,0));
  const r=M(G.box,rune,0.05,0.3,0.02,0,0.38,0.135);r.castShadow=false;g.add(r);
  const gm=new THREE.SpriteMaterial({map:dotTex,color:0x7fe8ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}),gl=new THREE.Sprite(gm);gl.scale.setScalar(2.4);gl.position.y=0.5;g.add(gl);
  g.position.set(x,0,z);g.rotation.y=rand(0,6);scene.add(g);cpObj={g,rune,gl,t:0,on:false,mats:[stone,rune,gm]};}
function clearCheckpoint(){if(!cpObj)return;scene.remove(cpObj.g);cpObj.mats.forEach(m=>m.dispose());cpObj=null;}
function updateCheckpoint(dt){const c=cpObj;if(!c)return;c.t+=dt;const p=c.g.position,d=Math.hypot(p.x-P.e.pos.x,p.z-P.e.pos.z);
  if(c.on){c.rune.opacity=0.85+Math.sin(c.t*3)*0.15;c.gl.material.opacity=0.45+Math.sin(c.t*3)*0.15;return;}
  // Nur aus der Nähe verrät ein schwaches Schimmern den Stein
  const near=clamp(1-(d-1.5)/3.5,0,1);c.rune.opacity=near*(0.35+Math.sin(c.t*4)*0.2);c.gl.material.opacity=near*0.18;
  if(!P.e.dead&&d<1.2){c.on=true;run.cp=run.pend;run.pend=null;cpSchedule(level);
    play('heal');play('levelup');sparks(new V3(p.x,0.8,p.z),0x7fe8ff,28);sparks(new V3(p.x,0.4,p.z),0xffffff,12);shake=Math.max(shake,0.2);
    floatText(new V3(p.x,1.8,p.z),'Checkpoint!','#7fe8ff',26);toast('Checkpoint gefunden! Stirbst du, geht es hier in Level '+level+' weiter');}}
function livesHtml(){let s='';for(let i=0;i<LIVES;i++)s+=i<run.lives?'❤️':'🖤';return s;}
// Gibt true zurück, wenn noch ein Leben übrig war und der Kampf am Checkpoint weitergeht
function loseLife(){run.lives--;if(run.lives<=0)return false;const cp=run.cp;
  state='lost';play('gameover');$('abil').style.display='none';
  $('lostTxt').innerHTML='Du bist in Level '+level+' gefallen. Noch '+run.lives+' Leben: '+livesHtml()+'<br>'+
    (cp.level>1?'Zurück zum Checkpoint in Level '+cp.level+' – mit Ausrüstung, Gold und Helfern von damals.':'Noch kein Checkpoint gefunden – es geht zurück an den Anfang.');
  $('lostBtn').textContent='Weiter ab Level '+cp.level;$('lost').classList.add('on');return true;}
function respawn(){const cp=run.cp;$('lost').classList.remove('on');clearField();removeAllies();fortReset();overT=-1;hitStop=0;
  Object.assign(P,JSON.parse(JSON.stringify(cp.p)));P.bstock={};P.abCd={fire:0,whirl:0,frost:0};P.spinT=0;P.dodgeT=0;P.dodgeCd=0;P.vamp=0;P.phoenixUsed=false;
  level=cp.level;buildPlayer();P.e.fig.root.scale.setScalar(P.size);P.e.scale=P.size;P.e.radius=0.45*P.size;P.e.hp=Math.min(P.maxHp,cp.hp);P.e.pos.set(0,0,0);renderRelicHud();
  for(const k of cp.allies)makeAlly(k);
  if(cp.fort){fort.tier=cp.fort.tier;if(cp.fort.on)placeFort(cp.fort.x,cp.fort.z,false);}
  startLevel(cp.level);}
$('lostBtn').onclick=()=>{play('click');respawn();};
$('giveUpBtn').onclick=()=>{$('lost').classList.remove('on');run.lives=0;gameOver();};
