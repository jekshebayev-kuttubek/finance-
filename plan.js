// ================= План и прогноз, график кредитов, динамика, быстрый ввод, автокурсы =================
R.plan=R.plan||'fc'; R.planY=R.planY||String(TODAY.getFullYear()); R.fcN=R.fcN||12;
const yy=m=>m.slice(0,4)!==String(TODAY.getFullYear())?' '+m.slice(2,4):'';
const mLbl=m=>mShort(m)+yy(m);
const MONTHS_P=['январе','феврале','марте','апреле','мае','июне','июле','августе','сентябре','октябре','ноябре','декабре'];
const mIn=m=>'в '+MONTHS_P[+m.slice(5,7)-1]+(m.slice(0,4)!==String(TODAY.getFullYear())?' '+m.slice(0,4):'');

// ---------- общий линейный график ----------
// series: [{vals:[], col:'var(--primary)', dash:false, fill:false}], labels: подписи месяцев
function lineChart(series,labels,opt={}){
  const W=340,H=180,l=8,r=8,t=24,bt=24,all=series.flatMap(s=>s.vals);let mn=Math.min(0,...all),mx=Math.max(...all);const pd=(mx-mn)*.12||50000;mx+=pd;if(mn<0)mn-=pd;
  const n=labels.length,x=i=>l+(W-l-r)*(n===1?.5:i/(n-1)),y=v=>t+(H-t-bt)*(1-(v-mn)/(mx-mn));
  const step=Math.ceil(n/7),anc=i=>i===0?'start':i===n-1?'end':'middle',showL=i=>i===n-1||(i%step===0&&n-1-i>=Math.max(1,step*.7));
  const path=v=>v.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p).toFixed(1)).join(' ');
  const s0=series[0].vals;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.label||'График')}">
    ${mn<0?`<line x1="${l}" x2="${W-r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--exp)" stroke-dasharray="3 3"/>`:''}
    ${[0,1,2].map(i=>{const yy2=t+(H-t-bt)*i/2;return `<line x1="${l}" x2="${W-r}" y1="${yy2}" y2="${yy2}" stroke="var(--line)"/>`}).join('')}
    ${series[0].fill?`<path d="${path(s0)} L${x(n-1)} ${y(Math.max(mn,0))} L${x(0)} ${y(Math.max(mn,0))} Z" fill="var(--primary-soft)"/>`:''}
    ${series.map(s=>`<path d="${path(s.vals)}" fill="none" stroke="${s.col}" stroke-width="${s.dash?2:2.5}" ${s.dash?'stroke-dasharray="5 4"':''} stroke-linejoin="round"/>`).join('')}
    ${s0.map((v,i)=>!showL(i)?'':`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="var(--surface)" stroke="${series[0].col}" stroke-width="2"/>`).join('')}
    ${labels.map((lb,i)=>!showL(i)?'':`<text x="${x(i)}" y="${H-6}" text-anchor="${anc(i)}">${esc(lb)}</text>`).join('')}
    <text x="${x(0)}" y="${y(s0[0])-9}" text-anchor="start" style="fill:var(--fg);font-weight:500">${k(s0[0])}</text>
    <text x="${x(n-1)}" y="${y(s0[n-1])-9}" text-anchor="end" style="fill:var(--fg);font-weight:500">${k(s0[n-1])}</text>
  </svg>`;
}
const legend=items=>`<div class="row small muted" style="justify-content:flex-start;gap:14px;flex-wrap:wrap">${items.map(([c,n,d])=>`<span><i style="display:inline-block;width:14px;height:0;border-top:${d?'2px dashed':'3px solid'} ${c};vertical-align:middle;margin-right:5px"></i>${n}</span>`).join('')}</div>`;

// ---------- шапка раздела ----------
function planTabs(){
  let h=`<div class="tabsbar" role="tablist">${[['fc','Прогноз'],['year','План на год'],['pf','План-факт']].map(([k2,n])=>`<button role="tab" data-act="planTab" data-arg="${k2}" aria-selected="${R.plan===k2}">${n}</button>`).join('')}</div>`;
  if(R.plan!=='fc') h+=`<div class="monthbar"><button class="ib" data-act="planY" data-arg="-1" aria-label="Предыдущий год">${ic('left')}</button><b>${R.planY} год</b><button class="ib" data-act="planY" data-arg="1" aria-label="Следующий год">${ic('right')}</button></div>`;
  return h;
}
function planPage(){return R.plan==='year'?planYearView():R.plan==='pf'?planFactView():forecastView()}

// ---------- прогноз ----------
function forecastView(){
  const n=R.fcN,f=forecast(n),now=cashTotal(),last=f[n-1],debtNow=activeLoans().reduce((s,l)=>s+loanBalance(l),0);
  const minC=f.reduce((a,r)=>r.cash<a.cash?r:a,f[0]),minF=f.reduce((a,r)=>r.free<a.free?r:a,f[0]),planned=f.filter(r=>r.src==='plan').length;
  const gm=f[0].toGoals;
  let warn='';
  if(minC.cash<0) warn=`<div class="note" style="background:var(--exp-soft)"><b class="exp">${mIn(minC.m)[0].toUpperCase()+mIn(minC.m).slice(1)} денег может не хватить: ${money(minC.cash)}.</b> Сократите траты, перенесите покупку по цели или найдите доп. доход.</div>`;
  else if(minF.free<0) warn=`<div class="note" style="background:var(--warn-soft)"><b>Денег хватает, но на все цели не успеваете отложить.</b> ${mIn(minF.m)[0].toUpperCase()+mIn(minF.m).slice(1)} не хватит ${money(-minF.free)} сверх отложенного. Сдвиньте срок цели или уменьшите сумму.</div>`;
  else warn=`<div class="note" style="background:var(--inc-soft)"><b class="inc">Денег хватает на все платежи и цели.</b> Самый низкий остаток — ${money(minC.cash)} ${mIn(minC.m)}.</div>`;
  const rows=f.map(r=>`<tr><td>${mLbl(r.m)}${r.src==='plan'?' <span class="pill pri">план</span>':''}${r.spent.length?`<small class="muted" style="display:block">покупка: ${r.spent.map(esc).join(', ')}</small>`:''}</td><td class="inc">${nf.format(r.inc)}</td><td>${nf.format(r.exp+r.goalSpend)}</td><td>${nf.format(r.loans)}</td><td class="${r.cash<0?'exp':''}" style="font-weight:500">${nf.format(r.cash)}</td></tr>`).join('');
  return `<div class="seg" style="background:var(--surface)">${[[6,'На 6 месяцев'],[12,'На 12 месяцев']].map(([v,t2])=>`<button data-act="fcN" data-arg="${v}" aria-pressed="${n===v}">${t2}</button>`).join('')}</div>`+
  card(`Деньги через ${n} мес.`,mName(last.m),`<div class="row"><span class="big ${last.cash<0?'exp':''}">${money(last.cash)}</span><span class="pill ${last.cash>=now?'inc':'exp'}">${sgn(last.cash-now)} к сегодня</span></div>
    <div class="cols"><div><span class="small muted">Свободно, сверх целей</span><b class="b ${last.free<0?'exp':''}">${money(last.free)}</b></div><div><span class="small muted">Долг по кредитам</span><b class="b">${money(debtNow)} → ${money(last.debt)}</b></div></div>
    ${warn}
    ${lineChart([{vals:f.map(r=>r.cash),col:'var(--primary)',fill:true},{vals:f.map(r=>r.free),col:'var(--inc)',dash:true}],f.map(r=>mShort(r.m)),{label:'Прогноз денег по месяцам'})}
    ${legend([['var(--primary)','Все деньги на конец месяца'],['var(--inc)','Свободно после целей',1]])}`)+
  `<section class="card"><div class="card-h"><h2>По месяцам</h2><span>₸</span></div><div class="tw"><table class="rep"><tr><th>Месяц</th><th>Доходы</th><th>Расходы</th><th>Кредиты</th><th>На конец</th></tr>${rows}</table></div>
   <div class="card-b"><div class="note">Сейчас у вас ${money(now)}. ${planned?`Месяцы с меткой «план» взяты из годового плана. `:''}${planned<n?`Где плана нет, доходы и расходы — это регулярные платежи плюс обычные траты ≈ ${money(variableSpend())} в месяц (среднее за прошлые месяцы без регулярных). `:''}Кредиты — по графику платежей. ${gm?`На цели нужно откладывать ≈ ${money(gm)} в месяц: эти деньги остаются у вас, но они уже заняты, поэтому «свободно» меньше. В месяц срока цель считается потраченной. `:''}Проценты по депозитам учтены. Прогноз за текущий месяц — с завтрашнего дня.</div></div></section>`+
  (planned?'':card('Точнее с годовым планом','',`<span>Составьте план доходов и расходов на год: прогноз будет считать по нему, а в «План-факт» вы увидите, где отклонились.</span>`,more('Составить план','planTab','year')));
}

// ---------- годовой план ----------
const planSides=[['inc','Доходы','income'],['exp','Расходы','expense']];
function planYearView(){
  const y=R.planY,p=planOf(y),prev=planOf(String(+y-1));
  if(!p) return card(`План на ${y} год`,'ещё не составлен',`<span>Запишите, сколько планируете получать и тратить каждый месяц по категориям. Можно начать с черновика: приложение возьмёт ваши средние доходы и расходы за последние месяцы, лимиты бюджета и годовые платежи (страховка и т. п.) в нужный месяц. Потом поправите цифры.</span>`)+
    `<button class="btn" data-act="planDraft">Составить черновик по моим данным</button>${prev?`<button class="btn out" data-act="planCopy">Скопировать план ${+y-1} года</button>`:''}<button class="btn text" data-act="planEmpty">Заполнить с нуля</button>${y===String(TODAY.getFullYear())&&TODAY.getMonth()>=9?`<button class="btn out" data-act="planY" data-arg="1">Составить план на ${+y+1} год</button>`:''}`;
  const nextHint=y===String(TODAY.getFullYear())&&TODAY.getMonth()>=9&&!planOf(String(+y+1))?card(`Пора составить план на ${+y+1} год`,'',`<span>До нового года осталось немного. Черновик соберётся из ваших данных за последние месяцы.</span>`,more(`План на ${+y+1}`,'planY','1')):'';
  const I=sum12(p.inc),E=sum12(p.exp),sv=I-E;
  const loansY=activeLoans().reduce((s,l)=>s+loanSchedule(l).filter(r=>r.date.slice(0,4)===y).reduce((a,r)=>a+r.pay,0),0);
  const list=(side,title,type)=>{const o=p[side]||{},cats=Object.keys(o).sort((a,b)=>o[b].reduce((s,v)=>s+v,0)-o[a].reduce((s,v)=>s+v,0));
    const rows=cats.map(c=>{const a=o[c],tot=a.reduce((s,v)=>s+(+v||0),0),mn=Math.min(...a),mx=Math.max(...a);
      return `<button class="tx" data-act="planCat" data-arg="${side}|${esc(c)}">${catIcon(c)}<div class="t"><b>${esc(c)}</b><span>${mn===mx?money(mn)+' в месяц':`от ${k(mn)} до ${k(mx)} в месяц`}</span></div><div class="a ${side==='inc'?'inc':''}">${money(tot)}<small>за год</small></div></button>`}).join('');
    return listCard(title,money(sum12(o))+' за год',rows||`<div class="empty">Пока пусто</div>`,more('+ '+(side==='inc'?'Доход':'Расход'),'planAdd',side))};
  const months=MONTHS.map((n2,i)=>{const pm=planMonth(y+'-'+pad(i+1))||{inc:0,exp:0};return `<tr><td>${n2}</td><td class="inc">${nf.format(pm.inc)}</td><td>${nf.format(pm.exp)}</td><td class="${pm.inc-pm.exp<0?'exp':''}">${nf.format(pm.inc-pm.exp)}</td></tr>`}).join('');
  return nextHint+card(`План на ${y} год`,'доходы и расходы по категориям',`<div class="cols"><div><span class="small muted">Доходы</span><b class="big inc" style="font-size:22px">${money(I)}</b></div><div><span class="small muted">Расходы</span><b class="big" style="font-size:22px">${money(E)}</b></div></div>
    <div class="row"><span>Останется за год</span><b class="${sv<0?'exp':'inc'}">${sgn(sv)}</b></div>
    <div class="row small"><span class="muted">Норма сбережений по плану</span><b>${I?Math.round(sv/I*100):0}%</b></div>
    ${loansY?`<div class="row small"><span class="muted">Платежи по кредитам за год, по графику</span><b>${money(loansY)}</b></div><div class="row small"><span class="muted">Свободно после кредитов</span><b class="${sv-loansY<0?'exp':''}">${sgn(sv-loansY)}</b></div><span class="small muted">Проценты по кредитам — часть этих платежей, поэтому в расходы плана их добавлять не нужно.</span>`:''}`)+
    list('inc','Доходы','income')+list('exp','Расходы','expense')+
    `<section class="card"><div class="card-h"><h2>По месяцам</h2><span>₸</span></div><div class="tw"><table class="rep"><tr><th>Месяц</th><th>Доходы</th><th>Расходы</th><th>Остаток</th></tr>${months}<tr class="t"><td>Итого</td><td>${nf.format(I)}</td><td>${nf.format(E)}</td><td>${nf.format(sv)}</td></tr></table></div></section>
    <div class="two"><button class="btn out" data-act="planRedo">Пересчитать по данным</button><button class="btn danger" data-act="planClear">Удалить план</button></div>`;
}
function openPlanCat(side,cat){
  const y=R.planY,cur=planOf(y)?.[side]?.[cat],a=cur||Array(12).fill(0);
  const ms=pastMonths(3),avg=ms.length?ms.reduce((s,m)=>s+(summary(m)[side][cat]||0),0)/ms.length:0;
  const same=a.every(v=>v===a[0]);
  sheet(`<h3>${side==='inc'?'Доход':'Расход'}: ${esc(cat)} · ${y}</h3>
    ${avg?`<span class="small muted">В среднем за последние ${ms.length} мес.: ${money(avg)} в месяц.</span>`:''}
    <div class="fld"><label for="pc-all">Одинаково каждый месяц</label><div style="display:flex;gap:8px"><input id="pc-all" inputmode="decimal" value="${same&&a[0]?a[0]:''}" placeholder="${avg?Math.round(avg/1000)*1000:'Сумма'}"><button class="btn out" style="flex:none" data-act="planAll">Во все месяцы</button></div></div>
    <div class="fld"><label>Или по месяцам (например, отпуск в июле, страховка в марте)</label><div class="m12">${MONTHS.map((n2,i)=>`<div class="fld"><label for="pc-${i}">${n2}</label><input id="pc-${i}" inputmode="decimal" value="${a[i]||''}" placeholder="0"></div>`).join('')}</div></div>
    <div id="pcDel"></div>
    <div class="two">${cur?`<button class="btn danger" data-act="planCatDel" data-arg="${side}|${esc(cat)}">Убрать</button>`:`<button class="btn out" data-act="closeSheet">Отмена</button>`}<button class="btn" data-act="planCatSave" data-arg="${side}|${esc(cat)}">Сохранить</button></div>`,'План по категории');
}

// ---------- план-факт ----------
function planFactView(){
  const y=R.planY,p=planOf(y),cy=String(TODAY.getFullYear());
  if(!p) return card(`План-факт ${y}`,'',`<span>Чтобы сравнить план и факт, сначала составьте план на ${y} год.</span>`,more('Составить план','planTab','year'));
  if(y>cy) return card(`План-факт ${y}`,'',`<span>Этот год ещё не начался. Факт появится, когда начнёте записывать операции ${y} года.</span>`);
  const last=y<cy?12:TODAY.getMonth()+1,f0=firstOpMonth(),ms=Array.from({length:last},(_,i)=>y+'-'+pad(i+1)).filter(m=>m>=f0);
  if(!ms.length) return card(`План-факт ${y}`,'',`<span>За ${y} год операций нет: сравнивать не с чем.</span>`);
  const data=ms.map(m=>({m,p:planMonth(m)||{inc:0,exp:0},f:factMonth(m)}));
  const tot=data.reduce((a,d)=>({pi:a.pi+d.p.inc,pe:a.pe+d.p.exp,fi:a.fi+d.f.income,fe:a.fe+d.f.expense}),{pi:0,pe:0,fi:0,fe:0});
  const pct=(f,p2)=>p2?Math.round(f/p2*100)+'%':'—';
  const cell=(f,p2,inv)=>`<td><span class="${p2&&(inv?f>p2*1.05:f<p2*.95)?(inv?'exp':'warn'):''}">${nf.format(f)}</span><small>${nf.format(p2)}</small></td>`;
  const rows=data.map(d=>{const dv=(d.f.income-d.f.expense)-(d.p.inc-d.p.exp);return `<tr><td>${MONTHS[+d.m.slice(5)-1].slice(0,3)}${d.m===curM?' <span class="pill mut">идёт</span>':''}</td>${cell(d.f.income,d.p.inc)}${cell(d.f.expense,d.p.exp,1)}<td class="${dv>=0?'inc':'exp'}">${dv>=0?'+':'−'}${nf.format(Math.abs(dv))}</td></tr>`}).join('');
  const M=R.pfM&&R.pfM.slice(0,4)===y&&R.pfM<=ms[ms.length-1]?R.pfM:ms[ms.length-1];
  const pi=+M.slice(5)-1,F=factMonth(M);
  const det=(side,title)=>{const o=p[side]||{},fact=side==='inc'?F.inc:F.exp,cats=[...new Set([...Object.keys(o).filter(c=>o[c][pi]),...Object.keys(fact)])].sort((a,b)=>(fact[b]||0)-(fact[a]||0));
    return cats.length?`<div class="grp"><span>${title}</span><span>факт / план</span></div>`+cats.map(c=>{const pl=o[c]?+o[c][pi]||0:0,fa=fact[c]||0,x=pl?fa/pl:1,bad=side==='exp'?fa>pl*1.05:fa<pl*.95;
      return `<div class="tx" style="align-items:flex-start;cursor:default">${catIcon(c,true)}<div class="t" style="gap:5px"><div class="row"><b>${esc(c)}</b><span class="small ${pl?bad?(side==='exp'?'exp':'warn'):'muted':'warn'}">${pl?(side==='exp'?(fa>pl?'больше на '+money(fa-pl):'осталось '+money(pl-fa)):(fa>=pl?'выполнено':'не хватает '+money(pl-fa))):'вне плана'}</span></div>${pl?`<div class="bar"><i class="${side==='inc'?'inc':x>1.05?'exp':x>.9?'warn':''}" style="width:${Math.min(100,x*100)}%"></i></div>`:''}<div class="row small muted"><span>${money(fa)}</span><span>${pl?'план '+money(pl):''}</span></div></div></div>`}).join(''):''};
  return card(y===cy?'С начала года':`Итоги ${y} года`,`${MONTHS[+ms[0].slice(5)-1].toLowerCase()} — ${MONTHS[+ms[ms.length-1].slice(5)-1].toLowerCase()}`,`<div class="cols"><div><span class="small muted">Доходы: ${pct(tot.fi,tot.pi)} плана</span><b class="b inc">${money(tot.fi)}</b><span class="small muted">план ${money(tot.pi)}</span></div><div><span class="small muted">Расходы: ${pct(tot.fe,tot.pe)} плана</span><b class="b ${tot.fe>tot.pe?'exp':''}">${money(tot.fe)}</b><span class="small muted">план ${money(tot.pe)}</span></div></div>
    <div class="row"><span>Отложено</span><b class="${tot.fi-tot.fe>=tot.pi-tot.pe?'inc':'exp'}">${sgn(tot.fi-tot.fe)} <span class="small muted">план ${sgn(tot.pi-tot.pe)}</span></b></div>
    ${ms[0]>y+'-01'?`<span class="small muted">Учёт начат ${mIn(ms[0])}: более ранние месяцы не сравниваются.</span>`:''}${y===cy?'<span class="small muted">Текущий месяц ещё идёт: его план учтён целиком, поэтому расходы сейчас кажутся ниже плана.</span>':''}`)+
  `<section class="card"><div class="card-h"><h2>По месяцам</h2><span>факт, под ним план</span></div><div class="tw"><table class="rep pf"><tr><th>Мес.</th><th>Доходы</th><th>Расходы</th><th>Остаток к плану</th></tr>${rows}</table></div></section>`+
  `<section class="card"><div class="card-h"><h2>${mName(M)}</h2><span>по категориям</span></div><div class="card-b" style="padding-bottom:4px"><div class="chips">${ms.map(m=>`<button class="chip" data-act="pfM" data-arg="${m}" aria-pressed="${m===M}">${mShort(m)}</button>`).join('')}</div></div><div class="list">${det('inc','Доходы')}${det('exp','Расходы')}</div></section>`+
  `<div class="note">Расходы — как в отчёте «Прибыль/убыток»: покупки по категориям, без платежей по кредитам и переводов между счетами.</div>`;
}

// ---------- кредиты: когда закроются, что гасить досрочно, график ----------
function loansExtra(){
  const act=activeLoans();if(!act.length) return '';
  const it=act.map(l=>{const s=loanSchedule(l);return {l,n:s.length,end:s.length?s[s.length-1].date:null,int:s.reduce((a,r)=>a+r.int,0),never:s.never}}).sort((a,b)=>(a.end||'9999').localeCompare(b.end||'9999'));
  const maxN=Math.max(1,...it.map(x=>x.n)),last=it.some(x=>x.never)?null:it.map(x=>x.end).filter(Boolean).sort().pop(),totInt=it.reduce((s,x)=>s+x.int,0);
  const tl=card('Когда закроются кредиты',last?'без долгов: '+mName(last.slice(0,7)).toLowerCase():'',`<div class="cmp">${it.map(x=>`<div class="r"><span title="${esc(x.l.name)}">${esc(x.l.name)}</span><div class="bs"><div class="bb"><i style="width:calc(${x.n/maxN*100}% - 70px);min-width:3px;background:var(--loan)"></i>${x.never?'не гасится':x.end?mShort(x.end.slice(0,7))+' '+x.end.slice(2,4):'—'}</div><div class="bb" style="font-size:11px">${x.n} плат. · переплата ${k(x.int)}</div></div></div>`).join('')}</div>
    <div class="row small"><span class="muted">Осталось заплатить процентов по всем кредитам</span><b class="exp">${money(totInt)}</b></div>`);
  const can=act.some(l=>schemeOf(l)!=='bullet'&&l.rate>0);
  const adv=can?card('Что выгоднее гасить досрочно','',`<div class="fld"><label for="advIn">Сколько готовы внести сверх графика</label><input id="advIn" data-adv="1" inputmode="numeric" value="100 000"></div><div id="advOut">${adviceHtml(100000)}</div>`):'';
  return tl+adv;
}
function adviceHtml(x){
  if(!x) return '<span class="small muted">Введите сумму.</span>';
  const L=earlyAdvice(x);if(!L.length) return '';
  const b=L[0],cards=liveAccs(a=>a.kind==='credit'&&cardDebt(a)>0&&(a.rate??30)>b.l.rate),cush=depositTotal()<cushionTarget();
  let h=`<div class="note"><b>Гасите сначала «${esc(b.l.name)}»</b> — у него самая высокая ставка, ${b.l.rate}%. ${money(b.x)} сверх графика ${b.closed?'закроют его полностью и сэкономят':'сэкономят'} <b class="inc">${money(b.saved)}</b> процентов${b.closed?'':`, кредит закроется на <b>${b.months} мес.</b> раньше`}. Выгоднее уменьшать срок, а не платёж.</div>`;
  if(L.length>1) h+=L.map(a=>`<div class="row small"><span>${esc(a.l.name)} · ${a.l.rate}%</span><b>${a.closed?'закроете':'−'+a.months+' мес.'} · экономия <span class="inc">${money(a.saved)}</span></b></div>`).join('');
  if(cards.length) h+=`<div class="note">Если по ${cards.map(a=>'«'+esc(a.name)+'»').join(', ')} не успеваете погасить долг в льготный период, сначала гасите кредитку: там ${cards[0].rate??30}% годовых.</div>`;
  if(cush) h+=`<div class="note">Подушка безопасности ещё не собрана (${money(depositTotal())} из ${money(cushionTarget())}). Досрочно гасите только деньги сверх неё: без подушки любая неожиданность приведёт к новому кредиту.</div>`;
  return h;
}
function openSched(id,all){
  const l=S.loans.find(x=>x.id===id),rows=loanSchedule(l),show=all?rows:rows.slice(0,12);
  const tp=rows.reduce((s,r)=>s+r.pay,0),ti=rows.reduce((s,r)=>s+r.int,0);
  sheet(`<h3>График: ${esc(l.name)}</h3>
    <div class="cols"><div><span class="small muted">Всего заплатить</span><b class="b">${money(tp)}</b></div><div><span class="small muted">Из них переплата</span><b class="b exp">${money(ti)}</b></div></div>
    ${rows.never?`<div class="note" style="background:var(--exp-soft)"><b class="exp">Платёж меньше начисляемых процентов — долг не уменьшается.</b> Проверьте ставку и платёж в настройках кредита.</div>`:`<span class="small muted">${rows.length} платежей, последний ${rows.length?fmtDate(rows[rows.length-1].date)+' '+rows[rows.length-1].date.slice(0,4):'—'}. Расчёт по текущему остатку ${money(loanBalance(l))}.</span>`}
    <div class="tw" style="margin:0 -16px"><table class="rep"><tr><th>Дата</th><th>Платёж</th><th>Проценты</th><th>Остаток</th></tr>${show.map(r=>`<tr><td>${r.date.slice(8)}.${r.date.slice(5,7)}.${r.date.slice(2,4)}</td><td>${nf.format(r.pay)}</td><td class="exp">${nf.format(r.int)}</td><td>${nf.format(r.bal)}</td></tr>`).join('')}</table></div>
    ${!all&&rows.length>12?`<button class="btn out" data-act="loanSchedAll" data-arg="${l.id}">Показать все ${rows.length}</button>`:''}`,'График платежей');
}

// ---------- отчёт «Динамика»: норма сбережений, доходы и расходы, капитал ----------
function trendReport(){
  const ms=[];let m=firstOpMonth();if(m<mAddM(curM,-11))m=mAddM(curM,-11);while(m<=curM){ms.push(m);m=nextM(m)}
  const rs=ms.map(savingsRate),full=rs.filter(r=>r.m!==curM&&r.income>0),avg=full.length?full.reduce((s,r)=>s+r.saved,0)/full.reduce((s,r)=>s+r.income,0)*100:null;
  const best=full.reduce((a,r)=>!a||r.rate>a.rate?r:a,null),worst=full.reduce((a,r)=>!a||r.rate<a.rate?r:a,null),cur=rs[rs.length-1];
  const trend=full.length>=4?(full.slice(-3).reduce((s,r)=>s+r.rate,0)/3)-(full.slice(0,-3).reduce((s,r)=>s+r.rate,0)/(full.length-3)):null;
  // столбики нормы сбережений
  const W=340,H=170,l=8,r=8,t=20,bt=24,vals=rs.map(x=>x.rate===null?0:Math.max(-60,Math.min(100,x.rate)));let mn=Math.min(0,...vals),mx=Math.max(25,...vals)+8;
  const n=rs.length,bw=(W-l-r)/n,y=v=>t+(H-t-bt)*(1-(v-mn)/(mx-mn));
  const bars=`<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Норма сбережений по месяцам">
    <line x1="${l}" x2="${W-r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/><line x1="${l}" x2="${W-r}" y1="${y(20)}" y2="${y(20)}" stroke="var(--inc)" stroke-dasharray="4 4"/><text x="${W-r}" y="${y(20)-4}" text-anchor="end">цель 20%</text>
    ${rs.map((x,i)=>{const v=vals[i],x0=l+i*bw+bw*.18,w=bw*.64,y1=y(Math.max(0,v)),h2=Math.abs(y(v)-y(0));return `<rect x="${x0}" y="${y1}" width="${w}" height="${Math.max(1,h2)}" rx="2" fill="${v<0?'var(--exp)':x.m===curM?'var(--primary-soft)':'var(--primary)'}" ${x.m===curM?'stroke="var(--primary)"':''}/>
      ${x.rate===null?'':`<text x="${x0+w/2}" y="${v<0?y(v)+12:y1-4}" text-anchor="middle" style="font-size:${n>8?9:11}px">${Math.round(x.rate)}</text>`}<text x="${x0+w/2}" y="${H-6}" text-anchor="middle" style="font-size:${n>8?9.5:11}px">${mShort(x.m).slice(0,n>8?1:3)}</text>`}).join('')}
  </svg>`;
  const mxv=Math.max(1,...rs.map(x=>Math.max(x.income,x.out)));
  const flows=rs.slice().reverse().map(x=>`<div class="r" style="grid-template-columns:52px 1fr 78px"><span>${mLbl(x.m)}</span><div class="bs"><div class="bb"><i style="width:${x.income/mxv*100}%;min-width:2px;background:var(--inc)"></i></div><div class="bb"><i style="width:${x.out/mxv*100}%;min-width:2px;background:var(--exp)"></i></div></div><b class="small ${x.saved>=0?'inc':'exp'}" style="text-align:right">${sgn(x.saved).replace(' ₸','')}</b></div>`).join('');
  const pts=ms.map(m2=>({m:m2,v:netWorth(m2===curM?undefined:nextM(m2)+'-01')}));
  return card('Норма сбережений','доля дохода, которая осталась',`<div class="row"><div><span class="big">${avg===null?'—':Math.round(avg)+'%'}</span><div class="small muted">в среднем за ${full.length} мес.</div></div>${cur.rate!==null?`<span class="pill ${cur.rate>=20?'inc':cur.rate>=0?'warn':'exp'}">${mShort(curM)}: ${Math.round(cur.rate)}% · месяц идёт</span>`:''}</div>
    ${bars}
    ${best&&worst&&best!==worst?`<div class="row small"><span class="muted">Лучший месяц</span><b class="inc">${mName(best.m)} · ${Math.round(best.rate)}%</b></div><div class="row small"><span class="muted">Худший месяц</span><b class="${worst.rate<0?'exp':''}">${mName(worst.m)} · ${Math.round(worst.rate)}%</b></div>`:''}
    ${trend!==null?`<div class="row small"><span class="muted">Последние 3 мес. к предыдущим</span><b class="${trend>=0?'inc':'exp'}">${trend>=0?'+':'−'}${Math.abs(Math.round(trend))} п.п.</b></div>`:''}
    <div class="note">Норма сбережений = (доходы − расходы − платежи по кредитам) / доходы. Хороший ориентир — 20% и выше: так копится подушка и цели.</div>`)+
  `<section class="card"><div class="card-h"><h2>Доходы и расходы</h2><span style="display:inline-flex;gap:10px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--inc)"></i> доходы</span><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--exp)"></i> расходы с кредитами</span></span></div><div class="card-b"><div class="cmp">${flows}</div><span class="small muted">Справа — сколько осталось за месяц.</span></div></section>`+
  nwChart(pts);
}

// ---------- главная: быстрый ввод, подсказки, прогноз, пропущенные автоплатежи ----------
function quickCard(){
  const t=R.qt||'expense',accs=accsFor(t);if(!accs.length) return '';
  const la=S.remLast!==false?(S.lastAcc||{})[t]:null,a=R.qa&&acc(R.qa)&&!acc(R.qa).archived?R.qa:la&&acc(la)&&!acc(la).archived?la:accs[0].id;R.qa=a;
  const cats=frequentCats(t,7),A=acc(a);
  return `<section class="card"><div class="card-h"><h2>Быстрый ввод</h2><span>сумма → категория, и записано</span></div><div class="card-b">
    <div class="seg" style="max-width:220px">${[['expense','Расход'],['income','Доход']].map(([k2,n2])=>`<button data-act="qaType" data-arg="${k2}" aria-pressed="${t===k2}">${n2}</button>`).join('')}</div>
    <div class="qa"><input id="qa-amt" inputmode="decimal" placeholder="0 ${SYM[A.cur]||A.cur}" value="${esc(R.qaAmt||'')}" aria-label="Сумма" autocomplete="off"><select id="qa-acc" aria-label="Счёт">${accs.map(x=>`<option value="${x.id}" ${x.id===a?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
    <div class="qchips" style="padding-bottom:0">${cats.map(c=>`<button class="qchip" data-act="qaSave" data-arg="${esc(c)}"><i style="background:${catColor(c)}"></i><span>${esc(subOf(c)||c)}${subOf(c)?`<small>${esc(mainOf(c))}</small>`:''}</span></button>`).join('')}<button class="qchip more" data-act="qaMore"><span>Ещё…</span></button></div>
    ${(S.templates||[]).length?`<div class="qlabel" style="margin:4px 0 0">Шаблоны — одно нажатие</div><div class="chips">${S.templates.map(x=>`<button class="chip" data-act="tplUse" data-arg="${x.id}">${esc(x.name)} · ${k(x.amount)}</button>`).join('')}</div>`:''}
  </div></section>`;
}
function tipsCard(){
  const T=spendTips(),dim=dimOf(curM),pmG=MONTHS_G[+T.pm.slice(5)-1];
  const bud=Object.keys(S.budgets).filter(c=>!subOf(c)).map(c=>{const sp=spentFor(c,summary(curM)),l=S.budgets[c];return {c,x:sp/l,sp,l}}).filter(b=>b.x<1&&b.x>T.day/dim+.2&&b.sp>5000).sort((a,b)=>b.x-a.x).slice(0,2);
  if(T.day<3&&!T.list.length) return '';
  const items=T.list.slice(0,3).map(x=>['warn',`«${esc(x.c)}»: ${money(x.x)} — на <b>${money(x.d)}</b> больше${x.p!==null?` (+${Math.round(x.p)}%)`:''}, чем за 1–${T.day} ${pmG}.`]);
  for(const b of bud) items.push(['warn',`«${esc(b.c)}»: потрачено ${Math.round(b.x*100)}% лимита, а прошло ${Math.round(T.day/dim*100)}% месяца. В день можно ещё ${money((b.l-b.sp)/Math.max(1,dim-T.day+1))}.`]);
  const d=T.total.x-T.total.y;
  if(!items.length) items.push(['inc',`Расходы не выросли: ${money(T.total.x)} против ${money(T.total.y)} за те же дни ${pmG}.`]);
  else items.unshift([d>0?'exp':'inc',`Всего расходы ${money(T.total.x)}: ${d>0?'на '+money(d)+' больше':'на '+money(-d)+' меньше'}, чем за 1–${T.day} ${pmG}.`]);
  return `<section class="card"><div class="card-h"><h2>Подсказки</h2><span>сравнение с прошлым месяцем</span></div><div style="padding-bottom:6px">${items.map(([c,t2])=>`<div class="ins"><i style="background:var(--${c})"></i><span>${t2}</span></div>`).join('')}</div></section>`;
}
function forecastCard(){
  const f=forecast(12),now=cashTotal(),e=f[0],m6=f[5],m12=f[11],low=f.reduce((a,r)=>r.cash<a.cash?r:a,f[0]);
  const row=(lb,r)=>`<div class="row"><span class="muted">${lb}</span><b class="${r.cash<0?'exp':''}">${money(r.cash)} <span class="small ${r.cash>=now?'inc':'exp'}">${sgn(r.cash-now)}</span></b></div>`;
  return card('Прогноз денег','сейчас '+money(now),`${row('Конец месяца, '+dimOf(curM)+' '+MONTHS_G[TODAY.getMonth()],e)}${row('Через полгода, '+mName(m6.m).toLowerCase(),m6)}${row('Через год, '+mName(m12.m).toLowerCase(),m12)}
    ${low.cash<0?`<div class="note" style="background:var(--exp-soft)"><b class="exp">${mIn(low.m)[0].toUpperCase()+mIn(low.m).slice(1)} может не хватить ${money(-low.cash)}.</b></div>`:''}
    <span class="small muted">С учётом регулярных платежей, кредитов по графику, обычных трат и целей.</span>`,more('Подробный прогноз','goPlan','fc')+more('Годовой план','goPlan','year'));
}
function gapCard(){
  const g=S.autoGap;if(!g) return '';
  const L=autoRange(g.from,g.to,true).sort((a,b)=>a.date.localeCompare(b.date)),onDay=S.ops.filter(o=>o.date===g.from&&!o.auto&&!o.rec).length;
  if(!L.length&&!onDay){delete S.autoGap;save(true);return ''}
  return card('Приложение перешло на настоящую дату','',`<span>Раньше «сегодня» было зашито как ${fmtDate(g.from)} ${g.from.slice(0,4)}. Теперь дата берётся с вашего телефона или компьютера.</span>
    ${L.length?`<div class="note" style="display:flex;flex-direction:column;gap:3px"><b>С ${fmtDate(g.from)} по расписанию должны были записаться автоплатежи (${L.length}):</b>${L.slice(0,8).map(x=>`<div class="row"><span>${fmtDate(x.date)} · ${esc(x.name)}</span><b class="${x.type==='income'?'inc':'exp'}">${money(x.amount,x.cur)}</b></div>`).join('')}${L.length>8?`<span>и ещё ${L.length-8}</span>`:''}</div>`:''}
    ${onDay?`<span class="small muted">На ${fmtDate(g.from)} записано операций: ${onDay}. Если среди них есть те, что были в другие дни, поправьте дату в «Операциях».</span>`:''}`,
    (L.length?more('Не записывать','gapSkip')+`<button class="tbtn" style="color:#fff;background:var(--primary);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="gapApply">Записать ${L.length}</button>`:more('Понятно','gapSkip')));
}

// ---------- курсы валют ----------
const FX={last:null};
try{FX.last=JSON.parse(localStorage.getItem('myfin-fx')||'null')}catch(e){}
function ratesCard(){
  const man=S.rateManual||{},M=!!S.fxManual,add=Object.keys(CUR).filter(c=>c!=='KZT'&&S.rates[c]===undefined);
  return `<section class="card"><div class="card-h"><h2>Курсы валют</h2><span>за 1 единицу, в тенге</span></div>
    <label class="srow"><span>Обновлять курсы автоматически<small>${M?'Выключено: курсы меняете только вы':'Раз в день по рыночному курсу'}</small></span><input type="checkbox" class="switch" id="fxAuto" ${M?'':'checked'}></label>
    ${Object.keys(S.rates).map(c=>`<div class="srow"><span>${CUR[c]?.n||esc(c)} · ${esc(c)}<small>${money(1,c)} = ${money(S.rates[c])}${M?'':` · ${man[c]?'вручную':'авто'}`}${!M&&man[c]?` <button class="tbtn" style="padding:0 0 0 6px" data-act="rateAuto" data-arg="${esc(c)}">вернуть авто</button>`:''}</small></span><input inputmode="decimal" data-rate="${esc(c)}" value="${S.rates[c]}" aria-label="Курс ${esc(c)}"></div>`).join('')}
    ${add.length?`<div class="srow"><span>Добавить валюту</span><select id="fxAdd" aria-label="Добавить валюту"><option value="">выбрать…</option>${add.map(c=>`<option value="${c}">${c} · ${CUR[c].n}</option>`).join('')}</select></div>`:''}
    <div class="card-b"><span class="small muted">${M?'Курсы задаёте вы: впишите новый курс в поле справа, и он сохранится. Приложение само их не меняет, даже после обмена валюты. Курс конкретной покупки или обмена можно указать прямо в операции.':`${S.ratesAuto?`Последнее обновление: ${fmtDate(S.ratesAuto)} ${S.ratesAuto.slice(0,4)}.`:'Курсы обновятся сами, когда приложение подключится к облаку.'} Без интернета используются последние загруженные. Если поправить курс вручную, приложение его запомнит и не будет менять, пока не нажмёте «вернуть авто». Чтобы менять все курсы только самому, выключите переключатель выше.`}</span></div></section>`;
}
function fxApply(x){
  if(!x||!x.rates||!/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')) return;
  if(S.ratesAuto&&x.date<S.ratesAuto&&!Object.keys(S.rateManual||{}).length) return;
  const ch=applyAutoRates(x.rates,x.date);save(true);
  const open=typeof layersOpen==='function'&&layersOpen();
  if(!open&&(ch||R.page==='settings')) render();
}
(async()=>{
  try{
    if(!window.claude||typeof claude.use!=='function') return;
    const db=await claude.use('db');if(!db) return;
    const snap=await db.doc('fx/latest').get();if(!snap.exists) return;
    const d=snap.data(),clean={};
    for(const c of Object.keys(CUR)){const v=Number(d.rates&&d.rates[c]);if(c!=='KZT'&&v>0&&v<1e6)clean[c]=Math.round(v*10000)/10000}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date||''))||!Object.keys(clean).length) return;
    FX.last={date:String(d.date),rates:clean};
    try{localStorage.setItem('myfin-fx',JSON.stringify(FX.last))}catch(e){}
    fxApply(FX.last);
  }catch(e){}
})();

// ---------- начать с чистого листа ----------
function emptyState(){
  return {v:10,accounts:[],loans:[],ops:[],debts:[],rates:{...S.rates},ratesDate:S.ratesDate,ratesAuto:S.ratesAuto,rateManual:S.fxManual?{...(S.rateManual||{})}:{},fxManual:S.fxManual,remLast:S.remLast,subcats:S.subcats||{},budgets:{},recurring:[],
    goals:[{id:'cushion',name:'Подушка безопасности',auto:true}],ui:S.ui,pin:S.pin,lastAuto:TODAY_ISO,realDate:TODAY_ISO,templates:[],cushionMonths:S.cushionMonths||3,customCats:S.customCats||{expense:[],income:[]},plans:{}};
}

// ---------- действия ----------
const planArg=a=>{const i=a.indexOf('|');return [a.slice(0,i),a.slice(i+1)]};
Object.assign(ACT,{
  planTab:a=>{R.plan=a;R.page='plan';render();window.scrollTo(0,0)},
  goPlan:a=>{R.plan=a;go('plan')},
  planY:a=>{R.planY=String(+R.planY+(+a));render()},
  fcN:a=>{R.fcN=+a;render()},
  pfM:a=>{R.pfM=a;render()},
  planDraft:()=>{S.plans=S.plans||{};S.plans[R.planY]=planDraft(R.planY);save();closeSheet();render();toast('Черновик плана готов. Нажмите на категорию, чтобы поправить суммы')},
  planEmpty:()=>{planEnsure(R.planY);save();render()},
  planCopy:()=>{S.plans[R.planY]=JSON.parse(JSON.stringify(planOf(String(+R.planY-1))));save();render();toast(`План ${+R.planY-1} года скопирован`)},
  planRedo:()=>sheet(`<h3>Пересчитать план ${R.planY}?</h3><span class="small muted">Все суммы плана заменятся средними за последние месяцы и лимитами бюджета. Ваши правки пропадут.</span><div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn" data-act="planDraft">Пересчитать</button></div>`,'План'),
  planClear:()=>sheet(`<h3>Удалить план на ${R.planY} год?</h3><span class="small muted">Операции и бюджет не изменятся.</span><div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn danger" data-act="planClear2">Удалить</button></div>`,'План'),
  planClear2:()=>{delete S.plans[R.planY];save();closeSheet();render();toast('План удалён')},
  planCat:a=>{const [side,c]=planArg(a);openPlanCat(side,c)},
  planAdd:side=>{const p=planOf(R.planY)||{inc:{},exp:{}},L=(side==='inc'?INC_CATS:EXP_CATS).filter(c=>!(p[side]||{})[c]);
    sheet(`<h3>${side==='inc'?'Доход':'Расход'} в план</h3><div class="catgrid">${L.map(c=>`<button data-act="planCat" data-arg="${side}|${esc(c)}">${catIcon(c)}<span>${esc(c)}</span></button>`).join('')}</div>`,'Категория плана')},
  planAll:()=>{const v=val('pc-all');for(let i=0;i<12;i++){const e=document.getElementById('pc-'+i);if(e)e.value=v}},
  planCatSave:a=>{const [side,c]=planArg(a),arr=Array.from({length:12},(_,i)=>Math.round(calc(val('pc-'+i))||0));const p=planEnsure(R.planY);p[side]=p[side]||{};
    if(arr.some(v=>v))p[side][c]=arr;else delete p[side][c];save();closeSheet();render();toast(`«${c}»: ${money(arr.reduce((s,v)=>s+v,0))} за год`)},
  planCatDel:a=>{const [side,c]=planArg(a);delete planEnsure(R.planY)[side][c];save();closeSheet();render();toast(`«${c}» убрана из плана`)},
  loanSched:a=>openSched(a), loanSchedAll:a=>openSched(a,true),
  qaType:a=>{R.qaAmt=val('qa-amt')||'';R.qt=a;R.qa=null;render()},
  qaSave:(c)=>{const x=calc(val('qa-amt')),t=R.qt||'expense',a=val('qa-acc')||R.qa;
    if(!x){const i=$('#qa-amt');if(i)i.focus();return toast('Сначала введите сумму')}
    if(!acc(a)) return toast('Сначала добавьте счёт');
    addOp({type:t,amount:x,cat:c,acc:a});S.lastAcc=S.lastAcc||{};S.lastAcc[t]=a;save();LAST_ADD=S.ops[S.ops.length-1].id;R.qaAmt='';render();
    const bk=t==='expense'?(S.budgets[c]?c:S.budgets[mainOf(c)]?mainOf(c):null):null;
    if(bk){const sp=spentFor(bk,summary(curM)),l=S.budgets[bk];if(sp>l)return toast(`Записано. Бюджет «${bk}» превышен на ${money(sp-l)}`,'Отменить','undoAdd')}
    toast(`Записано: ${subOf(c)||c} ${money(x,acc(a).cur)}`,'Отменить','undoAdd')},
  qaMore:()=>{const x=calc(val('qa-amt'));openAdd(R.qt||'expense',{acc:val('qa-acc')||R.qa,...(x?{amount:x}:{})})},
  gapApply:()=>{const g=S.autoGap;if(!g)return;const d=autoRange(g.from,g.to);delete S.autoGap;save();render();toast(`Записано: ${d.length} автоплатежей`)},
  gapSkip:()=>{delete S.autoGap;save();render()},
  rateAuto:c=>{if(S.rateManual)delete S.rateManual[c];if(FX.last&&FX.last.rates[c])S.rates[c]=FX.last.rates[c];save();render();toast(`Курс ${c}: снова автоматически`)},
  fresh:()=>sheet(`<h3>Начать с чистого листа?</h3><span class="small muted">Удалятся все счета, операции, кредиты, долги, цели, бюджет и план${typeof SYNC!=='undefined'&&SYNC.db&&SYNC.ready?', в том числе в облаке':''}. Останутся категории, курсы валют и настройки. Сначала скачайте резервную копию.</span><div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn danger" data-act="freshYes">Начать</button></div>`,'Чистый лист'),
  freshYes:()=>{S=emptyState();save();closeSheet();R.page='main';R.tab='dash';R.rp=defaultRp();R.F=defaultF();render();toast('Готово: добавьте свои счета с текущими остатками')}
});
document.addEventListener('change',e=>{if(e.target.id==='qa-acc'){R.qa=e.target.value;const A=acc(R.qa),i=$('#qa-amt');if(A&&i)i.placeholder='0 '+(SYM[A.cur]||A.cur)}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.adv){const o=$('#advOut');if(o)o.innerHTML=adviceHtml(num(e.target.value))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='qa-amt'){e.preventDefault();ACT.qaMore()}});

// ---------- запуск ----------
const autoDone=runAuto();
render();
if(autoDone.length) toast(`Записано автоматически: ${autoDone.map(r=>r.name).join(', ')}`);
if(S.pin) drawLock();

// ---------- страница «Категории» ----------
function catsTabs(){
  const t=R.catsT||'expense',m=R.catsM||curM;
  return `<div class="tabsbar" role="tablist">${[['expense','Расходы'],['income','Доходы'],['manage','Настройка']].map(([k2,n])=>`<button role="tab" data-act="catsT" data-arg="${k2}" aria-selected="${t===k2}">${n}</button>`).join('')}</div>
  ${t==='manage'?'':`<div class="monthbar"><button class="ib" data-act="catsM" data-arg="-1" aria-label="Предыдущий месяц">${ic('left')}</button><b>${mName(m)}</b><button class="ib" data-act="catsM" data-arg="1" aria-label="Следующий месяц" ${m>=curM?'disabled':''}>${ic('right')}</button></div>`}`;
}
function catsPage(){
  if(R.catsT==='manage') return catsManageCard();
  const t=R.catsT||'expense',m=R.catsM||curM,inc=t==='income',sm=summary(m),pm=summary(prevM(m));
  const by=inc?sm.inc:sm.exp,pby=inc?pm.inc:pm.exp,sub=inc?sm.incSub:sm.expSub,total=inc?sm.income:sm.expense,ptotal=inc?pm.income:pm.expense;
  const base=inc?INC_CATS:EXP_CATS,all=[...base,...Object.keys(by).filter(c=>!base.includes(c))];
  const own=c=>(S.customCats?.[t]||[]).includes(c);
  const used=all.filter(c=>by[c]>0).sort((a,b)=>by[b]-by[a]),empty=all.filter(c=>!(by[c]>0));
  const max=used.length?by[used[0]]:1,col=inc?'var(--inc)':'var(--exp)';
  const d=total-ptotal,dTxt=ptotal?`${d>=0?'+':'−'}${money(Math.abs(d))} к ${MONTHS[+prevM(m).slice(5)-1].toLowerCase()}`:'';
  const row=c=>{const v=by[c]||0,pv=pby[c]||0,open=R.catOpen===t+'|'+c,lim=!inc&&S.budgets[c];
    const subs=[...new Set([...subsOf(c),...Object.keys(sub).filter(x=>mainOf(x)===c).map(subOf)])];
    let h=`<button class="tx" style="align-items:flex-start" data-act="catOpen" data-arg="${esc(t+'|'+c)}" aria-expanded="${open}">${catIcon(c)}<div class="t" style="gap:5px"><div class="row"><b>${esc(c)}${own(c)?' <span class="small muted">своя</span>':''}</b><b class="${v?(inc?'inc':''):'muted'}">${money(v)}</b></div>
      ${v?`<div class="bar"><i style="width:${Math.max(2,v/max*100)}%;background:${col}"></i></div>`:''}
      <div class="row small muted"><span>${v&&total?Math.round(v/total*100)+'% от всех':'нет операций'}${subs.length?` · подкат.: ${subs.length}`:''}</span><span>${lim?`лимит ${money(lim)}`:pv?`было ${money(pv)}`:''}</span></div></div></button>`;
    if(open){
      const rest=v-subs.reduce((x,s2)=>x+(sub[c+SEP+s2]||0),0);
      if(subs.length&&rest>0.5) h+=`<div class="tx" style="padding-left:40px">${catIcon(c,true)}<div class="t"><div class="row"><span class="muted">Без подкатегории</span><span>${money(rest)}</span></div></div></div>`;
      h+=subs.map(s2=>{const key=c+SEP+s2,sv=sub[key]||0;return `<div class="tx" style="padding-left:40px">${catIcon(key,true)}<div class="t"><div class="row"><span>${esc(s2)}</span><span class="${sv?'':'muted'}">${money(sv)}</span></div></div>${subsOf(c).includes(s2)?`<button class="tbtn" style="padding:0 4px;color:var(--exp)" data-act="subDel" data-arg="${esc(c)}|${esc(s2)}" aria-label="Удалить подкатегорию ${esc(s2)}">×</button>`:''}</div>`}).join('');
      h+=`<div class="card-f" style="flex-wrap:wrap">${more('Операции','catOps',esc(t+'|'+c))}${more('+ подкатегория','subNew',esc(c))}${inc?'':more(lim?'Изменить лимит':'+ лимит','limit',esc(c))}${own(c)?`<button class="tbtn" style="color:var(--exp)" data-act="catDel" data-arg="${t}|${esc(c)}">Удалить категорию</button>`:''}</div>`;
    }
    return h};
  return card(inc?'Доходы за месяц':'Расходы за месяц',dTxt,`<div class="big ${inc?'inc':''}">${money(total)}</div><span class="small muted">${used.length} из ${all.length} категорий с операциями. Нажмите на категорию, чтобы увидеть подкатегории.</span>`)+
    (used.length?listCard('С операциями','по сумме',used.map(row).join('')):'')+
    (empty.length?listCard(used.length?'Без операций в этом месяце':'Категории','',empty.map(row).join('')):'')+
    `<button class="btn" data-act="catNew" data-arg="${t}">+ Категория ${inc?'дохода':'расхода'}</button>`;
}
Object.assign(ACT,{
  catsT:a=>{R.catsT=a;R.catOpen=null;render()},
  catsM:a=>{const m=R.catsM||curM,n=+a>0?nextM(m):prevM(m);if(n>curM)return;R.catsM=n;render()},
  catsManage:()=>{R.catsT='manage';go('cats')},
  catOpen:a=>{R.catOpen=R.catOpen===a?null:a;render()},
  catOps:a=>{const [t,c]=a.split('|'),m=R.catsM||curM,[y,mo]=m.split('-').map(Number);R.F=defaultF();R.F.preset='custom';R.F.from=m+'-01';R.F.to=iso(new Date(y,mo,0));R.F.cats=[c];R.opQ='';go('main');R.tab='ops';render()}
});
