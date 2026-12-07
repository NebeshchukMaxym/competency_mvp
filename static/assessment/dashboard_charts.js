/* Stage 11: light-weight, dependency-free visualization of saved analysis values. */
(function () {
  "use strict";
  const script = document.getElementById("dashboard-chart-data");
  const canvas = document.getElementById("ranking-chart");
  const buttons = Array.from(document.querySelectorAll("[data-chart-method]"));
  const caption = document.querySelector("[data-chart-caption]");
  if (!script || !canvas) return;
  let rows;
  try { rows = JSON.parse(script.textContent); } catch (error) { return; }
  if (!Array.isArray(rows)) return;
  const configs = {
    index: {label:"Індекс", description:"Індекс компетенцій за нормованими шкалами критеріїв."},
    topsis: {label:"TOPSIS", description:"Відносна близькість до ідеального рішення (C · 100%)."},
    vikor: {label:"VIKOR", description:"Для порівняння показано 100 · (1 − Q). Менше Q — краще; це не абсолютний бал."}
  };
  let selected = "index";
  function render() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width*dpr);
    canvas.height = Math.floor(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const styles = getComputedStyle(document.documentElement);
    const muted = styles.getPropertyValue("--chart-label").trim() || "#607392";
    const fill = styles.getPropertyValue("--chart-fill").trim() || "#2455c3";
    const line = styles.getPropertyValue("--chart-line").trim() || "#d8e3f1";
    const valid = rows.filter(row => typeof row[selected] === "number" && Number.isFinite(row[selected]));
    ctx.textBaseline = "middle";
    const left = Math.min(135, Math.max(78, width*0.30));
    const right = 48;
    const max = Math.min(valid.length, Math.max(1,Math.floor((height-35)/35)));
    const items = valid.slice(0,max);
    const plotWidth = Math.max(20,width-left-right);
    const first = 30;
    const rowSpace = Math.max(31,(height-38)/Math.max(items.length,1));
    ctx.font = "11px system-ui, sans-serif";
    for (let k=0; k<=4; k++) {
      const x = left + plotWidth*k/4;
      ctx.strokeStyle = line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,first-5);ctx.lineTo(x,height-20);ctx.stroke();
      ctx.fillStyle=muted;ctx.textAlign="center";ctx.fillText(String(k*25),x,height-9);
    }
    if (!items.length) {
      ctx.fillStyle=muted;ctx.textAlign="center";ctx.font="13px system-ui, sans-serif";
      ctx.fillText("Для цього показника немає даних",width/2,height/2);return;
    }
    items.forEach((row,i) => {
      const value = Math.max(0,Math.min(100,row[selected]));
      const y = first + i*rowSpace + rowSpace*.46;
      ctx.fillStyle=muted;ctx.textAlign="left";ctx.font="12px system-ui, sans-serif";
      const label = String(row.name || "Студент");
      let fitted = label;
      while(fitted.length>2 && ctx.measureText(fitted).width > left-12) fitted = fitted.slice(0,-2)+"…";
      ctx.fillText(fitted, 0, y);
      const barHeight = Math.min(17,rowSpace*.55);
      const gradient = ctx.createLinearGradient(left,0,left+plotWidth,0);
      gradient.addColorStop(0,fill);gradient.addColorStop(1,"#68b2f8");
      ctx.fillStyle=gradient;ctx.beginPath();ctx.roundRect(left,y-barHeight/2,Math.max(2,plotWidth*value/100),barHeight,5);ctx.fill();
      ctx.fillStyle=muted;ctx.textAlign="right";ctx.font="11px system-ui, sans-serif";
      ctx.fillText((selected==="vikor"?String(value.toFixed(1)):value.toFixed(1))+"%",width-3,y);
    });
    if (valid.length > max) {
      ctx.fillStyle=muted;ctx.textAlign="center";ctx.font="10px system-ui, sans-serif";
      ctx.fillText("Показано перші "+max+" з "+valid.length+" студентів",width/2,height-24);
    }
  }
  for (const button of buttons) button.addEventListener("click", () => {
    selected = button.dataset.chartMethod;
    for (const candidate of buttons) {
      const active = candidate === button;
      candidate.classList.toggle("is-selected",active);
      candidate.setAttribute("aria-pressed",String(active));
    }
    if (caption) caption.textContent = configs[selected].description;
    render();
  });
  if ("ResizeObserver" in window) new ResizeObserver(render).observe(canvas);
  else window.addEventListener("resize",render);
  document.addEventListener("competency:themechange",render);
  render();
})();
