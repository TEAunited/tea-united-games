(() => {
'use strict';
const $=id=>document.getElementById(id);
const SAVE_KEY='teaUnitedGamesPenales_v3';
const thresholds=[0,50,100,150,200];
const stadiums=[
 {name:'CANCHA DE BARRIO',short:'BARRIO',desc:'Cemento, rejas y fútbol de calle.',surface:'concrete'},
 {name:'CANCHA ANFA',short:'ANFA',desc:'El fútbol amateur empieza a crecer.',surface:'amateur'},
 {name:'ESTADIO PROFESIONAL',short:'PROFESIONAL',desc:'Césped cuidado y ambiente de estadio.',surface:'pro'},
 {name:'ESTADIO NACIONAL JULIO MARTÍNEZ PRÁDANOS',short:'ESTADIO NACIONAL',desc:'El gran escenario del fútbol chileno.',surface:'national'},
 {name:'ESTADIO EUROPEO',short:'EUROPA',desc:'Luces, tribunas llenas y una noche inolvidable.',surface:'europe'}
];
let save={careerGoals:0,unlockedLevel:1};
try{const old=JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem('teaUnitedGamesPenales_v2')||localStorage.getItem('teaPenalesSave_v1')||'{}');save.careerGoals=Math.max(0,Number(old.careerGoals)||0);save.unlockedLevel=Math.max(1,Math.min(5,Number(old.unlockedLevel)||levelFor(save.careerGoals)));}catch(_){ }
function levelFor(g){return g>=200?5:g>=150?4:g>=100?3:g>=50?2:1;}
function saveData(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(_){}}
const roster={franco:{name:'FRANCO',number:9,role:'Delantero',sprite:'franco-sheet.png'},felipe:{name:'FELIPE',number:10,role:'Delantero',sprite:'felipe-sheet.png'},miguel:{name:'MIGUEL',number:1,role:'Arquero',sprite:'miguel-sheet.png'},lukas:{name:'LUKAS',number:7,role:'Jugador',sprite:'lukas-sheet.png'},andres:{name:'ANDRÉS',number:22,role:'Jugador',sprite:'andres-sheet.png'}};
const sprites={};Object.entries(roster).forEach(([id,p])=>{const im=new Image();im.src=p.sprite;sprites[id]=im;});
let selected='franco',player={...roster.franco},customSaved=false,customPlayer=null,customNumber=10,skin='#f0c5a3',hair='#211a18';
let chosenLevel=1,round=0,roundGoals=0,shotDone=false,direction='center',shot=null,raf=0,lastFrame=0,idleTime=0;
const canvas=$('pitch'),ctx=canvas.getContext('2d'),W=1200,H=680;
function show(id){['home','select','game','result'].forEach(s=>$(s).classList.toggle('hidden',s!==id));window.scrollTo({top:0,behavior:'smooth'});if(id==='home')updateProgress();}
function updateProgress(){const g=save.careerGoals,l=levelFor(g);$('homeGoals').textContent=g;$('homeLevel').textContent=l;$('selectLevel').textContent=l;$('gameCareer').textContent=g;}
function updateStadiumUI(){const st=stadiums[chosenLevel-1];$('pitchLabel').textContent=`NIVEL ${chosenLevel} · ${st.name}`;}
function updateCustomPreview(){const c=$('customPreview').getContext('2d');drawAvatar(c,skin,hair,customNumber,1);$('numberShown').textContent=customNumber;}
function drawAvatar(c,s,h,n,scale=1){c.clearRect(0,0,128,224);c.imageSmoothingEnabled=false;const r=(x,y,w,hg,col)=>{c.fillStyle=col;c.fillRect(x,y,w,hg);};r(37,8,54,54,h);r(42,13,44,45,s);r(39,9,50,18,h);r(39,17,8,24,h);r(81,17,8,24,h);r(52,34,6,5,'#211a18');r(72,34,6,5,'#211a18');r(58,47,14,4,'#7b4031');r(56,56,16,12,s);r(29,69,70,65,'#a20f2b');r(22,75,13,39,'#a20f2b');r(93,75,13,39,'#a20f2b');r(29,69,70,6,'#edbd4e');r(35,134,25,39,'#171719');r(68,134,25,39,'#171719');r(37,170,21,31,'#a91a32');r(70,170,21,31,'#a91a32');r(31,199,30,11,'#171719');r(68,199,30,11,'#171719');c.fillStyle='#fff0ce';c.font='bold 10px monospace';c.textAlign='center';c.fillText(String(n).slice(0,2),64,101);}
function selectPlayer(id){
  if(id!=='custom'&&!roster[id])return;
  selected=id;
  document.querySelectorAll('.player-card').forEach(b=>{
    const active=b.dataset.player===id;
    b.classList.toggle('selected',active);
    b.setAttribute('aria-pressed',active?'true':'false');
  });
  if(id==='custom'){
    if(customSaved&&customPlayer) player={...customPlayer};
    else player={name:'',number:customNumber,role:'Personalizado',sprite:null,skin,hair,custom:true};
    $('selectedDescription').textContent=customSaved
      ? `${player.name} · Personalizado · #${player.number}`
      : 'PERSONALIZADO · Completa los datos y pulsa GUARDAR PERSONALIZADO.';
    return;
  }
  player={...roster[id]};
  $('selectedDescription').textContent=`${player.name} · ${player.role} · #${player.number}`;
}
$('goSelect').addEventListener('click',()=>{updateProgress();show('select');});
$('brandHome').addEventListener('click',e=>{e.preventDefault();show('home');});
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.back)));

/* Selección robusta: delegación de eventos para ratón, toque y pulsación móvil. */
document.addEventListener('click',e=>{
  const card=e.target.closest('.player-card[data-player]');
  if(!card)return;
  e.preventDefault();
  e.stopPropagation();
  selectPlayer(card.dataset.player);
  if(card.dataset.player==='custom'){
    $('selectedDescription').textContent=customSaved
      ? `${player.name} · Personalizado · #${player.number}`
      : 'PERSONALIZADO · Completa los datos y pulsa GUARDAR PERSONALIZADO.';
    setTimeout(()=>$('customName').focus({preventScroll:true}),80);
  }
});

$('numberDown').onclick=()=>{customNumber=(customNumber+99)%100;updateCustomPreview();};$('numberUp').onclick=()=>{customNumber=(customNumber+1)%100;updateCustomPreview();};document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{skin=b.dataset.skin;document.querySelectorAll('[data-skin]').forEach(x=>x.classList.toggle('active',x===b));updateCustomPreview();});document.querySelectorAll('[data-hair]').forEach(b=>b.onclick=()=>{hair=b.dataset.hair;document.querySelectorAll('[data-hair]').forEach(x=>x.classList.toggle('active',x===b));updateCustomPreview();});
$('saveCustom').onclick=()=>{const name=$('customName').value.trim();if(!name){alert('Escribe el nombre de tu jugador.');return;}player={name:name.toUpperCase().slice(0,14),number:customNumber,role:'Personalizado',sprite:null,skin,hair,custom:true};customPlayer={...player};customSaved=true;selected='custom';document.querySelectorAll('.player-card').forEach(b=>b.classList.toggle('selected',b.dataset.player==='custom'));$('selectedDescription').textContent=`${player.name} · Personalizado · #${player.number}`;};
$('startGame').addEventListener('click',()=>{
  if(selected==='custom'&&!customSaved){
    $('selectedDescription').textContent='Primero completa el nombre y pulsa GUARDAR PERSONALIZADO.';
    $('customName').focus({preventScroll:true});
    return;
  }
  if(!player||!player.name){$('selectedDescription').textContent='Selecciona un jugador antes de continuar.';return;}
  round=0;roundGoals=0;shotDone=false;shot=null;direction='center';$('gamePlayer').textContent=`${player.name} #${player.number}`;$('roundGoals').textContent='0';$('shotCount').textContent='1 / 5';$('power').value=70;$('powerValue').textContent='70%';$('shotMessage').textContent='Elige dirección y potencia. ¡Vamos!';$('shoot').classList.remove('hidden');$('nextShot').classList.add('hidden');$('finishRound').classList.add('hidden');document.querySelectorAll('[data-dir]').forEach(b=>b.classList.toggle('active',b.dataset.dir==='center'));chosenLevel=levelFor(save.careerGoals);updateStadiumUI();updateProgress();show('game');startIdle();
});
$('quitGame').onclick=()=>{cancelAnimationFrame(raf);show('home');};$('power').oninput=()=>{$('powerValue').textContent=$('power').value+'%';};document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{if(shotDone)return;direction=b.dataset.dir;document.querySelectorAll('[data-dir]').forEach(x=>x.classList.toggle('active',x===b));});$('shoot').onclick=shoot;
$('nextShot').onclick=()=>{round++;shotDone=false;shot=null;$('shotCount').textContent=(round+1)+' / 5';$('shoot').classList.remove('hidden');$('nextShot').classList.add('hidden');$('shotMessage').textContent=`Penal ${round+1} de 5. ¡Concéntrate!`;startIdle();};$('finishRound').onclick=finish;$('playAgain').onclick=()=>{show('select');};$('resultHome').onclick=()=>show('home');
$('fullscreen').onclick=async()=>{const el=$('game');try{if(!document.fullscreenElement)await el.requestFullscreen();else await document.exitFullscreen();}catch(_){$('shotMessage').textContent='La pantalla completa no está disponible en este navegador.';}};
const lanes=['left','center','right'];
function outcomeFor(power,aim,keeper){if(power===100&&Math.random()<.45)return Math.random()<.52?'post':'wide';const accuracy=power>=90?.94:power>=70?.88:power>=50?.79:.68; if(Math.random()>accuracy)return Math.random()<.48?'wide':'post';if(keeper===aim){const saveChance=power>=90?.68:power>=70?.78:power>=50?.86:.92;return Math.random()<saveChance?'saved':'goal';}const weakChance=power<50?(50-power)*.006:0;return Math.random()<weakChance?'wide':'goal';}
function shoot(){if(shotDone)return;shotDone=true;const power=Number($('power').value),keeper=lanes[Math.floor(Math.random()*3)],outcome=outcomeFor(power,direction,keeper),scored=outcome==='goal';shot={power,aim:direction,keeper,outcome,start:performance.now(),duration:power>=90?820:power>=70?1020:power>=50?1250:1450};if(scored){roundGoals++;save.careerGoals++;save.unlockedLevel=levelFor(save.careerGoals);saveData();updateProgress();} $('roundGoals').textContent=roundGoals;$('shoot').classList.add('hidden');$('nextShot').classList.add('hidden');$('finishRound').classList.add('hidden');$('shotCount').textContent=`${round+1} / 5`;const msgs={goal:'¡GOOOOOOL! ¡A LA RED!',saved:'¡ATAJADÓN! EL ARQUERO LLEGÓ.',post:'¡AL POSTE! ¡QUÉ DISPARO!',wide:'¡AFUERA! SE FUE POR POCO.'};$('shotMessage').textContent=msgs[outcome];if(scored){$('goalFlash').classList.remove('active');void $('goalFlash').offsetWidth;$('goalFlash').classList.add('active');}animateShot();}
function finish(){cancelAnimationFrame(raf);const newLevel=levelFor(save.careerGoals),previousLevel=levelFor(Math.max(0,save.careerGoals-roundGoals));$('finalGoals').textContent=roundGoals;$('finalCareer').textContent=save.careerGoals;$('resultDetail').textContent=`${player.name}: marcaste ${roundGoals} de 5 penales en esta tanda.`;const next=thresholds.findIndex((t,i)=>i>0&&save.careerGoals<t);const target=next===-1?null:thresholds[next];$('remaining').textContent=target?`FALTAN ${target-save.careerGoals} GOLES PARA EL NIVEL ${next+1}`:'¡HAS ALCANZADO EL NIVEL MÁXIMO!';const unlocked=newLevel>previousLevel;$('unlockNotice').classList.toggle('hidden',!unlocked);if(unlocked){$('unlockName').textContent=stadiums[newLevel-1].name;$('unlockText').textContent=stadiums[newLevel-1].desc;}show('result');}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}function line(x1,y1,x2,y2,c='#fff',w=3){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function drawStands(level,time){const colors=level===5?['#171c36','#34436b','#9c2942']:level===4?['#17243c','#334e6b','#b9b8b2']:['#30343a','#59616a','#8a7c68'];rect(0,0,W,210,colors[0]);for(let y=20;y<190;y+=25){for(let x=0;x<W;x+=22){const blink=Math.sin(time*.004+x*.04+y)*.5+.5;rect(x,y,13,9,blink>.72?'#f5c85c':colors[(Math.floor(x/22)+Math.floor(y/25))%2+1]);}}if(level>=3){for(let x=90;x<W;x+=260){rect(x,10,10,58,'#d5c79b');rect(x-30,6,70,7,'#fff1b5');}}}
function drawScene(time){const lvl=chosenLevel;ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=false;
 if(lvl===1){rect(0,0,W,H,'#66615d');for(let y=210;y<H;y+=46)for(let x=0;x<W;x+=58)rect(x,y,54,42,((x/58+y/46)%2)?'#77716c':'#625d59');rect(0,0,W,205,'#263039');for(let x=0;x<W;x+=28)line(x,0,x,205,'#899196',2);for(let y=0;y<205;y+=25)line(0,y,W,y,'#899196',2);for(let i=0;i<8;i++)rect(i*165+15,145,100,22,['#8d2b2b','#b18a52','#2d6570'][i%3]);}
 else if(lvl===2){drawStands(2,time);rect(0,205,W,H-205,'#327c42');for(let y=210;y<H;y+=62)rect(0,y,W,30,'#3a8749');}
 else{drawStands(lvl,time);rect(0,205,W,H-205,lvl===5?'#27713c':'#2f7c43');for(let y=210;y<H;y+=60)rect(0,y,W,30,'#36884a');}
 // perspective field markings
 ctx.strokeStyle='#e9efdf';ctx.lineWidth=4;ctx.strokeRect(65,205,1070,450);ctx.beginPath();ctx.arc(600,600,180,Math.PI,0);ctx.stroke();ctx.strokeRect(300,205,600,190);ctx.strokeRect(410,205,380,95);
 // stadium-specific scoreboard details
 if(lvl>=3){rect(20,18,220,44,'#111722cc');ctx.fillStyle='#fff';ctx.font='bold 19px Arial';ctx.fillText(lvl===4?'ESTADIO NACIONAL':lvl===5?'TEA UNITED · EUROPA':'TEA UNITED · PRO',34,47);}
 // goal and net
 const gx=350,gy=145,gw=500,gh=175;rect(gx,gy,gw,gh,'#ffffff0a');ctx.strokeStyle='#f2eee2';ctx.lineWidth=12;ctx.strokeRect(gx,gy,gw,gh);ctx.strokeStyle='#e9e5db88';ctx.lineWidth=2;for(let x=gx+20;x<gx+gw;x+=25)line(x,gy,x,gy+gh,'#e9e5db66',1.5);for(let y=gy+15;y<gy+gh;y+=22)line(gx,y,gx+gw,y,'#e9e5db66',1.5);
 // soft lights for high levels
 if(lvl>=3){for(let x=60;x<W;x+=180){ctx.globalAlpha=.2+Math.sin(time*.003+x)*.05;rect(x,100,75,7,'#fff2b1');}ctx.globalAlpha=1;}
}
function drawSprite(id,x,feetY,w,h,flip=false,time=0){const im=sprites[id];if(im&&im.complete&&im.naturalWidth){const frame=Math.floor(time/180)%3;ctx.save();if(flip){ctx.translate(x,0);ctx.scale(-1,1);ctx.translate(-x,0);}ctx.drawImage(im,frame*32,0,32,48,x-w/2,feetY-h,w,h);ctx.restore();}else drawFallback(x,feetY,w,h);}
function drawFallback(x,y,w,h){ctx.fillStyle='#a51a32';ctx.fillRect(x-w*.28,y-h*.65,w*.56,h*.38);ctx.fillStyle='#d89b70';ctx.fillRect(x-w*.18,y-h*.9,w*.36,h*.22);ctx.fillStyle='#171719';ctx.fillRect(x-w*.25,y-h*.28,w*.2,h*.28);ctx.fillRect(x+w*.05,y-h*.28,w*.2,h*.28);}
function drawPlayer(time,phase=0){const x=600+(phase>0?Math.sin(phase*Math.PI*2)*25:Math.sin(time*.004)*2),feet=640-(phase>0?Math.sin(Math.min(1,phase)*Math.PI)*32:Math.sin(time*.006)*2);if(player.sprite&&sprites[selected])drawSprite(selected,x,feet,phase?155:145,phase?250:238,false,time);else if(player.custom){ctx.imageSmoothingEnabled=false;ctx.drawImage($('customPreview'),x-72,feet-252,144,252);}else{ctx.save();ctx.translate(x,feet);drawFallback(0,0,150,240);ctx.fillStyle='#fff';ctx.font='bold 30px monospace';ctx.textAlign='center';ctx.fillText(String(player.number),0,-120);ctx.restore();}}
function drawKeeper(time,phase=0){let x=600,y=355,rot=0;if(shot&&phase>0){const t=Math.max(0,Math.min(1,(phase-.18)/.65));const target=shot.keeper==='left'?390:shot.keeper==='right'?810:600;x=600+(target-600)*t;y=355-Math.sin(t*Math.PI)*55;rot=(target-600)/210*Math.min(1,t)*.65;}else{x+=Math.sin(time*.003)*4;}ctx.save();ctx.translate(x,y);ctx.rotate(rot);rect(-36,-92,72,90,'#e8e5dc');rect(-29,-85,58,20,'#cfc9bb');rect(-43,-80,16,62,'#e8e5dc');rect(27,-80,16,62,'#e8e5dc');rect(-48,-24,20,18,'#d8a06d');rect(28,-24,20,18,'#d8a06d');rect(-28,-2,23,55,'#17191d');rect(5,-2,23,55,'#17191d');rect(-35,-120,70,34,'#d59a72');rect(-37,-127,74,20,'#211a18');ctx.restore();}
function drawBall(x,y,r,spin=0){ctx.save();ctx.translate(x,y);ctx.rotate(spin);ctx.fillStyle='#f7f4eb';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#242424';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#222';for(let a=0;a<5;a++){const ang=a*Math.PI*2/5;ctx.beginPath();ctx.arc(Math.cos(ang)*r*.48,Math.sin(ang)*r*.48,r*.22,0,Math.PI*2);ctx.fill();}ctx.restore();}
function render(time){drawScene(time);let p=0;if(shot){p=Math.min(1,(time-shot.start)/shot.duration);const kick=Math.min(1,p*2.7);drawPlayer(time,kick);drawKeeper(time,p);const laneX=shot.aim==='left'?435:shot.aim==='right'?765:600;const destY=shot.outcome==='wide'?110:shot.outcome==='post'?170:235;const travel=Math.max(0,Math.min(1,(p-.12)/.72));let bx=600+(laneX-600)*travel,by=565+(destY-565)*travel;let br=22-travel*12;if(shot.outcome==='saved'&&p>.78){bx=shot.keeper==='left'?460:shot.keeper==='right'?740:600;by=245+(p-.78)*110;}if(shot.outcome==='post'&&p>.78){bx=laneX+(shot.aim==='left'?-1:1)*(p-.78)*210;by=destY+(p-.78)*130;}if(shot.outcome==='wide'&&p>.72){bx+= (shot.aim==='left'?-1:1)*(p-.72)*180;by-= (p-.72)*120;}ctx.globalAlpha=.35;for(let i=4;i>=1;i--)drawBall(bx+(600-bx)*i*.045,by+(565-by)*i*.045,Math.max(3,br-i*3),p*12);ctx.globalAlpha=1;drawBall(bx,by,br,p*18);
 if(p>=.94){ctx.textAlign='center';ctx.font='italic 1000 48px Arial';ctx.fillStyle=shot.outcome==='goal'?'#ffdf72':'#fff';ctx.shadowColor='#000';ctx.shadowBlur=12;ctx.fillText(({goal:'¡GOOOOL!',saved:'¡ATAJADO!',post:'¡AL POSTE!',wide:'¡AFUERA!'})[shot.outcome],600,440);ctx.shadowBlur=0;}}
 else{drawKeeper(time,0);drawPlayer(time,0);drawBall(600,565,22, time*.001);}
}
function startIdle(){cancelAnimationFrame(raf);const loop=t=>{if($('game').classList.contains('hidden'))return;if(!shot)render(t);raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);}
function animateShot(){cancelAnimationFrame(raf);const loop=t=>{if(!shot)return;render(t);if(t-shot.start<shot.duration)raf=requestAnimationFrame(loop);else{render(shot.start+shot.duration);if(round>=4)$('finishRound').classList.remove('hidden');else $('nextShot').classList.remove('hidden');}};raf=requestAnimationFrame(loop);}
function finishAndCheck(){finish();}
function finish(){cancelAnimationFrame(raf);const oldLevel=levelFor(save.careerGoals-roundGoals),newLevel=levelFor(save.careerGoals);$('finalGoals').textContent=roundGoals;$('finalCareer').textContent=save.careerGoals;$('resultDetail').textContent=`${player.name}: marcaste ${roundGoals} de 5 penales en esta tanda.`;const nextIndex=thresholds.findIndex((n,i)=>i>0&&save.careerGoals<n);$('remaining').textContent=nextIndex<0?'¡HAS ALCANZADO EL NIVEL MÁXIMO!':`FALTAN ${thresholds[nextIndex]-save.careerGoals} GOLES PARA EL NIVEL ${nextIndex+1}`;const unlocked=newLevel>oldLevel;$('unlockNotice').classList.toggle('hidden',!unlocked);if(unlocked){$('unlockName').textContent=stadiums[newLevel-1].name;$('unlockText').textContent=stadiums[newLevel-1].desc;}show('result');}
function resetToHome(){cancelAnimationFrame(raf);shot=null;show('home');}
$('quitGame').onclick=resetToHome;
function boot(){updateProgress();updateCustomPreview();render(0);show('home');}
boot();
})();
