(() => {
'use strict';
const $ = id => document.getElementById(id);
const KEY = 'teaUnitedGamesPenales_v2';
const defaults = { careerGoals: 0 };
let save = { ...defaults };
try {
  const old = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('teaPenalesSave_v1') || '{}');
  save = { ...defaults, ...old, careerGoals: Math.max(0, Number(old.careerGoals) || 0) };
} catch (_) {}
const roster = {
  franco:{name:'FRANCO',number:9,role:'Delantero',sprite:'franco-sprite.png',keeper:false},
  felipe:{name:'FELIPE',number:10,role:'Delantero',sprite:'felipe-sprite.png',keeper:false},
  miguel:{name:'MIGUEL',number:1,role:'Arquero',sprite:'miguel-sprite.png',keeper:true},
  lukas:{name:'LUKAS',number:7,role:'Jugador',sprite:'lukas-sprite.png',keeper:false},
  andres:{name:'ANDRÉS',number:22,role:'Jugador',sprite:'andres-sprite.png',keeper:false}
};
const sprites = {};
Object.entries(roster).forEach(([id,p]) => { const img = new Image(); img.src = p.sprite; sprites[id] = img; });
let selected='franco', player={...roster.franco}, direction='center';
let round=0, goals=0, shotDone=false, currentShot=null, anim=null, raf=0;
const pitch=$('pitch'), ctx=pitch.getContext('2d');
const W=1000,H=600;
function persist(){ try { localStorage.setItem(KEY,JSON.stringify(save)); } catch(_) {} updateProgress(); }
function updateProgress(){
  const g=Number(save.careerGoals)||0;
  $('homeGoals').textContent=g; $('homeLevel').textContent=g>=100?'2':'1'; $('selectLevel').textContent=g>=100?'2':'1';
}
function show(id){ ['home','select','game','result'].forEach(s=>$(s).classList.toggle('hidden',s!==id)); window.scrollTo({top:0,behavior:'smooth'}); }
function updateCustomPreview(){ drawCustom($('customPreview').getContext('2d'),$('skin').value,$('hair').value,$('customNumber').value||10); }
function drawCustom(c,skin,hair,num){
  c.clearRect(0,0,128,224); c.imageSmoothingEnabled=false;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  r(37,8,54,54,hair);r(42,13,44,45,skin);r(39,9,50,18,hair);r(39,17,8,24,hair);r(81,17,8,24,hair);
  r(52,34,6,5,'#211a18');r(72,34,6,5,'#211a18');r(58,47,14,4,'#7b4031');r(56,56,16,12,skin);
  r(29,69,70,65,'#9f1730');r(22,75,13,39,'#9f1730');r(93,75,13,39,'#9f1730');r(29,69,70,6,'#edbd4e');
  r(35,134,25,39,'#171719');r(68,134,25,39,'#171719');r(37,170,21,31,'#a91a32');r(70,170,21,31,'#a91a32');r(31,199,30,11,'#171719');r(68,199,30,11,'#171719');
  c.fillStyle='#f4dfb5';c.font='bold 10px monospace';c.textAlign='center';c.fillText(String(num).slice(0,2),64,101);
}
function selectPlayer(id){
  selected=id; document.querySelectorAll('.player-card').forEach(b=>b.classList.toggle('selected',b.dataset.player===id));
  if(id==='custom'){ $('customizer').classList.remove('hidden');$('selectedDescription').textContent='Jugador personalizado';updateCustomPreview();return; }
  player={...roster[id]}; $('customizer').classList.add('hidden'); $('selectedDescription').textContent=`${player.name} · ${player.role} · #${player.number}`;
}
$('goSelect').onclick=()=>show('select');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>show(b.dataset.back));
document.querySelectorAll('.player-card').forEach(b=>b.onclick=()=>selectPlayer(b.dataset.player));
['skin','hair','customNumber'].forEach(id=>$(id).addEventListener('input',updateCustomPreview));
$('saveCustom').onclick=()=>{
  const name=$('customName').value.trim(); if(!name){alert('Escribe el nombre de tu jugador.');return;}
  player={name:name.toUpperCase().slice(0,14),number:Math.max(0,Math.min(99,Number($('customNumber').value)||0)),role:'Jugador personalizado',sprite:null,skin:$('skin').value,hair:$('hair').value,keeper:false};
  selected='custom'; document.querySelectorAll('.player-card').forEach(b=>b.classList.toggle('selected',b.dataset.player==='custom'));
  $('selectedDescription').textContent=`${player.name} · Jugador personalizado · #${player.number}`; $('customizer').classList.add('hidden');
};
function start(){
  if(selected==='custom'&&player.role!=='Jugador personalizado'){ $('customizer').classList.remove('hidden');return; }
  round=0;goals=0;shotDone=false;direction='center';currentShot=null;cancelAnimationFrame(raf);
  $('gamePlayer').textContent=`${player.name} #${player.number}`;$('roundGoals').textContent='0';$('shotCount').textContent='1 / 5';
  $('shotMessage').textContent='Elige un lado y regula la potencia.';$('power').value=70;$('powerValue').textContent='70%';
  $('shoot').classList.remove('hidden');$('nextShot').classList.add('hidden');$('finishRound').classList.add('hidden');
  document.querySelectorAll('[data-dir]').forEach(b=>b.classList.toggle('active',b.dataset.dir==='center'));
  drawPitch();show('game');
}
$('startGame').onclick=start;$('quitGame').onclick=()=>{cancelAnimationFrame(raf);show('home');};
$('power').oninput=()=> $('powerValue').textContent=$('power').value+'%';
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{if(shotDone)return;direction=b.dataset.dir;document.querySelectorAll('[data-dir]').forEach(x=>x.classList.toggle('active',x===b));});
$('shoot').onclick=shoot;
$('nextShot').onclick=()=>{round++;shotDone=false;currentShot=null;$('shotCount').textContent=(round+1)+' / 5';$('shoot').classList.remove('hidden');$('nextShot').classList.add('hidden');$('shotMessage').textContent='Penal '+(round+1)+' de 5. ¡Concéntrate!';drawPitch();};
$('finishRound').onclick=finish;$('playAgain').onclick=start;$('resultHome').onclick=()=>show('home');
const lanes=['left','center','right'];
function chooseOutcome(power,aim,keeper){
  // At full power the ball has exactly 45% chance of hitting a post or going wide.
  if(power===100 && Math.random()<0.45){ return Math.random()<0.55?'post':'wide'; }
  // High power is harder to place; at lower power shots are slower and easier to save.
  const placementError = power===100 ? 0 : (power>=90 ? (power-89)*0.012 : power<45 ? (45-power)*0.004 : 0);
  if(Math.random()<placementError) return Math.random()<0.5?'post':'wide';
  // Keeper's lane is fixed for this shot and the animation uses the same lane.
  if(keeper===aim){
    // If the keeper commits to the exact shooting lane, the shot is blocked.
    return 'saved';
  }
  // If keeper dives elsewhere, a well-placed shot scores; weak shots can still miss target.
  const weakMiss = Math.max(0, (42-power)*0.008);
  return Math.random()<weakMiss?'wide':'goal';
}
function shoot(){
  if(shotDone)return;shotDone=true;
  const power=Number($('power').value);
  // Select keeper movement first. This exact lane is used for both collision logic and drawing.
  const keeper=lanes[Math.floor(Math.random()*lanes.length)];
  const outcome=chooseOutcome(power,direction,keeper);
  const scored=outcome==='goal';
  currentShot={power,aim:direction,keeper,outcome,scored,start:performance.now(),duration:power>=90?1050:power<=40?1450:1250};
  if(scored){goals++;save.careerGoals=(Number(save.careerGoals)||0)+1;persist();}
  $('roundGoals').textContent=goals;
  $('shoot').classList.add('hidden');$('nextShot').classList.toggle('hidden',round>=4);$('finishRound').classList.toggle('hidden',round<4);
  $('shotCount').textContent=(round+1)+' / 5';
  const messages={goal:'¡GOOOOOOL! ¡A la red!',saved:'¡ATAJADÓN! El arquero llegó al balón.',post:'¡AL POSTE! El disparo más potente no tuvo precisión.',wide:'¡AFUERA! La potencia le ganó a la precisión.'};
  $('shotMessage').textContent=messages[outcome];
  animateShot();
}
function laneX(lane){return lane==='left'?300:lane==='right'?700:500;}
function animateShot(){
  cancelAnimationFrame(raf);
  const frame=now=>{
    if(!currentShot)return;
    const t=Math.min(1,(now-currentShot.start)/currentShot.duration);
    drawPitch(currentShot,t);
    if(t<1) raf=requestAnimationFrame(frame);
    else {
      drawPitch(currentShot,1);
      if(round>=4)$('finishRound').classList.remove('hidden');
      else $('nextShot').classList.remove('hidden');
    }
  };
  raf=requestAnimationFrame(frame);
}
function finish(){
  const unlocked=(Number(save.careerGoals)||0)>=100;
  $('finalGoals').textContent=goals;$('finalCareer').textContent=save.careerGoals;
  $('remaining').textContent=unlocked?'NIVEL 2 DESBLOQUEADO':'FALTAN '+Math.max(0,100-save.careerGoals)+' GOLES PARA EL NIVEL 2';
  $('resultDetail').textContent=`${player.name}: marcaste ${goals} de 5 penales en esta tanda.`;
  $('unlockNotice').classList.toggle('hidden',!unlocked);show('result');
}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function drawGoal(){
  // Goal net and frame
  rect(220,90,560,12,'#e8e3d7');rect(220,90,12,190,'#e8e3d7');rect(768,90,12,190,'#e8e3d7');
  ctx.strokeStyle='#e4ded2';ctx.lineWidth=2;
  for(let x=244;x<770;x+=28){ctx.beginPath();ctx.moveTo(x,102);ctx.lineTo(x,278);ctx.stroke();}
  for(let y=120;y<280;y+=24){ctx.beginPath();ctx.moveTo(230,y);ctx.lineTo(776,y);ctx.stroke();}
}
function drawKeeper(lane,progress,diving){
  const x=diving?500+(laneX(lane)-500)*Math.min(1,progress*1.8):500;
  const y=diving?260+Math.sin(progress*Math.PI)*-15:265;
  ctx.save();ctx.translate(x,y);if(diving){ctx.rotate((lane==='left'?-1:lane==='right'?1:0)*Math.min(.8,progress*.9));}
  rect(-23,-85,46,65,'#e7e4d9');rect(-19,-82,38,13,'#d0c9bc');rect(-17,-20,13,42,'#202026');rect(4,-20,13,42,'#202026');
  rect(-35,-75,13,38,'#e7e4d9');rect(22,-75,13,38,'#e7e4d9');rect(-36,-42,15,13,'#d7a15f');rect(21,-42,15,13,'#d7a15f');
  rect(-15,-108,30,28,'#d69a72');rect(-17,-113,34,12,'#211a18');ctx.restore();
}
function drawPlayerAt(x,y,scale=1,run=0){
  if(player.sprite){const img=sprites[selected];if(img&&img.complete&&img.naturalWidth){ctx.imageSmoothingEnabled=false;const w=100*scale,h=170*scale;ctx.drawImage(img,x-w/2+Math.sin(run*12)*3,y-h,w,h);return;}}
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);rect(-24,-145,48,40,player.hair||'#211a18');rect(-20,-135,40,38,player.skin||'#d99a70');rect(-35,-100,70,67,'#9f1730');rect(-28,-35,24,42,'#171719');rect(4,-35,24,42,'#171719');rect(-27,7,22,12,'#a91a32');rect(5,7,22,12,'#a91a32');ctx.fillStyle='#f4dfb5';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText(String(player.number),0,-61);ctx.restore();
}
function drawBall(x,y,size=15){
  ctx.save();ctx.translate(x,y);ctx.rotate((currentShot?currentShot.power:0)*.035);ctx.fillStyle='#f5f2e9';ctx.beginPath();ctx.arc(0,0,size,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#242424';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#252525';ctx.beginPath();ctx.arc(0,0,size*.35,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawPitch(shot=null,t=0){
  const pro=(Number(save.careerGoals)||0)>=100;ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
  // Background and surface fill almost the entire viewport canvas.
  if(pro){
    rect(0,0,W,H,'#1c4c2c');for(let y=0;y<H;y+=60)rect(0,y,W,60,(y/60)%2?'#28683c':'#347b49');
    // distant stand and lights
    rect(0,0,W,75,'#183c2a');for(let x=35;x<W;x+=90){rect(x,20,34,20,'#e3c16b');}
    ctx.strokeStyle='#e5f0d8';ctx.lineWidth=4;ctx.strokeRect(65,80,870,485);ctx.beginPath();ctx.arc(500,420,125,Math.PI,0);ctx.stroke();
  }else{
    rect(0,0,W,H,'#696562');for(let y=0;y<H;y+=42)for(let x=0;x<W;x+=54)rect(x,y,50,38,((x/54+y/42)%2)?'#77716e':'#625e5b');
    rect(0,0,W,72,'#30383a');for(let x=0;x<W;x+=26){ctx.strokeStyle='#899196';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,72);ctx.stroke();}for(let y=0;y<72;y+=18){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    ctx.strokeStyle='#e0d9cf';ctx.lineWidth=4;ctx.strokeRect(65,80,870,485);ctx.beginPath();ctx.arc(500,420,125,Math.PI,0);ctx.stroke();
  }
  drawGoal();
  let keeperLane='center',outcome=null,progress=0,power=70,aim='center';
  if(shot){keeperLane=shot.keeper;outcome=shot.outcome;progress=t;power=shot.power;aim=shot.aim;}
  const diving=!!shot;
  drawKeeper(keeperLane,progress,diving);
  let px=500,py=545;
  if(shot){const run=Math.max(0,1-Math.min(1,progress*3));px=500;py=545-run*12;drawPlayerAt(px,py,1,progress);}
  else drawPlayerAt(px,py,1,0);
  let bx=500,by=495,bs=15;
  if(shot){
    const targetX=laneX(aim),targetY=outcome==='wide'?25:outcome==='post'?(targetX<500?105:105):145;
    const travel=Math.min(1,Math.max(0,(progress-.16)/.65));
    bx=500+(targetX-500)*travel;by=495+(targetY-495)*travel;bs=15-travel*5;
    if(outcome==='saved'&&progress>.78){bx=laneX(keeperLane);by=220+(progress-.78)*90;}
    if(outcome==='post'&&progress>.72){bx=targetX+(progress-.72)*150;by=targetY+(progress-.72)*210;}
    if(outcome==='wide'&&progress>.7){bx=targetX+(aim==='left'?-1:1)*(progress-.7)*200;by=targetY-(progress-.7)*100;}
    // visible motion trail, longer at higher power
    ctx.globalAlpha=.28;for(let i=1;i<=4;i++){drawBall(bx+(500-bx)*i*.035,by+(495-by)*i*.035,Math.max(3,bs-i*2));}ctx.globalAlpha=1;
  }
  drawBall(bx,by,bs);
  if(shot&&progress>=.94){
    ctx.fillStyle=outcome==='goal'?'#ffe17c':'#fff';ctx.font='900 34px Arial';ctx.textAlign='center';
    const label={goal:'¡GOL!',saved:'¡ATAJADO!',post:'¡POSTE!',wide:'¡AFUERA!'}[outcome];ctx.fillText(label,500,365);
  }
  ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.textAlign='left';ctx.fillText(pro?'CANCHA PROFESIONAL · NIVEL 2':'CANCHA URBANA · NIVEL 1',20,30);ctx.fillStyle='#f0c65d';ctx.fillText('GOLES: '+save.careerGoals,20,54);
  $('pitchLabel').textContent=pro?'CANCHA PROFESIONAL · NIVEL 2':'CANCHA URBANA · NIVEL 1';
}
updateProgress();updateCustomPreview();drawPitch();
})();
