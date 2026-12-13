// ===== Level flow
let bannerTO;
function banner(t,s){$('bannerT').textContent=t;$('bannerS').textContent=s||'';const b=$('banner');b.style.opacity=1;clearTimeout(bannerTO);bannerTO=setTimeout(()=>b.style.opacity=0,2200);}
function clearField(){for(const e of enemies){scene.remove(e.fig.root);e.bar&&e.bar.remove();e.nameEl&&e.nameEl.remove();}enemies=[];
  for(const a of arrows)scene.remove(a.m);arrows=[];for(const p of wave.pend)scene.remove(p.g);wave={left:0,t:0,pend:[]};for(const f of fires)scene.remove(f.g);fires=[];for(const o of orbs)scene.remove(o.m);orbs=[];}
function startLevelOld(n){
  clearField();level=n;const th=applyTheme();const boss=n%5===0;
  const na=allies.filter(a=>!a.dead).length;const count=boss?1+2+Math.floor(n/3)+Math.floor(na*0.4):Math.min(3+Math.floor(n*1.1)+Math.floor(na*0.6),32);
  for(let i=0;i<count;i++){const e=makeEnemy(n,boss&&i===0);let x,z,tries=0;
    do{const a=rand(0,Math.PI*2),r=rand(R*0.5,R*0.88);x=Math.sin(a)*r;z=Math.cos(a)*r;tries++;}while(Math.hypot(x-P.e.pos.x,z-P.e.pos.z)<8&&tries<30);
    e.pos.set(x,-3,z);e.spawnT=-0.5-i*Math.max(0.15,0.35-count*0.008);e.fig.root.visible=false;enemies.push(e);}
  allies.forEach((a,i)=>{scaleAlly(a);a.kb.set(0,0,0);a.slow=0;a.state='idle';a.pos.set(P.e.pos.x+(i%5-2)*1.3,0,P.e.pos.z+2+Math.floor(i/5)*1.3);clampArena(a.pos);});
  const bossE=enemies.find(e=>e.boss);banner('Level '+n,bossE?'Boss: '+bossE.name:th.n+' · '+count+' Gegner');clearT=-1;state='play';if(SFX.ctx){setAmbSound(env.cur);setTimeout(()=>play(bossE?'boss':'horn'),300);}
}
function showUpgrades(){
  state='upgrade';$('abil').style.display='none';$('upgTitle').textContent='Level '+level+' geschafft!';
  $('upgSub').textContent='+'+P.bonus+' Gold Siegprämie. Wähle eine kostenlose Belohnung und kaufe beim Händler ein.';
  const o=[];for(const s in SLOTS){const t=P.slots[s]+1;if(t<=3)o.push({k:'armor',s,t,title:TIER[t].n+'-'+SLOTS[s].n,d:(t===0?'Neues Rüstungsteil':'Verbessert')+' · +'+(SLOTS[s].a[t]-(t>0?SLOTS[s].a[t-1]:0))+' Rüstung'+(s==='shield'?', Blocken hält fast alles ab':'')});}
  if(P.sword<4)o.push({k:'sword',title:'Schwert schmieden',d:'+6 Schaden und längere Klinge',badge:'Waffe'});
  o.push({k:'vital',title:'Lebenskraft',d:'+25 max. Lebenspunkte und volle Heilung',badge:'Körper'});
  o.push({k:'gold',title:'Goldbeutel',d:'+'+(30+level*6)+' Gold für den Händler',badge:'Beute'});
  const pickd=shuffle(o).slice(0,3);let chosen=false;
  $('cards').innerHTML=pickd.map((c,i)=>{const b=c.k==='armor'?`<span class="tier" style="background:${TIER[c.t].b}">${TIER[c.t].n}</span>`:`<span class="tier" style="background:#e9e0cf">${c.badge}</span>`;
    return `<button class="card" data-i="${i}">${b}<span class="t">${c.title}</span><span class="d">${c.d}</span></button>`;}).join('');
  [...$('cards').children].forEach(btn=>btn.onclick=()=>{if(chosen)return;chosen=true;play('buy');const c=pickd[+btn.dataset.i];
    if(c.k==='armor')P.slots[c.s]=c.t;else if(c.k==='sword')P.sword++;else if(c.k==='vital'){P.maxHp+=25;P.e.maxHp=P.maxHp;P.e.hp=P.maxHp;}else P.gold+=30+level*6;
    refreshPlayerGear();[...$('cards').children].forEach(x=>x.classList.add(x===btn?'chosen':'dim'));
    const nb=$('nextBtn');nb.disabled=false;nb.textContent='Weiter zu Level '+(level+1);renderShop();});
  const nb=$('nextBtn');nb.disabled=true;nb.textContent='Belohnung wählen';nb.onclick=()=>{if(!chosen)return;$('upg').classList.remove('on');startLevel(level+1);};
  renderShop();$('upg').classList.add('on');$('upg').scrollTop=0;prepareNextEnv();
}
function shopItems(){
  const it=[],n=allies.filter(a=>!a.dead).length;
  for(const k in ALLY){const A=ALLY[k];it.push({g:'Mitkämpfer ('+n+' / '+MAX_ALLIES+')',title:A.n,d:A.d+' · '+A.hp+' LP',price:Math.round(A.price*(1+0.35*n)),ok:n<MAX_ALLIES,lab:n<MAX_ALLIES?null:'Voll',buy:()=>makeAlly(k)});}
  const sb=P.speedBuys;it.push({g:'Training',title:'Schnelligkeit'+(sb<6?' Stufe '+(sb+1):''),d:'+10 % Lauftempo und schnellere Schwerthiebe (jetzt '+Math.round(P.spd*100)+' %)',price:Math.round(45*Math.pow(1.5,sb)),ok:sb<6,lab:sb<6?null:'Max',buy:()=>{P.speedBuys++;P.spd*=1.1;}});
  const zb=P.sizeBuys;it.push({g:'Training',title:'Stärke'+(zb<5?' Stufe '+(zb+1):''),d:'Du wächst um 10 % (jetzt '+Math.round(P.size*100)+' %, max. 150 %): +15 max. LP, mehr Schaden, Reichweite und Standfestigkeit',
    price:Math.round(80*Math.pow(1.6,zb)),ok:zb<5,lab:zb<5?null:'Max',buy:()=>{P.sizeBuys++;P.size=Math.min(1.5,1+P.sizeBuys*0.1);
      P.maxHp+=15;P.e.maxHp=P.maxHp;P.e.hp+=15;P.e.fig.root.scale.setScalar(P.size);P.e.scale=P.size;P.e.radius=0.45*P.size;}});
  for(const k in ABIL){const A=ABIL[k],l=P.ab[k];it.push({g:'Spezialangriffe',title:l===0?A.n+' lernen':A.n+(l<3?' Stufe '+(l+1):' (Stufe 3)'),d:A.d(Math.min(3,l+1)),price:A.price[l]||0,ok:l<3,lab:l<3?null:'Max',buy:()=>{P.ab[k]++;P.abCd[k]=0;}});}
  fortShop(it);
  it.push({g:'Vorräte',title:'Heiltrank',d:'Heilt sofort 50 % deiner Lebenspunkte ('+Math.ceil(P.e.hp)+' / '+P.e.maxHp+')',price:30,ok:P.e.hp<P.e.maxHp,lab:P.e.hp<P.e.maxHp?null:'Voll',buy:()=>{P.e.hp=Math.min(P.e.maxHp,P.e.hp+P.e.maxHp*0.5);}});
  return it;
}
function renderShop(){
  const it=shopItems();let g='';$('shopGold').textContent=P.gold;
  $('shopList').innerHTML=it.map((x,i)=>{const h=x.g!==g?`<div class="sgrp">${x.g}</div>`:'';g=x.g;
    return h+`<div class="srow"><div><b>${x.title}</b><span>${x.d}</span></div><button data-i="${i}" ${(!x.ok||P.gold<x.price)?'disabled':''}>${x.lab||x.price+' Gold'}</button></div>`;}).join('');
  $('shopList').querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=it[+b.dataset.i];if(!x.ok||P.gold<x.price)return;P.gold-=x.price;x.buy();play(x.g&&x.g.startsWith('Mitk')?'recruit':'buy');renderShop();});
}
let best=0;try{best=+localStorage.getItem('swordly_best')||0;}catch(e){}
function showBest(){$('best').textContent=best?'Bestes Ergebnis: Level '+best:'';}showBest();
function gameOver(){state='over';play('gameover');$('abil').style.display='none';try{if(level>best){best=level;localStorage.setItem('swordly_best',best);}}catch(e){}
  $('overTxt').textContent='Dein Kämpfer fiel in Level '+level+' nach '+kills+' Siegen.'+(best?' Bestes Ergebnis: Level '+best+'.':'');$('over').classList.add('on');}
function startGame(){audioInit();kills=0;seenTypes.clear();toastQ.length=0;resetPlayer();$('menu').classList.remove('on');$('over').classList.remove('on');$('topbar').style.display='';
  if(isTouch){$('touch').style.display='block';$('abil').classList.add('touch');}startLevel(1);}
P.look=rollLook();resetPlayer();applyTheme();
$('playBtn').onclick=startGame;$('againBtn').onclick=()=>{P.look=rollLook();startGame();};
$('rollBtn').onclick=()=>{P.look=rollLook();buildPlayer();P.e.pos.set(0,0,0);};

