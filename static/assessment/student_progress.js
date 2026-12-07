/* Local/offline progress chart. No external analytics services or user-data uploads. */
(function () {
  'use strict';
  const payload = document.getElementById('student-progress-data');
  if (!payload) return;
  const data = JSON.parse(payload.textContent);
  const charts = Array.from(document.querySelectorAll('.student-trend-canvas'));
  const draw = (canvas, series) => {
    const points = (series && series.points) || [];
    if (points.length < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.floor(canvas.getBoundingClientRect().width || 450));
    const h = 205;
    canvas.width = Math.floor(w * dpr); canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const left = 38, right = w - 22, top = 18, bottom = 170;
    ctx.font = '11px system-ui, Arial'; ctx.fillStyle = '#64748b';
    for (let val = 0; val <= 100; val += 25) {
      const y = bottom - (bottom-top)*(val/100);
      ctx.beginPath(); ctx.moveTo(left,y); ctx.lineTo(right,y);
      ctx.strokeStyle='#e5ebf5'; ctx.lineWidth=1; ctx.stroke();
      ctx.fillText(String(val),5,y+4);
    }
    const at = (p,i) => ({x:left+(right-left)*i/(points.length-1),y:bottom-(bottom-top)*Math.max(0,Math.min(100,p.score))/100});
    ctx.beginPath(); points.forEach((p,i)=> {const q=at(p,i); i===0?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y);});
    ctx.strokeStyle='#2557bd'; ctx.lineWidth=2.5; ctx.stroke();
    points.forEach((p,i)=> {const q=at(p,i); ctx.beginPath();ctx.arc(q.x,q.y,4,0,2*Math.PI);ctx.fillStyle='#2557bd';ctx.fill();});
    ctx.fillStyle='#526780'; ctx.textAlign='left'; ctx.fillText(points[0].when,left,bottom+22);
    ctx.textAlign='right'; ctx.fillText(points[points.length-1].when,right,bottom+22);
  };
  const redraw=()=>charts.forEach(canvas=>draw(canvas,data[Number(canvas.dataset.trendIndex)]));
  window.addEventListener('resize',redraw,{passive:true}); redraw();
})();
