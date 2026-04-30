// program.js — 16-week Weightlifting Program Generator
const ATHLETE = {
  name: "Iván", weight: 70, height: 170, age: 32,
  prs: { snatch:78, cleanJerk:90, backSquat:138, frontSquat:130, ohs:100, snatchBlocks:83, clean:100, jerk:93, deadlift:151, pushPress:74 }
};

function getPR(key){ return ATHLETE.prs[key]||0; }
function calcKg(key,pct){ return Math.round(getPR(key)*pct/100); }

const PHASES = [
  { name:"Readaptación", weeks:[1,4], color:"phase-1", desc:"Reconstruir tolerancia, posiciones, reducir fatiga hombros" },
  { name:"Acumulación", weeks:[5,8], color:"phase-2", desc:"Construir base de fuerza, consistencia técnica, volumen alto" },
  { name:"Intensificación", weeks:[9,12], color:"phase-3", desc:"Subir intensidad, reducir volumen, preparar SNC" },
  { name:"Realización", weeks:[13,16], color:"phase-4", desc:"Tocar y superar PRs, singles pesados" }
];

function getPhase(w){
  for(let i=0;i<PHASES.length;i++){ if(w>=PHASES[i].weeks[0]&&w<=PHASES[i].weeks[1]) return {idx:i,...PHASES[i]}; }
  return {idx:0,...PHASES[0]};
}
function isDeload(w){ return w%4===0; }
function weekInPhase(w){ return ((w-1)%4)+1; }

// Intensity progressions per phase [week1,week2,week3,deload] as % offsets
const INT={
  p1:{wl:[65,70,75,62], sq:[68,72,77,65], pull:[80,83,87,75], light:[40,43,47,35]},
  p2:{wl:[73,77,82,70], sq:[77,81,85,73], pull:[88,92,95,82], light:[45,48,52,40]},
  p3:{wl:[82,86,90,78], sq:[83,87,92,80], pull:[92,95,100,85], light:[50,52,55,42]},
  p4:{wl:[88,93,97,82], sq:[90,94,98,85], pull:[95,100,105,88], light:[50,52,55,42]}
};

function getInt(phase,type,weekIdx){
  const k='p'+(phase+1);
  return INT[k][type][weekIdx];
}

// Reps/sets per phase [sets,reps] for main lifts
const REPS={
  p1:{wl:[5,3],sq:[4,5],pull:[4,3],cx:[[4,1,1]]},
  p2:{wl:[5,2],sq:[5,3],pull:[4,3],cx:[[4,1,1]]},
  p3:{wl:[5,2],sq:[4,2],pull:[4,2],cx:[[5,1,1]]},
  p4:{wl:[6,1],sq:[4,1],pull:[3,2],cx:[[5,1,1]]}
};

function getReps(phase,type){
  const k='p'+(phase+1);
  const d=isDeload?REPS[k][type]:REPS[k][type];
  return d;
}

const DAYS_TEMPLATE = {
  0:{ // Phase index -> day templates generated dynamically
  }
};

const DAY_NAMES=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
const DAY_TYPES=["training","training","recovery","training","training","training","rest"];

function generateDay(week,dayIdx){
  const ph=getPhase(week);
  const wi=weekInPhase(week)-1; // 0-3
  const dl=isDeload(week);
  const pi=ph.idx;
  const wlP=getInt(pi,'wl',wi);
  const sqP=getInt(pi,'sq',wi);
  const plP=getInt(pi,'pull',wi);
  const ltP=getInt(pi,'light',wi);
  const sr=REPS['p'+(pi+1)];
  const wlS=sr.wl[0], wlR=sr.wl[1];
  const sqS=sr.sq[0], sqR=sr.sq[1];
  const plS=sr.pull[0], plR=sr.pull[1];

  if(dl){
    // Deload: reduce sets by 2
    var ds=Math.max(wlS-2,3), dsr=Math.max(sqS-2,3);
  }

  const s=dl?ds:wlS, r=wlR, ss=dl?dsr:sqS, sr2=sqR;

  if(dayIdx===6) return { dayName:"Domingo",type:"rest",focus:"Descanso Total",blocks:[],feedback:[] };

  if(dayIdx===2) return genRecovery(week,pi,ltP,dl);

  const templates=[
    ()=>genMonday(pi,wlP,sqP,plP,s,r,ss,sr2,plS,plR,dl),
    ()=>genTuesday(pi,wlP,sqP,s,r,ss,sr2,dl),
    null,
    ()=>genThursday(pi,wlP,sqP,plP,s,r,ss,sr2,plS,plR,dl),
    ()=>genFriday(pi,wlP,sqP,s,r,ss,sr2,dl),
    ()=>genSaturday(pi,wlP,ltP,s,r,dl)
  ];

  return templates[dayIdx]();
}

function ex(name,sets,reps,prKey,pct,rest,notes){
  return {name,sets,reps,prKey,pct,kg:prKey?calcKg(prKey,pct):0,rest:rest||"2:00",notes:notes||""};
}
function accEx(name,sets,reps,notes){
  return {name,sets,reps,prKey:null,pct:0,kg:0,rest:"1:30",notes:notes||"Peso moderado, control total",isAccessory:true};
}

function genMonday(pi,wlP,sqP,plP,s,r,ss,sr,ps,pr,dl){
  const wl1Names=["Hang Snatch (arriba rodilla)","Snatch desde bloques","Hang Snatch (debajo rodilla)","Snatch (singles)"];
  const wl2Names=["Snatch Pull","Snatch desde bloques (pesado)","Snatch Pull pesado","Power Snatch + Snatch"];
  const sqNames=["Back Squat (pausa 3s)","Back Squat","Pause Back Squat (2s)","Back Squat"];
  const acc1=[
    accEx("Press estricto c/mancuernas",3,10,"Hombros: control y estabilidad"),
    accEx("Push Press",3,6,"Fuerza overhead explosiva"),
    accEx("Z-Press con mancuernas",3,8,"Estabilidad de core + hombros"),
    accEx("Press banca inclinado",3,8,"Fuerza de empuje")
  ];
  const acc2=[
    accEx("Face Pulls con banda",3,15,"Salud de hombros, rotadores externos"),
    accEx("Elevaciones laterales",3,15,"Deltoides lateral, peso ligero"),
    accEx("Band Pull-aparts",3,20,"Activación de escápula"),
    accEx("Face Pulls con polea",3,12,"Retracción escapular")
  ];
  const acc3=[
    accEx("Turkish Get-Up",3,3,"3/lado. Estabilidad completa overhead"),
    accEx("Fondos en paralelas",3,10,"Control en la bajada"),
    accEx("Plancha con peso",3,"45s","Core bajo carga"),
    accEx("Hollow Hold",3,"30s","Tensión global de core")
  ];
  return {
    dayName:"Lunes", type:"training",
    focus:"Snatch + Back Squat + Tren Superior",
    blocks:[
      {name:"Levantamientos Olímpicos", exercises:[
        ex(wl1Names[pi],s,r,"snatch",wlP,"2:00","Enfocarse en extensión completa y posición"),
        ex(wl2Names[pi],Math.max(s-1,3),pi<2?r:Math.max(r,1),"snatch",pi===0||pi===2?plP:wlP-3,"2:30","Tirón agresivo, control en recepción")
      ]},
      {name:"Fuerza", exercises:[
        ex(sqNames[pi],ss,sr,"backSquat",sqP,"3:00","Bajar controlado, subir explosivo")
      ]},
      {name:"Accesorios — Tren Superior", exercises:[acc1[pi],acc2[pi],acc3[pi]]}
    ],
    feedback: defaultFeedback("snatch")
  };
}

function genTuesday(pi,wlP,sqP,s,r,ss,sr,dl){
  const wl1Names=["Hang Clean (arriba rodilla)","Clean + FS + Jerk","Clean desde bloques","Clean (singles pesados)"];
  const wl2Names=["Push Jerk","Jerk desde bloques","Pause Jerk (2s dip)","Jerk desde bloques"];
  const jP=[wlP-5,wlP,wlP-2,wlP+2];
  const acc1=[
    accEx("Pendlay Row",3,8,"Espalda: jalón explosivo desde piso"),
    accEx("Barbell Row",4,6,"Pesado, control excéntrico"),
    accEx("Seal Row / Chest-supported Row",3,10,"Aislamiento de espalda"),
    accEx("Pendlay Row",4,5,"Pesado")
  ];
  const acc2=[
    accEx("Peso muerto rumano (RDL)",3,8,"Cadena posterior, hamstrings"),
    accEx("Good Morning",3,8,"Fortalecimiento de espalda baja"),
    accEx("Hip Thrust",3,10,"Glúteos, extensión de cadera"),
    accEx("RDL con mancuernas",3,8,"Unilateral posterior")
  ];
  const acc3=[
    accEx("Band Pull-aparts",3,20,"Salud de hombros"),
    accEx("Reverse Hyper / Back Extension",3,12,"Cadena posterior"),
    accEx("Back Extension con peso",3,10,"Erector espinal"),
    accEx("Farmer Walk",3,"30m","Grip y estabilidad de core")
  ];
  return {
    dayName:"Martes", type:"training",
    focus:"Clean & Jerk + Front Squat + Espalda",
    blocks:[
      {name:"Levantamientos Olímpicos", exercises:[
        ex(wl1Names[pi],s,pi===1?"1+1+1":r,"clean",wlP,"2:00","Posición sólida de recepción"),
        ex(wl2Names[pi],Math.max(s-1,3),pi<2?Math.max(r,2):Math.max(r,1),"jerk",jP[pi],"2:30","Timing: dip-drive-push under. Enfoque Power/Squat Jerk")
      ]},
      {name:"Fuerza", exercises:[
        ex("Front Squat",ss,sr,"frontSquat",sqP-2,"3:00","Torso vertical, core activado")
      ]},
      {name:"Accesorios — Espalda / Posterior", exercises:[acc1[pi],acc2[pi],acc3[pi]]}
    ],
    feedback: defaultFeedback("clean & jerk")
  };
}

function genRecovery(week,pi,ltP,dl){
  const wl1=["Muscle Snatch",  "Tall Snatch","Snatch desde cadera","Muscle Snatch"];
  const wl2=["Jerk Recovery","Jerk Dip + Jerk","Jerk Recovery","Behind Neck Jerk (ligero)"];
  return {
    dayName:"Miércoles", type:"recovery",
    focus:"Descarga Activa — Técnica + Core",
    blocks:[
      {name:"Técnica Ligera", exercises:[
        ex(wl1[pi],5,3,"snatch",ltP,"1:30","MUY ligero. Solo posiciones y feeling"),
        ex(wl2[pi],5,3,"jerk",Math.max(ltP-5,30),"1:30","Timing del jerk, no empujar peso")
      ]},
      {name:"Core y Estabilidad", exercises:[
        accEx("Hollow Hold",3,"30s","Tensión global, NO arquear"),
        accEx("Pallof Press",3,"12/lado","Anti-rotación, core profundo"),
        accEx("Y-T-W Raises (prone)",3,"8 c/u","Rehabilitación y salud de hombros")
      ]}
    ],
    feedback: defaultFeedback("recuperación")
  };
}

function genThursday(pi,wlP,sqP,plP,s,r,ss,sr,ps,pr,dl){
  const wl1=["Power Snatch","Snatch desde bloques","Snatch (builds)","Snatch desde bloques"];
  const wl2=["Clean Pull","Jerk Recovery","Snatch Pull pesado","Jerk Recovery"];
  const wlP2=[wlP-3,wlP+2,wlP-2,wlP];
  const acc1=[
    accEx("Bulgarian Split Squat",3,"8/lado","Unilateral: equilibrio y fuerza"),
    accEx("Walking Lunges",3,"10/lado","Estabilidad dinámica"),
    accEx("Step Ups con barra",3,"8/lado","Fuerza unilateral de pierna"),
    accEx("Bulgarian Split Squat",3,"6/lado","Pesado, control")
  ];
  const acc2=[
    accEx("GHD Hip Extension",3,12,"Cadena posterior"),
    accEx("Hip Thrust",3,10,"Fuerza de glúteos"),
    accEx("Nordic Curl (excéntrico)",3,5,"Control excéntrico, protección rodilla"),
    accEx("GHD Hip Extension con peso",3,8,"Posterior chain")
  ];
  const acc3=[
    accEx("Leg Curl",3,12,"Hamstrings, aislamiento"),
    accEx("Calf Raises",3,15,"Gemelos"),
    accEx("Leg Press unilateral",3,10,"Fuerza concéntrica de pierna"),
    accEx("Calf Raises sentado",4,15,"Sóleo")
  ];
  return {
    dayName:"Jueves", type:"training",
    focus:"Snatch Bloques + Jerk Recovery + Pierna",
    blocks:[
      {name:"Levantamientos Olímpicos", exercises:[
        ex(wl1[pi],s,r,"snatch",wlP2[pi],"2:00","Velocidad y agresividad bajo la barra"),
        ex(wl2[pi],ps,pr,"jerk",plP,"2:30","Estabilidad en la recepción del jerk")
      ]},
      {name:"Fuerza", exercises:[
        ex("Back Squat",ss,sr,"backSquat",sqP+2,"3:00","Profundidad completa, rebote controlado")
      ]},
      {name:"Accesorios — Pierna", exercises:[acc1[pi],acc2[pi],acc3[pi]]}
    ],
    feedback: defaultFeedback("variantes")
  };
}

function genFriday(pi,wlP,sqP,s,r,ss,sr,dl){
  const wl1=["Clean & Jerk","Clean & Jerk","Clean & Jerk desde bloques","Clean & Jerk (max)"];
  const wl2=["Jerk Recovery","Pause Jerk (2s)","Power Jerk + Squat Jerk","Jerk desde bloques"];
  const jP=[wlP-10,wlP-5,wlP-3,wlP];
  const acc1=[
    accEx("Pull-ups / Dominadas lastradas",4,6,"Fuerza de jalón vertical"),
    accEx("Chin-ups",4,8,"Bíceps + espalda"),
    accEx("Pull-ups estrictas",4,6,"Fuerza máxima de jalón"),
    accEx("Dominadas lastradas",4,4,"Pesado")
  ];
  const acc2=[
    accEx("DB Row unilateral",3,"10/lado","Espalda, anti-rotación"),
    accEx("Chest-supported Row",3,10,"Aislamiento"),
    accEx("Barbell Row Pendlay",3,8,"Explosivo"),
    accEx("Meadows Row",3,"8/lado","Rango completo")
  ];
  const acc3=[
    accEx("Barbell Curl",3,12,"Salud de codos y bíceps"),
    accEx("Hammer Curl",3,12,"Braquial y antebrazo"),
    accEx("EZ Bar Curl",3,10,"Bíceps"),
    accEx("Curl con banda",3,15,"Pump final")
  ];
  return {
    dayName:"Viernes", type:"training",
    focus:"C&J Bloques + Jerk Recovery + Tren Superior Pull",
    blocks:[
      {name:"Levantamientos Olímpicos", exercises:[
        ex(wl1[pi],s,pi<2?"1+1":r,"cleanJerk",wlP,"2:30","Full lift: técnica limpia, timing del jerk"),
        ex(wl2[pi],Math.max(s-1,3),pi===2?"1+1":Math.max(r,2),"jerk",jP[pi],"2:30","Trabajo específico de jerk: agresivo en el push under")
      ]},
      {name:"Fuerza", exercises:[
        ex("Front Squat",ss,sr,"frontSquat",sqP,"3:00","Posición vertical, rebote del fondo")
      ]},
      {name:"Accesorios — Tren Superior (Jalón)", exercises:[acc1[pi],acc2[pi],acc3[pi]]}
    ],
    feedback: defaultFeedback("clean & jerk")
  };
}

function genSaturday(pi,wlP,ltP,s,r,dl){
  const wl1=["Snatch + OHS","Snatch desde bloques","Snatch + OHS","Snatch (openers / test)"];
  const wl2=["Jerk Recovery","Overhead Squat","Jerk Recovery","OHS ligero"];
  const ohsP=[ltP+15,ltP+20,ltP+15,ltP+10];
  const acc1=[
    accEx("Ab Wheel Rollout",3,10,"Core anterior bajo tensión"),
    accEx("Hanging Leg Raises",3,12,"Core inferior"),
    accEx("GHD Sit-ups",3,15,"Core potente"),
    accEx("Dragon Flag (excéntrico)",3,5,"Core avanzado")
  ];
  const acc2=[
    accEx("Side Plank",3,"30s/lado","Oblicuos y estabilidad lateral"),
    accEx("Dead Bug",3,"10/lado","Coordinación y anti-extensión"),
    accEx("Pallof Press",3,"12/lado","Anti-rotación"),
    accEx("Suitcase Carry",3,"30m/lado","Core unilateral")
  ];
  const acc3=[
    accEx("Rotación externa con banda",3,"15/lado","Rehab hombros — NO SALTAR"),
    accEx("Face Pulls ligeros",3,20,"Salud escapular"),
    accEx("Cuban Rotation",3,10,"Rotadores internos/externos"),
    accEx("Banded Shoulder Dislocates",3,15,"Movilidad overhead")
  ];
  return {
    dayName:"Sábado", type:"training",
    focus:"Bloques + Jerk Recovery + Core / Rehab Hombros",
    blocks:[
      {name:"Levantamientos Olímpicos", exercises:[
        ex(wl1[pi],Math.max(s-1,3),pi===0?"1+2":pi===2?"1+1+2":"1+1+1","snatch",wlP-8,"2:00","Fluidez y velocidad desde bloques"),
        ex(wl2[pi],4,3,"jerk",ohsP[pi],"2:00","Control y estabilidad absoluta overhead")
      ]},
      {name:"Core + Rehabilitación Hombros", exercises:[acc1[pi],acc2[pi],acc3[pi]]}
    ],
    feedback: defaultFeedback("overhead")
  };
}

function defaultFeedback(focus){
  return [
    {q:"¿Cómo sentiste las posiciones de "+focus+"?",type:"rating",id:"positions"},
    {q:"¿Dolor o molestia en hombros? (0=nada, 10=mucho)",type:"rating",id:"shoulder_pain"},
    {q:"¿El peso se sintió pesado/justo/ligero?",type:"select",options:["Muy ligero","Ligero","Justo","Pesado","Muy pesado"],id:"weight_feel"},
    {q:"Calidad del sueño anoche",type:"rating",id:"sleep"},
    {q:"Nivel de energía general",type:"rating",id:"energy"},
    {q:"Notas de la sesión",type:"text",id:"notes"}
  ];
}

function generateWeek(weekNum){
  const days=[];
  for(let d=0;d<7;d++) days.push(generateDay(weekNum,d));
  return days;
}

function generateProgram(){
  const weeks=[];
  for(let w=1;w<=16;w++) weeks.push(generateWeek(w));
  return weeks;
}

// Export
window.WLProgram = { ATHLETE, PHASES, getPhase, isDeload, weekInPhase, generateDay, generateWeek, generateProgram, calcKg, getPR };
