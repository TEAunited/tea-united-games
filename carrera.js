(()=>{'use strict';
const $=id=>document.getElementById(id);
const KEY='teaCarreraMejor_v1',SEASONS=8;
const roster={franco:{n:'FRANCO',fw:1},felipe:{n:'FELIPE',fw:1},miguel:{n:'MIGUEL',gk:1},lukas:{n:'LUKAS'},andres:{n:'ANDRÉS'}};
// Todo lo que ocurre en esta carrera es ficticio.
const events=[
 {t:'Llegan las vacaciones de verano. ¿Cómo las aprovechas?',o:[['Entrenas todos los días',2,0],['Juegas con amigos en la cancha del barrio',1,1],['Descansas y desconectas',0,0]]},
 {t:'El grupo de WhatsApp propone un partido amistoso el mismo día de tu cumpleaños.',o:[['Vas y juegas con todo',1,1],['Celebras y llegas tarde',-1,1],['Vas, pero solo a mirar',0,0]]},
 {t:'Un compañero te pide ayuda con un pase que no le sale.',o:[['Practican juntos una hora',1,1],['Le explicas rápido y sigues',0,0],['Dices que no tienes tiempo',0,-1]]},
 {t:'Llueve y la cancha queda hecha un barrial.',o:[['Juegas igual, con barro y todo',1,1],['Entrenas en el gimnasio del liceo',2,0],['Suspendes el entrenamiento',-1,0]]},
 {t:'Un rival te provoca durante el partido.',o:[['Respondes con un gol',2,1],['Lo ignoras y sigues jugando',1,0],['Discutes con él',-2,-1]]},
 {t:'El club prepara una sesión de fotos y entrevistas.',o:[['Participas con ganas',0,2],['Vas, pero poco tiempo',0,1],['Prefieres entrenar',1,0]]},
 {t:'Te lesionas levemente antes de un partido importante.',o:[['Descansas y esperas el alta',1,0],['Juegas con molestia',-2,1],['Haces solo ejercicios suaves',0,0]]},
 {t:'El equipo juega una final contra un rival duro.',o:[['Tomas la responsabilidad',2,2],['Juegas simple y en equipo',1,1],['Dejas que otros decidan',0,0]]}
];
let p,pid,season,st,queue,ev;
const rnd=n=>Math.floor(Math.random()*(n+1));
const show=id=>['pick','play','final'].forEach(s=>$(s).classList.toggle('hidden',s!==id));
let best=0;try{best=Number(localStorage.getItem(KEY))||0;}catch(_){}
function renderBest(){$('best').textContent=best?`Tu mejor carrera: ${best} goles y asistencias.`:'Cada decisión cambia tu historia.';}
function stats(){$('sGoals').textContent=st.g;$('sAss').textContent=st.a;$('sForm').textContent=st.form;$('sRep').textContent=st.rep;}
function start(id){pid=id;p=roster[id];season=0;st={g:0,a:0,form:0,rep:0,aw:[]};
 queue=events.slice().sort(()=>Math.random()-.5);
 $('goalsName').textContent=p.gk?'VALLAS INVICTAS':'GOLES';stats();show('play');next();}
function next(){season++;ev=queue.pop();
 $('seasonLabel').textContent=`${p.n} · TEMPORADA ${season} DE ${SEASONS}`;
 $('eventText').textContent=ev.t;$('eventBox').classList.remove('hidden');$('seasonBox').classList.add('hidden');
 const c=$('choices');c.innerHTML='';
 ev.o.forEach(o=>{const b=document.createElement('button');b.type='button';b.className='gold-btn';b.textContent=o[0];b.onclick=()=>choose(o);c.appendChild(b);});}
function choose(o){st.form+=o[1];st.rep+=o[2];
 const f=Math.max(0,st.form);let g,a;
 if(p.gk){g=Math.round(f/2)+rnd(5);a=rnd(2);}
 else{g=Math.round((f/2+rnd(6))*(p.fw?1:.5));a=Math.round((f/3+rnd(5))*(p.fw?.6:1));}
 st.g+=g;st.a+=a;const out=[`${p.gk?'Vallas invictas':'Goles'}: ${g}`,`Asistencias: ${a}`];
 if(!p.gk&&g>=10){st.aw.push(`Bota de Oro de la carrera (temporada ${season})`);out.push('★ Bota de Oro de la carrera');}
 if(a>=8){st.aw.push(`Mayor asistidor de la carrera (temporada ${season})`);out.push('★ Mayor asistidor de la carrera');}
 if(st.rep>=6&&g+a>=8){st.aw.push(`The Best de la carrera (temporada ${season})`);out.push('★ The Best de la carrera');}
 $('seasonResult').innerHTML=out.map(x=>`<li>${x}</li>`).join('');
 $('eventBox').classList.add('hidden');$('seasonBox').classList.remove('hidden');
 $('nextSeason').textContent=season>=SEASONS?'VER MI CARRERA ➜':'SIGUIENTE TEMPORADA ➜';stats();}
function finish(){const t=st.g+st.a;if(t>best){best=t;try{localStorage.setItem(KEY,String(best));}catch(_){}}
 $('finalTitle').textContent=t>=70?'¡Un ídolo del club!':t>=35?'Un referente del equipo':'Jugador de equipo';
 $('fGoalsName').textContent=p.gk?'VALLAS INVICTAS':'GOLES';
 $('fGoals').textContent=st.g;$('fAss').textContent=st.a;$('fAw').textContent=st.aw.length;$('fBest').textContent=best;
 $('awardList').innerHTML=st.aw.length?st.aw.map(x=>`<li>${x}</li>`).join(''):'<li>Sin premios esta vez. ¡Prueba otra carrera!</li>';show('final');}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>start(b.dataset.p));
$('nextSeason').onclick=()=>season>=SEASONS?finish():next();
$('again').onclick=()=>{renderBest();show('pick');};
renderBest();
})();
