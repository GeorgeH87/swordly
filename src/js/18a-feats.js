// ===== Erfolge, Rekorde und Kampf-Ansagen
const ACH={
  boss1:{i:'👑',n:'Königsmörder',d:'Besiege deinen ersten Boss'},
  bossfast:{i:'⏱️',n:'Kurzer Prozess',d:'Besiege einen Boss in unter 30 Sekunden'},
  bossdaze:{i:'💫',n:'Volltreffer',d:'Erledige einen benommenen Boss'},
  bossclean:{i:'🛡️',n:'Makellos',d:'Besiege einen Boss, ohne in seinem Level Schaden zu nehmen'},
  stomp:{i:'🌀',n:'Leichtfüßig',d:'Rolle durch einen Bodenstampfer'},
  swing3:{i:'⚔️',n:'Rundumschlag',d:'Besiege drei Gegner mit einem einzigen Hieb'},
  multi5:{i:'🔥',n:'Gemetzel',d:'Fünf Siege kurz hintereinander'},
  combo25:{i:'📈',n:'Unaufhaltsam',d:'Eine Serie von 25 Siegen'},
  clean:{i:'✨',n:'Unberührt',d:'Beende ein Level ab Level 3, ohne Schaden zu nehmen'},
  blitz:{i:'⚡',n:'Blitzkrieg',d:'Mindestens 0,5 Siege pro Sekunde in einem Level (ab 10 eigenen Siegen)'},
  phoenix:{i:'🪶',n:'Wiedergeburt',d:'Lass dich von der Phönixfeder retten'},
  relics:{i:'🏺',n:'Reliktsammler',d:'Besitze fünf Relikte gleichzeitig'},
  army:{i:'🚩',n:'Heerführer',d:'Befehlige zehn Helfer gleichzeitig'},
  fort:{i:'🏰',n:'Burgherr',d:'Errichte eine Festung'},
  chests:{i:'💰',n:'Schatzjäger',d:'Öffne insgesamt 25 Schatztruhen'},
  rich:{i:'🪙',n:'Goldgrube',d:'Besitze 1000 Gold auf einmal'},
  lvl10:{i:'🏅',n:'Veteran',d:'Erreiche Level 10'},
  lvl20:{i:'🏆',n:'Legende',d:'Erreiche Level 20'}
};
const REC={
  boss:{n:'Schnellster Bosssieg',low:true,f:v=>fmtN(v,1)+' s'},
  combo:{n:'Längste Siegesserie',f:v=>v+' Siege'},
  burst:{n:'Meiste Siege in 5 Sekunden',f:v=>v+' Siege'},
  kps:{n:'Meiste Siege pro Sekunde in einem Level',f:v=>fmtN(v,2)+' / s'},
  swing:{n:'Meiste Siege mit einem Hieb',f:v=>v+' Siege'},
  runKills:{n:'Meiste Siege in einem Durchlauf',f:v=>v+' Siege'}
};
const MULTI={2:'Doppelsieg!',3:'Dreifachsieg!',4:'Vierfachsieg!',5:'Gemetzel!',8:'Massaker!'};
const COMBO_GAP=3.5,MULTI_GAP=1.2;
let ach={},rec={},cnt={};
try{ach=JSON.parse(localStorage.getItem('swordly_ach')||'{}')||{};rec=JSON.parse(localStorage.getItem('swordly_rec')||'{}')||{};cnt=JSON.parse(localStorage.getItem('swordly_cnt')||'{}')||{};}catch(e){}
function saveFeats(){try{localStorage.setItem('swordly_ach',JSON.stringify(ach));localStorage.setItem('swordly_rec',JSON.stringify(rec));localStorage.setItem('swordly_cnt',JSON.stringify(cnt));}catch(e){}}
function fmtN(v,d){return v.toFixed(d).replace('.',',');}
let S={},runRecs=new Set(),runAch=[];
function featsLevelStart(){S={t:0,kills:0,pk:0,dmg:0,combo:0,comboMax:0,lastK:-9,multi:0,times:[],burstMax:0,bossT:null,recs:new Set()};
  if(level>=10)unlock('lvl10');if(level>=20)unlock('lvl20');}
function featsRunStart(){runRecs=new Set();runAch=[];}
// Gibt true zurück, wenn ein bestehender Rekord übertroffen wurde (der allererste Wert zählt still)
function setRec(k,v){const R=REC[k],old=rec[k];if(old!=null&&(R.low?v>=old:v<=old))return false;rec[k]=v;saveFeats();if(old==null)return false;S.recs&&S.recs.add(k);runRecs.add(k);return true;}
function unlock(id){if(ach[id])return;ach[id]=Date.now();saveFeats();runAch.push(id);const A=ACH[id];play('fanfare');
  const el=document.createElement('div');el.className='achcard';el.innerHTML=`<i>${A.i}</i><div><small>Erfolg freigeschaltet</small><b>${A.n}</b><span>${A.d}</span></div>`;
  $('achPop').appendChild(el);setTimeout(()=>el.classList.add('out'),3800);setTimeout(()=>el.remove(),4300);renderFeatBtn();}
// Große Ansage in der Bildmitte; Mehrfachsiege ersetzen sich gegenseitig statt sich zu stapeln
const featQ=[];let featT=0,featCur=null;
function feat(t,s,kind){const f={t,s,kind};if(kind==='multi'&&featCur&&featCur.kind==='multi'&&featT>0){showFeat(f);return;}
  if(kind==='multi'){const i=featQ.findIndex(x=>x.kind==='multi');if(i>=0){featQ[i]=f;return;}}featQ.push(f);if(featQ.length>3)featQ.shift();}
function showFeat(f){featCur=f;featT=f.kind==='multi'?1.1:1.8;const el=$('feat');el.querySelector('b').textContent=f.t;el.querySelector('span').textContent=f.s||'';
  el.className='on '+(f.kind||'');void el.offsetWidth;el.classList.add('pop');}
function featKill(t){S.kills++;
  if(t.boss)featBoss(t);
  if(t.lastBy!==P.e)return;S.pk++;const now=S.t;
  S.combo=now-S.lastK<=COMBO_GAP?S.combo+1:1;S.multi=now-S.lastK<=MULTI_GAP?S.multi+1:1;S.lastK=now;S.comboMax=Math.max(S.comboMax,S.combo);
  S.times.push(now);while(S.times.length&&now-S.times[0]>5)S.times.shift();S.burstMax=Math.max(S.burstMax,S.times.length);
  if(MULTI[S.multi]){feat(MULTI[S.multi],S.multi+' Siege in Folge','multi');play('multi');}
  if(S.multi>=5)unlock('multi5');if(S.combo>=25)unlock('combo25');
  if(S.combo>=10&&S.combo%10===0){feat(S.combo+'er-Serie!','Weiter so – nicht abreißen lassen','combo');play('record');}}
function endCombo(){if(S.combo>=5&&setRec('combo',S.combo)){feat('Neuer Rekord!',S.combo+'er-Siegesserie','rec');play('record');}S.combo=0;}
function featSwing(n){if(n>=3)unlock('swing3');if(n>=2&&setRec('swing',n)){feat('Neuer Rekord!',n+' Siege mit einem Hieb','rec');play('record');}}
function featBoss(t){const d=t.fight0!=null?S.t-t.fight0:S.t;S.bossT=d;unlock('boss1');if(d<30)unlock('bossfast');if(t.dazed>0)unlock('bossdaze');if(S.dmg===0)unlock('bossclean');
  const r=setRec('boss',d);feat(r?'Neuer Rekord!':'Boss besiegt!',t.name+' · '+fmtN(d,1)+' s',r?'rec':'boss');play(r?'record':'fanfare');}
function featChest(){cnt.chests=(cnt.chests||0)+1;saveFeats();if(cnt.chests>=25)unlock('chests');}
function featTick(dt){
  if(featT>0){featT-=dt;if(featT<=0)$('feat').className='';}
  else if(featQ.length)showFeat(featQ.shift());
  if(S.combo&&S.t-S.lastK>COMBO_GAP)endCombo();
  const c=$('combo');if(S.combo>=3){c.style.opacity=1;c.querySelector('b').textContent='Serie ×'+S.combo;c.querySelector('i').style.width=Math.max(0,1-(S.t-S.lastK)/COMBO_GAP)*100+'%';}else c.style.opacity=0;}
function featHudOff(){featQ.length=0;featT=0;$('feat').className='';$('combo').style.opacity=0;}
function featsLevelEnd(){endCombo();featHudOff();const kps=S.pk/Math.max(1,S.t);
  if(S.pk>=10){if(kps>=0.5)unlock('blitz');setRec('kps',kps);}
  if(S.burstMax>=3)setRec('burst',S.burstMax);
  if(level>=3&&S.dmg===0)unlock('clean');if(P.gold>=1000)unlock('rich');if(fort.on)unlock('fort');
  const chip=(i,t,k)=>`<span${k&&S.recs.has(k)?' class="rec"':''}>${i} ${t}${k&&S.recs.has(k)?' <em>Rekord!</em>':''}</span>`;
  $('upgStats').innerHTML=[chip('⏱',fmtN(S.t,1)+' s'),S.bossT!=null?chip('👑','Boss in '+fmtN(S.bossT,1)+' s','boss'):'',chip('⚔',S.pk+' eigene Siege'),
    chip('⚡',fmtN(kps,2)+' Siege/s','kps'),chip('📈','Serie '+S.comboMax,'combo'),S.burstMax>=3?chip('🔥',S.burstMax+' in 5 s','burst'):'',
    S.recs.has('swing')?chip('⚔️','Mehrfach-Hieb','swing'):'',chip(S.dmg?'🩸':'✨',S.dmg?Math.round(S.dmg)+' Schaden erlitten':'kein Schaden erlitten')].join('');}
function featsRunEnd(){if(S.t!=null)endCombo();featHudOff();setRec('runKills',kills);
  const r=[...runRecs].map(k=>REC[k].n+': '+REC[k].f(rec[k])),a=runAch.map(id=>ACH[id].i+' '+ACH[id].n);
  $('overFeats').innerHTML=(r.length?'<b>Neue Rekorde</b>'+r.map(x=>'<span>'+x+'</span>').join(''):'')+(a.length?'<b>Neue Erfolge</b>'+a.map(x=>'<span>'+x+'</span>').join(''):'');}
function renderFeatBtn(){const n=Object.keys(ACH).filter(k=>ach[k]).length,t='🏆 Erfolge '+n+' / '+Object.keys(ACH).length;document.querySelectorAll('.featBtn').forEach(b=>b.textContent=t);}
function showFeats(){const rs=Object.keys(REC).map(k=>`<div class="frec"><span>${REC[k].n}</span><b>${rec[k]!=null?REC[k].f(rec[k]):'–'}</b></div>`).join('');
  const as=Object.keys(ACH).map(k=>{const A=ACH[k],on=!!ach[k];return `<div class="fach${on?' on':''}"><i>${on?A.i:'🔒'}</i><div><b>${A.n}</b><span>${A.d}</span></div></div>`;}).join('');
  $('featsList').innerHTML='<h3>Rekorde</h3><div class="frecs">'+rs+(best?`<div class="frec"><span>Höchstes Level</span><b>${best}</b></div>`:'')+'</div><h3>Erfolge</h3><div class="fachs">'+as+'</div>';
  $('feats').classList.add('on');}
document.querySelectorAll('.featBtn').forEach(b=>b.onclick=()=>{play('click');showFeats();});
$('featsBack').onclick=()=>{play('click');$('feats').classList.remove('on');};
renderFeatBtn();
Object.assign(SOUNDS,{
  multi:()=>{[660,880,1175].forEach((f,i)=>tone(f,0.12,'square',0.06,{delay:i*0.05,lp:3200}));},
  record:()=>{[784,988,1175,1568].forEach((f,i)=>tone(f,0.2,'square',0.06,{delay:i*0.07,lp:5000}));},
  fanfare:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,i===3?0.7:0.16,'triangle',0.18,{delay:i*0.1}));tone(1568,0.6,'sine',0.08,{delay:0.3});}
});
