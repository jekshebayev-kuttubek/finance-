// ================= Калькулятор отдельным окном =================
const CALC={expr:'',hist:[]};
try{CALC.hist=JSON.parse(localStorage.getItem('myfin-calc')||'[]').slice(0,20)}catch(e){}
// разбор выражения: + − × ÷ и скобки, без eval; результат может быть и нулём, и отрицательным
function calcEval(str){
  const t=String(str??'').replace(/\s/g,'').replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  if(!t||!/^[\d.+\-*/()]+$/.test(t)) return null;
  let p=0;const peek=()=>t[p],numTok=()=>{const m=t.slice(p).match(/^\d+(\.\d+)?|^\.\d+/);if(!m)throw 0;p+=m[0].length;return parseFloat(m[0])};
  const factor=()=>{if(peek()==='('){p++;const v=expr();if(t[p]===')')p++;return v}if(peek()==='-'){p++;return -factor()}return numTok()};
  const term=()=>{let v=factor();while(peek()==='*'||peek()==='/'){const op=t[p++],r2=factor();v=op==='*'?v*r2:(r2===0?NaN:v/r2)}return v};
  const expr=()=>{let v=term();while(peek()==='+'||peek()==='-'){const op=t[p++];v=op==='+'?v+term():v-term()}return v};
  try{const v=expr();if(p!==t.length)return null;return Number.isFinite(v)?Math.round(v*100)/100:null}catch(e){return null}
}
const calcFmt=v=>v===null?'':(v<0?'−':'')+nf2.format(Math.abs(v));
const OPS='+−×÷';
// один шаг ввода (общий для формы операции и отдельного калькулятора)
function calcStep(e,k2){
  const last=e.slice(-1);
  if(k2==='C') e='';
  else if(k2==='⌫') e=e.slice(0,-1);
  else if(k2==='%'){ // 5000+10% = 5500; 200×15% = 30
    const m=e.match(/^(.*?)([+−×÷])?([\d,]+)$/);if(!m)return e;const B=num(m[3].replace(',','.'));
    if(m[2]==='+'||m[2]==='−'){const A=calcEval(m[1]);if(A===null)return e;e=m[1]+m[2]+String(Math.round(A*B)/100).replace('.',',')}
    else e=(m[1]||'')+(m[2]||'')+String(B/100).replace('.',',')}
  else if(OPS.includes(k2)){if(!e&&k2!=='−')return e;e=OPS.includes(last)?e.slice(0,-1)+k2:e+k2}
  else if(k2===','){const seg=e.split(/[+−×÷()]/).pop();if(seg.includes(','))return e;e+=seg?',':'0,'}
  else if(k2==='()'){const open=(e.match(/\(/g)||[]).length-(e.match(/\)/g)||[]).length;e+=open>0&&/[\d)]$/.test(e)?')':(/[\d)]$/.test(e)?'×(':'(')}
  else e+=k2;
  return e.slice(0,80);
}
function calcKey(k2){
  let e=CALC.expr;
  if(k2==='='){const v=calcEval(e);if(v===null)return;CALC.hist.unshift({e,v});CALC.hist=CALC.hist.slice(0,20);try{localStorage.setItem('myfin-calc',JSON.stringify(CALC.hist))}catch(x){}e=String(v).replace('-','−').replace('.',',')}
  else e=calcStep(e,k2);
  CALC.expr=e.slice(0,80);calcDraw();
}
// калькулятор в форме операции
const KP_KEYS=['C','()','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','⌫','0',',','='];
const KP_LBL={'C':'Очистить','()':'Скобки','%':'Процент','÷':'Разделить','×':'Умножить','−':'Минус','+':'Плюс','⌫':'Стереть','=':'Посчитать',',':'Запятая'};
const kpOn=()=>{try{return localStorage.getItem('myfin-kp')!=='0'}catch(e){return true}};
function kpRes(bad){
  const i=$('#fullLayer .bigamt')||$('#f-amount');if(!i)return;
  i.dispatchEvent(new Event('input',{bubbles:true}));
  if(typeof D!=='undefined'&&D){if(i.id==='f-fam')D.famount=calc(i.value)||'';else D.amount=calc(i.value)||''}
  if(bad){const r=$('#calcRes');if(r)r.textContent='Сумма должна быть больше нуля'}
}
function calcDraw(){
  const box=$('#calcLayer');if(!box)return;const v=calcEval(CALC.expr),e=CALC.expr;
  box.querySelector('.cx').textContent=e||'0';
  box.querySelector('.cr').textContent=v!==null&&/[+−×÷(]/.test(e)?'= '+calcFmt(v):'';
  box.querySelector('.chist').innerHTML=CALC.hist.length?CALC.hist.map((h,i)=>`<button class="tx" data-act="calcHist" data-arg="${i}"><div class="t"><span>${esc(h.e)}</span></div><div class="a">${calcFmt(h.v)}</div></button>`).join(''):'<div class="empty" style="padding:14px">Здесь будут ваши расчёты</div>';
}
function calcOpen(){
  closeSheet();$('#drawerLayer').innerHTML='';
  let L=$('#calcLayer');if(!L){L=document.createElement('div');L.id='calcLayer';document.body.appendChild(L)}
  const keys=['C','()','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','⌫','0',',','='];
  L.innerHTML=`<div class="full calc" role="dialog" aria-label="Калькулятор"><div class="fhead" style="background:var(--appbar)"><div class="appbar"><button class="ib" data-act="calcClose" aria-label="Закрыть">${ic('close',2.2)}</button><h1>Калькулятор</h1><button class="ib" data-act="calcCopy" aria-label="Скопировать результат">${ic('copy',2)}</button></div></div>
    <div class="cbody"><div class="cdisp"><div class="cx" aria-live="polite">0</div><div class="cr"></div></div>
    <div class="ckeys">${keys.map(k2=>`<button data-act="calcKey" data-arg="${k2}" class="${OPS.includes(k2)||k2==='='?'op':''}${k2==='='?' eq':''}${k2==='C'||k2==='()'||k2==='%'||k2==='⌫'?' fn':''}" aria-label="${{'C':'Очистить','⌫':'Стереть','()':'Скобки','%':'Процент','÷':'Разделить','×':'Умножить','−':'Минус','+':'Плюс','=':'Равно'}[k2]||k2}">${k2}</button>`).join('')}</div>
    <div class="two"><button class="btn" style="background:var(--exp);color:#fff" data-act="calcTo" data-arg="expense">Записать расход</button><button class="btn" style="background:var(--inc);color:#fff" data-act="calcTo" data-arg="income">Записать доход</button></div>
    <section class="card"><div class="card-h"><h2>История</h2>${CALC.hist.length?'<button class="tbtn" style="padding:0" data-act="calcHistClear">Очистить</button>':''}</div><div class="list chist"></div></section>
    <span class="small muted" style="text-align:center">Можно печатать с клавиатуры: цифры, + − * /, Enter, Backspace, Esc.</span></div></div>`;
  calcDraw();
}
Object.assign(ACT,{
  calcOpen, calcKey:a=>calcKey(a),
  calcClose:()=>{const L=$('#calcLayer');if(L)L.innerHTML=''},
  calcHist:a=>{const h=CALC.hist[+a];if(h){CALC.expr=String(h.v).replace('-','−').replace('.',',');calcDraw()}},
  calcHistClear:()=>{CALC.hist=[];try{localStorage.removeItem('myfin-calc')}catch(e){}calcOpen()},
  calcCopy:()=>{const v=calcEval(CALC.expr);if(v===null)return toast('Нечего копировать');try{navigator.clipboard.writeText(String(v)).then(()=>toast('Скопировано: '+calcFmt(v)),()=>toast('Не получилось скопировать'))}catch(e){toast('Не получилось скопировать')}},
  calcTo:a=>{const v=calcEval(CALC.expr);if(!v||v<=0)return toast('Сначала посчитайте сумму больше нуля');ACT.calcClose();openAdd(a,{amount:v})}
});
document.addEventListener('keydown',e=>{
  const L=$('#calcLayer');if(!L||!L.innerHTML.trim()||e.ctrlKey||e.metaKey||e.altKey)return;
  const map={'*':'×','/':'÷','-':'−','+':'+','Enter':'=','=':'=','Backspace':'⌫','Delete':'C',',':',','.':',','%':'%','(':'()',')':'()'};
  const k2=/^\d$/.test(e.key)?e.key:map[e.key];
  if(e.key==='Escape'){ACT.calcClose();return}
  if(k2){e.preventDefault();calcKey(k2)}
});
// строки с прокруткой вбок: колесо мыши листает их по горизонтали (удобно на компьютере)
document.addEventListener('wheel',e=>{const r=e.target.closest&&e.target.closest('.hrow');if(!r||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(r.scrollWidth>r.clientWidth){r.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
document.addEventListener('input',e=>{if(e.target.id==='cl-q'){const l=$('#clList');if(l)l.innerHTML=catListHtml(null,e.target.value.trim())}});
