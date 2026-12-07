(() => {
  'use strict';
  const dataElement = document.getElementById('sensitivity-data');
  if (!dataElement) return;
  let data;
  try { data = JSON.parse(dataElement.textContent); } catch (_) { return; }
  const colors = ['#2256b5','#0f9d87','#b16b30','#8257bc','#c34c74','#3d7a90','#a78b22','#64748b'];
  const names = data.names || [];
  const points = data.points || [];
  const maxRank = Math.max(2, names.length);

  function chart(canvas, key) {
    if (!canvas || points.length < 2 || !names.length) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(300, Math.round(canvas.getBoundingClientRect().width || 520));
    const height = 295;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0,0,width,height);
    const L=42, R=14, T=21, B=40;
    const plotW=width-L-R, plotH=height-T-B;
    const x = p => L+plotW*(p/100);
    const y = rank => T+(rank-1)/(maxRank-1)*plotH;
    context.font='12px system-ui,Segoe UI,sans-serif';
    context.strokeStyle='#e1e6ef'; context.fillStyle='#67748a';
    context.lineWidth=1;
    for(let rank=1;rank<=maxRank;rank++) {
      const yy=y(rank);
      context.beginPath();context.moveTo(L,yy);context.lineTo(width-R,yy);context.stroke();
      context.textAlign='right';context.fillText(String(rank),L-9,yy+4);
    }
    for(const pct of [0,25,50,75,100]) {
      const xx=x(pct);
      context.beginPath();context.moveTo(xx,T);context.lineTo(xx,height-B);context.stroke();
      context.textAlign='center';context.fillText(pct+'%',xx,height-B+19);
    }
    context.textAlign='left';context.fillText('Місце ↓',L,T-7);
    for(let i=0;i<names.length;i++) {
      context.strokeStyle=colors[i%colors.length];context.fillStyle=colors[i%colors.length];
      context.lineWidth=2.4;context.beginPath();
      points.forEach((point,j) => {
        const xx=x(point.percent), yy=y(point[key][i]);
        if(j===0) context.moveTo(xx,yy); else context.lineTo(xx,yy);
      });
      context.stroke();
      for (const point of points) {
        const xx=x(point.percent), yy=y(point[key][i]);
        context.beginPath();context.arc(xx,yy,2.1,0,Math.PI*2);context.fill();
      }
    }
  }
  const legend=document.getElementById('sensitivity-legend');
  if(legend) {
    names.forEach((name,i)=>{
      const label=document.createElement('span');
      const dot=document.createElement('i');dot.style.backgroundColor=colors[i%colors.length];
      label.appendChild(dot);label.appendChild(document.createTextNode(name));legend.appendChild(label);
    });
  }
  let resizeTimer;
  function draw() {
    chart(document.getElementById('sensitivity-topsis'),'topsis_ranks');
    chart(document.getElementById('sensitivity-vikor'),'vikor_ranks');
  }
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);resizeTimer=window.setTimeout(draw,180);
  });
  draw();

  const inputs=Array.from(document.querySelectorAll('.sensitivity-weight'));
  const total=document.getElementById('weight-total');
  const csvButton=document.getElementById('csv-download');
  const criterionSelect=document.getElementById('criterion-choice');
  const vInput=document.getElementById('vikor-v');
  const initialWeights=inputs.map(item => item.value);
  const initialCriterion=criterionSelect?.value;
  const initialV=vInput?.value;
  const initiallyDisabled=Boolean(csvButton?.disabled);
  function updateForm() {
    const numbers=inputs.map(input => Number(input.value));
    const sum=numbers.reduce((a,b)=>a+b,0);
    if(total) {
      const valid=numbers.every(Number.isFinite) && numbers.every(n=>n>=0&&n<=100) && Math.abs(sum-100)<=0.015;
      total.textContent=`Сума ваг: ${sum.toFixed(2)}%${valid?' ✓':' — має дорівнювати 100%'}`;
      total.style.color=valid?'#287346':'#a52836';
    }
    const modified=inputs.some((el,i)=>el.value!==initialWeights[i]) ||
      criterionSelect?.value!==initialCriterion || vInput?.value!==initialV;
    if(csvButton) {
      csvButton.disabled=initiallyDisabled || modified;
      csvButton.title=modified?'Спочатку натисніть «Перерахувати та дослідити»':'';
    }
  }
  inputs.forEach(input=>input.addEventListener('input',updateForm));
  if(criterionSelect) criterionSelect.addEventListener('change',updateForm);
  if(vInput) vInput.addEventListener('input',updateForm);
  updateForm();
})();
