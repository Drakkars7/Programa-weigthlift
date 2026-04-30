// charts.js — Simple canvas-based charts for progress visualization
const WLCharts = (function(){

  function drawLineChart(canvas, data, label, prValue){
    if(!canvas||!data.length) return drawEmpty(canvas,"Sin datos aún");
    const ctx=canvas.getContext('2d');
    const dpr=window.devicePixelRatio||1;
    const rect=canvas.parentElement.getBoundingClientRect();
    const W=rect.width-32, H=200;
    canvas.width=W*dpr; canvas.height=H*dpr;
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.scale(dpr,dpr);

    const pad={t:20,r:15,b:30,l:40};
    const cW=W-pad.l-pad.r, cH=H-pad.t-pad.b;

    const kgs=data.map(d=>d.kg);
    const minV=Math.min(...kgs, prValue*0.6);
    const maxV=Math.max(...kgs, prValue)*1.05;
    const range=maxV-minV||1;

    ctx.clearRect(0,0,W,H);

    // Grid
    ctx.strokeStyle='rgba(255,255,255,0.06)';
    ctx.lineWidth=1;
    for(let i=0;i<=4;i++){
      const y=pad.t+cH*(1-i/4);
      ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(W-pad.r,y); ctx.stroke();
      ctx.fillStyle='#64748b'; ctx.font='10px Inter,sans-serif'; ctx.textAlign='right';
      ctx.fillText(Math.round(minV+range*i/4)+'kg',pad.l-5,y+4);
    }

    // PR line
    const prY=pad.t+cH*(1-(prValue-minV)/range);
    ctx.strokeStyle='rgba(239,68,68,0.4)'; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(pad.l,prY); ctx.lineTo(W-pad.r,prY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle='#ef4444'; ctx.font='9px Inter,sans-serif'; ctx.textAlign='left';
    ctx.fillText('PR: '+prValue+'kg',pad.l+4,prY-5);

    // Data line
    const pts=data.map((d,i)=>{
      const x=pad.l+(data.length>1?i/(data.length-1):0.5)*cW;
      const y=pad.t+cH*(1-(d.kg-minV)/range);
      return {x,y,kg:d.kg,week:d.week};
    });

    // Gradient fill
    const grad=ctx.createLinearGradient(0,pad.t,0,H-pad.b);
    grad.addColorStop(0,'rgba(245,158,11,0.3)');
    grad.addColorStop(1,'rgba(245,158,11,0)');
    ctx.beginPath();
    ctx.moveTo(pts[0].x,H-pad.b);
    pts.forEach(p=>ctx.lineTo(p.x,p.y));
    ctx.lineTo(pts[pts.length-1].x,H-pad.b);
    ctx.closePath();
    ctx.fillStyle=grad;
    ctx.fill();

    // Line
    ctx.strokeStyle='#f59e0b'; ctx.lineWidth=2;
    ctx.beginPath();
    pts.forEach((p,i)=>{ i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); });
    ctx.stroke();

    // Dots
    pts.forEach(p=>{
      ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2);
      ctx.fillStyle='#f59e0b'; ctx.fill();
      ctx.strokeStyle='#0a0e1a'; ctx.lineWidth=2; ctx.stroke();
    });

    // X labels
    ctx.fillStyle='#64748b'; ctx.font='9px Inter,sans-serif'; ctx.textAlign='center';
    pts.forEach(p=>{ ctx.fillText('S'+p.week,p.x,H-pad.b+15); });
  }

  function drawEmpty(canvas,msg){
    if(!canvas) return;
    const ctx=canvas.getContext('2d');
    const dpr=window.devicePixelRatio||1;
    const rect=canvas.parentElement.getBoundingClientRect();
    const W=rect.width-32, H=200;
    canvas.width=W*dpr; canvas.height=H*dpr;
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.scale(dpr,dpr);
    ctx.fillStyle='#64748b'; ctx.font='14px Inter,sans-serif'; ctx.textAlign='center';
    ctx.fillText(msg,W/2,H/2);
  }

  return { drawLineChart, drawEmpty };
})();
