/* Stage 12: dependency-free, accessible SVG rank chart. No fetched data. */
(() => {
  'use strict';
  const source = document.getElementById('comparison-stage12-data');
  const container = document.getElementById('comparison-viz');
  const legend = document.getElementById('comparison-legend');
  if (!source || !container || !legend) return;
  let rows;
  try { rows = JSON.parse(source.textContent); } catch { return; }
  if (!Array.isArray(rows) || !rows.length) return;
  const S = 'http://www.w3.org/2000/svg';
  const methods = [['index', 'Індекс'], ['topsis', 'TOPSIS'], ['vikor', 'VIKOR']];
  const colors = ['#2e65d6','#16a085','#be6598','#f0a02c','#8c68cf','#30a7bd','#d26b4a','#6c8e45'];
  const maxRank = Math.max(rows.length, ...rows.flatMap(row => methods.map(([key]) => Number(row[key]) || 0)));
  const height = Math.max(300, Math.min(640, 100 + rows.length * 22));
  const width = 900, left = 105, right = 110, top = 80, bottom = 35;
  const spanX = width - left - right, spanY = height - top - bottom;
  const x = i => left + (spanX * i / 2);
  const y = rank => top + spanY * ((rank - 1) / Math.max(1, maxRank - 1));
  const node = (tag, attrs, parent) => {
    const element = document.createElementNS(S, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => element.setAttribute(key, String(value)));
    (parent || container).appendChild(element);
    return element;
  };
  const svg = node('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Порівняння місць студентів за трьома способами оцінювання' });
  svg.style.display = 'block'; svg.style.width = '100%'; svg.style.height = 'auto';
  svg.style.maxHeight = '640px';
  methods.forEach(([_, name], i) => {
    node('line', {x1:x(i),x2:x(i),y1:top-16,y2:height-bottom,stroke:'var(--chart-line)', 'stroke-width':2},svg);
    const text = node('text', {x:x(i),y:35,'text-anchor':'middle',fill:'var(--chart-label)','font-size':18,'font-weight':700},svg);
    text.textContent = name;
  });
  for (let rank = 1; rank <= maxRank; rank++) {
    if (maxRank > 18 && rank !== 1 && rank !== maxRank && rank % 2 !== 0) continue;
    node('line',{x1:left-15,x2:width-right+15,y1:y(rank),y2:y(rank),stroke:'var(--chart-line)','stroke-dasharray':'3 7',opacity:0.55},svg);
    const label = node('text',{x:54,y:y(rank)+4,'text-anchor':'middle',fill:'var(--chart-label)','font-size':12},svg);
    label.textContent=String(rank);
  }
  rows.forEach((row, idx) => {
    const color=colors[idx % colors.length];
    const group=node('g', {'data-comparison-row': idx}, svg);
    const points=methods.map(([key],i) => (typeof row[key] === 'number' && Number.isFinite(row[key]) && row[key]>=1 && row[key]<=maxRank) ? [x(i),y(row[key]),row[key]] : null);
    // Missing points must not be interpolated across an unavailable method.
    let segment=[];
    const flush=() => { if(segment.length>1) node('polyline',{
      points:segment.map(p=>`${p[0]},${p[1]}`).join(' '),fill:'none',stroke:color,'stroke-width':2.5,'stroke-linejoin':'round',opacity:.85
    },group); segment=[]; };
    points.forEach(p=>{ if (p) segment.push(p); else flush(); }); flush();
    points.forEach((point,i)=>{ if(!point)return;
      const circle=node('circle',{cx:point[0],cy:point[1],r:5,fill:color,stroke:'var(--surface)','stroke-width':2},group);
      const title=node('title',{},circle); title.textContent=`${row.name || 'Студент'} · ${methods[i][1]} · місце ${point[2]}`;
    });
    const chip=document.createElement('button');chip.type='button';chip.className='comparison-legend-item';chip.setAttribute('aria-pressed','false');
    const swatch=document.createElement('i');swatch.style.backgroundColor=color;swatch.setAttribute('aria-hidden','true');
    chip.appendChild(swatch);chip.appendChild(document.createTextNode(row.name || `Студент ${idx + 1}`));legend.appendChild(chip);
    chip.addEventListener('click', () => {
      const active=chip.getAttribute('aria-pressed') === 'true';
      const buttons=legend.querySelectorAll('.comparison-legend-item');
      const groups=svg.querySelectorAll('[data-comparison-row]');
      buttons.forEach(button => button.setAttribute('aria-pressed','false'));
      groups.forEach(item => item.style.opacity='1');
      if (!active) {
        chip.setAttribute('aria-pressed','true');
        groups.forEach(item => item.style.opacity=item===group ? '1' : '0.14');
      }
    });
  });
})();
