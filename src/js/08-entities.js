// ===== Entities
let fighters=[],enemies=[],allies=[],arrows=[],orbs=[],parts=[],texts=[],slashes=[],fires=[],waves=[];
let state='menu',level=1,kills=0,clearT=-1,hitStop=0,shake=0,overT=-1;
const P={e:null,maxHp:100,sword:0,slots:{},spd:1,look:null,dodgeT:0,dodgeCd:0,dodgeDir:new V3(),buffer:0,
  gold:0,speedBuys:0,blade:{fire:0,ice:0,magic:0,bolt:0},bladeSel:null,bstock:{},hpBuys:0,ab:{fire:0,whirl:0,frost:0},abCd:{fire:0,whirl:0,frost:0},spinT:0,spinHits:[],relics:{}};
const MAX_ALLIES=20;
const ALLY={
  knappe:{n:'Knappe',w:'sword',hp:70,price:80,g:'Nahkampf',d:'Schwert und Schild, hält Gegner auf',gear:{helmet:['iron',0],chest:0,shield:0}},
  pluenderer:{n:'Plünderer',t:'raider',w:'dagger',hp:50,price:70,g:'Nahkampf',d:'Flink und wendig, schnelle Dolchstiche',gear:{boots:0}},
  speer:{n:'Speerträger',w:'spear',hp:60,price:110,g:'Nahkampf',d:'Große Reichweite mit dem Speer',gear:{helmet:['pointy',1],knees:0,boots:0}},
  dreizack:{n:'Dreizack-Krieger',w:'trident',hp:85,price:170,g:'Nahkampf',d:'Starke Stöße, gut gepanzert',gear:{helmet:['horned',1],shoulders:1,chest:1}},
  huene:{n:'Hammer-Hüne',w:'hammer',hp:130,price:240,g:'Nahkampf',d:'Riesig, zermalmt ganze Gruppen',gear:{helmet:['knight',2],chest:2,shoulders:2,knees:2},scale:1.25},
  berserker:{n:'Berserker',t:'berserker',w:'axe',hp:85,price:160,g:'Spezialisten · Kräfte der Gegner',d:'Gerät bei halber Lebenskraft in Raserei – schneller und wilder',gear:{chest:0}},
  schild:{n:'Schildwache',t:'shield',w:'sword',hp:100,price:170,g:'Spezialisten · Kräfte der Gegner',d:'Riesenschild, blockt fast alles von vorn',gear:{chest:1}},
  ramm:{n:'Rammbock',t:'ram',w:'ram',hp:150,price:210,g:'Spezialisten · Kräfte der Gegner',d:'Schwer gepanzert, stößt Gegner weit zurück',gear:{}},
  brand:{n:'Brandstifter',t:'bomber',w:'torch',hp:35,price:55,g:'Spezialisten · Kräfte der Gegner',d:'Stürmt in Gegnergruppen und zündet bei Feindkontakt eine 1-Sekunden-Lunte – nur einmal einsetzbar',gear:{}},
  bogen:{n:'Bogenschützin',w:'bow',hp:45,price:130,g:'Fernkampf & Magie',d:'Schießt aus sicherer Entfernung, bezieht Posten auf der Festungsmauer',gear:{helmet:['cap',0],gloves:0,boots:0}},
  schamane:{n:'Schamane',t:'shaman',w:'staff',hp:60,price:230,g:'Fernkampf & Magie',d:'Heilt dich und deine Mitkämpfer, wirft Zauberkugeln',gear:{}}
};
const BLADES={
  fire:{n:'Feuerklinge',s:'Feuer',c:0xff6a1a,bg:'radial-gradient(circle at 50% 70%,#ffd23a,#e2461b 55%,#7a1405)',lvl:2,price:70,pack:25,max:60,d:'Getroffene Gegner brennen 3 s weiter'},
  ice:{n:'Eisklinge',s:'Eis',c:0x8fe0ff,bg:'radial-gradient(circle at 50% 40%,#e8fbff,#5fc4ff 55%,#1a4d8c)',lvl:3,price:80,pack:25,max:60,d:'Verlangsamt Gegner stark und unterbricht ihre Angriffe'},
  magic:{n:'Zauberklinge',s:'Zauber',c:0xc070ff,bg:'radial-gradient(circle at 50% 40%,#f0d8ff,#a04aff 55%,#3a0d6a)',lvl:4,price:95,pack:20,max:50,d:'Jeder Hieb schleudert eine Zauberkugel nach vorn'},
  bolt:{n:'Blitzklinge',s:'Blitz',c:0xfff04a,bg:'radial-gradient(circle at 50% 40%,#ffffff,#ffe94a 50%,#8a6a00)',lvl:5,price:110,pack:20,max:50,d:'Treffer springen als Blitz auf bis zu 3 weitere Gegner über'}
};
const ABIL={
  fire:{n:'Feuer legen',cd:[0,9,8,7],price:[70,110,160],d:l=>`Setzt den Boden vor dir in Brand, Gegner brennen weiter (Taste Q). Radius ${(2+0.5*l).toFixed(1)} m`},
  whirl:{n:'Wirbelsturm',cd:[0,7,6,5],price:[90,130,180],d:l=>`Drehangriff, trifft alle um dich herum zweimal und schleudert sie weg (Taste E). ${Math.round((0.8+0.3*l)*100)} % Schaden`},
  frost:{n:'Frostwelle',cd:[0,13,12,10],price:[110,150,200],d:l=>`Eiswelle, verlangsamt alle Gegner im Umkreis für ${(2.5+l).toFixed(1)} s (Taste R)`}
};
const fx=$('fx');

function entity(fig,o){const e=Object.assign({fig,pos:fig.root.position,vel:new V3(),kb:new V3(),facing:0,state:'idle',stateT:0,cd:0,
  walkT:Math.random()*6,move:0,flash:0,stagger:0,dead:false,deathT:0,invuln:0,armor:0,spawnT:1,strafe:Math.random()<.5?1:-1,scale:fig.root.scale.x},o);
  e.radius=0.45*e.scale;scene.add(fig.root);return e;}

function rollLook(){return{helm:pick(HELMS),cape:pick(COLORS),band:pick(COLORS),plume:pick(COLORS),stick:pick([0x111111,0x1b2a4a,0x2a1b12,0x1f3b2a])};}
function armorOf(slots){let a=0;for(const s in slots)if(slots[s]>=0)a+=SLOTS[s].a[slots[s]];return a;}
function buildPlayer(){
  if(P.e)scene.remove(P.e.fig.root);
  const f=makeFigure({stick:P.look.stick,ring:0x3aa0ff,scale:P.size||1});
  P.e=entity(f,{isPlayer:true,hp:P.maxHp,maxHp:P.maxHp,style:'slash'});
  equip(f,'cape',{color:P.look.cape});equip(f,'belt',{});refreshPlayerGear();
}
function refreshPlayerGear(){const f=P.e.fig;
  for(const s in SLOTS){const t=P.slots[s];equip(f,s,t>=0?{tier:t,style:P.look.helm,plume:P.look.plume,accent:P.look.cape}:null);}
  equip(f,'band',P.slots.helmet>=0?null:{color:P.look.band});
  setBladeLook();
  P.e.armor=armorOf(P.slots);P.e.hasShield=P.slots.shield>=0;
}
function makeAlly(k){
  const A=ALLY[k],W=WEAPONS[A.w],T=A.t?ETYPES[A.t]:null;const f=makeFigure({stick:P.look.stick,scale:A.scale||(T&&T.scale)||rand(0.92,1.05),ring:0x2ecc71});setWeapon(f,A.w);
  const slots={};for(const s in A.gear){const g=A.gear[s];const t=Array.isArray(g)?g[1]:g;slots[s]=t;equip(f,s,{tier:t,style:Array.isArray(g)?g[0]:null,plume:P.look.cape,accent:P.look.cape});}
  if(T)styleType(f,T,A.t,slots,1,P.look.cape);
  equip(f,'cape',{color:P.look.cape});lightShadows(f);
  const a=entity(f,{ally:true,key:k,k:A.w,W,T,type:A.t||null,style:W.style,base:A.hp,hp:A.hp,maxHp:A.hp,armor:armorOf(slots),hasShield:slots.shield!=null,heavy:!!W.heavy,
    speed:5.0*(W.spd||1)*(T?clamp(T.spd,0.8,1.3):1),tdmg:T?T.dmg:1,windMul:1,dmgMul:1,name:A.n,slotIdx:allies.length,ranged:W.style==='bow'||A.w==='staff'});
  const bar=document.createElement('div');bar.className='ebar ally';bar.innerHTML='<i></i>';fx.appendChild(bar);a.bar=bar;
  scaleAlly(a);const pp=P.e.pos;a.pos.set(pp.x+rand(-1.5,1.5),0,pp.z+2);allies.push(a);if(allies.filter(x=>!x.dead).length>=10)unlock('army');assignPosts();sparks(new V3(a.pos.x,1,a.pos.z),0x3ccf6a,14);return a;
}
function scaleAlly(a){a.maxHp=Math.round(a.base*(1+0.14*(level-1)));a.hp=a.maxHp;a.dmgMul=1.3*(1+(level-1)*0.1)*(a.tdmg||1);if(a.baseSpeed==null)a.baseSpeed=a.speed;a.speed=a.baseSpeed;a.raged=false;}
function removeAllies(){for(const a of allies){scene.remove(a.fig.root);a.bar&&a.bar.remove();}allies=[];}
function resetPlayer(){fortReset();P.size=1;P.sizeBuys=0;P.maxHp=100;P.sword=0;P.spd=1;P.slots={};P.gold=60;P.speedBuys=0;P.blade={fire:0,ice:0,magic:0,bolt:0};P.bladeSel=null;P.bstock={};P.hpBuys=0;P.ab={fire:0,whirl:0,frost:0};P.abCd={fire:0,whirl:0,frost:0};P.spinT=0;P.relics={};P.phoenixUsed=false;P.vamp=0;renderRelicHud();removeAllies();for(const s in SLOTS)P.slots[s]=-1;P.dodgeT=0;P.dodgeCd=0;buildPlayer();P.e.pos.set(0,0,0);}
function playerAtk(){const t=P.sword,s=P.spd,z=P.size;return{style:'slash',dmg:(16+t*6)*(1+(z-1)*0.8),range:(2.25+t*0.15)*z,arc:2.2,wind:0.13/s,strike:0.1,rec:0.16/s,cd:0.05};}

const NAMES1=['Grimbold','Krachzahn','Eisenfaust','Morgrul','Rostbart','Dornhelm','Skarbek','Ulfgar'];
const NAMES2=['der Schreckliche','der Unbeugsame','vom Schwarzen Turm','der Dreizackfürst','Knochenbrecher','der Ewige'];
function weaponPool(l){const p=['sword','dagger','club'];if(l>=2)p.push('axe','spear');if(l>=3)p.push('trident','mace');if(l>=4)p.push('bow');if(l>=6)p.push('hammer');return p;}
function makeEnemy(l,boss,type){if(!boss&&type===undefined)type=pickType(l);const T=type?ETYPES[type]:null;
  const k=boss?pick(['hammer','trident','axe','mace']):T?T.w:pick(weaponPool(l));const W=WEAPONS[k];
  const dye=pick(DYES);const sc=boss?1.6:(T&&T.scale)||rand(0.9,1.12);
  const f=makeFigure({stick:(T&&T.stick)||pick(STICKS),scale:sc,ring:0x000000});setWeapon(f,k);
  const slots={};const maxT=clamp(Math.floor((l-1)/4),0,3);
  const order=shuffle(['helmet','chest','shoulders','gloves','knees','boots']);
  const n=boss?6:Math.round(clamp(randi(0,1+Math.floor(l*0.5)),0,6)*(T?T.armor:1));
  const hs=boss?'crown':pick(HELMS);const plume=pick(COLORS);
  for(let i=0;i<n;i++){const s=order[i];const t=boss?maxT:randi(Math.max(0,maxT-1),maxT);slots[s]=t;equip(f,s,{tier:t,dye,style:hs,plume,accent:plume});}
  if(W.one&&!T&&Math.random()<0.15+l*0.04){const t=randi(0,maxT);slots.shield=t;equip(f,'shield',{tier:t,dye:pick(COLORS)});}
  if(Math.random()<(boss?1:0.3))equip(f,'cape',{color:boss?0x5b1e6e:pick(COLORS)});
  if(Math.random()<0.5)equip(f,'belt',{});if(!slots.helmet&&slots.helmet!==0&&Math.random()<0.4)equip(f,'band',{color:pick(COLORS)});
  if(T)styleType(f,T,type,slots,maxT,dye);if(!boss)lightShadows(f);
  let hp=(22+l*5)*(boss?4.5:1)*(T?T.hp:(W.heavy?1.3:1)*(k==='dagger'?0.8:1));
  const e=entity(f,{hp:Math.round(hp),maxHp:Math.round(hp),k,W,style:W.style,heavy:!!W.heavy||boss,boss,
    dmgMul:(1+(l-1)*0.075)*(T?T.dmg:1),speed:Math.min(T?6:4.6,(2.3+l*0.09)*(W.spd||1)*(T?T.spd:1)),windMul:Math.max(1.15,2.0-l*0.05),armor:armorOf(slots),T,type,ranged:W.style==='bow'||k==='staff',sa:rand(-0.2,0.2),
    name:boss?pick(NAMES1)+' '+pick(NAMES2):null});
  e.hasShield=slots.shield!=null;if(boss)e.kit=bossKit(l);
  const bar=document.createElement('div');bar.className='ebar'+(boss?' boss':'');bar.innerHTML='<i></i>';bar.style.display='none';fx.appendChild(bar);e.bar=bar;
  if(boss){const nm=document.createElement('div');nm.className='ename';nm.textContent=e.name;nm.style.display='none';fx.appendChild(nm);e.nameEl=nm;}
  else if(T&&T.label){const nm=document.createElement('div');nm.className='ename t';nm.textContent=T.n;nm.style.display='none';fx.appendChild(nm);e.nameEl=nm;}
  if(T&&T.bomb)armBomber(e);
  return e;
}

