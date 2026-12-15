// ===== Ton (Web Audio, alles synthetisch)
const SFX={ctx:null,muted:false,last:{},amb:null,ambT:0};
try{SFX.muted=localStorage.getItem('swordly_mute')==='1';}catch(e){}
function audioInit(){
  if(SFX.ctx){if(SFX.ctx.state==='suspended')SFX.ctx.resume().catch(()=>{});return;}
  try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C();SFX.ctx=c;
    const m=c.createGain();m.gain.value=SFX.muted?0:0.8;const comp=c.createDynamicsCompressor();m.connect(comp);comp.connect(c.destination);SFX.master=m;
    const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;SFX.noise=b;
    SFX.fx=c.createGain();SFX.fx.connect(m);SFX.ambG=c.createGain();SFX.ambG.gain.value=1;SFX.ambG.connect(m);
    if(c.state==='suspended')c.resume().catch(()=>{});if(env.cur)setAmbSound(env.cur);
  }catch(e){SFX.ctx=null;}
}
function setMuted(m){SFX.muted=m;try{localStorage.setItem('swordly_mute',m?'1':'0');}catch(e){}
  if(SFX.master)SFX.master.gain.setTargetAtTime(m?0:0.8,SFX.ctx.currentTime,0.05);document.querySelectorAll('.muteLbl').forEach(el=>el.textContent=m?'Ton an':'Ton aus');
  $('muteBtn').classList.toggle('off',m);}
function envG(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
function tone(f,d,type='sine',v=0.3,o={}){const c=SFX.ctx;if(!c)return;const t=c.currentTime+(o.delay||0);const os=c.createOscillator(),g=c.createGain();os.type=type;
  os.frequency.setValueAtTime(f,t);if(o.slide)os.frequency.exponentialRampToValueAtTime(o.slide,t+d);envG(g,t,o.a||0.005,d,v);
  let n=os;if(o.lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;os.connect(fl);n=fl;}n.connect(g);g.connect(o.dest||SFX.fx);os.start(t);os.stop(t+(o.a||0.005)+d+0.05);}
function noise(d,v=0.3,o={}){const c=SFX.ctx;if(!c)return;const t=c.currentTime+(o.delay||0);const s=c.createBufferSource();s.buffer=SFX.noise;
  const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.fEnd)f.frequency.exponentialRampToValueAtTime(o.fEnd,t+d);f.Q.value=o.q??1;
  const g=c.createGain();envG(g,t,o.a||0.005,d,v);s.connect(f);f.connect(g);g.connect(o.dest||SFX.fx);s.start(t,Math.random()*1.5);s.stop(t+(o.a||0.005)+d+0.05);}
const SOUNDS={
  swing:v=>noise(0.17,0.32*v,{f:500,fEnd:2600,q:0.9,a:0.03}),
  heavy:v=>{noise(0.3,0.4*v,{f:250,fEnd:900,q:0.8,a:0.06});},
  hit:v=>{noise(0.09,0.5*v,{type:'lowpass',f:1100});tone(130,0.13,'sine',0.55*v,{slide:55});},
  clang:v=>{for(const f of[1240,1870,2630,3310])tone(f*rand(0.97,1.03),0.28,'triangle',0.07*v);noise(0.05,0.25*v,{type:'highpass',f:3000});},
  block:v=>{for(const f of[880,1320,1980,2750])tone(f*rand(0.98,1.02),0.4,'triangle',0.11*v);tone(160,0.12,'sine',0.4*v,{slide:90});noise(0.06,0.3*v,{type:'highpass',f:2500});},
  crit:v=>{tone(1800,0.15,'square',0.07*v,{slide:2600});noise(0.12,0.4*v,{type:'lowpass',f:2000});},
  hurt:v=>{tone(170,0.2,'sawtooth',0.18*v,{slide:70,lp:700});noise(0.12,0.4*v,{type:'lowpass',f:600});},
  die:v=>{tone(220,0.45,'sawtooth',0.14*v,{slide:50,lp:600});noise(0.35,0.3*v,{type:'lowpass',f:500,fEnd:150});},
  bow:v=>{tone(330,0.14,'triangle',0.25*v,{slide:140});noise(0.05,0.15*v,{type:'highpass',f:4000});},
  dodge:v=>noise(0.18,0.3*v,{f:1800,fEnd:400,q:0.7,a:0.02}),
  spawn:v=>noise(0.6,0.35*v,{type:'lowpass',f:220,fEnd:90,a:0.1}),
  fire:v=>{noise(1.0,0.55*v,{type:'lowpass',f:1400,fEnd:250,a:0.04});for(let i=0;i<7;i++)noise(0.03,0.3*v,{type:'highpass',f:2500,delay:rand(0.05,0.9)});tone(90,0.6,'sine',0.35*v,{slide:45});},
  whirl:v=>{noise(0.25,0.4*v,{f:400,fEnd:3200,q:1.2,a:0.05});noise(0.25,0.4*v,{f:400,fEnd:3200,q:1.2,a:0.05,delay:0.22});},
  frost:v=>{[1568,2093,2637,3136,4186].forEach((f,i)=>tone(f,0.5,'sine',0.09*v,{delay:i*0.035}));noise(0.7,0.25*v,{type:'highpass',f:5000,a:0.05});tone(220,0.5,'sine',0.25*v,{slide:110});},
  coin:v=>{tone(988,0.07,'square',0.06*v,{lp:4000});tone(1319,0.22,'square',0.06*v,{delay:0.07,lp:4000});},
  heal:v=>{[523,659,784,1047].forEach((f,i)=>tone(f,0.25,'sine',0.14*v,{delay:i*0.06}));},
  cheer:v=>{noise(1.6,0.22*v,{f:900,q:0.6,a:0.35});noise(1.2,0.12*v,{f:2200,q:1,a:0.3,delay:0.15});},
  levelup:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,i===4?0.6:0.18,'triangle',0.2,{delay:i*0.11}));},
  gameover:()=>{[392,330,262,196].forEach((f,i)=>tone(f,i===3?0.9:0.3,'sawtooth',0.12,{delay:i*0.25,lp:900}));},
  horn:()=>{tone(147,0.9,'sawtooth',0.14,{lp:700,a:0.12});tone(220,0.9,'sawtooth',0.1,{lp:700,a:0.12});},
  boss:()=>{tone(73,1.6,'sawtooth',0.22,{lp:400,a:0.2});tone(110,1.6,'sawtooth',0.16,{lp:500,a:0.2});tone(55,1.8,'sine',0.35,{a:0.3});},
  wallhit:v=>{tone(92,0.22,'sine',0.5*v,{slide:45});noise(0.14,0.38*v,{type:'lowpass',f:650});},
  crumble:v=>{noise(1.3,0.6*v,{type:'lowpass',f:700,fEnd:110,a:0.02});tone(58,0.9,'sine',0.5*v,{slide:28});for(let i=0;i<5;i++)noise(0.06,0.25*v,{type:'bandpass',f:rand(300,900),delay:rand(0.1,0.9)});},
  boom:v=>{noise(1.0,0.85*v,{type:'lowpass',f:1400,fEnd:70,a:0.004});tone(68,0.8,'sine',0.75*v,{slide:26});},
  fuse:v=>noise(0.7,0.14*v,{type:'highpass',f:3800,a:0.02}),
  tick:v=>tone(1250,0.06,'square',0.05*v,{lp:3000}),
  tickhot:v=>{tone(1900,0.07,'square',0.09*v,{lp:4000});tone(1900,0.07,'square',0.09*v,{lp:4000,delay:0.16});},
  magic:v=>{tone(520,0.32,'triangle',0.16*v,{slide:1050});tone(780,0.3,'sine',0.1*v,{slide:1400,delay:0.05});},
  rage:v=>{tone(105,0.55,'sawtooth',0.2*v,{slide:230,lp:900});noise(0.3,0.25*v,{type:'lowpass',f:500});},
  build:()=>{for(let i=0;i<6;i++){tone(95+i*6,0.18,'sine',0.4,{slide:50,delay:i*0.15});noise(0.12,0.3,{type:'lowpass',f:520,delay:i*0.15});}},
  click:()=>tone(660,0.05,'square',0.05,{lp:3000}),
  zap:v=>{noise(0.12,0.45*v,{type:'highpass',f:2500});tone(1400,0.12,'square',0.06*v,{slide:300});},
  ignite:v=>noise(0.25,0.3*v,{type:'lowpass',f:1600,fEnd:400,a:0.02}),
  chill:v=>{tone(2600,0.18,'sine',0.08*v);noise(0.15,0.15*v,{type:'highpass',f:5000});},
  buy:()=>{tone(784,0.08,'square',0.06,{lp:4000});tone(1175,0.08,'square',0.06,{delay:0.07,lp:4000});tone(1568,0.25,'square',0.06,{delay:0.14,lp:4000});},
  recruit:()=>{tone(196,0.35,'sawtooth',0.12,{lp:900,a:0.05});tone(294,0.45,'sawtooth',0.1,{lp:900,a:0.05,delay:0.18});SOUNDS.buy();}
};
function play(name,pos,gap=0.035){const c=SFX.ctx;if(!c||SFX.muted||state==='pause')return;const now=c.currentTime;if(SFX.last[name]&&now-SFX.last[name]<gap)return;
  let v=1;if(pos&&P.e){const d=Math.hypot(pos.x-P.e.pos.x,pos.z-P.e.pos.z);if(d>30)return;v=Math.max(0.12,1-d/32);}SFX.last[name]=now;try{SOUNDS[name](v);}catch(e){}}
const AMBS={'Römische Arena':{t:'bandpass',f:520,q:0.6,v:0.16,lfo:[0.25,0.06,'gain']},'Wüste':{t:'bandpass',f:420,q:2.5,v:0.16,lfo:[0.13,260,'f']},
  'Verwüstetes Dorf':{t:'lowpass',f:380,q:0.7,v:0.22,ev:'crackle'},'Burghof':{t:'lowpass',f:520,q:0.7,v:0.07,ev:'birds'},'Winterwald':{t:'bandpass',f:900,q:3,v:0.12,lfo:[0.17,450,'f']},
  'Vulkanfeld':{t:'lowpass',f:120,q:1,v:0.5,lfo:[0.3,0.15,'gain'],ev:'crackle'},'Dschungeltempel':{t:'lowpass',f:1600,q:0.5,v:0.045,ev:'jungle'},'Friedhof bei Nacht':{t:'bandpass',f:320,q:1.5,v:0.09,lfo:[0.1,120,'f'],ev:'night'}};
function setAmbSound(e){const c=SFX.ctx;if(!c)return;if(SFX.amb){const a=SFX.amb;a.g.gain.setTargetAtTime(0.0001,c.currentTime,0.4);setTimeout(()=>{try{a.s.stop();a.l&&a.l.stop();}catch(err){}},1500);}
  const cfg=AMBS[e.n];if(!cfg){SFX.amb=null;return;}const s=c.createBufferSource();s.buffer=SFX.noise;s.loop=true;const f=c.createBiquadFilter();f.type=cfg.t;f.frequency.value=cfg.f;f.Q.value=cfg.q;
  const g=c.createGain();g.gain.value=0.0001;g.gain.setTargetAtTime(cfg.v,c.currentTime,0.8);s.connect(f);f.connect(g);g.connect(SFX.ambG);s.start();let l=null;
  if(cfg.lfo){l=c.createOscillator();l.frequency.value=cfg.lfo[0];const lg=c.createGain();lg.gain.value=cfg.lfo[1];l.connect(lg);lg.connect(cfg.lfo[2]==='f'?f.frequency:g.gain);l.start();}
  SFX.amb={s,g,l,ev:cfg.ev};SFX.ambT=1;}
function ambEvents(dt){if(!SFX.ctx||SFX.muted||!SFX.amb||!SFX.amb.ev)return;SFX.ambT-=dt;if(SFX.ambT>0)return;const ev=SFX.amb.ev,d=SFX.amb.g;
  if(ev==='crackle'){SFX.ambT=rand(0.05,0.35);noise(0.025,rand(0.05,0.16),{type:'highpass',f:rand(1800,4000),dest:d});}
  else if(ev==='birds'){SFX.ambT=rand(3,8);const f=rand(2500,3800);for(let i=0;i<randi(2,4);i++)tone(f*rand(0.9,1.1),0.08,'sine',0.25,{slide:f*1.3,delay:i*0.13,dest:d});}
  else if(ev==='jungle'){SFX.ambT=rand(1,3.5);const f=rand(1500,3200);for(let i=0;i<randi(2,5);i++)tone(f,0.12,'sine',0.6,{slide:f*rand(0.6,1.5),delay:i*rand(0.1,0.2),dest:d});}
  else if(ev==='night'){SFX.ambT=rand(0.6,2.5);if(Math.random()<0.15){tone(420,0.35,'sine',0.7,{slide:390,dest:d});tone(400,0.5,'sine',0.7,{slide:360,delay:0.45,dest:d});}
    else for(let i=0;i<3;i++)tone(4300,0.035,'sine',0.35,{delay:i*0.07,dest:d});}}
addEventListener('pointerdown',audioInit);addEventListener('keydown',audioInit);

