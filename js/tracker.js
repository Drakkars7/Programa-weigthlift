// tracker.js — localStorage persistence for workout tracking
const WLTracker = (function(){
  const KEYS = { sessions:'wl_sessions', feedback:'wl_feedback', currentWeek:'wl_current_week', prs:'wl_prs' };

  function load(key){ try{ return JSON.parse(localStorage.getItem(key))||null; }catch(e){ return null; } }
  function save(key,data){ localStorage.setItem(key, JSON.stringify(data)); }

  function getSessions(){ return load(KEYS.sessions)||{}; }
  function saveSessions(data){ save(KEYS.sessions, data); }

  function getSessionKey(week,day){ return 'w'+week+'d'+day; }

  function logSet(week,day,blockIdx,exIdx,setIdx,kg,completed){
    const all=getSessions();
    const k=getSessionKey(week,day);
    if(!all[k]) all[k]={week,day,sets:{},completed:false,timestamp:null,tonnage:0};
    const setKey=blockIdx+'-'+exIdx+'-'+setIdx;
    all[k].sets[setKey]={kg:Number(kg),completed:!!completed};
    all[k].tonnage=calcTonnage(all[k]);
    saveSessions(all);
    return all[k];
  }

  function calcTonnage(session){
    let t=0;
    const dayData=WLProgram.generateDay(session.week,session.day);
    Object.entries(session.sets).forEach(([key,val])=>{
      if(!val.completed) return;
      const [bi,ei,si]=key.split('-').map(Number);
      const block=dayData.blocks[bi];
      if(!block) return;
      const ex=block.exercises[ei];
      if(!ex) return;
      let reps=typeof ex.reps==='string'? ex.reps.split('+').reduce((a,b)=>a+Number(b),0) : ex.reps;
      t += val.kg * reps;
    });
    return t;
  }

  function completeSession(week,day){
    const all=getSessions();
    const k=getSessionKey(week,day);
    if(!all[k]) all[k]={week,day,sets:{},completed:false,timestamp:null,tonnage:0};
    all[k].completed=true;
    all[k].timestamp=new Date().toISOString();
    saveSessions(all);
    return all[k];
  }

  function isSessionCompleted(week,day){
    const all=getSessions();
    const k=getSessionKey(week,day);
    return all[k]&&all[k].completed;
  }

  function getSessionData(week,day){
    const all=getSessions();
    return all[getSessionKey(week,day)]||null;
  }

  function getSetData(week,day,blockIdx,exIdx,setIdx){
    const session=getSessionData(week,day);
    if(!session) return null;
    return session.sets[blockIdx+'-'+exIdx+'-'+setIdx]||null;
  }

  // Feedback
  function saveFeedback(week,day,answers){
    const all=load(KEYS.feedback)||{};
    all[getSessionKey(week,day)]={week,day,answers,timestamp:new Date().toISOString()};
    save(KEYS.feedback,all);
  }
  function getFeedback(week,day){
    const all=load(KEYS.feedback)||{};
    return all[getSessionKey(week,day)]||null;
  }

  // Current week
  function getCurrentWeek(){ return load(KEYS.currentWeek)||1; }
  function setCurrentWeek(w){ save(KEYS.currentWeek,w); }

  // PRs management
  function getPRs(){ return load(KEYS.prs)||{...WLProgram.ATHLETE.prs}; }
  function savePRs(prs){
    save(KEYS.prs,prs);
    Object.assign(WLProgram.ATHLETE.prs, prs);
  }
  function initPRs(){
    const stored=load(KEYS.prs);
    if(stored) Object.assign(WLProgram.ATHLETE.prs, stored);
  }

  // Stats
  function getCompletedCount(){
    const all=getSessions();
    return Object.values(all).filter(s=>s.completed).length;
  }
  function getTotalTonnage(){
    const all=getSessions();
    return Object.values(all).reduce((t,s)=>t+(s.tonnage||0),0);
  }
  function getWeekTonnage(week){
    const all=getSessions();
    return Object.values(all).filter(s=>s.week===week).reduce((t,s)=>t+(s.tonnage||0),0);
  }

  // History for charts
  function getExerciseHistory(prKey){
    const all=getSessions();
    const history=[];
    Object.values(all).filter(s=>s.completed).forEach(s=>{
      Object.entries(s.sets).forEach(([key,val])=>{
        if(!val.completed||!val.kg) return;
        const dayData=WLProgram.generateDay(s.week,s.day);
        const [bi,ei]=key.split('-').map(Number);
        const block=dayData.blocks[bi];
        if(!block) return;
        const ex=block.exercises[ei];
        if(ex&&ex.prKey===prKey) history.push({week:s.week,day:s.day,kg:val.kg,date:s.timestamp});
      });
    });
    return history.sort((a,b)=>(a.week*10+a.day)-(b.week*10+b.day));
  }

  function getSessionHistory(){
    const all=getSessions();
    return Object.values(all).filter(s=>s.completed).sort((a,b)=>new Date(b.timestamp)-new Date(a.timestamp));
  }

  // Export/Reset
  function exportData(){
    return JSON.stringify({sessions:getSessions(),feedback:load(KEYS.feedback)||{},prs:getPRs(),currentWeek:getCurrentWeek()},null,2);
  }
  function resetAll(){
    Object.values(KEYS).forEach(k=>localStorage.removeItem(k));
  }

  return { logSet, completeSession, isSessionCompleted, getSessionData, getSetData,
    saveFeedback, getFeedback, getCurrentWeek, setCurrentWeek,
    getPRs, savePRs, initPRs, getCompletedCount, getTotalTonnage, getWeekTonnage,
    getExerciseHistory, getSessionHistory, exportData, resetAll };
})();
