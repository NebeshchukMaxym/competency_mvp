/* Offline canvas radar chart. Uses JSON embedded by Django's safe json_script. */
(function () {
  'use strict';
  const canvas = document.getElementById('competency-radar');
  const payloadTag = document.getElementById('analytics-payload');
  if (!canvas || !payloadTag) return;
  const data = JSON.parse(payloadTag.textContent);
  const series = (data.radar || []).slice(0, 8);
  const labels = data.labels || [];
  if (labels.length < 3 || !series.length) return;
  const controls = document.getElementById('radar-student-controls');
  const status = document.getElementById('radar-status');
  const ctx = canvas.getContext('2d');
  let pointerLabel = '';
  const state = new Set(series.filter(item => item.visible).map((_, i) => i));
  // Use original indices; the defaults are the first three students.
  state.clear();
  series.forEach((item, i) => { if (item.visible) state.add(i); });
  for (let i = 0; i < series.length; i++) {
    const item = series[i];
    const tag = document.createElement('label');
    tag.className = 'radar-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = state.has(i);
    box.addEventListener('change', () => { if (box.checked) state.add(i); else state.delete(i); draw(); });
    const square = document.createElement('i');
    square.style.backgroundColor = item.color;
    const name = document.createElement('span');
    name.textContent = item.name;
    tag.append(box, square, name);
    controls.append(tag);
  }
  function draw() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.floor(canvas.getBoundingClientRect().width || 520));
    const h = Math.max(330, Math.floor(w * 0.81));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2 + 8;
    const radius = Math.min(w * .31, h * .34);
    const angles = labels.map((_, j) => -Math.PI / 2 + (j * 2 * Math.PI) / labels.length);
    const point = (i, value) => [cx + radius * value * Math.cos(angles[i]), cy + radius * value * Math.sin(angles[i])];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const factor of [.25,.5,.75,1]) {
      ctx.beginPath();
      labels.forEach((_, j) => { const [x,y] = point(j,factor); j===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
      ctx.closePath();
      ctx.strokeStyle = '#dce4ef'; ctx.lineWidth = 1; ctx.stroke();
    }
    labels.forEach((label, j) => {
      const [x,y] = point(j,1);
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(x,y); ctx.strokeStyle = '#e0e7f1'; ctx.stroke();
      const [lx,ly] = point(j,1.18);
      const maxChars = 20;
      const displayed = label.length > maxChars ? label.slice(0,maxChars-1) + '…' : label;
      ctx.fillStyle = '#43536d'; ctx.font = '12px system-ui, Arial';
      ctx.fillText(displayed, Math.max(72, Math.min(w-72, lx)), Math.max(16, Math.min(h-15,ly)));
    });
    series.forEach((item,i) => {
      if (!state.has(i)) return;
      ctx.beginPath();
      item.values.forEach((v,j) => { const [x,y] = point(j, Math.max(0,Math.min(100,v))/100); j===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y); });
      ctx.closePath(); ctx.strokeStyle = item.color; ctx.lineWidth = 2.5; ctx.stroke();
      // Transparent polygons remain readable even when several students overlap.
      ctx.save(); ctx.globalAlpha = 0.06; ctx.fillStyle = item.color; ctx.fill(); ctx.restore();
      item.values.forEach((v,j) => { const [x,y] = point(j, v/100); ctx.beginPath(); ctx.arc(x,y,3.5,0,2*Math.PI); ctx.fillStyle = item.color; ctx.fill(); });
    });
    if (status) {
      const checked = series.filter((_,i) => state.has(i));
      status.textContent = checked.length ? 'Показано: ' + checked.map(item => item.name).join(', ') : 'Оберіть хоча б одного студента для порівняння.';
    }
  }
  // Redraw at the final CSS width, including mobile resizing.
  window.addEventListener('resize', draw, {passive:true});
  draw();
})();
