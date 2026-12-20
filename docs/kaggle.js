function compareCalibration(p, y) {
  return [["Исходный",1,0], ["Sharp",.85,.02], ["Upset",1.4,.1], ["Balanced",.75,.015]]
    .map(([name,t,limit]) => {
      const probs = [p,.6,.3].map(x => Math.max(limit, Math.min(1-limit, 1/(1+Math.exp(-Math.log(x/(1-x))/t)))));
      const score = ((probs[0]-y)**2 + (probs[1]-1)**2 + probs[2]**2)/3;
      return {name,score,prob:probs[0]};
    });
}
if (typeof document !== "undefined") {
  let y=1;
  const chance=document.getElementById("chance");
  const buttons=document.querySelectorAll(".switcher button");
  const fmt=n=>n.toFixed(5).replace(".",",");
  function paint() {
    document.getElementById("percent").textContent=chance.value+"%";
    const scores=compareCalibration(chance.valueAsNumber/100,y);
    const best=scores.reduce((a,b)=>a.score<b.score?a:b);
    document.getElementById("variants").innerHTML=scores.map(s=>
      '<div class="strategy '+(s===best?"best":"")+'">'+s.name+'<i><b style="width:'+100*s.score+'%"></b></i><span>'+fmt(s.score)+'</span></div>'
    ).join("");
    document.getElementById("conclusion").textContent="Лидер в примере — "+best.name+". Вероятность победы в первой игре после обработки составила "+(100*best.prob).toFixed(1).replace(".",",")+"%.";
    buttons.forEach(b=>b.setAttribute("aria-pressed",Number(b.value)===y));
  }
  buttons.forEach(b=>b.onclick=()=>{y=Number(b.value);paint();});
  document.getElementById("reset").onclick=()=>{y=1;chance.value=chance.defaultValue;paint();};
  chance.oninput=paint;
  paint();
}
