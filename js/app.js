// app.js — Main application controller
(function(){
  let currentView='dashboard', currentWeek=1, currentDay=null;

  // Init
  document.addEventListener('DOMContentLoaded',()=>{
    WLTracker.initPRs();
    currentWeek=WLTracker.getCurrentWeek();
    setupNav();
    setupTimer();
    setupModals();
    renderDashboard();
  });

  // Navigation
  function setupNav(){
    document.querySelectorAll('.nav-btn').forEach(btn=>{
      btn.addEventListener('click',()=>navigate(btn.dataset.view));
    });
    document.getElementById('back-btn').addEventListener('click',goBack);
    document.getElementById('btn-feedback').addEventListener('click',()=>openFeedback());
    document.getElementById('btn-complete').addEventListener('click',()=>completeCurrentSession());
    document.getElementById('btn-export').addEventListener('click',exportData);
    document.getElementById('btn-reset').addEventListener('click',resetData);
    document.getElementById('prev-week').addEventListener('click',()=>{ if(currentWeek>1){currentWeek--;renderWeek();} });
    document.getElementById('next-week').addEventListener('click',()=>{ if(currentWeek<16){currentWeek++;renderWeek();} });
    document.getElementById('chart-exercise').addEventListener('change',renderChart);
  }

  function navigate(view){
    currentView=view;
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
    document.getElementById('view-'+view).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    const navBtn=document.querySelector('[data-view="'+view+'"]');
    if(navBtn) navBtn.classList.add('active');
    const bb=document.getElementById('back-btn');
    bb.classList.toggle('hidden',view!=='session');
    const titles={dashboard:'WL Tracker',week:'Semana',progress:'Progreso',settings:'Configuración',session:'Sesión'};
    document.getElementById('page-title').textContent=titles[view]||'WL Tracker';
    updatePhaseBadge();
    if(view==='dashboard') renderDashboard();
    if(view==='week') renderWeek();
    if(view==='progress'){renderChart();renderHistory();}
    if(view==='settings') renderSettings();
  }

  function goBack(){
    navigate('week');
    currentDay=null;
  }

  function updatePhaseBadge(){
    const ph=WLProgram.getPhase(currentWeek);
    const badge=document.getElementById('phase-badge');
    badge.textContent='Fase '+(ph.idx+1);
    badge.className='phase-badge '+ph.color;
  }

  // Dashboard
  function renderDashboard(){
    updatePhaseBadge();
    const ph=WLProgram.getPhase(currentWeek);
    const wi=WLProgram.weekInPhase(currentWeek);
    document.getElementById('greeting-date').textContent=new Date().toLocaleDateString('es-ES',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
    const fill=document.getElementById('phase-progress-fill');
    fill.style.width=(wi/4*100)+'%';
    fill.style.background='linear-gradient(90deg,var(--'+ph.color+'),var(--accent))';
    document.getElementById('phase-progress-label').textContent='Semana '+wi+' de 4 — '+ph.name+(WLProgram.isDeload(currentWeek)?' (DESCARGA)':'');
    document.getElementById('stat-week').textContent=currentWeek;
    const jsDay=new Date().getDay();
    const dayMap=[6,0,1,2,3,4,5]; // Sun=6,Mon=0...
    document.getElementById('stat-day').textContent=DAY_NAMES_SHORT[dayMap[jsDay]]||'-';
    document.getElementById('stat-sessions').textContent=WLTracker.getCompletedCount();
    const ton=WLTracker.getTotalTonnage();
    document.getElementById('stat-tonnage').textContent=ton>1000?Math.round(ton/1000)+'k':ton;

    // Today preview
    const todayIdx=dayMap[jsDay];
    const day=WLProgram.generateDay(currentWeek,todayIdx);
    const preview=document.getElementById('today-preview');
    if(day.type==='rest'){
      preview.innerHTML='<div class="today-day-label">'+day.dayName+'</div><div class="today-focus">🔴 Día de Descanso Total</div><div class="today-exercises">Recupera, duerme bien, come bien. Mañana volvemos.</div>';
      preview.onclick=null;
    } else {
      let exList=day.blocks.map(b=>b.exercises.map(e=>{
        let info=e.name;
        if(e.kg) info+=' — '+e.sets+'x'+e.reps+' @ '+e.kg+'kg ('+e.pct+'%)';
        else info+=' — '+e.sets+'x'+e.reps;
        return info;
      }).join('<br>')).join('<br>');
      preview.innerHTML='<div class="today-day-label">'+day.dayName+(day.type==='recovery'?' 🟡':'')+'</div><div class="today-focus">'+day.focus+'</div><div class="today-exercises">'+exList+'</div>';
      preview.onclick=()=>openSession(currentWeek,todayIdx);
    }

    // PR cards
    const prContainer=document.getElementById('pr-cards');
    const prNames={snatch:'Snatch',cleanJerk:'C&J',backSquat:'Back Squat',frontSquat:'Front Squat',clean:'Clean',jerk:'Jerk',ohs:'OHS',deadlift:'Peso Muerto',pushPress:'Push Press'};
    prContainer.innerHTML=Object.entries(prNames).map(([k,n])=>
      '<div class="pr-card glass-card"><span class="pr-name">'+n+'</span><span class="pr-value">'+WLProgram.getPR(k)+' kg</span></div>'
    ).join('');
  }

  const DAY_NAMES_SHORT=['L','M','X','J','V','S','D'];

  // Week View
  function renderWeek(){
    updatePhaseBadge();
    const ph=WLProgram.getPhase(currentWeek);
    document.getElementById('week-label').textContent='Semana '+currentWeek+(WLProgram.isDeload(currentWeek)?' (Descarga)':'');
    document.getElementById('week-phase').textContent=ph.name+' — '+ph.desc;
    const container=document.getElementById('week-days');
    container.innerHTML='';
    for(let d=0;d<7;d++){
      const day=WLProgram.generateDay(currentWeek,d);
      const completed=WLTracker.isSessionCompleted(currentWeek,d);
      const card=document.createElement('div');
      card.className='day-card glass-card '+(day.type==='rest'?'rest-day':day.type==='recovery'?'recovery-day':'training-day')+(completed?' completed':'');
      let summary='';
      if(day.type!=='rest'){
        summary=day.blocks.map(b=>b.exercises.map(e=>e.name).join(', ')).join(' • ');
      }
      card.innerHTML=
        '<div class="day-name">'+day.dayName+'</div>'+
        '<div class="day-focus">'+day.focus+'</div>'+
        '<div class="day-summary">'+summary+'</div>'+
        (day.type!=='rest'?'<div class="day-status '+(completed?'done':'pending')+'">'+(completed?'✓ Hecha':'Pendiente')+'</div>':'');
      if(day.type!=='rest') card.addEventListener('click',()=>openSession(currentWeek,d));
      container.appendChild(card);
    }
  }

  // Session View
  function openSession(week,dayIdx){
    currentWeek=week; currentDay=dayIdx;
    navigate('session');
    const day=WLProgram.generateDay(week,dayIdx);
    const ph=WLProgram.getPhase(week);
    const hdr=document.getElementById('session-header');
    hdr.innerHTML=
      '<div class="session-day-name">'+day.dayName+' — Semana '+week+'</div>'+
      '<div class="session-focus">'+day.focus+'</div>'+
      '<div class="session-phase-info">'+ph.name+(WLProgram.isDeload(week)?' (Descarga)':'')+' • Intensidad: '+(day.type==='recovery'?'Ligera':'Programada')+'</div>';

    const blocksEl=document.getElementById('session-blocks');
    blocksEl.innerHTML='';
    day.blocks.forEach((block,bi)=>{
      const bDiv=document.createElement('div');
      bDiv.className='exercise-block';
      bDiv.innerHTML='<div class="block-title">'+block.name+'</div>';
      block.exercises.forEach((ex,ei)=>{
        const eDiv=document.createElement('div');
        eDiv.className='exercise-card glass-card';
        let prescription=ex.kg?ex.sets+'x'+ex.reps+' @ '+ex.kg+'kg ('+ex.pct+'%)':ex.sets+'x'+ex.reps;
        let detail=ex.kg?'Referencia: '+ex.prKey+' PR='+WLProgram.getPR(ex.prKey)+'kg':'';
        let setsHTML='<div class="sets-grid">';
        for(let s=0;s<ex.sets;s++){
          const saved=WLTracker.getSetData(week,dayIdx,bi,ei,s);
          const kgVal=saved?saved.kg:(ex.kg||'');
          const checked=saved&&saved.completed;
          setsHTML+='<div class="set-input-group">'+
            '<span class="set-label">S'+(s+1)+'</span>'+
            '<input type="number" class="set-input" data-b="'+bi+'" data-e="'+ei+'" data-s="'+s+'" value="'+kgVal+'" placeholder="kg">'+
            '<div class="set-check"><input type="checkbox" data-b="'+bi+'" data-e="'+ei+'" data-s="'+s+'" '+(checked?'checked':'')+'></div>'+
          '</div>';
        }
        setsHTML+='</div>';
        eDiv.innerHTML=
          '<div class="exercise-header"><span class="exercise-name">'+ex.name+'</span><span class="exercise-prescription">'+prescription+'</span></div>'+
          (detail?'<div class="exercise-detail">'+detail+'</div>':'')+
          (ex.notes?'<div class="exercise-notes">💡 '+ex.notes+'</div>':'')+
          setsHTML+
          '<div class="rpe-selector"><span class="rpe-label">RPE:</span>'+
          [6,7,8,9,10].map(v=>'<button class="rpe-btn" data-rpe="'+v+'" data-b="'+bi+'" data-e="'+ei+'">'+v+'</button>').join('')+'</div>';
        bDiv.appendChild(eDiv);
      });
      blocksEl.appendChild(bDiv);
    });

    // Event listeners for inputs
    blocksEl.querySelectorAll('.set-input').forEach(input=>{
      input.addEventListener('change',function(){
        const b=+this.dataset.b, e=+this.dataset.e, s=+this.dataset.s;
        const check=this.parentElement.querySelector('input[type=checkbox]')||
          this.closest('.set-input-group').querySelector('input[type=checkbox]');
        WLTracker.logSet(week,dayIdx,b,e,s,this.value,check&&check.checked);
      });
    });
    blocksEl.querySelectorAll('input[type=checkbox]').forEach(cb=>{
      cb.addEventListener('change',function(){
        const b=+this.dataset.b, e=+this.dataset.e, s=+this.dataset.s;
        const input=this.closest('.set-input-group').querySelector('.set-input');
        WLTracker.logSet(week,dayIdx,b,e,s,input?input.value:0,this.checked);
      });
    });
    blocksEl.querySelectorAll('.rpe-btn').forEach(btn=>{
      btn.addEventListener('click',function(){
        this.parentElement.querySelectorAll('.rpe-btn').forEach(b=>b.classList.remove('selected'));
        this.classList.add('selected');
      });
    });
  }

  function completeCurrentSession(){
    if(currentDay===null) return;
    if(!confirm('¿Marcar esta sesión como completada?')) return;
    WLTracker.completeSession(currentWeek,currentDay);
    WLTracker.setCurrentWeek(currentWeek);
    alert('✅ ¡Sesión completada! Buen trabajo 💪');
    navigate('week');
  }

  // Feedback
  function openFeedback(){
    if(currentDay===null) return;
    const day=WLProgram.generateDay(currentWeek,currentDay);
    const modal=document.getElementById('feedback-modal');
    const form=document.getElementById('feedback-form');
    const saved=WLTracker.getFeedback(currentWeek,currentDay);
    form.innerHTML='';
    day.feedback.forEach((fb,i)=>{
      const div=document.createElement('div');
      div.className='feedback-question';
      const savedVal=saved&&saved.answers?saved.answers[fb.id]:'';
      if(fb.type==='rating'){
        div.innerHTML='<label>'+fb.q+'</label><div class="feedback-rating">'+
          Array.from({length:10},(_,j)=>'<button data-val="'+(j+1)+'" data-id="'+fb.id+'" class="'+(savedVal==j+1?'selected':'')+'">'+(j+1)+'</button>').join('')+'</div>';
      } else if(fb.type==='select'){
        div.innerHTML='<label>'+fb.q+'</label><select class="select-input" data-id="'+fb.id+'">'+
          fb.options.map(o=>'<option value="'+o+'" '+(savedVal===o?'selected':'')+'>'+o+'</option>').join('')+'</select>';
      } else {
        div.innerHTML='<label>'+fb.q+'</label><textarea class="feedback-textarea" data-id="'+fb.id+'" placeholder="Escribe tus notas...">'+(savedVal||'')+'</textarea>';
      }
      form.appendChild(div);
    });
    // Rating button clicks
    form.querySelectorAll('.feedback-rating button').forEach(btn=>{
      btn.addEventListener('click',function(){
        this.parentElement.querySelectorAll('button').forEach(b=>b.classList.remove('selected'));
        this.classList.add('selected');
      });
    });
    modal.classList.remove('hidden');
  }

  function setupModals(){
    document.getElementById('feedback-save').addEventListener('click',()=>{
      const answers={};
      document.querySelectorAll('#feedback-form .feedback-rating').forEach(r=>{
        const sel=r.querySelector('.selected');
        if(sel) answers[sel.dataset.id]=+sel.dataset.val;
      });
      document.querySelectorAll('#feedback-form select').forEach(s=>{ answers[s.dataset.id]=s.value; });
      document.querySelectorAll('#feedback-form textarea').forEach(t=>{ answers[t.dataset.id]=t.value; });
      WLTracker.saveFeedback(currentWeek,currentDay,answers);
      document.getElementById('feedback-modal').classList.add('hidden');
      alert('✅ Retroalimentación guardada');
    });
    ['feedback-cancel','feedback-close'].forEach(id=>{
      document.getElementById(id).addEventListener('click',()=>document.getElementById('feedback-modal').classList.add('hidden'));
    });
    document.getElementById('timer-close').addEventListener('click',()=>document.getElementById('timer-modal').classList.add('hidden'));
    document.querySelectorAll('.modal-overlay').forEach(o=>o.addEventListener('click',function(){this.parentElement.classList.add('hidden');}));
  }

  // Timer
  let timerInterval=null, timerSeconds=120;
  function setupTimer(){
    document.getElementById('timer-btn').addEventListener('click',()=>document.getElementById('timer-modal').classList.remove('hidden'));
    document.querySelectorAll('.timer-preset-btn').forEach(btn=>{
      btn.addEventListener('click',function(){
        document.querySelectorAll('.timer-preset-btn').forEach(b=>b.classList.remove('active'));
        this.classList.add('active');
        timerSeconds=+this.dataset.seconds;
        updateTimerDisplay(timerSeconds);
        if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
        document.getElementById('timer-start').textContent='Iniciar';
      });
    });
    document.getElementById('timer-start').addEventListener('click',toggleTimer);
    document.getElementById('timer-reset').addEventListener('click',()=>{
      if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
      const active=document.querySelector('.timer-preset-btn.active');
      timerSeconds=active?+active.dataset.seconds:120;
      updateTimerDisplay(timerSeconds);
      document.getElementById('timer-start').textContent='Iniciar';
      document.getElementById('timer-display').classList.remove('warning');
    });
  }

  function toggleTimer(){
    const btn=document.getElementById('timer-start');
    if(timerInterval){ clearInterval(timerInterval); timerInterval=null; btn.textContent='Reanudar'; return; }
    btn.textContent='Pausar';
    timerInterval=setInterval(()=>{
      timerSeconds--;
      updateTimerDisplay(timerSeconds);
      if(timerSeconds<=10) document.getElementById('timer-display').classList.add('warning');
      if(timerSeconds<=0){
        clearInterval(timerInterval); timerInterval=null;
        btn.textContent='Iniciar';
        try{ navigator.vibrate&&navigator.vibrate([200,100,200]); }catch(e){}
        document.getElementById('timer-display').classList.remove('warning');
        alert('⏰ ¡Descanso terminado!');
      }
    },1000);
  }

  function updateTimerDisplay(secs){
    const m=Math.floor(Math.max(0,secs)/60);
    const s=Math.max(0,secs)%60;
    document.getElementById('timer-display').textContent=m+':'+(s<10?'0':'')+s;
  }

  // Progress
  function renderChart(){
    const sel=document.getElementById('chart-exercise').value;
    const canvas=document.getElementById('progress-chart');
    const history=WLTracker.getExerciseHistory(sel);
    const pr=WLProgram.getPR(sel);
    // Deduplicate by week (take max kg per week)
    const byWeek={};
    history.forEach(h=>{ if(!byWeek[h.week]||h.kg>byWeek[h.week].kg) byWeek[h.week]=h; });
    WLCharts.drawLineChart(canvas, Object.values(byWeek), sel, pr);
  }

  function renderHistory(){
    const container=document.getElementById('session-history');
    const history=WLTracker.getSessionHistory().slice(0,20);
    if(!history.length){ container.innerHTML='<p class="text-center text-muted">Aún no hay sesiones completadas</p>'; return; }
    container.innerHTML=history.map(s=>{
      const day=WLProgram.generateDay(s.week,s.day);
      const date=s.timestamp?new Date(s.timestamp).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'';
      return '<div class="history-card glass-card"><div><div class="history-date">S'+s.week+' '+day.dayName+'</div><div class="history-focus">'+day.focus+'</div></div><div><div class="history-tonnage">'+(s.tonnage||0)+' kg</div><div class="history-focus">'+date+'</div></div></div>';
    }).join('');
  }

  // Settings
  function renderSettings(){
    const container=document.getElementById('pr-editor');
    const prs=WLTracker.getPRs();
    const names={snatch:'Snatch',cleanJerk:'C&J',backSquat:'Back Squat',frontSquat:'Front Squat',ohs:'OHS',snatchBlocks:'Snatch Bloques',clean:'Clean',jerk:'Jerk',deadlift:'Peso Muerto',pushPress:'Push Press'};
    container.innerHTML=Object.entries(names).map(([k,n])=>
      '<div class="pr-edit-row"><label>'+n+'</label><div><input type="number" class="pr-edit-input" data-pr="'+k+'" value="'+(prs[k]||0)+'"> kg</div></div>'
    ).join('');
    container.querySelectorAll('.pr-edit-input').forEach(input=>{
      input.addEventListener('change',function(){
        const prs=WLTracker.getPRs();
        prs[this.dataset.pr]=Number(this.value);
        WLTracker.savePRs(prs);
      });
    });
  }

  function exportData(){
    const data=WLTracker.exportData();
    const blob=new Blob([data],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='wl_tracker_backup_'+new Date().toISOString().slice(0,10)+'.json';
    a.click();
  }

  function resetData(){
    if(!confirm('⚠️ ¿Estás seguro? Se borrarán TODOS los datos de entrenamiento.')) return;
    if(!confirm('Esta acción NO se puede deshacer. ¿Continuar?')) return;
    WLTracker.resetAll();
    currentWeek=1;
    alert('Datos reiniciados');
    renderDashboard();
  }
})();
