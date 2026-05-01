// program.js — 16-week Weightlifting Program with Weekly Exercise Rotation
const ATHLETE={name:"Iván",weight:70,height:170,age:32,
  prs:{snatch:78,cleanJerk:90,backSquat:138,frontSquat:130,ohs:100,snatchBlocks:83,clean:100,jerk:93,deadlift:151,pushPress:74}};
function getPR(k){return ATHLETE.prs[k]||0;}
function calcKg(k,p){return Math.round(getPR(k)*p/100);}
const PHASES=[
  {name:"Readaptación",weeks:[1,4],color:"phase-1",desc:"Reconstruir tolerancia, posiciones, reducir fatiga"},
  {name:"Acumulación",weeks:[5,8],color:"phase-2",desc:"Volumen alto, consistencia técnica"},
  {name:"Intensificación",weeks:[9,12],color:"phase-3",desc:"Subir intensidad, preparar SNC"},
  {name:"Realización",weeks:[13,16],color:"phase-4",desc:"Tocar y superar PRs"}];
function getPhase(w){for(let i=0;i<PHASES.length;i++){if(w>=PHASES[i].weeks[0]&&w<=PHASES[i].weeks[1])return{idx:i,...PHASES[i]};}return{idx:0,...PHASES[0]};}
function isDeload(w){return w%4===0;}
function weekInPhase(w){return((w-1)%4)+1;}

// Intensity per week (1-16)
const WL_PCT=[65,70,75,60, 73,77,82,68, 82,86,90,78, 88,93,97,82];
const SQ_PCT=[68,72,77,63, 77,81,85,72, 83,87,92,78, 90,94,98,83];
const PL_PCT=[80,83,87,73, 88,92,95,80, 92,95,100,83, 95,100,105,86];
const LT_PCT=[40,43,47,33, 45,48,52,38, 50,52,55,40, 50,52,55,40];
// Sets x Reps per week for WL, Squats
const WL_SR=[[5,3],[4,4],[5,2],[3,3],[5,3],[4,"2+1"],[6,2],[3,3],[5,2],[6,1],[4,2],[3,2],[6,1],[5,1],[8,1],[3,2]];
const SQ_SR=[[4,5],[4,4],[4,3],[3,4],[5,3],[4,4],[5,3],[3,4],[4,2],[5,2],[4,1],[3,3],[4,1],[5,1],[3,1],[3,3]];

// === EXERCISE POOLS (rotated by week) ===
const SN_POOL=["Hang Snatch (arriba rodilla)","Power Snatch","Snatch con pausa en rodilla","Muscle Snatch",
  "Snatch desde bloques","Snatch completo","Hang Snatch (debajo rodilla)","Power Snatch + OHS",
  "Snatch (builds)","Snatch desde bloques pesado","Snatch + Hang Snatch","Snatch desde hip",
  "Snatch (singles)","Snatch (openers)","Snatch max test","Snatch técnico ligero"];
const SN2_POOL=["Snatch Pull","Snatch Balance","Snatch High Pull","Tall Snatch",
  "Snatch Pull + Snatch","Power Snatch + OHS","Snatch desde hip","Snatch Pull ligero",
  "Snatch DL + Snatch","No-feet Snatch","Snatch Pull pesado","Hang Snatch ligero",
  "Power Snatch + Snatch","Snatch + OHS","Snatch Pull","Snatch Balance ligero"];
const CL_POOL=["Hang Clean (arriba rodilla)","Power Clean","Clean con pausa rodilla","Muscle Clean",
  "Clean desde bloques","Clean + FS + Jerk","Hang Clean (debajo rodilla)","Power Clean + FS",
  "Clean (builds)","Clean desde bloques pesado","Clean + Hang Clean","Clean desde hip",
  "Clean (singles)","Clean (openers)","Clean max test","Clean técnico ligero"];
const JK_POOL=["Push Jerk","Jerk Recovery","Jerk Dip + Jerk","Jerk Balance",
  "Jerk desde bloques","Pause Jerk (2s dip)","Power Jerk","Jerk Recovery",
  "Jerk desde bloques pesado","Squat Jerk","Push Jerk pesado","Jerk Recovery ligero",
  "Jerk (singles)","Jerk desde bloques max","Power Jerk + Squat Jerk","Jerk Balance ligero"];
const BSQ_POOL=["Back Squat (pausa 3s)","Back Squat tempo 3-1-X","Back Squat (pausa 2s)","Back Squat ligero",
  "Back Squat","Back Squat + pausa","Pin Squat","Back Squat ligero",
  "Back Squat pesado","Back Squat pausa","Back Squat (dobles)","Back Squat light",
  "Back Squat heavy singles","Back Squat (singles)","Back Squat test","Back Squat ligero"];
const FSQ_POOL=["Front Squat (pausa 2s)","Front Squat tempo","Front Squat","Front Squat ligero",
  "Front Squat","Front Squat + pausa","Front Squat pesado","Front Squat ligero",
  "Front Squat (dobles)","Front Squat heavy","Front Squat pausa","Front Squat light",
  "Front Squat singles","Front Squat heavy","Front Squat test","Front Squat ligero"];

// Accessory pools by muscle group (8 options each, rotated by week)
const ACC_UPPER_PUSH=["Press estricto c/mancuernas 3x10","Push Press 3x6","Z-Press mancuernas 3x8","KB Press 3x8",
  "Press banca inclinado 3x8","Landmine Press 3x10","Arnold Press 3x10","Press estricto barra 3x6"];
const ACC_UPPER_PULL=["Pull-ups lastradas 4x6","Chin-ups 4x8","Pull-ups estrictas 4x6","Dominadas lastradas 4x4",
  "Lat Pulldown 3x10","Ring Rows 3x12","Muscle-ups (intento) 5x2","Pull-ups 3xMax"];
const ACC_SHOULDERS=["Face Pulls banda 3x15","Elevaciones laterales 3x15","Band Pull-aparts 3x20","Face Pulls polea 3x12",
  "Cuban Rotation 3x10","Y-T-W Raises 3x8c/u","Rotación ext. banda 3x15/lado","Shoulder Dislocates 3x15"];
const ACC_BACK=["Pendlay Row 3x8","Barbell Row 4x6","Seal Row 3x10","DB Row 3x10/lado",
  "Chest-supported Row 3x10","Meadows Row 3x8/lado","T-Bar Row 3x8","Kroc Row 3x12/lado"];
const ACC_POSTERIOR=["RDL 3x8","Good Morning 3x8","Hip Thrust 3x10","Back Extension 3x12",
  "GHD Hip Extension 3x12","Reverse Hyper 3x12","RDL mancuernas 3x10","Good Morning sentado 3x10"];
const ACC_LEGS=["Bulgarian Split Squat 3x8/lado","Walking Lunges 3x10/lado","Step Ups 3x8/lado","Leg Press 3x10",
  "Pistol Squat asistido 3x6/lado","Leg Curl 3x12","Nordic Curl 3x5","Zancada reversa 3x8/lado"];
const ACC_CORE=["Ab Wheel Rollout 3x10","Hanging Leg Raises 3x12","GHD Sit-ups 3x15","Dragon Flag 3x5",
  "Hollow Hold 3x30s","Pallof Press 3x12/lado","Dead Bug 3x10/lado","L-Sit Hold 3x20s"];
const ACC_CORE2=["Side Plank 3x30s/lado","Plancha con peso 3x45s","Suitcase Carry 3x30m","Turkish Get-Up 3x3/lado",
  "Farmer Walk 3x30m","Pallof Press 3x12/lado","Russian Twist 3x20","Landmine Rotation 3x10/lado"];
const ACC_REHAB=["Rotación ext. banda 3x15/lado","Face Pulls ligeros 3x20","Cuban Rotation 3x10","Banded Dislocates 3x15",
  "Y-T-W Raises 3x8c/u","Prone IYT 3x10","Powell Raises 3x12","Scap Push-ups 3x15"];
const ACC_BICEPS=["Barbell Curl 3x12","Hammer Curl 3x12","EZ Bar Curl 3x10","Curl con banda 3x15",
  "Incline DB Curl 3x10","Zottman Curl 3x10","Concentration Curl 3x10","Preacher Curl 3x10"];

function pick(pool,week){return pool[(week-1)%pool.length];}
function parseAcc(str){const m=str.match(/^(.+?)\s(\d+)x(.+)$/);if(!m)return{name:str,sets:3,reps:10};return{name:m[1].trim(),sets:+m[2],reps:isNaN(m[3])?m[3]:+m[3]};}
function accFromPool(pool,week,notes){const p=parseAcc(pick(pool,week));return{name:p.name,sets:p.sets,reps:p.reps,prKey:null,pct:0,kg:0,rest:"1:30",notes:notes||"Control total",isAccessory:true};}
function ex(name,sets,reps,prKey,pct,rest,notes){return{name,sets,reps,prKey,pct,kg:prKey?calcKg(prKey,pct):0,rest:rest||"2:00",notes:notes||""};}

function defaultFeedback(focus){return[
  {q:"¿Cómo sentiste las posiciones de "+focus+"?",type:"rating",id:"positions"},
  {q:"¿Dolor o molestia en hombros? (0=nada, 10=mucho)",type:"rating",id:"shoulder_pain"},
  {q:"¿El peso se sintió pesado/justo/ligero?",type:"select",options:["Muy ligero","Ligero","Justo","Pesado","Muy pesado"],id:"weight_feel"},
  {q:"Calidad del sueño anoche",type:"rating",id:"sleep"},
  {q:"Nivel de energía general",type:"rating",id:"energy"},
  {q:"Notas de la sesión",type:"text",id:"notes"}];}

const DAY_NAMES=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];

function generateDay(week,dayIdx){
  if(dayIdx===6)return{dayName:"Domingo",type:"rest",focus:"Descanso Total",blocks:[],feedback:[]};
  const w=week,i=w-1;
  const wlP=WL_PCT[i],sqP=SQ_PCT[i],plP=PL_PCT[i],ltP=LT_PCT[i];
  const wlSR=WL_SR[i],sqSR=SQ_SR[i];
  const ws=wlSR[0],wr=wlSR[1],ss=sqSR[0],sr=sqSR[1];
  if(dayIdx===0)return genMon(w,ws,wr,ss,sr,wlP,sqP,plP);
  if(dayIdx===1)return genTue(w,ws,wr,ss,sr,wlP,sqP,plP);
  if(dayIdx===2)return genWed(w,ltP);
  if(dayIdx===3)return genThu(w,ws,wr,ss,sr,wlP,sqP,plP);
  if(dayIdx===4)return genFri(w,ws,wr,ss,sr,wlP,sqP,plP);
  if(dayIdx===5)return genSat(w,Math.max(ws-1,3),wr,wlP,ltP);
}

function genMon(w,ws,wr,ss,sr,wlP,sqP,plP){
  return{dayName:"Lunes",type:"training",focus:"Snatch + Back Squat + Tren Superior",
    blocks:[
      {name:"Levantamientos Olímpicos",exercises:[
        ex(pick(SN_POOL,w),ws,wr,"snatch",wlP,"2:00","Extensión completa, posición sólida"),
        ex(pick(SN2_POOL,w),Math.max(ws-1,3),wr,"snatch",wlP-5,"2:30","Complemento técnico de snatch")]},
      {name:"Fuerza",exercises:[
        ex(pick(BSQ_POOL,w),ss,sr,"backSquat",sqP,"3:00","Bajar controlado, subir explosivo")]},
      {name:"Accesorios — Tren Superior",exercises:[
        accFromPool(ACC_UPPER_PUSH,w,"Fuerza overhead"),
        accFromPool(ACC_SHOULDERS,w,"Salud de hombros"),
        accFromPool(ACC_CORE,w,"Estabilidad de core")]}],
    feedback:defaultFeedback("snatch")};}

function genTue(w,ws,wr,ss,sr,wlP,sqP,plP){
  return{dayName:"Martes",type:"training",focus:"Clean & Jerk + Front Squat + Espalda",
    blocks:[
      {name:"Levantamientos Olímpicos",exercises:[
        ex(pick(CL_POOL,w),ws,wr,"clean",wlP,"2:00","Recepción sólida, torso vertical"),
        ex(pick(JK_POOL,w),Math.max(ws-1,3),Math.max(wr,1),"jerk",wlP-5,"2:30","Timing Power/Squat Jerk")]},
      {name:"Fuerza",exercises:[
        ex(pick(FSQ_POOL,w),ss,sr,"frontSquat",sqP-2,"3:00","Torso vertical, core activado")]},
      {name:"Accesorios — Espalda",exercises:[
        accFromPool(ACC_BACK,w,"Fuerza de jalón"),
        accFromPool(ACC_POSTERIOR,w,"Cadena posterior"),
        accFromPool(ACC_BICEPS,w,"Salud de codos")]}],
    feedback:defaultFeedback("clean & jerk")};}

function genWed(w,ltP){
  const techSn=["Muscle Snatch","Tall Snatch","Snatch desde cadera","Snatch Balance ligero",
    "No-feet Snatch","Snatch con pausa overhead","Power Snatch ligero","Hang Snatch ligero",
    "Snatch desde hip","Muscle Snatch + Snatch","Tall Snatch","Snatch Balance",
    "Snatch desde cadera","No-feet Power Snatch","Muscle Snatch","Hang Snatch ligero"];
  const techJk=["Jerk Recovery","Jerk Dip + Jerk","Jerk Balance","Behind Neck Push Jerk",
    "Jerk Recovery","Push Jerk ligero","Jerk Balance","Jerk Dip + Hold",
    "Jerk Recovery","Jerk Balance","Behind Neck Jerk ligero","Push Jerk ligero",
    "Jerk Recovery","Jerk Balance","Behind Neck Jerk","Jerk Recovery ligero"];
  return{dayName:"Miércoles",type:"recovery",focus:"Descarga Activa — Técnica + Core",
    blocks:[
      {name:"Técnica Ligera",exercises:[
        ex(techSn[(w-1)%16],5,3,"snatch",ltP,"1:30","MUY ligero. Solo posiciones"),
        ex(techJk[(w-1)%16],5,3,"jerk",Math.max(ltP-5,30),"1:30","Timing, no empujar peso")]},
      {name:"Core y Rehabilitación",exercises:[
        accFromPool(ACC_CORE,w+4,"Core profundo"),
        accFromPool(ACC_CORE2,w,"Estabilidad"),
        accFromPool(ACC_REHAB,w,"Rehab hombros — NO SALTAR")]}],
    feedback:defaultFeedback("recuperación")};}

function genThu(w,ws,wr,ss,sr,wlP,sqP,plP){
  // Thursday uses offset pools for different exercises than Monday
  const snVar=["Power Snatch","Snatch desde bloques","Snatch (builds)","Snatch desde hip",
    "Hang Snatch (debajo rodilla)","Snatch desde bloques","Snatch + Hang Snatch","Power Snatch ligero",
    "Snatch desde bloques pesado","Hang Snatch + Snatch","Snatch (builds pesado)","Snatch técnico",
    "Snatch desde bloques (singles)","Power Snatch + Snatch","Snatch desde bloques max","Snatch ligero"];
  const thu2=["Clean Pull","Jerk Recovery","Clean DL + Clean","Snatch Pull",
    "Jerk Recovery","Clean Pull pesado","Jerk desde bloques","Clean Pull ligero",
    "Snatch Pull pesado","Jerk Recovery pesado","Clean Pull heavy","Jerk Recovery",
    "Jerk desde bloques heavy","Jerk Recovery","Clean Pull max","Jerk Recovery ligero"];
  return{dayName:"Jueves",type:"training",focus:"Variantes Snatch + Pulls + Pierna",
    blocks:[
      {name:"Levantamientos Olímpicos",exercises:[
        ex(snVar[(w-1)%16],ws,wr,"snatch",wlP-2,"2:00","Velocidad bajo la barra"),
        ex(thu2[(w-1)%16],Math.max(ws-1,3),Math.max(wr,2),thu2[(w-1)%16].includes("Jerk")?"jerk":"clean",plP,"2:30","Fuerza posicional")]},
      {name:"Fuerza",exercises:[
        ex(pick(BSQ_POOL,w+8),ss,sr,"backSquat",sqP+2,"3:00","Profundidad completa")]},
      {name:"Accesorios — Pierna",exercises:[
        accFromPool(ACC_LEGS,w,"Fuerza unilateral"),
        accFromPool(ACC_POSTERIOR,w+4,"Cadena posterior"),
        accFromPool(ACC_LEGS,w+4,"Complemento de pierna")]}],
    feedback:defaultFeedback("variantes")};}

function genFri(w,ws,wr,ss,sr,wlP,sqP,plP){
  const cjVar=["Clean & Jerk","Clean & Jerk","Clean & Jerk desde bloques","Clean & Jerk pesado",
    "Clean + FS + Jerk","Clean & Jerk","C&J desde bloques","Clean & Jerk ligero",
    "Clean & Jerk (builds)","C&J desde bloques pesado","Clean & Jerk heavy","C&J ligero",
    "Clean & Jerk (singles)","C&J (openers)","C&J max test","C&J técnico"];
  const jkVar=["Behind Neck Push Jerk","Pause Jerk (2s)","Power Jerk + Squat Jerk","Jerk Recovery",
    "Jerk desde bloques","Squat Jerk","Push Jerk pesado","Jerk Recovery ligero",
    "Jerk desde bloques pesado","Pause Jerk","Power Jerk heavy","Jerk Balance",
    "Jerk (singles)","Jerk desde bloques max","Jerk max test","Jerk Recovery"];
  return{dayName:"Viernes",type:"training",focus:"Clean & Jerk + Jerk Específico + Upper Pull",
    blocks:[
      {name:"Levantamientos Olímpicos",exercises:[
        ex(cjVar[(w-1)%16],ws,wr<=1?"1+1":wr,"cleanJerk",wlP,"2:30","Full lift, timing del jerk"),
        ex(jkVar[(w-1)%16],Math.max(ws-1,3),Math.max(wr,1),"jerk",wlP-8,"2:30","Agresivo en el push under")]},
      {name:"Fuerza",exercises:[
        ex(pick(FSQ_POOL,w+8),ss,sr,"frontSquat",sqP,"3:00","Rebote del fondo")]},
      {name:"Accesorios — Tren Superior Jalón",exercises:[
        accFromPool(ACC_UPPER_PULL,w,"Fuerza de jalón vertical"),
        accFromPool(ACC_BACK,w+4,"Espalda"),
        accFromPool(ACC_BICEPS,w+4,"Salud de codos")]}],
    feedback:defaultFeedback("clean & jerk")};}

function genSat(w,ws,wr,wlP,ltP){
  const satWL1=["Snatch + OHS","Snatch desde bloques + OHS","Snatch Complex (Pull+Hang+Full)","Snatch + OHS ligero",
    "Snatch desde bloques","Snatch + Hang Snatch + OHS","Power Snatch + OHS","Snatch Balance + OHS",
    "Snatch + OHS pesado","Snatch desde bloques + OHS","Snatch Complex pesado","Snatch + OHS ligero",
    "Snatch (openers)","Snatch + OHS","Snatch test","Snatch técnico"];
  const satWL2=["Jerk Recovery","OHS","Jerk Recovery","Snatch Balance ligero",
    "Jerk Recovery","OHS pesado","Jerk Recovery","OHS ligero",
    "Jerk Recovery pesado","OHS heavy","Jerk Recovery","Snatch Balance",
    "Jerk Recovery","OHS","Jerk Recovery","Jerk Balance ligero"];
  return{dayName:"Sábado",type:"training",focus:"Complejos + Overhead + Core/Rehab",
    blocks:[
      {name:"Levantamientos Olímpicos",exercises:[
        ex(satWL1[(w-1)%16],ws,w<=4?"1+2":"1+1","snatch",wlP-8,"2:00","Fluidez y velocidad"),
        ex(satWL2[(w-1)%16],4,3,satWL2[(w-1)%16].includes("Jerk")?"jerk":"ohs",ltP+15,"2:00","Estabilidad overhead")]},
      {name:"Core + Rehabilitación Hombros",exercises:[
        accFromPool(ACC_CORE,w+2,"Core anterior"),
        accFromPool(ACC_CORE2,w+2,"Estabilidad lateral"),
        accFromPool(ACC_REHAB,w+4,"Rehab hombros — OBLIGATORIO")]}],
    feedback:defaultFeedback("overhead")};}

function generateWeek(w){const days=[];for(let d=0;d<7;d++)days.push(generateDay(w,d));return days;}
function generateProgram(){const weeks=[];for(let w=1;w<=16;w++)weeks.push(generateWeek(w));return weeks;}
window.WLProgram={ATHLETE,PHASES,getPhase,isDeload,weekInPhase,generateDay,generateWeek,generateProgram,calcKg,getPR};
