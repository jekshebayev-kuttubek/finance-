// ================= UI layer (Material / Bluecoins-style) =================
const CAT_COL={'Продукты':'#43A047','Кафе':'#FB8C00','Транспорт':'#1E88E5','Аренда':'#6D4C41','Связь':'#00ACC1','Спорт':'#E53935','Развлечения':'#8E24AA','Одежда':'#D81B60','Здоровье':'#26A69A','Бытовое':'#7CB342','Подарки':'#F4511E','Подписки':'#5E35B1','Отдых':'#039BE5','Другое':'#78909C','Зарплата':'#2E7D32','Подработка':'#558B2F','Бизнес':'#00897B','Подарок':'#F4511E','Кэшбэк':'#0097A7'};
const PALETTE=['#3949AB','#00897B','#C0CA33','#6D4C41','#D81B60','#5E35B1','#039BE5','#F4511E'];
const catColor=c0=>{const c=mainOf(c0);return CAT_COL[c]||PALETTE[[...String(c)].reduce((s,ch)=>s+ch.charCodeAt(0),0)%PALETTE.length]};
const catIcon=(c,sm)=>`<div class="cic${sm?' sm':''}" style="background:${catColor(c)}">${esc(String(subOf(c)||c||'?').slice(0,1))}</div>`;
const catName=c=>subOf(c)?`${esc(mainOf(c))} <span class="muted">›</span> ${esc(subOf(c))}`:esc(c);
const roundIcon=(txt,col,sm)=>`<div class="cic${sm?' sm':''}" style="background:${col}">${txt}</div>`;
// Калькулятор в поле суммы: 1500+2300, 12000/3, 2*4500
const calc=str=>{ // свой разбор выражения: + − × ÷ и скобки, без eval
  const t=String(str??'').replace(/\s/g,'').replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  if(!t) return 0; if(!/^[\d.+\-*/()]+$/.test(t)) return num(t);
  let p=0; const peek=()=>t[p], numTok=()=>{const m=t.slice(p).match(/^\d+(\.\d+)?|^\.\d+/);if(!m)throw 0;p+=m[0].length;return parseFloat(m[0])};
  const factor=()=>{if(peek()==='('){p++;const v=expr();if(t[p++]!==')')throw 0;return v}if(peek()==='-'){p++;return -factor()}return numTok()};
  const term=()=>{let v=factor();while(peek()==='*'||peek()==='/'){const op=t[p++],r2=factor();v=op==='*'?v*r2:(r2===0?NaN:v/r2)}return v};
  const expr=()=>{let v=term();while(peek()==='+'||peek()==='-'){const op=t[p++];v=op==='+'?v+term():v-term()}return v};
  try{const v=expr();if(p!==t.length)return 0;return Number.isFinite(v)&&v>0?round2(v):0}catch(e){return 0}
};
const flowSign=o=>o.type==='transfer'?0:(o.type==='income'||o.type==='loanIn'||(o.type==='debt'&&o.kind==='in'))?1:-1;
const fv=(b,rateY,add,n)=>{const r=rateY/1200;let x=b;for(let i=0;i<n;i++)x=x*(1+r)+add;return x};

const P={
  back:'<path d="M20 12H5M11 6l-6 6 6 6"/>',hash:'<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',alarm:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 2M4 5.5l3-2.5M20 5.5l-3-2.5"/>',
  save:'<path d="M5 3.5h11l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1-1.5z"/><path d="M8 3.5v5h7v-5"/><circle cx="12" cy="15" r="2.5"/>',minusc:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',plusc:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8M12 8v8"/>',grid:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 6.2l2.1 2.1M17.7 15.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 17.8l2.1-2.1M17.7 8.3l2.1-2.1"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>',
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M16 12.5h2M3 9h14V6"/>',
  pie:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12l6 6"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  card:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.3"/>',
  note:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',bank:'<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  ok:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12.2l2.8 2.8L16 9.5"/>',split:'<path d="M12 21v-7M12 14L6 6M12 14l6-8M4 6h4M16 6h4"/>',
  pct:'<path d="M6 18L18 6"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/>',
  swap:'<path d="M5 8h13l-3-3M19 16H6l3 3"/>',trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'
};
const ic=(k,sw=1.9)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`;

const R={page:'main',tab:'dash',opQ:'',calM:curM,calDay:TODAY_ISO,debts:'loans',rp:defaultRp(),rep:'sum'};
function defaultRp(){return {from:curM+'-01',to:eomOf(TODAY_ISO),cmp:'prev'}}
const PAGES=[['main','Главная','home'],['accounts','Счета','wallet'],['budget','Бюджет','pie'],['cats','Категории','tag'],['plan','План и прогноз','trend'],['calendar','Календарь','cal'],['debts','Кредиты и долги','card'],['goals','Цели и депозиты','flag'],['reports','Отчёты','chart']];
const TITLES={plan:'План и прогноз',main:'Мои финансы',accounts:'Счета',budget:'Бюджет',cats:'Категории',calendar:'Календарь',debts:'Кредиты и долги',goals:'Цели и депозиты',reports:'Отчёты',settings:'Настройки'};

// ---------- shell ----------
function renderBar(){
  let tabs='';
  if(R.page==='main') tabs=`<div class="tabsbar" role="tablist">${[['dash','Обзор'],['ops','Операции'],['rem','Напоминания']].map(([k,n])=>`<button role="tab" data-act="tab" data-arg="${k}" aria-selected="${R.tab===k}">${n}</button>`).join('')}</div>`;
  if(R.page==='debts') tabs=`<div class="tabsbar" role="tablist">${[['loans','Кредиты'],['cards','Кредитки'],['owe','Я должен'],['owed','Мне должны']].map(([k,n])=>`<button role="tab" data-act="debts" data-arg="${k}" aria-selected="${R.debts===k}">${n}</button>`).join('')}</div>`;
  if(R.page==='reports'){
    tabs=`<div class="tabsbar" role="tablist">${[['sum','Итоги'],['trend','Динамика'],['dds','ДДС'],['pl','Прибыль/убыток'],['nw','Капитал']].map(([k,n])=>`<button role="tab" data-act="rep" data-arg="${k}" aria-selected="${R.rep===k}">${n}</button>`).join('')}</div>`;
    if(R.rep!=='nw'&&R.rep!=='trend'){const P=R.rp,first=S.ops.reduce((m,o)=>o.date<m?o.date:m,TODAY_ISO);
      tabs+=`<div class="monthbar pbar"><button class="ib" data-act="repM" data-arg="-1" aria-label="Предыдущий период" ${P.to<first?'disabled':''}>${ic('left')}</button><button class="plbl" data-act="repPick">${ic('cal').replace('<svg','<svg width="16" height="16" style="vertical-align:-3px"')} ${esc(rangeLabel(P.from,P.to))}</button><button class="ib" data-act="repM" data-arg="1" aria-label="Следующий период" ${P.to>=TODAY_ISO?'disabled':''}>${ic('right')}</button></div>`;}
  }
  if(R.page==='plan') tabs=planTabs();
  if(R.page==='cats') tabs=catsTabs();
  if(R.page==='calendar') tabs=`<div class="monthbar"><button class="ib" data-act="calM" data-arg="-1" aria-label="Предыдущий месяц">${ic('left')}</button><b>${mName(R.calM)}</b><button class="ib" data-act="calM" data-arg="1" aria-label="Следующий месяц" ${R.calM>=curM?'disabled':''}>${ic('right')}</button></div>`;
  $('#barWrap').innerHTML=`<div class="appbar"><button class="ib" data-act="drawer" aria-label="Меню">${ic('menu',2.1)}</button><h1>${TITLES[R.page]}</h1>
    <button class="ib" data-act="search" aria-label="Поиск">${ic('search',2.1)}</button>${R.page!=='settings'?`<button class="ib" data-act="go" data-arg="settings" aria-label="Настройки">${ic('gear',2)}</button>`:''}</div>${tabs}`;
}
function render(){
  renderBar();
  const fn={plan:()=>planPage(),main:()=>({dash,ops:opsPage,rem:remPage})[R.tab](),accounts:accountsPage,budget:budgetPage,cats:()=>catsPage(),calendar:calendarPage,debts:debtsPage,goals:goalsPage,reports:reportsPage,settings:settingsPage}[R.page];
  $('#view').innerHTML=fn();
  $('#fab').hidden=R.page==='settings';
  const c=fabCtx(); const fl=c?c.label():''; $('#fab').className='fab'+(fl?' ext':''); $('#fab').setAttribute('aria-label',fl||'Добавить операцию');
  $('#fab').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>${fl?`<span>${fl}</span>`:''}`;
}
function openDrawer(){
  const nw=netWorth();
  $('#drawerLayer').innerHTML=`<div class="scrim" data-act="closeDrawer"></div><aside class="drawer" aria-label="Меню"><div class="dh"><b>Мои финансы</b><span>Деньги сейчас</span><strong>${money(cashTotal())}</strong></div>
  <nav>${PAGES.map(([k,n,i])=>`<button data-act="go" data-arg="${k}" ${R.page===k?'aria-current="page"':''}>${ic(i)}${n}</button>`).join('')}<hr><button data-act="xlsx">${ic('down')}Экспорт в Excel</button><button data-act="go" data-arg="settings" ${R.page==='settings'?'aria-current="page"':''}>${ic('gear')}Настройки</button></nav></aside>`;
}
function go(page){R.page=page;$('#drawerLayer').innerHTML='';render();window.scrollTo(0,0)}
function sheet(html,label){$('#sheetLayer').innerHTML=`<div class="scrim" style="z-index:60" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-label="${label}"><div class="in"><div class="grab"></div>${html}</div></div>`}
const closeSheet=()=>{$('#sheetLayer').innerHTML=''};
let LAST_DEL=null, LAST_ADD=null, AGAIN=false;
function toast(m,btn,act){document.querySelectorAll('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.innerHTML=esc(m)+(btn?` <button class="tbtn" style="color:#90CAF9;padding:0 0 0 12px" data-act="${act}">${btn}</button>`:'');document.body.appendChild(t);setTimeout(()=>t.remove(),btn?5000:2600)}
const card=(title,sub,body,foot)=>`<section class="card"><div class="card-h"><h2>${title}</h2>${sub?`<span>${sub}</span>`:''}</div><div class="card-b">${body}</div>${foot?`<div class="card-f">${foot}</div>`:''}</section>`;
const listCard=(title,sub,rows,foot)=>`<section class="card">${title?`<div class="card-h"><h2>${title}</h2>${sub?`<span>${sub}</span>`:''}</div>`:''}<div class="list">${rows}</div>${foot?`<div class="card-f">${foot}</div>`:''}</section>`;
const more=(label,act,arg='')=>`<button class="tbtn" data-act="${act}" data-arg="${arg}">${label}</button>`;

// ---------- rows ----------
function txRow(o){
  const a=acc(o.acc), cur=a?.cur||'KZT';
  const tags=(o.labels||[]).map(l=>`<i class="lab">${esc(l)}</i>`).join('')+(o.cleared?'<i class="chk" title="Сверено">✓</i>':'');
  let icon,title,sub,amt,cls='';
  if(o.type==='income'){icon=catIcon(o.cat);title=o.note||o.cat.replace(SEP,' · ');sub=(o.note?o.cat+' · ':'')+a?.name;amt=sgn(o.amount,cur);cls='inc'}
  if(o.type==='expense'){const ps=parts(o);icon=ps.length>1?roundIcon('÷','#546E7A'):catIcon(o.cat);title=o.note||(ps.length>1?'Разделённый чек':o.cat);sub=(ps.length>1?ps.map(p=>p.cat).join(', '):(o.note?o.cat:''))+(ps.length>1||o.note?' · ':'')+a?.name;amt=sgn(-o.amount,cur);cls='exp'}
  if(o.type==='transfer'){icon=roundIcon(ic('swap',2.2).replace('<svg','<svg width="20" height="20"'),'#1E88E5');title=o.note||'Перевод';sub=a?.name+' → '+(acc(o.to)?.name||'')+(o.fee?' · комиссия '+money(o.fee,cur):'');amt=money(o.amount,cur)}
  if(o.type==='loan'){const l=S.loans.find(x=>x.id===o.loan);icon=roundIcon('%','#F57C00');title=(l?l.name:'Платёж по кредиту')+(o.early?' · досрочно':'');sub=`тело ${k(o.amount-(o.interest||0))} · проценты ${k(o.interest||0)} · ${a?.name}`;amt=sgn(-o.amount,cur);cls='exp'}
  if(o.type==='loanIn'){icon=roundIcon('%','#F57C00');title='Получен кредит';sub=(o.note||'')+' · '+a?.name;amt=sgn(o.amount,cur);cls='inc'}
  if(o.type==='debt'){const d=S.debts.find(x=>x.id===o.debt);const out=o.kind==='out';icon=roundIcon(esc((d?.person||'?')[0]),out?'#E53935':'#2E9D4E');title=(o.note||'Долг')+': '+(d?.person||'');sub=a?.name+(o.debtAmount&&d&&d.cur!==cur?' · '+money(o.debtAmount,d.cur):'');amt=sgn(out?-o.amount:o.amount,cur);cls=out?'exp':'inc'}
  if(o.time) sub=o.time+' · '+sub;
  const conv=o.fcur?`<small>${money(o.famount,o.fcur)} · курс ${nf2.format(o.frate)}</small>`:o.type==='transfer'&&o.toAmount&&acc(o.to)&&acc(o.to).cur!==cur?`<small>→ ${money(o.toAmount,acc(o.to).cur)} · курс ${nf2.format(o.rate||fxRate(cur,acc(o.to).cur,o.amount,o.toAmount))}</small>`:cur!=='KZT'?`<small>≈ ${money(toKZT(o.amount,a))}</small>`:'';
  return `<button class="tx" data-act="op" data-arg="${o.id}">${icon}<div class="t"><b>${esc(title)}${tags}</b><span>${esc(sub)}</span></div><div class="a ${cls}">${amt}${conv}</div></button>`;
}
const dayLabel=d=>{const x=new Date(d);const wd=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][x.getDay()];return (d===TODAY_ISO?'Сегодня':wd)+', '+fmtDate(d)};

// ---------- MAIN: dashboard ----------
const HOME_CARDS=[['quick','Быстрый ввод'],['tips','Подсказки: где растут расходы'],['cash','Деньги сейчас'],['capital','Чистый капитал (с учётом долгов)'],['flow','Доходы и расходы'],['forecast','Прогноз денег'],['accounts','Счета'],['upcoming','Ближайшие платежи'],['budget','Бюджет'],['recent','Последние операции']];
function dash(){
  if(S.ui.home.flow===undefined){S.ui.home.flow=S.ui.home.stats!==false}
  const H=S.ui.home, m=summary(curM), p=summary(prevM(curM));
  const nw=netWorth(), nw0=netWorth(curM+'-01');
  const out=m.expense+m.loanPay, outP=p.expense+p.loanPay;
  let h=gapCard();
  if(!liveAccs().length) h+=card('С чего начать','',`<span>1. Добавьте свои карты, наличные и депозиты с текущими остатками.<br>2. Или перенесите историю из Bluecoins: Настройки → Импорт.</span>`,more('Импорт из Bluecoins','go','settings')+`<button class="tbtn" style="color:#fff;background:var(--primary);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="addAcc">Добавить счёт</button>`);
  if(H.quick!==false) h+=quickCard();
  if(H.tips!==false) h+=tipsCard();
  if(H.cash!==false){
    const own=S.accounts.filter(a=>a.kind!=='credit'&&(!a.archived||accBalance(a)!==0)), avail=own.filter(a=>a.kind!=='deposit'), dep=own.filter(a=>a.kind==='deposit');
    const sum=l=>l.reduce((s,a)=>s+toKZT(accBalance(a),a),0), total=sum(own), inGoals=S.goals.filter(g=>!g.auto).reduce((s,g)=>s+g.saved*rate(goalCur(g)),0);
    const fx=own.filter(a=>a.cur!=='KZT');
    h+=card('Деньги сейчас','на картах, наличными и на депозитах',`<div class="big">${money(total)}</div>
      <div class="cols"><div><span class="small muted">Можно тратить</span><b class="b">${money(sum(avail))}</b></div><div><span class="small muted">На депозитах</span><b class="b">${money(sum(dep))}</b></div></div>
      ${fx.length?`<span class="small muted">В том числе в валюте: ${fx.map(a=>money(accBalance(a),a.cur)+' ('+esc(a.name)+')').join(', ')}</span>`:''}
      ${inGoals?`<span class="small muted">Отложено на цели: ${money(inGoals)}</span>`:''}
      <span class="small muted">Кредитки не учитываются: это деньги банка.</span>`,more('Все счета','go','accounts'));
  }
  if(H.capital) h+=card('Чистый капитал','сегодня',`<div class="big ${nw.net<0?'exp':''}">${money(nw.net)}</div>
    <div class="cols"><div><span class="small muted">Активы</span><b class="b inc">${money(nw.assets)}</b></div><div><span class="small muted">Обязательства</span><b class="b exp">${money(nw.liab)}</b></div></div>
    <span class="small muted">С начала месяца: <b class="${nw.net-nw0.net>=0?'inc':'exp'}">${sgn(nw.net-nw0.net)}</b> · в долларах ${money(nw.net/rate('USD'),'USD')}</span>`,more('Подробнее','goRep','nw'));
  if(H.flow){
    const mx=Math.max(m.income,out,1);
    const monthlyDebt=monthlyLoansTotal(); const dti=p.income?monthlyDebt/p.income*100:0;
    const saved=m.income-out;
    h+=card('Доходы и расходы',MONTHS[TODAY.getMonth()]+' · по '+TODAY.getDate()+'-е',`
      <div class="ie"><span>Доходы</span><div class="bar"><i class="inc" style="width:${m.income/mx*100}%"></i></div><b class="inc">${money(m.income)}</b></div>
      <div class="ie"><span>Расходы</span><div class="bar"><i class="exp" style="width:${out/mx*100}%"></i></div><b class="exp">${money(out)}</b></div>
      <div class="row" style="border-top:1px solid var(--line);padding-top:8px"><span>Остаток месяца</span><b class="${saved>=0?'inc':'exp'}">${sgn(saved)}</b></div>
      <div class="row small"><span class="muted">Расходы к ${mShort(prevM(curM)).toLowerCase()}. (${k(outP)})</span><span class="${out>outP?'exp':'inc'}">${out>outP?'+':'−'}${Math.abs(Math.round((out-outP)/outP*100))}%</span></div>
      <div class="row small"><span class="muted">Норма сбережений</span><b>${m.income?Math.round(saved/m.income*100):0}%</b></div>
      <div class="row small"><span class="muted">Долговая нагрузка</span><span class="pill ${dti<30?'inc':dti<45?'warn':'exp'}">${Math.round(dti)}% · ${dti<30?'норма':dti<45?'внимание':'опасно'}</span></div>`,more('Отчёты','go','reports'));
  }
  if(H.forecast) h+=forecastCard();
  if(H.accounts){
    const rows=liveAccs().map(a=>accRow(a)).join('');
    h+=listCard('Счета',money(cashTotal()),rows,more('Все счета','go','accounts'));
  }
  if(H.upcoming) h+=listCard('Ближайшие платежи','',upcoming().slice(0,4).map(remRow).join(''),more('Все напоминания','tab','rem'));
  if(H.budget){
    const all=Object.keys(S.budgets), cats=all.filter(k2=>!subOf(k2)||!S.budgets[mainOf(k2)]); const lim=cats.reduce((s,c)=>s+S.budgets[c],0); const sp=cats.reduce((s,c)=>s+spentFor(c,m),0);
    const top=all.map(c=>[c,spentFor(c,m)/S.budgets[c]]).sort((a,b)=>b[1]-a[1]).slice(0,4);
    h+=card('Бюджет',`осталось ${money(lim-sp)}`,`<div class="bar" style="height:10px"><i class="${sp/lim>=1?'exp':sp/lim>=.8?'warn':''}" style="width:${Math.min(100,sp/lim*100)}%"></i></div>
      <div class="row small muted"><span>${money(sp)} из ${money(lim)}</span><span>${Math.round(sp/lim*100)}%</span></div>
      ${top.map(([c,r])=>`<div class="row" style="gap:10px">${catIcon(c,true)}<div style="flex:1;display:flex;flex-direction:column;gap:4px;min-width:0"><div class="row small"><span>${catName(c)}</span><span class="${r>=1?'exp':r>=.8?'warn':'muted'}">${money(spentFor(c,m))} / ${k(S.budgets[c])}</span></div><div class="bar"><i class="${r>=1?'exp':r>=.8?'warn':''}" style="width:${Math.min(100,r*100)}%"></i></div></div></div>`).join('')}`,more('Весь бюджет','go','budget'));
  }
  if(H.recent) h+=listCard('Последние операции','',[...S.ops].sort(byStampDesc).slice(0,5).map(txRow).join(''),more('Все операции','tab','ops'));
  return h+`<p class="small muted" style="text-align:center">Карточки этого экрана настраиваются в Настройках</p>`;
}
function accRow(a){
  const b=accBalance(a);
  const kind={card:'Карта',cash:'Наличные',deposit:'Депозит · '+a.rate+'%',credit:'Кредитная карта · лимит '+k(a.limit)}[a.kind]+(a.cur!=='KZT'?' · '+a.cur:'');
  const col={card:'#1E88E5',cash:'#43A047',deposit:'#F9A825',credit:'#E53935'}[a.kind];
  const sym=a.kind==='cash'?'₸':a.kind==='deposit'?'%':a.cur==='USD'?'$':ic('card',2.2).replace('<svg','<svg width="20" height="20"');
  return `<button class="tx" data-act="accMenu" data-arg="${a.id}">${roundIcon(sym,col)}<div class="t"><b>${esc(a.name)}</b><span>${kind}</span></div><div class="a ${b<0?'exp':''}">${money(b,a.cur)}${a.cur!=='KZT'?`<small>≈ ${money(toKZT(b,a))}</small>`:''}</div></button>`;
}
const REM_COL={loan:'#F57C00',card:'#E53935',rec:'#1E88E5',income:'#2E9D4E',owe:'#E53935',owed:'#2E9D4E'};
function remRow(u){
  const d=new Date(u.date), days=Math.round((d-TODAY)/864e5), a=u.acc&&acc(u.acc);
  const paidNow=u.rid&&u.paid&&ym(u.date)!==curM;
  const btn=u.loan?more(schemeOf(S.loans.find(l=>l.id===u.loan))==='bullet'?'Вернуть':'Оплатить','payLoan',u.loan):u.card?more('Погасить','payCard',u.card):u.debt?more(u.kind==='owe'?'Вернуть':'Получить','settle',u.debt):u.rid&&!paidNow?more(u.kind==='income'?'Получил':'Оплатить','recPay',u.rid+'|'+u.date):'';
  const when=u.overdue?`<b class="exp">просрочено с ${fmtDate(u.date)}</b>`:`${fmtDate(u.date)}${u.time?' в '+u.time:''} · ${days===0?'сегодня':days===1?'завтра':'через '+days+' дн.'}`;
  const from=(u.freq?u.freq+' · ':'')+(a?`${u.kind==='income'?'на':'с'} «${esc(a.name)}»`:u.card?'с какой карты — выберете':u.debt?'счёт выберете при возврате':'');
  const main=`${roundIcon(d.getDate(),u.overdue?'#C62828':REM_COL[u.kind]||'#78909C')}<div class="t"><b>${esc(u.name)}</b><span>${when}${u.auto?' · авто':''}${paidNow?' · за этот месяц оплачено ✓':''}</span>${from?`<span>${from}</span>`:''}</div>`;
  return `<div class="tx">${u.rid?`<button class="txmain" data-act="recEdit" data-arg="${u.rid}" aria-label="Изменить «${esc(u.name)}»">${main}</button>`:main}<div class="a ${u.kind==='owed'||u.kind==='income'?'inc':''}">${money(u.amount,u.cur)}${btn?`<small>${btn.replace('class="tbtn"','class="tbtn" style="padding:4px 0"')}</small>`:''}</div></div>`;
}
// ---------- MAIN: operations ----------
// ---------- фильтры операций (как в Bluecoins) ----------
const defaultF=()=>({preset:'all',from:'',to:'',type:'all',cats:[],accs:[],labels:[],noLabel:false,status:'all',amin:'',amax:'',group:'day',compact:false,oldest:false,showTotal:true,trInTotal:false});
const PRESETS={all:'Всё время',today:'Сегодня',yesterday:'Вчера',week:'Эта неделя',lastweek:'Прошлая неделя',month:'Этот месяц',prev:'Прошлый месяц',quarter:'Этот квартал',d30:'30 дней',d90:'90 дней',year:'Этот год',lastyear:'Прошлый год',custom:'Свой период'};
function presetRange(F){
  const y=TODAY.getFullYear(),m=TODAY.getMonth(),dow=(TODAY.getDay()+6)%7;
  switch(F.preset){
    case 'today':return [TODAY_ISO,TODAY_ISO];
    case 'yesterday':{const d=addDays(TODAY_ISO,-1);return [d,d]}
    case 'week':return [iso(new Date(y,m,TODAY.getDate()-dow)),iso(new Date(y,m,TODAY.getDate()-dow+6))];
    case 'lastweek':return [iso(new Date(y,m,TODAY.getDate()-dow-7)),iso(new Date(y,m,TODAY.getDate()-dow-1))];
    case 'quarter':{const q=m-m%3;return [iso(new Date(y,q,1)),iso(new Date(y,q+3,0))]}
    case 'lastyear':return [(y-1)+'-01-01',(y-1)+'-12-31'];
    case 'month':return [iso(new Date(y,m,1)),iso(new Date(y,m+1,0))];
    case 'prev':return [iso(new Date(y,m-1,1)),iso(new Date(y,m,0))];
    case 'd30':return [iso(new Date(TODAY.getTime()-29*864e5)),TODAY_ISO];
    case 'd90':return [iso(new Date(TODAY.getTime()-89*864e5)),TODAY_ISO];
    case 'year':return [y+'-01-01',y+'-12-31'];
    case 'custom':return [F.from||'0000',F.to||'9999'];
    default:return ['0000','9999'];
  }
}
const activeFilterCount=F=>{const d=defaultF();let n=0;for(const k of ['preset','type','status','amin','amax','noLabel'])if(F[k]!==d[k])n++;return n+(F.cats.length?1:0)+(F.accs.length?1:0)+(F.labels.length?1:0)};
function filtered(){
  const F=R.F||(R.F=defaultF()), q=R.opQ.trim().toLowerCase(), [from,to]=presetRange(F);
  const amin=F.amin===''?null:num(F.amin), amax=F.amax===''?null:num(F.amax);
  return S.ops.filter(o=>{
    if(o.date<from||o.date>to) return false;
    if(F.type==='expense'&&!(o.type==='expense'||o.type==='loan'||(o.type==='debt'&&o.kind==='out'))) return false;
    if(F.type==='income'&&!(o.type==='income'||o.type==='loanIn'||(o.type==='debt'&&o.kind==='in'))) return false;
    if(F.type==='transfer'&&o.type!=='transfer') return false;
    if(F.type==='loan'&&!(o.type==='loan'||o.type==='loanIn')) return false;
    if(F.type==='debt'&&o.type!=='debt') return false;
    if(F.cats.length&&!parts(o).some(p=>F.cats.includes(p.cat)||F.cats.includes(mainOf(p.cat)))) return false;
    if(F.accs.length&&!F.accs.includes(o.acc)&&!F.accs.includes(o.to)) return false;
    if(F.noLabel&&(o.labels||[]).length) return false;
    if(F.labels.length&&!(o.labels||[]).some(l=>F.labels.includes(l))) return false;
    if(F.status==='cleared'&&!o.cleared) return false;
    if(F.status==='none'&&o.cleared) return false;
    const v=toKZT(o.amount,acc(o.acc)); if(amin!==null&&v<amin) return false; if(amax!==null&&v>amax) return false;
    if(q){const hay=[o.note,o.memo,o.cat,...parts(o).map(p=>p.cat),...(o.labels||[]),acc(o.acc)?.name,acc(o.to)?.name,String(o.amount),o.time].join(' ').toLowerCase(); if(!hay.includes(q)) return false}
    return true;
  });
}
function groupKey(d,g){if(g==='month')return d.slice(0,7);if(g==='week'){const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x)}return d}
function groupLabel(k,g){if(g==='month')return mName(k);if(g==='week'){const e=new Date(new Date(k).getTime()+6*864e5);return `Неделя ${fmtDate(k)} — ${fmtDate(iso(e))}`}return dayLabel(k)}
function grouped(list){
  if(!list.length) return `<section class="card"><div class="empty">Ничего не найдено. Измените поиск или фильтры.</div></section>`;
  const F=R.F||defaultF(), g=F.group||'day', all=[...list].sort(byStampDesc); if(F.oldest) all.reverse();
  const lim=R.opLimit||200, sorted=all.slice(0,lim), moreBtn=all.length>lim?`<button class="btn out" style="width:100%;margin-top:8px" data-act="opMore">Показать ещё (${nf.format(all.length-lim)})</button>`:'';
  const groups={};sorted.forEach(o=>{const key=groupKey(o.date,g);(groups[key]=groups[key]||[]).push(o)});
  const keys=Object.keys(groups).sort(); if(!F.oldest) keys.reverse();
  return `<section class="card${F.compact?' compact':''}"><div class="list">${keys.map(k2=>{
    const tot=groups[k2].reduce((s,o)=>s+flowSign(o)*toKZT(o.amount,acc(o.acc)),0);
    return `<div class="dayh"><span>${groupLabel(k2,g)}${g!=='day'?' · '+groups[k2].length:''}</span><span class="${tot>0?'inc':''}">${tot?sgn(tot):''}</span></div>`+groups[k2].map(txRow).join('')}).join('')}</div></section>${moreBtn}`;
}
function totalsLine(list){
  const F=R.F||defaultF(); if(!F.showTotal) return `<div class="row small" style="padding:0 8px"><span class="muted">Операций: ${list.length}</span></div>`;
  let inc=0,out=0,tr=0;for(const o of list){const v=toKZT(o.amount,acc(o.acc)),f=flowSign(o);if(f>0)inc+=v;else if(f<0)out+=v;else tr+=v}
  return `<div class="row small" style="padding:0 8px;flex-wrap:wrap"><span class="muted">Операций: ${list.length}</span><span>${inc?`<b class="inc">${sgn(inc)}</b> · `:''}<b class="exp">${sgn(-out)}</b>${F.trInTotal&&tr?` · переводы <b>${money(tr)}</b>`:''} · итог <b class="${inc-out>=0?'inc':'exp'}">${sgn(inc-out)}</b></span></div>`;
}
function filterChips(){
  const F=R.F, out=[], [from,to]=presetRange(F);
  if(F.preset!=='all') out.push(F.preset==='custom'?rangeLabel(F.from,F.to):PRESETS[F.preset]);
  if(F.type!=='all') out.push({expense:'Расходы',income:'Доходы',transfer:'Переводы',loan:'Кредиты',debt:'Долги'}[F.type]);
  if(F.cats.length) out.push(F.cats.length>2?F.cats.length+' категории':F.cats.join(', '));
  if(F.accs.length) out.push(F.accs.map(id=>acc(id)?.name).join(', '));
  if(F.labels.length) out.push('# '+F.labels.join(', #')); if(F.noLabel) out.push('Без меток');
  if(F.status!=='all') out.push(F.status==='cleared'?'Сверено':'Не сверено');
  if(F.amin!==''||F.amax!=='') out.push(`Сумма ${F.amin!==''?'от '+k(num(F.amin)):''} ${F.amax!==''?'до '+k(num(F.amax)):''}`.trim());
  return out;
}
function opsPage(){
  if(!R.F) R.F=defaultF();
  const list=filtered(), chips=filterChips(), n=activeFilterCount(R.F);
  return `<div class="searchbox"><input id="q" type="search" placeholder="Поиск: Magnum, кафе, 25000, 18:45…" value="${esc(R.opQ)}" aria-label="Поиск"><button class="btn ${n?'':'out'}" style="padding:9px 14px" data-act="openFilter">${ic('chart').replace('<svg','<svg width="16" height="16" style="vertical-align:-3px"')} Фильтр${n?' · '+n:''}</button></div>
  <div class="chips">${[['all','Все'],['expense','Расходы'],['income','Доходы'],['transfer','Переводы']].map(([k2,nm])=>`<button class="chip" data-act="opType" data-arg="${k2}" aria-pressed="${R.F.type===k2}">${nm}</button>`).join('')}${(S.savedFilters||[]).map((sf,i)=>`<button class="chip" data-act="applySaved" data-arg="${i}">★ ${esc(sf.name)}</button>`).join('')}</div>
  ${chips.length?`<div class="note" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="flex:1;min-width:0">Фильтр: <b>${chips.map(esc).join(' · ')}</b></span><button class="tbtn" style="padding:0" data-act="exportF">Экспорт</button><button class="tbtn" style="padding:0" data-act="resetFilter">Сбросить</button></div>`:''}
  ${opsPeriodBar()}
  <div id="opsTot">${totalsLine(list)}</div><div id="opsList">${grouped(list)}</div>`;
}
// строка периода над списком: ‹ Октябрь 2026 › — стрелки листают тот же по длине период
function opsPeriodBar(){
  const F=R.F, all=F.preset==='all'||(F.preset==='custom'&&!F.from&&!F.to), [f,t]=presetRange(F), open=F.preset==='custom'&&(!F.from||!F.to);
  const lbl=all?'Всё время':F.preset==='custom'?rangeLabel(F.from,F.to):rangeLabel(f,t);
  const dis=all||open;
  return `<div class="monthbar pbar"><button class="ib" data-act="opsShift" data-arg="-1" aria-label="Предыдущий период" ${dis?'disabled':''}>${ic('left')}</button><button class="plbl" data-act="opsPeriod">${ic('cal').replace('<svg','<svg width="16" height="16" style="vertical-align:-3px"')} ${esc(lbl)}</button><button class="ib" data-act="opsShift" data-arg="1" aria-label="Следующий период" ${dis||t>=TODAY_ISO?'disabled':''}>${ic('right')}</button></div>`;
}
// быстрый выбор периода для списка операций (остальные фильтры не трогает)
function drawOpsPeriod(){
  const F=R.F, [f,t]=F.preset==='all'?['','']:presetRange(F), fv=f<='0000'?'':f, tv=t>='9999'?'':t;
  sheet(`<h3>Период</h3>
    <div class="chips">${Object.entries(PRESETS).filter(([k2])=>k2!=='custom').map(([k2,n])=>`<button class="chip" data-act="opsPreset" data-arg="${k2}" aria-pressed="${F.preset===k2}">${n}</button>`).join('')}</div>
    <div class="fld"><label>Свой период · с какой даты по какую</label><div class="two">${dateFld('op-from','С',fv)}${dateFld('op-to','По',tv)}</div><span class="small muted">Можно оставить одну дату: «с 1 марта» или «по 15 мая».</span></div>
    <button class="btn" data-act="opsCustom">Показать</button>`,'Период');
}
let FT; // черновик фильтра в листе
function openFilter(){FT=JSON.parse(JSON.stringify(R.F||defaultF()));drawFilter()}
function readFilterInputs(){if(!FT)return;const g=id=>val(id);if(FT.preset==='custom'){if(g('ft-from')!==undefined)FT.from=g('ft-from');if(g('ft-to')!==undefined)FT.to=g('ft-to');if(FT.from&&FT.to&&FT.from>FT.to)[FT.from,FT.to]=[FT.to,FT.from]}if(g('ft-amin')!==undefined)FT.amin=g('ft-amin');if(g('ft-amax')!==undefined)FT.amax=g('ft-amax')}
function drawFilter(){
  readFilterInputs();
  const chip=(field,value,label,multi)=>`<button class="chip" data-act="ft" data-arg="${field}|${esc(value)}|${multi?1:0}" aria-pressed="${multi?FT[field].includes(value):FT[field]===value}">${label}</button>`;
  const sec=(t,body)=>`<div class="fld"><label>${t}</label>${body}</div>`;
  sheet(`<h3>Фильтр операций</h3>
    ${(()=>{const [f,t]=FT.preset==='custom'?[FT.from||'',FT.to||'']:FT.preset==='all'?['','']:presetRange(FT);
      return sec('Период',`<div class="chips">${Object.entries(PRESETS).map(([k2,n])=>chip('preset',k2,n)).join('')}</div><div class="two" style="margin-top:8px">${dateFld('ft-from','С',f)}${dateFld('ft-to','По',t)}</div><span class="small muted">Выберите готовый период или поставьте свои даты: «С» и «По». Одну из дат можно не заполнять.</span>`)})()}
    ${sec('Тип операции',`<div class="chips">${[['all','Все'],['expense','Расходы'],['income','Доходы'],['transfer','Переводы'],['loan','Кредиты'],['debt','Долги']].map(([k2,n])=>chip('type',k2,n)).join('')}</div>`)}
    ${sec('Категории · можно несколько',`<div class="chips">${[...EXP_CATS,...INC_CATS.filter(c=>!EXP_CATS.includes(c))].map(c=>chip('cats',c,c+(subsOf(c).length?' ›':''),true)).join('')}</div>`)}
    ${(()=>{const ms=[...new Set(FT.cats.map(mainOf))].filter(x=>subsOf(x).length);return ms.length?sec('Подкатегории · уточнить',`<div class="chips">${ms.flatMap(x=>subsOf(x).map(sb=>chip('cats',ckey(x,sb),esc(x)+' › '+esc(sb),true))).join('')}</div><span class="small muted">Если выбрана вся категория, подкатегории уже входят в неё. Снимите категорию, чтобы смотреть только подкатегорию.</span>`):''})()}
    ${sec('Счета · можно несколько',`<div class="chips">${S.accounts.map(a=>chip('accs',a.id,esc(a.name)+(a.archived?' (архив)':''),true)).join('')}</div>`)}
    ${allLabels().length?sec('Метки',`<div class="chips">${allLabels().map(l=>chip('labels',l,'# '+esc(l),true)).join('')}<button class="chip" data-act="ftNoLabel" aria-pressed="${FT.noLabel}">Без меток</button></div>`):''}
    ${sec('Статус',segBtns('ftStatus',[['all','Все'],['cleared','Сверено'],['none','Не сверено']],FT.status))}
    <div class="two">${numFld('ft-amin','Сумма от, ₸',FT.amin)}${numFld('ft-amax','Сумма до, ₸',FT.amax)}</div>
    ${sec('Группировать',segBtns('ftGroup',[['day','По дням'],['week','По неделям'],['month','По месяцам']],FT.group))}
    ${sec('Вид списка',segBtns('ftCompact',[['0','Обычный'],['1','Компактный']],FT.compact?'1':'0'))}
    <div class="card" style="box-shadow:none;border:1px solid var(--line)">
      <label class="srow"><span>Сначала старые</span><input type="checkbox" class="switch" id="ft-oldest" ${FT.oldest?'checked':''}></label>
      <label class="srow"><span>Показывать итог</span><input type="checkbox" class="switch" id="ft-total" ${FT.showTotal?'checked':''}></label>
      <label class="srow"><span>Переводы в итоге</span><input type="checkbox" class="switch" id="ft-tr" ${FT.trInTotal?'checked':''}></label>
    </div>
    ${sec('Сохранить этот фильтр',`<div class="searchbox" style="padding:0"><input id="ft-name" placeholder="Название, например «Кафе за месяц»" style="flex:1"><button class="btn out" style="padding:9px 14px" data-act="saveFilter">Сохранить</button></div>`)}
    ${(S.savedFilters||[]).length?sec('Сохранённые фильтры',`<div class="list" style="margin:0 -16px">${S.savedFilters.map((sf,i)=>`<div class="srow"><span>★ ${esc(sf.name)}</span><button class="tbtn" data-act="applySaved" data-arg="${i}">Применить</button><button class="tbtn" style="color:var(--exp)" data-act="delSaved" data-arg="${i}">Удалить</button></div>`).join('')}</div>`):''}
    <div class="two"><button class="btn out" data-act="resetFilter">Сбросить</button><button class="btn" data-act="applyFilter">Показать</button></div>`,'Фильтр');
}
function readSwitches(){const c=id=>document.getElementById(id)?.checked;if(document.getElementById('ft-oldest')){FT.oldest=!!c('ft-oldest');FT.showTotal=!!c('ft-total');FT.trInTotal=!!c('ft-tr')}}

function remPage(){
  const RF2=R.rem||(R.rem={type:'all',period:'month',acc:''});
  const end={week:iso(new Date(TODAY.getTime()+7*864e5)),month:iso(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0)),next30:iso(new Date(TODAY.getTime()+30*864e5)),all:'9999'}[RF2.period];
  const TYPES={all:'Все',loan:'Кредиты',card:'Кредитки',rec:'Регулярные',income:'Доходы',debt:'Долги',overdue:'Просроченные'};
  let all=upcoming().filter(u=>RF2.period==='overdue'?u.overdue:(u.overdue||u.date<=end));
  if(RF2.type!=='all') all=all.filter(u=>RF2.type==='debt'?!!u.debt:RF2.type==='overdue'?u.overdue:u.kind===RF2.type);
  if(RF2.acc) all=all.filter(u=>u.acc===RF2.acc||u.card===RF2.acc);
  const over=upcoming().filter(u=>u.overdue);
  const outSum=all.filter(u=>!['income','owed'].includes(u.kind)).reduce((s,u)=>s+u.amount*rate(u.cur||'KZT'),0), inSum=all.filter(u=>['income','owed'].includes(u.kind)).reduce((s,u)=>s+u.amount*rate(u.cur||'KZT'),0);
  const bar=`<div class="chips">${Object.entries({week:'7 дней',month:'До конца месяца',next30:'30 дней',all:'Все'}).map(([k,n])=>`<button class="chip" data-act="remF" data-arg="period:${k}" aria-pressed="${RF2.period===k}">${n}</button>`).join('')}</div>
    <div class="chips">${Object.entries(TYPES).map(([k,n])=>`<button class="chip" data-act="remF" data-arg="type:${k}" aria-pressed="${RF2.type===k}">${n}${k==='overdue'&&over.length?' · '+over.length:''}</button>`).join('')}</div>
    <div class="searchbox" style="padding:0"><select id="remAcc" aria-label="Счёт" style="flex:1"><option value="">Со всех счетов</option>${liveAccs().map(a=>`<option value="${a.id}" ${RF2.acc===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select></div>`;
  const byDay={};all.forEach(u=>{const key=u.overdue?'0':u.date;(byDay[key]=byDay[key]||[]).push(u)});
  const listHtml=Object.keys(byDay).sort().map(k=>`<div class="dayh"><span>${k==='0'?'<b class="exp">Просрочено</b>':dayLabel(k)}</span><span>${money(byDay[k].reduce((s,u)=>s+(['income','owed'].includes(u.kind)?1:-1)*u.amount*rate(u.cur||'KZT'),0))}</span></div>`+byDay[k].map(remRow).join('')).join('');
  const monthly=S.recurring.filter(r=>r.type!=='income').reduce((s,r)=>s+r.amount,0)+monthlyLoansTotal();
  return bar+`<div class="row small" style="padding:0 8px"><span class="muted">Платежей: ${all.length}</span><span><b class="exp">${sgn(-outSum)}</b>${inSum?` · <b class="inc">${sgn(inSum)}</b>`:''}</span></div>`+
    (all.length?`<section class="card"><div class="list">${listHtml}</div></section>`:`<section class="card"><div class="empty">Нет платежей по этим фильтрам</div></section>`)+
    `<button class="btn out" data-act="recNew">+ Регулярный платёж или доход</button><div class="note">Обязательные платежи: <b>${money(monthly)}</b> в месяц. Под каждым платежом видно, с какого счёта он спишется и во сколько. Нажмите на регулярный платёж, чтобы изменить его.</div>`;
}
function openRecPay(arg){
  const [id,date]=arg.split('|'),r=S.recurring.find(x=>x.id===id),inc=r.type==='income';
  sheet(`<h3>${inc?'Получил':'Оплатить'}: ${esc(r.name)}</h3><span class="small muted">По плану ${fmtDate(date)} в ${r.time||'09:00'}, ${inc?'на':'с'} «${esc(acc(r.acc)?.name||'')}». Можно изменить.</span>
    ${numFld('rp-a','Сумма, ₸',r.amount)}${accSelect('rp-acc',r.acc,a=>a.kind!=='deposit',inc?'На какой счёт':'С какого счёта')}
    <div class="two">${dateFld('rp-d','Дата',date<TODAY_ISO?date:TODAY_ISO)}${timeFld('rp-t')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--${inc?'inc':'loan'});color:#fff" data-act="doRecPay" data-arg="${id}">${inc?'Записать доход':'Оплатить'}</button>`,'Регулярный платёж');
}
// ---------- ACCOUNTS ----------
function accountsPage(){
  const g=(t,list)=>{if(!list.length)return '';const tot=list.reduce((s,a)=>s+toKZT(accBalance(a),a),0);return `<div class="grp"><span>${t}</span><span>${money(tot)}</span></div>`+list.map(accRow).join('')};
  const nw=netWorth();
  const loanRows=activeLoans().map(l=>`<button class="tx" data-act="goDebts" data-arg="loans">${roundIcon('%','#F57C00')}<div class="t"><b>${esc(l.name)}</b><span>${LOAN_KINDS[l.kind]||'Кредит'} · ${l.rate}% · платёж ${k(l.payment)} ${l.day}-го</span></div><div class="a exp">${money(-loanBalance(l))}</div></button>`).join('');
  const debtRows=S.debts.filter(d=>!debtArchived(d)).map(d=>`<button class="tx" data-act="goDebts" data-arg="${d.dir}">${roundIcon(esc(d.person[0]),d.dir==='owed'?'#2E9D4E':'#E53935')}<div class="t"><b>${esc(d.person)}</b><span>${d.dir==='owed'?'должен мне':'я должен'} · до ${fmtDate(d.due)}</span></div><div class="a ${d.dir==='owed'?'inc':'exp'}">${d.dir==='owed'?'':'−'}${money(debtBalance(d),d.cur)}${d.cur!=='KZT'?`<small>≈ ${money(debtBalance(d)*rate(d.cur))}</small>`:''}</div></button>`).join('');
  const byCur={};S.accounts.forEach(a=>{byCur[a.cur]=(byCur[a.cur]||0)+accBalance(a)});
  return `<button class="btn" data-act="addAcc">+ Добавить карту или счёт</button><section class="card"><div class="list">
    ${g('Карты и наличные',liveAccs(a=>a.kind==='card'||a.kind==='cash'))}
    ${g('Сбережения',liveAccs(a=>a.kind==='deposit'))}
    ${g('Кредитные карты',liveAccs(a=>a.kind==='credit'))}
    ${loanRows?`<div class="grp"><span>Кредиты</span><span>${money(-activeLoans().reduce((s,l)=>s+loanBalance(l),0))}</span></div>${loanRows}`:''}
    ${debtRows?`<div class="grp"><span>Долги с людьми</span><span></span></div>${debtRows}`:''}
  </div></section>
  ${card('Итого','в тенге по курсу',`<div class="row"><span>Активы</span><b class="inc">${money(nw.assets)}</b></div><div class="row"><span>Обязательства</span><b class="exp">${money(nw.liab)}</b></div><div class="row" style="border-top:1px solid var(--line);padding-top:8px"><b>Чистый капитал</b><b class="${nw.net<0?'exp':''}">${money(nw.net)}</b></div><div class="row small muted"><span>То же в долларах</span><span>${money(nw.net/rate('USD'),'USD')}</span></div>`)}
  ${card('По валютам','остатки счетов',Object.entries(byCur).map(([c,v])=>`<div class="row"><span>${CUR[c]?.n||c}</span><b>${money(v,c)}${c!=='KZT'?` <span class="small muted">≈ ${money(v*rate(c))}</span>`:''}</b></div>`).join(''))}
  ${(()=>{const arc=S.accounts.filter(a=>a.archived);if(!arc.length)return '';return `<section class="card"><button class="row" style="width:100%;border:0;background:none;padding:12px 16px;text-align:left" data-act="toggleArc"><b class="b">Архив счетов · ${arc.length}</b><span class="pri small">${R.showArc?'Скрыть':'Показать'}</span></button>${R.showArc?`<div class="list">${arc.map(accRow).join('')}</div><div class="card-b"><span class="small muted">Счета в архиве скрыты из выбора при вводе операций. Все их операции остаются в истории и отчётах.</span></div>`:''}</section>`})()}
  <p class="small muted" style="text-align:center">Нажмите на счёт: операции, изменить, перевести, в архив</p>`;
}
// ---------- BUDGET ----------
function budgetPage(){
  const m=summary(curM),p=summary(prevM(curM));
  const keys=Object.keys(S.budgets);
  if(!keys.length) return card('Бюджет пока не задан','',`<span>Задайте, сколько можно тратить в месяц по категориям и подкатегориям. Приложение предупредит, когда потратите 80%.</span>`)+`<button class="btn" data-act="limit" data-arg="">+ Добавить лимит</button>`;
  // в общий итог: лимит главной категории, а если его нет — сумма лимитов её подкатегорий
  const counted=keys.filter(k2=>!subOf(k2)||!S.budgets[mainOf(k2)]);
  const limit=counted.reduce((s2,c)=>s2+S.budgets[c],0), spent=counted.reduce((s2,c)=>s2+spentFor(c,m),0);
  const dim=new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0).getDate(), daysLeft=dim-TODAY.getDate()+1;
  const left=limit-spent, expected=limit*TODAY.getDate()/dim, r=spent/limit;
  const row=(c,nested)=>{const s2=spentFor(c,m),l=S.budgets[c],x=s2/l;return `<button class="tx" style="align-items:flex-start${nested?';padding-left:40px':''}" data-act="limit" data-arg="${esc(c)}">${catIcon(c,nested)}<div class="t" style="gap:5px"><div class="row"><b>${nested?esc(subOf(c)):catName(c)}</b><span class="${x>=1?'exp':x>=.8?'warn':'muted'} small">${x>=1?'превышен на '+money(s2-l):x>=.8?Math.round(x*100)+'% лимита':'осталось '+money(l-s2)}</span></div><div class="bar"><i class="${x>=1?'exp':x>=.8?'warn':''}" style="width:${Math.min(100,x*100)}%"></i></div><div class="row small muted"><span>${money(s2)} из ${money(l)}</span><span>в ${mShort(prevM(curM)).toLowerCase()}. ${k(spentFor(c,p))}</span></div></div></button>`};
  const mains=[...new Set(keys.map(mainOf))].map(mc=>{const subs=keys.filter(k2=>subOf(k2)&&mainOf(k2)===mc);const own=S.budgets[mc];
    const x=own?spentFor(mc,m)/own:Math.max(0,...subs.map(c=>spentFor(c,m)/S.budgets[c]));
    const head=own?row(mc,false):`<div class="tx" style="padding-bottom:2px">${catIcon(mc)}<div class="t"><b>${esc(mc)}</b><span>общего лимита нет · потрачено ${money(m.exp[mc]||0)}</span></div><button class="tbtn" data-act="limit" data-arg="${esc(mc)}">+ лимит</button></div>`;
    return {x,html:head+subs.map(c=>row(c,true)).join('')}}).sort((a,b)=>b.x-a.x);
  const unb=Object.keys(m.exp).filter(c=>!S.budgets[c]&&!keys.some(k2=>mainOf(k2)===c));
  return card(MONTHS[TODAY.getMonth()]+' '+TODAY.getFullYear(),`${daysLeft} дн. до конца`,`
    <div class="row"><div><span class="small muted">Осталось</span><div class="big ${left<0?'exp':''}">${money(left)}</div></div><span class="pill ${r>=1?'exp':r>=.8?'warn':'pri'}">${Math.round(r*100)}%</span></div>
    <div class="bar" style="height:10px"><i class="${r>=1?'exp':r>=.8?'warn':''}" style="width:${Math.min(100,r*100)}%"></i></div>
    <div class="row small muted"><span>Потрачено ${money(spent)}</span><span>лимит ${money(limit)}</span></div>
    <div class="note">Можно тратить <b>${money(Math.max(0,left)/daysLeft)}</b> в день. ${spent>expected?`Вы идёте быстрее плана на <b>${money(spent-expected)}</b>.`:`Вы в пределах плана, запас <b>${money(expected-spent)}</b>.`}</div>`)+
  `<div class="two"><button class="btn" data-act="limit" data-arg="">+ Добавить лимит</button><button class="btn out" data-act="editBudget">Изменить все</button></div>`+
  listCard('Лимиты по категориям','подкатегории — под своей категорией',mains.map(r2=>r2.html).join(''))+
  (unb.length?card('Траты без лимита','нажмите, чтобы задать',`<div class="chips">${unb.map(c=>`<button class="chip" data-act="limit" data-arg="${esc(c)}">${c} · ${k(m.exp[c])}</button>`).join('')}</div>`):'')+
  `<div class="note">Лимит можно задать и на категорию целиком, и на отдельную подкатегорию (например, «Транспорт › Такси»). Платежи по кредитам в бюджет не входят.</div>`;
}

// ---------- CALENDAR ----------
function calendarPage(){
  const [y,mo]=R.calM.split('-').map(Number);
  const first=new Date(y,mo-1,1), dim=new Date(y,mo,0).getDate(), shift=(first.getDay()+6)%7;
  const by={};
  for(const o of S.ops){if(ym(o.date)!==R.calM||o.type==='transfer')continue;const d=+o.date.slice(8);by[d]=by[d]||{i:0,o:0};const v=toKZT(o.amount,acc(o.acc));flowSign(o)>0?by[d].i+=v:by[d].o+=v}
  if(R.calM>=curM){const tmr=iso(new Date(TODAY.getTime()+864e5)),eom=R.calM+'-'+pad(dim);const plan=(day,amt)=>{by[day]=by[day]||{i:0,o:0};by[day].p=(by[day].p||0)+amt};
    for(const r of S.recurring) for(const d of recDues(r,tmr,eom)) plan(+d.slice(8),r.amount);
    for(const l of activeLoans()){const x=loanNext(l);if(x.date&&x.date>TODAY_ISO&&ym(x.date)===R.calM)plan(+x.date.slice(8),x.amount)}}
  let cells=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>`<div class="h">${d}</div>`).join('')+'<div class="x"></div>'.repeat(shift);
  for(let d=1;d<=dim;d++){const ds=R.calM+'-'+pad(d),x=by[d]||{};
    cells+=`<button data-act="calDay" data-arg="${ds}" aria-pressed="${R.calDay===ds}" class="${ds===TODAY_ISO?'today':''} ${ds>TODAY_ISO?'fut':''}"><b>${d}</b>${x.i?`<span class="inc">+${k(x.i)}</span>`:''}${x.o?`<span class="exp">−${k(x.o)}</span>`:''}${x.p?`<span class="pri">план ${k(x.p)}</span>`:''}</button>`}
  const tail=(7-(shift+dim)%7)%7; cells+='<div class="x"></div>'.repeat(tail);
  const s=summary(R.calM), dayOps=S.ops.filter(o=>o.date===R.calDay).sort(byStampDesc);
  const after=iso(new Date(new Date(R.calDay).getTime()+864e5));
  return `<section class="card"><div class="row" style="padding:10px 16px"><span class="small">Доходы <b class="inc">${money(s.income)}</b></span><span class="small">Расходы <b class="exp">${money(s.expense+s.loanPay)}</b></span></div><div class="cal">${cells}</div></section>
  <section class="card"><div class="dayh"><span>${dayLabel(R.calDay)}</span><span>остаток на конец дня ${money(cashTotal(after))}</span></div><div class="list">${dayOps.map(txRow).join('')||'<div class="empty">В этот день операций нет</div>'}</div></section>`;
}

// ---------- DEBTS ----------
function debtsPage(){
  const p=summary(prevM(curM));
  const monthly=monthlyLoansTotal(); const dti=p.income?monthly/p.income*100:0;
  if(R.debts==='loans'){
    const act=activeLoans(), arc=S.loans.filter(loanArchived), tot=act.reduce((s,l)=>s+loanBalance(l),0);
    const filt=`<div class="chips"><button class="chip" data-act="loanView" data-arg="active" aria-pressed="${R.loanView!=='arc'}">Активные · ${act.length}</button><button class="chip" data-act="loanView" data-arg="arc" aria-pressed="${R.loanView==='arc'}">Архив · ${arc.length}</button></div>`;
    if(R.loanView==='arc') return filt+(arc.map(loanArcCard).join('')||`<section class="card"><div class="empty">Закрытых кредитов пока нет</div></section>`);
    return filt+`<button class="btn" data-act="addLoan">+ Добавить кредит</button>`+card('Все кредиты',act.length+' активных',`<div class="big">${money(tot)}</div><div class="row small"><span class="muted">Платежи в месяц</span><b>${money(monthly)}</b></div><div class="row small"><span class="muted">Долговая нагрузка</span><span class="pill ${dti<30?'inc':dti<45?'warn':'exp'}">${Math.round(dti)}% · ${dti<30?'норма':dti<45?'внимание':'опасно'}</span></div>`)+loansExtra()+
    act.map(l=>{const bal=loanBalance(l),sc=schemeOf(l);
      const pl=loanPlan(l),nx=loanNext(l),paidInt=S.ops.filter(o=>o.loan===l.id&&o.type==='loan').reduce((s,o)=>s+(o.interest||0),0);
      const paidThisMonth=sc!=='bullet'&&S.ops.some(o=>o.type==='loan'&&o.loan===l.id&&!o.early&&ym(o.date)===curM);
      const overdue=sc==='bullet'&&l.endDate<TODAY_ISO;
      const rateTxt=sc==='equal'?'без процентов':sc==='bullet'?`${Math.round(l.rate/365*100)/100}% в день`:l.rate+'% годовых';
      return card(esc(l.name),`${LOAN_KINDS[l.kind]||'Кредит'} · ${LOAN_SCHEMES[sc].toLowerCase()} · ${rateTxt}`,`<div class="row"><div><span class="small muted">Остаток долга</span><div class="big" style="font-size:24px">${money(bal)}</div></div>${overdue?'<span class="pill exp">просрочен</span>':paidThisMonth?'<span class="pill inc">в этом месяце оплачен</span>':`<span class="pill warn">${sc==='bullet'?'вернуть':'платёж'} ${fmtDate(nx.date)}</span>`}</div>
        <div class="bar"><i class="inc" style="width:${(1-bal/l.start)*100}%"></i></div><div class="row small muted"><span>погашено ${money(l.start-bal)}</span><span>из ${money(l.start)}</span></div>
        <div class="row small"><span class="muted">${sc==='bullet'?'Вернуть одним платежом':'Следующий платёж, '+l.day+'-го'}</span><b>${money(nx.amount)} · ${esc(acc(l.acc)?.name||'')}</b></div>
        ${sc==='equal'?'':`<div class="row small"><span class="muted">Из него проценты</span><b class="exp">${money(nx.interest)}</b></div>`}
        ${sc==='diff'?`<div class="row small"><span class="muted">Тело в каждом платеже</span><b>${money(l.bodyPart)}</b></div>`:''}
        ${sc==='bullet'?'':`<div class="row small"><span class="muted">Закроется</span><b>${pl.end?fmtDate(pl.end)+' '+pl.end.slice(0,4):'—'} · ${pl.n} плат.</b></div>`}
        ${pl.interest||paidInt?`<div class="row small"><span class="muted">Переплата впереди / уже уплачено</span><b><span class="exp">${money(pl.interest)}</span> / ${money(paidInt)}</b></div>`:''}
        ${sc==='annuity'&&l.rate?`<div class="note" style="display:flex;flex-direction:column;gap:6px"><b>Калькулятор досрочного погашения</b><div class="fld"><input inputmode="numeric" data-early="${l.id}" placeholder="Сумма, например 200 000" aria-label="Сумма досрочного погашения"></div><span data-early-out="${l.id}">Введите сумму: посчитаю, на сколько раньше закроете и сколько процентов сэкономите.</span></div>`:''}`,
        more('График','loanSched',l.id)+more('Изменить','loanEdit',l.id)+more('В архив','loanArc',l.id)+(sc==='bullet'?'':more('Досрочно','payLoanEarly',l.id))+`<button class="tbtn" style="color:#fff;background:var(--loan);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="payLoan" data-arg="${l.id}">${sc==='bullet'?'Вернуть':'Оплатить'} ${k(nx.amount)}</button>`)}).join('');
  }
  if(R.debts==='cards'){const cs=liveAccs(a=>a.kind==='credit');
    return (cs.length?'':`<section class="card"><div class="empty">Кредитных карт нет. Нажмите «+ Кредитка» внизу.</div></section>`)+cs.map(a=>{const used=cardDebt(a),x=a.limit?used/a.limit:0;
    return card(esc(a.name),'лимит '+money(a.limit||0),`<div class="cols"><div><span class="small muted">Долг по карте</span><b class="big exp" style="font-size:22px">${money(used)}</b></div><div><span class="small muted">Доступно</span><b class="big" style="font-size:22px">${money((a.limit||0)-used)}</b></div></div>
      <div class="bar"><i class="${x>.8?'exp':x>.5?'warn':''}" style="width:${x*100}%"></i></div>
      ${used?`<div class="row small"><span class="muted">Погасить без процентов до</span><b>${fmtDate(nextDate(a.dueDay))}</b></div>
      <div class="row small"><span class="muted">Минимальный платёж (${a.minPct??5}%)</span><b>${money(cardMin(a))}</b></div>
      <div class="row small"><span class="muted">Если не уложиться в льготный период</span><b class="exp">≈ ${money(cardInterestMonth(a))} в месяц</b></div>
      <div class="note">У кредитки нет графика платежей. Пока вы гасите весь долг в льготный период (${a.graceDays||55} дн.), она бесплатная. Если платить только минимальный платёж, на остаток начисляется ${a.rate??30}% годовых.</div>`:'<span class="pill inc" style="align-self:flex-start">Долга нет</span>'}`,
      more('Настройки','accEdit',a.id)+(used?`<button class="tbtn" style="color:#fff;background:var(--exp);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="payCard" data-arg="${a.id}">Погасить</button>`:''))}).join('')+`<div class="note">Покупка по кредитке сразу попадает в расходы (прибыль/убыток), а в ДДС — только когда вы гасите карту.</div>`;}
  const dir=R.debts, list=S.debts.filter(d=>d.dir===dir);
  const open=list.filter(d=>!debtArchived(d)), closed=list.filter(debtArchived);
  const dfilt=`<div class="chips"><button class="chip" data-act="debtView" data-arg="active" aria-pressed="${R.debtView!=='arc'}">Активные · ${open.length}</button><button class="chip" data-act="debtView" data-arg="arc" aria-pressed="${R.debtView==='arc'}">Архив · ${closed.length}</button></div>`;
  const totKZT=open.reduce((s,d)=>s+debtBalance(d)*rate(d.cur),0);
  const debtCard=d=>{const b=debtBalance(d),hist=debtOps(d);
    return card(esc(d.person),d.note?esc(d.note):'',`<div class="row"><div><span class="small muted">${dir==='owed'?'Должен мне':'Я должен'}</span><div class="big ${dir==='owed'?'inc':'exp'}" style="font-size:24px">${money(b,d.cur)}</div>${d.cur!=='KZT'?`<span class="small muted">≈ ${money(b*rate(d.cur))}</span>`:''}</div>${roundIcon(esc(d.person[0]),dir==='owed'?'#2E9D4E':'#E53935')}</div>
      <div class="row small"><span class="muted">Срок возврата</span><b class="${d.due<TODAY_ISO?'exp':''}">${fmtDate(d.due)} ${d.due.slice(0,4)}${d.due<TODAY_ISO?' · просрочено':''}</b></div>
      ${hist.length?`<div class="note" style="display:flex;flex-direction:column;gap:3px">${hist.map(o=>`<div class="row"><span>${fmtDate(o.date)}${o.time?' '+o.time:''} · ${esc(o.note||'')} · ${esc(acc(o.acc)?.name||'')}</span><b class="${o.kind==='in'?'inc':'exp'}">${o.kind==='in'?'+':'−'}${money(o.debtAmount??o.amount,d.cur)}</b></div>`).join('')}</div>`:''}`,
      more('Изменить','debtEdit',d.id)+more('В архив','debtArc',d.id)+more(dir==='owed'?'Дать ещё':'Занять ещё','debtMore',d.id)+`<button class="tbtn" style="color:#fff;background:var(--${dir==='owed'?'inc':'exp'});margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="settle" data-arg="${d.id}">${dir==='owed'?'Мне вернули':'Вернуть'}</button>`)};
  if(R.debtView==='arc') return dfilt+(closed.map(d=>{const hist=debtOps(d);return card(esc(d.person),d.archived&&debtBalance(d)>0?'убран в архив':'возвращён полностью',`${hist.length?`<div class="note" style="display:flex;flex-direction:column;gap:3px">${hist.map(o=>`<div class="row"><span>${fmtDate(o.date)} ${o.date.slice(0,4)}${o.time?' '+o.time:''} · ${esc(o.note||'')}</span><b class="${o.kind==='in'?'inc':'exp'}">${o.kind==='in'?'+':'−'}${money(o.debtAmount??o.amount,d.cur)}</b></div>`).join('')}</div>`:'<span class="small muted">Движений по счёту не было</span>'}${d.note?`<span class="small muted">${esc(d.note)}</span>`:''}`,
      (d.archived?more('Вернуть в активные','debtUnarc',d.id):'')+more('Удалить','debtEdit',d.id))}).join('')||`<section class="card"><div class="empty">Архив пуст</div></section>`);
  return dfilt+`<button class="btn" data-act="addDebt" data-arg="${dir}">${dir==='owed'?'+ Дал в долг':'+ Взял в долг'}</button>`+
    card(dir==='owed'?'Мне должны':'Я должен',open.length+' чел.',`<div class="big ${dir==='owed'?'inc':'exp'}">${money(totKZT)}</div><span class="small muted">в тенге по курсу</span>`)+
    (open.map(debtCard).join('')||`<section class="card"><div class="empty">${dir==='owed'?'Никто вам не должен':'Долгов нет'}</div></section>`);
}
function loanArcCard(l){
  const ops=S.ops.filter(o=>o.loan===l.id&&o.type==='loan').sort((a,b)=>a.date.localeCompare(b.date));
  const paid=ops.reduce((s,o)=>s+o.amount,0), int=ops.reduce((s,o)=>s+(o.interest||0),0), bal=loanBalance(l);
  const from=l.date||ops[0]?.date, to=ops[ops.length-1]?.date||l.paidOff;
  return card(esc(l.name),`${LOAN_KINDS[l.kind]||'Кредит'} · ${l.rate?l.rate+'%':'без процентов'}`,`<span class="pill ${bal>0?'mut':'inc'}" style="align-self:flex-start">${bal>0?'убран в архив вручную':'погашен полностью'}</span>
    <div class="row small"><span class="muted">Сумма кредита</span><b>${money(l.orig||l.start)}</b></div>
    ${paid?`<div class="row small"><span class="muted">Выплачено (в приложении)</span><b>${money(paid)}</b></div><div class="row small"><span class="muted">Из них проценты</span><b class="exp">${money(int)}</b></div>`:''}
    ${from?`<div class="row small"><span class="muted">Период</span><b>${fmtDate(from)} ${from.slice(0,4)}${to?' — '+fmtDate(to)+' '+to.slice(0,4):''}</b></div>`:''}
    ${bal>0?`<div class="row small"><span class="muted">Остаток на момент архива</span><b>${money(bal)}</b></div>`:''}
    <span class="small muted">Платежи по этому кредиту остаются в операциях и отчётах.</span>`,
    (l.archived?more('Вернуть в активные','loanUnarc',l.id):'')+more('Удалить','loanEdit',l.id));
}

// ---------- GOALS ----------
function goalsPage(){
  const m=summary(curM);
  const goal=g=>{
    let target=g.target,saved=g.saved,sub,plan,cur=goalCur(g);
    if(g.auto){target=cushionTarget();saved=depositTotal();const need=Math.max(0,target-saved),pace=m.toDep||1;
      sub='копится на депозитах';plan=`Цель считается сама: ${S.cushionMonths||3} мес. ваших расходов (в среднем ${money(avgMonthlyOut())}). ${need?`Не хватает ${money(need)}, при текущем темпе (${money(pace)} в месяц) будет готово через <b>${Math.ceil(need/pace)} мес.</b>`:'Подушка собрана.'}`}
    else{const ml=Math.max(1,monthsBetween(TODAY,new Date(g.deadline))),a=acc(g.acc);sub=`к ${fmtDate(g.deadline)} ${g.deadline.slice(0,4)}`;
      const bal=a?accBalance(a):0, onAcc=goalsOnAccount(g.acc);
      plan=`Деньги лежат: <b>${esc(a?.name||'—')}</b>. Осталось ${ml} мес., откладывайте <b>${money(Math.max(0,(target-saved)/ml),cur)}</b> в месяц.${a&&bal<onAcc?` <span class="exp">На счёте ${money(bal,a.cur)}, а в целях учтено ${money(onAcc,a.cur)}: часть денег потрачена.</span>`:''}`}
    const x=target>0?Math.min(1,saved/target):0;
    return card(esc(g.name),sub,`<div class="row"><div><b class="big" style="font-size:22px">${money(saved,cur)}</b>${cur!=='KZT'?`<div class="small muted">≈ ${money(saved*rate(cur))}</div>`:''}</div><span class="pill ${x>=1?'inc':'pri'}">${Math.round(x*100)}%</span></div>
      <div class="bar" style="height:10px"><i class="inc" style="width:${x*100}%"></i></div><div class="row small muted"><span>цель ${money(target,cur)}</span><span>осталось ${money(Math.max(0,target-saved),cur)}</span></div><div class="note">${plan}</div>`,
      g.auto?more('Настроить','cushionEdit')+more('Пополнить депозит','depMove','in:'+(S.accounts.find(a=>a.kind==='deposit')?.id||'')):more('Изменить','goalEdit',g.id)+more('Снять','goalOut',g.id)+`<button class="tbtn" style="color:#fff;background:var(--inc);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="goalIn" data-arg="${g.id}">Пополнить</button>`);
  };
  return `<button class="btn" data-act="addGoal">+ Новая цель</button>`+S.goals.map(goal).join('')+
    S.accounts.filter(a=>a.kind==='deposit').map(a=>{const b=accBalance(a);return card(esc(a.name),'депозит · '+a.rate+'% годовых',`<div class="big">${money(b,a.cur)}</div>
    <div class="row small"><span class="muted">Доход за месяц, примерно</span><b class="inc">${sgn(b*a.rate/1200,a.cur)}</b></div>
    <div class="row small"><span class="muted">Уже начислено процентов</span><b class="inc">${money(depInterestTotal(a),a.cur)}</b></div>
    <span class="small muted">${a.capitalize===false?'Проценты не начисляются автоматически.':'Проценты зачисляются сами в последний день месяца.'}</span>
    <div class="row small"><span class="muted">За год с капитализацией</span><b class="inc">${sgn(b*(Math.pow(1+a.rate/1200,12)-1),a.cur)}</b></div>
    <div class="row small"><span class="muted">Через год при пополнении ${k(m.toDep)} в мес.</span><b>${money(fv(b,a.rate,m.toDep,12),a.cur)}</b></div>`,
    more('Снять','depMove','out:'+a.id)+`<button class="tbtn" style="color:#fff;background:var(--inc);margin:6px 8px 6px 0;border-radius:4px;padding:8px 16px" data-act="depMove" data-arg="in:${a.id}">Пополнить</button>`)}).join('');
}
// ---------- REPORTS ----------
function reportsPage(){
  if(R.rep==='trend') return trendReport();
  const P=R.rp,F0=P.from,T0=P.to,[pf,pt]=P.cmp==='yoy'?yoyRange(F0,T0):shiftRange(F0,T0,-1);
  const a=summary(F0,T0),b=summary(pf,pt),isM=wholeMonths(F0,T0)===1,M=isM?F0.slice(0,7):null;
  const sA=rangeShort(F0,T0),sB=rangeShort(pf,pt),lB=rangeLabel(pf,pt),lBl=/^[А-ЯЁ]/.test(lB)&&wholeMonths(pf,pt)===1?lB[0].toLowerCase()+lB.slice(1):lB;
  const endB=T0>=TODAY_ISO?undefined:addDays(T0,1);
  const partial=R.rep==='nw'?'':F0>TODAY_ISO?`<div class="note">Этот период ещё не начался.</div>`:T0>TODAY_ISO?`<div class="note">Период ещё идёт: данные по ${fmtDate(TODAY_ISO)}. Сравнение: ${esc(lBl)}.</div>`:'';
  const delta=(x,y,inv)=>{if(!y&&!x)return '<td class="d muted">—</td>';const d=x-y,good=inv?d<=0:d>=0,p=y?Math.round(d/Math.abs(y)*100):0;return `<td class="d ${Math.abs(d)<1?'muted':good?'inc':'exp'}">${d>0?'+':d<0?'−':''}${y?Math.abs(p)+'%':'нов.'}</td>`};
  const line=(n,x,y,inv,c='')=>`<tr class="${c}"><td>${n}</td><td>${nf.format(x)}</td><td class="muted">${nf.format(y)}</td>${delta(x,y,inv)}</tr>`;
  const grp=t=>`<tr class="g"><td colspan="4">${t}</td></tr>`;
  const head=`<tr><th>₸</th><th>${sA}</th><th>${sB}</th><th>Δ</th></tr>`;
  const table=(title,rows,note)=>`<section class="card"><div class="card-h"><h2>${title}</h2></div><div class="tw"><table class="rep">${head}${rows}</table></div>${note?`<div class="card-b"><div class="note">${note}</div></div>`:''}</section>`;
  if(R.rep==='sum'){
    const oA=a.expense+a.loanPay,oB=b.expense+b.loanPay,ins=[];
    ins.push(['primary',`Доходы ${money(a.income)}: ${a.income>=b.income?'больше':'меньше'}, чем за ${esc(lBl)}, на ${money(Math.abs(a.income-b.income))}.`]);
    ins.push([oA>oB?'exp':'inc',`Расходы вместе с кредитами ${money(oA)}: ${oA>oB?'выросли':'снизились'} на ${money(Math.abs(oA-oB))}.`]);
    const ds=Object.keys(a.exp).map(c=>[c,(a.exp[c]||0)-(b.exp[c]||0)]).sort((x,y)=>y[1]-x[1]);
    if(ds[0]&&ds[0][1]>0) ins.push(['warn',`Сильнее всего выросла категория «${ds[0][0]}»: +${money(ds[0][1])}.`]);
    const dn=ds[ds.length-1]; if(dn&&dn[1]<0) ins.push(['inc',`Сильнее всего снизилась «${dn[0]}»: ${sgn(dn[1])}.`]);
    const over=isM?Object.keys(S.budgets).filter(c=>spentFor(c,a)>S.budgets[c]):[]; if(over.length) ins.push(['exp',`Превышен бюджет: ${over.map(c=>`${c} (+${k(spentFor(c,a)-S.budgets[c])})`).join(', ')}.`]);
    const sv=a.income-oA; ins.push([sv>=0?'inc':'exp',`Отложено ${sgn(sv)} (${a.income?Math.round(sv/a.income*100):0}% дохода). За ${esc(lBl)}: ${sgn(b.income-oB)}.`]);
    const big=S.ops.filter(o=>o.date>=F0&&o.date<=T0&&o.type==='expense'&&o.cat!=='Аренда').sort((x,y)=>toKZT(y.amount,acc(y.acc))-toKZT(x.amount,acc(x.acc)))[0];
    if(big) ins.push(['primary',`Самая крупная трата, кроме аренды: ${big.note||big.cat} ${money(toKZT(big.amount,acc(big.acc)))}, ${fmtDate(big.date)}${big.time?' в '+big.time:''}.`]);
    const nE=netWorth(endB).net,nS=netWorth(F0).net; ins.push([nE>=nS?'inc':'exp',`Капитал за период: ${sgn(nE-nS)}.`]);
    const labs=Object.entries(a.labels); if(labs.length) ins.push(['primary',`По меткам: ${labs.map(([l,v])=>l+' '+money(v)).join(', ')}.`]);
    return partial+`<section class="card"><div class="card-h"><h2>Главное за период</h2><span>${esc(rangeLabel(F0,T0))}</span></div><div style="padding-bottom:6px">${ins.map(([c,t])=>`<div class="ins"><i style="background:var(--${c})"></i><span>${t}</span></div>`).join('')}</div></section>`+catChart(a,b,sA,sB);
  }
  if(R.rep==='dds'){
    const st=cashTotal(F0),en=cashTotal(endB),stP=cashTotal(pf);
    const incs=[...new Set([...Object.keys(a.inc),...Object.keys(b.inc)])];
    const cats=[...new Set([...Object.keys(a.expCash),...Object.keys(b.expCash)])].sort((x,y)=>(a.expCash[y]||0)-(a.expCash[x]||0));
    const rr=remainingRecurring(M||'');
    return partial+table('Движение денег (ДДС)',`${line('Остаток на начало',st,stP,false,'s')}
      ${grp('Операционная деятельность')}${incs.map(c=>line('+ '+c,a.inc[c]||0,b.inc[c]||0)).join('')}${cats.map(c=>line('− '+c,a.expCash[c]||0,b.expCash[c]||0,true)).join('')}
      ${line('Операционный поток',a.income-a.expenseCash,b.income-b.expenseCash,false,'s')}
      ${grp('Финансовая деятельность')}${line('− Кредиты: тело',a.body,b.body,true)}${line('− Кредиты: проценты',a.interest,b.interest,true)}${line('− Погашение кредитки',a.cardPay,b.cardPay,true)}
      ${line('Финансовый поток',-(a.loanPay+a.cardPay),-(b.loanPay+b.cardPay),false,'s')}
      ${a.fxDiff||b.fxDiff?line('± Курсовая разница при обмене',Math.round(a.fxDiff),Math.round(b.fxDiff),false):''}
      ${line('Чистый поток',a.net,b.net,false,'t')}${line('Остаток '+(endB?'на конец':'сейчас'),en,stP+b.net,false,'s')}
      ${M===curM?`<tr class="f"><td>Прогноз на конец месяца</td><td>${nf.format(en+rr.inc-rr.out)}</td><td></td><td></td></tr>`:''}`,
      `Переводы между своими счетами и на депозит сюда не попадают. Покупки по кредитке появятся здесь, когда вы погасите карту.${M===curM?` Прогноз учитывает ещё ${rr.items.length} регулярных платежей.`:''}`);
  }
  if(R.rep==='pl'){
    const cats=[...new Set([...Object.keys(a.exp),...Object.keys(b.exp)])].sort((x,y)=>(a.exp[y]||0)-(a.exp[x]||0));
    return partial+table('Прибыль и убыток',`${line('Доходы',a.income,b.income,false,'s')}${grp('Расходы')}${cats.map(c=>line(c,a.exp[c]||0,b.exp[c]||0,true)+[...new Set([...Object.keys(a.expSub),...Object.keys(b.expSub)])].filter(x=>mainOf(x)===c).sort((x,y)=>(a.expSub[y]||0)-(a.expSub[x]||0)).map(x=>line('<span class="muted" style="padding-left:12px">› '+esc(subOf(x))+'</span>',a.expSub[x]||0,b.expSub[x]||0,true,'sub2')).join('')).join('')}
      ${line('Проценты по кредитам',a.interest,b.interest,true)}${line('Итого расходы',a.expense+a.interest,b.expense+b.interest,true,'s')}${line('Чистая прибыль',a.profit,b.profit,false,'t')}
      <tr><td>Маржа</td><td>${a.income?Math.round(a.profit/a.income*100):0}%</td><td class="muted">${b.income?Math.round(b.profit/b.income*100):0}%</td><td></td></tr>`,
      `Отличие от ДДС: тело кредита (${money(a.body)}) здесь не расход, вы просто уменьшили долг. Покупки по кредитке считаются расходом в день покупки.`);
  }
  const ms=[];let m=firstOpMonth();if(m<mAddM(curM,-12))m=mAddM(curM,-12);while(m<=curM){ms.push(m);m=nextM(m)}
  const pts=ms.map(m=>({m,v:netWorth(m===curM?undefined:nextM(m)+'-01')})),now=netWorth();
  return nwChart(pts)+`<section class="card"><div class="card-h"><h2>Баланс на сегодня</h2></div><div class="tw"><table class="rep">
    <tr class="g"><td>Активы</td><td></td></tr>
    ${S.accounts.filter(x=>accBalance(x)>0||(accBalance(x)===0&&!x.archived)).map(x=>`<tr><td>${esc(x.name)}</td><td>${nf.format(toKZT(accBalance(x),x))}</td></tr>`).join('')}
    ${S.debts.filter(d=>d.dir==='owed'&&!debtArchived(d)).map(d=>`<tr><td>Долг: ${esc(d.person)}</td><td>${nf.format(debtBalance(d)*rate(d.cur))}</td></tr>`).join('')}
    <tr class="s"><td>Итого активы</td><td>${nf.format(now.assets)}</td></tr>
    <tr class="g"><td>Обязательства</td><td></td></tr>
    ${activeLoans().map(l=>`<tr><td>${esc(l.name)}</td><td>${nf.format(loanBalance(l))}</td></tr>`).join('')}
    ${S.accounts.filter(x=>accBalance(x)<0).map(x=>`<tr><td>${esc(x.name)}</td><td>${nf.format(-accBalance(x))}</td></tr>`).join('')}
    ${S.debts.filter(d=>d.dir==='owe'&&!debtArchived(d)).map(d=>`<tr><td>Долг: ${esc(d.person)}</td><td>${nf.format(debtBalance(d)*rate(d.cur))}</td></tr>`).join('')}
    <tr class="s"><td>Итого обязательства</td><td>${nf.format(now.liab)}</td></tr><tr class="t"><td>Чистый капитал</td><td>${nf.format(now.net)}</td></tr>
  </table></div></section>`;
}
// ---------- выбор периода для отчётов ----------
function repPresets(){
  const y=TODAY.getFullYear(),m=TODAY.getMonth(),q=m-m%3,r=(a,b)=>()=>({from:iso(a),to:iso(b)});
  return {
    month:['Этот месяц',r(new Date(y,m,1),new Date(y,m+1,0))], prev:['Прошлый месяц',r(new Date(y,m-1,1),new Date(y,m,0))],
    quarter:['Этот квартал',r(new Date(y,q,1),new Date(y,q+3,0))], pquarter:['Прошлый квартал',r(new Date(y,q-3,1),new Date(y,q,0))],
    m3:['Последние 3 мес.',r(new Date(y,m-2,1),new Date(y,m+1,0))], m6:['Последние 6 мес.',r(new Date(y,m-5,1),new Date(y,m+1,0))],
    m12:['Последние 12 мес.',r(new Date(y,m-11,1),new Date(y,m+1,0))],
    year:['Этот год',r(new Date(y,0,1),new Date(y,11,31))], pyear:['Прошлый год',r(new Date(y-1,0,1),new Date(y-1,11,31))],
  };
}
function drawRepPick(f0,t0){
  const P=R.rp,ps=repPresets(),[pf,pt]=P.cmp==='yoy'?yoyRange(P.from,P.to):shiftRange(P.from,P.to,-1);
  sheet(`<h3>Период отчёта</h3>
    <div class="chips">${Object.entries(ps).map(([k2,[n,fn]])=>{const x=fn();return `<button class="chip" data-act="repPreset" data-arg="${k2}" aria-pressed="${x.from===P.from&&x.to===P.to}">${n}</button>`}).join('')}</div>
    <div class="fld"><label>Свой период · с какой даты по какую</label><div class="two">${dateFld('rp-from','С',f0||P.from)}${dateFld('rp-to','По',t0||P.to)}</div></div>
    <div class="fld"><label>С чем сравнивать</label>${segBtns('repCmp',[['prev','С прошлым периодом'],['yoy','С прошлым годом']],P.cmp||'prev')}<span class="small muted">Сейчас: ${esc(rangeLabel(P.from,P.to))} против ${esc(rangeLabel(pf,pt))}.</span></div>
    <button class="btn" data-act="repCustom">Показать</button>`,'Период отчёта');
}
function catChart(a,b,lA,lB){
  const cats=[...new Set([...Object.keys(a.exp),...Object.keys(b.exp)])].filter(c=>c!=='Аренда').sort((x,y)=>(a.exp[y]||0)-(a.exp[x]||0));
  const mx=Math.max(1,...cats.map(c=>Math.max(a.exp[c]||0,b.exp[c]||0)));
  return card('Расходы по категориям',`<span style="display:inline-flex;gap:10px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--primary)"></i> ${lA}</span><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--line)"></i> ${lB}</span></span>`,
    `<div class="cmp">${cats.map(c=>`<div class="r"><span>${c}</span><div class="bs"><div class="bb"><i style="width:calc(${(a.exp[c]||0)/mx*100}% - 40px);min-width:2px;background:var(--primary)"></i>${k(a.exp[c]||0)}</div><div class="bb"><i style="width:calc(${(b.exp[c]||0)/mx*100}% - 40px);min-width:2px;background:var(--line)"></i>${k(b.exp[c]||0)}</div></div></div>`).join('')}</div><span class="small muted">Аренда не показана, чтобы не сжимать шкалу.</span>`);
}
function nwChart(pts){
  const W=340,H=170,l=8,r=8,t=26,bt=24,vals=pts.map(p=>p.v.net);let mn=Math.min(...vals),mx=Math.max(...vals);const pd=(mx-mn)*.25||50000;mn-=pd;mx+=pd;
  const x=i=>l+(W-l-r)*(pts.length===1?.5:i/(pts.length-1)),y=v=>t+(H-t-bt)*(1-(v-mn)/(mx-mn));
  const d=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.v.net).toFixed(1)).join(' ');
  const last=pts[pts.length-1],first=pts[0],anc=i=>i===0?'start':i===pts.length-1?'end':'middle';
  return card('Чистый капитал по месяцам','',`<div class="row"><span class="big">${money(last.v.net)}</span><span class="pill ${last.v.net>=first.v.net?'inc':'exp'}">${sgn(last.v.net-first.v.net)} с ${mShort(first.m).toLowerCase()}.</span></div>
  <svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="График капитала">
    ${[0,1,2].map(i=>{const yy=t+(H-t-bt)*i/2;return `<line x1="${l}" x2="${W-r}" y1="${yy}" y2="${yy}" stroke="var(--line)"/>`}).join('')}
    <path d="${d} L${x(pts.length-1)} ${H-bt} L${x(0)} ${H-bt} Z" fill="var(--primary-soft)"/><path d="${d}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.v.net)}" r="${i===pts.length-1?5:3.5}" fill="${i===pts.length-1?'var(--primary)':'var(--surface)'}" stroke="var(--primary)" stroke-width="2"/>
    <text x="${x(i)}" y="${H-6}" text-anchor="${anc(i)}">${mShort(p.m)}${p.m===curM?' (сейчас)':''}</text><text x="${x(i)}" y="${y(p.v.net)-10}" text-anchor="${anc(i)}" style="fill:var(--fg);font-weight:500">${k(p.v.net)}</text>`).join('')}
  </svg>`);
}

// ---------- управление категориями (раздел «Категории» → «Настройка») ----------
function catsManageCard(){
  return `<section class="card"><div class="card-h"><h2>Категории и подкатегории</h2><span>нажмите + чтобы добавить</span></div>
    ${[['expense','Расходы',EXP_CATS],['income','Доходы',INC_CATS]].map(([t,tn,L])=>`<div class="grp"><span>${tn}</span><span></span></div>`+L.map(c=>`<div class="srow" style="align-items:flex-start">${catIcon(c,true)}<span>${esc(c)}${(S.customCats?.[t]||[]).includes(c)?'<small>своя</small>':''}<span class="chips" style="margin-top:6px">${subsOf(c).map(x=>`<span class="chip" style="padding:3px 4px 3px 10px">${esc(x)} <button class="tbtn" style="padding:0 6px;color:var(--exp)" data-act="subDel" data-arg="${esc(c)}|${esc(x)}" aria-label="Удалить ${esc(x)}">×</button></span>`).join('')}<button class="chip" data-act="subNew" data-arg="${esc(c)}">+ подкатегория</button></span></span>${(S.customCats?.[t]||[]).includes(c)?`<button class="tbtn" style="color:var(--exp)" data-act="catDel" data-arg="${t}|${esc(c)}">Удалить</button>`:''}</div>`).join('')).join('')}
    <div class="card-f">${more('+ Категория расхода','catNew','expense')}${more('+ Категория дохода','catNew','income')}</div></section>`;
}
// ---------- SETTINGS ----------
function settingsPage(){
  const sw=(attr,on,dis)=>`<input type="checkbox" class="switch" ${attr} ${on?'checked':''} ${dis?'disabled':''}>`;
  return `<section class="card"><div class="card-h"><h2>Главный экран</h2><span>какие карточки показывать</span></div>${HOME_CARDS.map(([k,n])=>`<label class="srow"><span>${n}</span>${sw(`data-hc="${k}"`,S.ui.home[k]!==false)}</label>`).join('')}</section>
  <section class="card"><div class="card-h"><h2>Ввод операций</h2></div><label class="srow"><span>Запоминать последний счёт и валюту<small>${S.remLast!==false?'Новая операция откроется с тем счётом и валютой, что были в прошлый раз':'Выключено: каждый раз основной счёт и валюта счёта'}</small></span>${sw('id="remLast"',S.remLast!==false)}</label></section>
  ${ratesCard()}
  <section class="card"><div class="card-h"><h2>Начальные остатки счетов</h2></div>${S.accounts.map(a=>`<div class="srow"><span>${esc(a.name)}<small>${CUR[a.cur]?.n||a.cur}</small></span><input inputmode="decimal" data-st="${a.id}" value="${a.start}" aria-label="Начальный остаток ${esc(a.name)}"></div>`).join('')}</section>
  <section class="card"><div class="card-h"><h2>Защита</h2></div><label class="srow"><span>Вход по PIN-коду${S.pin?`<small>Ваш PIN: ${S.pin}</small>`:''}</span>${sw('id="pinOn"',!!S.pin)}</label><label class="srow off"><span>Вход по отпечатку пальца<small>В APK</small></span>${sw('',false,true)}</label></section>
  <section class="card"><button class="row" style="width:100%;border:0;background:none;padding:14px 16px;text-align:left" data-act="catsManage"><b class="b">Категории и подкатегории</b><span class="pri small">Открыть</span></button></section>
  <section class="card"><div class="card-h"><h2>Шаблоны быстрого ввода</h2><span>добавляются из карточки операции: ★</span></div>${(S.templates||[]).map(t=>`<div class="srow">${catIcon(t.cat,true)}<span>${esc(t.name)}<small>${money(t.amount)} · ${esc(t.cat)} · ${esc(acc(t.acc)?.name||'')}</small></span><button class="tbtn" style="color:var(--exp)" data-act="tplDel" data-arg="${t.id}">Удалить</button></div>`).join('')||'<div class="card-b"><span class="small muted">Пока нет</span></div>'}</section>
  <section class="card"><div class="card-h"><h2>Резервная копия</h2><span>все данные целиком</span></div><div class="card-b">
    <button class="btn" data-act="backup">Создать резервную копию</button>
    <div class="fld"><label for="restore">Восстановить из копии (.json)</label><input id="restore" type="file" accept=".json,application/json,text/plain"></div>
    <span class="small muted">Восстановление заменит все текущие данные.</span></div></section>
  <section class="card"><div class="card-h"><h2>Данные</h2></div><div class="card-b">
    <button class="btn" data-act="xlsx">Экспорт всех данных в Excel (.xlsx)</button><span class="small muted">Один файл: операции, счета, кредиты с графиком, долги, цели, P&amp;L по месяцам, расходы по категориям, бюджет, план и прогноз.</span>
    <div class="fld"><label for="imp">Импорт из Bluecoins (CSV)</label><input id="imp" type="file" accept=".csv,text/csv"></div>
    <div class="seg"><button data-act="imode" data-arg="replace" aria-pressed="${importMode==='replace'}">Заменить демо</button><button data-act="imode" data-arg="add" aria-pressed="${importMode==='add'}">Добавить к текущим</button></div>
    <button class="btn out" data-act="export">Экспорт операций в CSV</button>
    <span class="small muted">В приложении экспорт сохранит файл и предложит отправить его в Telegram или Google Drive.</span></div></section>
  <section class="card"><div class="card-h"><h2>Скоро в APK</h2></div>${['Автозапись из уведомлений Kaspi и Halyk','Виджеты: быстрый ввод и остаток','Уведомления о платежах'].map(t=>`<label class="srow off"><span>${t}</span>${sw('',false,true)}</label>`).join('')}</section>
  <button class="btn out" data-act="fresh">Начать с чистого листа</button>
  <button class="btn danger" data-act="reset">Сбросить к демо-данным</button>`;
}
// ---------- add form (full screen) ----------
const TYPE_COL={expense:'var(--exp)',income:'var(--inc)',transfer:'var(--tr)',loan:'var(--loan)'};
const TYPE_T={expense:'Новый расход',income:'Новый доход',transfer:'Перевод',loan:'Платёж по кредиту'};
let D;
function openAdd(type,keep){
  closeDial();
  S.lastAcc=S.lastAcc||{};const rem=S.remLast!==false;
  D={type,cat:type==='income'||type==='expense'?null:'Продукты',acc:(rem&&S.lastAcc[type])||(type==='expense'?accsFor('expense')[0]?.id:'kaspi'),to:'dep',loan:activeLoans()[0]?.id,date:TODAY_ISO,time:nowHM(),labels:[],splits:null,cleared:false};
  if(rem&&(type==='expense'||type==='income')){const lc=(S.lastCur||{})[type];if(lc&&CUR[lc])D.fcur=lc}
  if(keep) Object.assign(D,keep);
  if(!acc(D.acc)||acc(D.acc).archived) D.acc=liveAccs()[0]?.id; if(!acc(D.to)) D.to=liveAccs(a=>a.id!==D.acc)[0]?.id;
  if(type==='loan'&&D.loan){const l=S.loans.find(x=>x.id===D.loan),nx=loanNext(l);D.interest=nx.interest;D.amount=nx.amount;D.acc=l.acc}
  if(R.page==='calendar') D.date=R.calDay;
  drawAdd();
}
const FLAG={KZT:'🇰🇿',USD:'🇺🇸',EUR:'🇪🇺',RUB:'🇷🇺',KGS:'🇰🇬',CNY:'🇨🇳'};
const FREQ_T={week:'Каждую неделю',month:'Каждый месяц',quarter:'Каждый квартал',year:'Каждый год'};
const ACC_KIND={card:'Карта',cash:'Наличные',deposit:'Депозит',credit:'Кредитная карта'};
const TYPE_SOFT={expense:'var(--exp-soft)',income:'var(--inc-soft)',transfer:'var(--primary-soft)',loan:'var(--warn-soft)'};
const fmtDateY=d=>{const x=pdate(d);return `${x.getDate()} ${MONTHS_G[x.getMonth()]} ${x.getFullYear()} г.`};
// Экран операции: название, сумма с валютой, список полей, заметка, внизу тип и «Сохранить»
function drawAdd(){
  const t=D.type,from=acc(D.acc),to=acc(D.to),fx=t==='transfer'&&from&&to&&from.cur!==to.cur, ei=t==='expense'||t==='income';
  const fc=ei&&from?(D.fcur||from.cur):(from?.cur||'KZT'), ff=ei&&from&&fc!==from.cur;
  const ss=(D.splits||[]).reduce((s2,p)=>s2+(Number(p.amount)||0),0);
  const box=k=>`<span class="abx">${ic(k)}</span>`, chev='<span class="chev">›</span>';
  const two=(small,big)=>`${small?`<small>${small}</small>`:''}<span class="pv">${big}</span>`;
  const row=(k,inner,act,arg)=>act?`<button class="arow" data-act="${act}" data-arg="${arg||''}">${box(k)}<div class="fc">${inner}</div>${chev}</button>`:`<div class="arow">${box(k)}<div class="fc">${inner}</div></div>`;
  let L='';
  // Дата | время
  L+=`<div class="arow">${box('cal')}<button class="fc dt" data-act="pickDT" data-arg="date"><span class="pv">${fmtDateY(D.date)}</span></button><button class="dtime" data-act="pickDT" data-arg="time">${D.time||'--:--'}</button>${chev}<input type="date" id="f-date" class="hid" value="${D.date}" tabindex="-1" aria-label="Дата"><input type="time" id="f-time" class="hid" value="${D.time||''}" tabindex="-1" aria-label="Время"></div>`;
  // Планирование — повторять операцию
  if(ei&&!D.editId) L+=row('alarm',D.plan?two('Планирование',FREQ_T[D.plan.freq]+(D.plan.auto?' · авто':'')):two('','Планирование'),'planPick');
  else if(ei&&D.rec){const r=S.recurring.find(x=>x.id===D.rec);if(r)L+=row('alarm',two('Регулярный платёж',esc(r.name)+' · '+esc(recLabel(r))))}
  // Кредит
  if(t==='loan') L+=row('pct',`<label for="f-loan">Кредит</label><select id="f-loan">${S.loans.filter(l=>!loanArchived(l)||l.id===D.loan).map(l=>`<option value="${l.id}" ${D.loan===l.id?'selected':''}>${esc(l.name)} · остаток ${k(loanBalance(l))}</option>`).join('')}</select>`)+
    row('pct',`<label for="f-int">Из них проценты, ₸ · посчитано по ставке</label><input id="f-int" inputmode="numeric" value="${D.interest??''}">`);
  // Категория: сверху главная, крупно подкатегория
  if(ei){
    if(D.splits) L+=`<div class="arow top">${box('split')}<div class="fc" style="gap:8px"><div class="row"><small>Чек разделён по категориям</small><button class="tbtn" style="padding:0" data-act="noSplit">Отменить</button></div>
      ${D.splits.map((p,i)=>`<div class="splitrow"><select data-sc="${i}" aria-label="Категория">${catOptions('expense').map(c=>`<option value="${esc(c)}" ${p.cat===c?'selected':''}>${subOf(c)?'  › '+esc(subOf(c)):esc(c)}</option>`).join('')}</select><input data-sa="${i}" inputmode="numeric" placeholder="сумма" value="${p.amount||''}" aria-label="Сумма части"><button data-act="sdel" data-arg="${i}" aria-label="Убрать">×</button></div>`).join('')}
      <div class="row small"><button class="tbtn" style="padding:0" data-act="addSplit">+ категория</button><span id="splitSum" class="${ss&&D.amount&&ss!==Number(D.amount)?'exp':'muted'}">распределено ${nf.format(ss)} из ${nf.format(Number(D.amount)||0)}</span></div></div></div>`;
    else L+=row('grid',D.cat?two(subOf(D.cat)?esc(mainOf(D.cat)):'Категория',esc(subOf(D.cat)||D.cat)):two('','<span class="muted">Категория</span>'),'pickCatL');
  }
  // Счета
  const accRow=(f,lab,a)=>row(f==='to'?'bank':'card',a?two(`${lab?lab+' · ':''}${ACC_KIND[a.kind]||'Счёт'} · ${money(accBalance(a),a.cur)}`,esc(a.name)):two(lab,'<span class="muted">Выберите счёт</span>'),'pickAccL',f);
  L+=accRow('acc',t==='transfer'?'Откуда':t==='loan'?'Со счёта':'',from)+`<input type="hidden" id="f-acc" value="${D.acc||''}">`;
  if(t==='transfer') L+=accRow('to','Куда',to)+`<input type="hidden" id="f-to" value="${D.to||''}">`;
  if(fx) L+=`<div class="arow top">${box('swap')}<div class="fc" style="gap:6px"><div class="two"><div><label for="f-toAmt">Зачислено, ${SYM[to.cur]||to.cur}</label><input id="f-toAmt" inputmode="decimal" value="${D.toAmount||''}" placeholder="${D.amount?nf2.format(fxAmountC(from.cur,to.cur,D.amount,D.trate||fxDefault(from.cur,to.cur))):'0'}"></div><div><label for="f-trate">Курс, ${fxLabel(from.cur,to.cur)}</label><input id="f-trate" inputmode="decimal" value="${D.trate||(D.toAmount&&D.amount?fxRate(from.cur,to.cur,D.amount,D.toAmount):fxDefault(from.cur,to.cur))}"></div></div><small>Впишите, сколько пришло на «${esc(to.name)}», и курс посчитается сам.</small></div></div>`;
  // Покупка в другой валюте: вверху сумма в валюте, здесь — сколько списано со счёта
  if(ff) L+=`<div class="arow top">${box('swap')}<div class="fc" style="gap:6px"><div class="two"><div><label for="f-amount">${t==='income'?'Зачислено на':'Списано с'} «${esc(from.name)}», ${SYM[from.cur]||from.cur}</label><input id="f-amount" inputmode="decimal" value="${D.amount||''}" placeholder="по курсу"></div><div><label for="f-frate">Курс, ${fxLabel(from.cur,fc)}</label><input id="f-frate" inputmode="decimal" value="${D.frate||fxDefault(from.cur,fc)}"></div></div><small>Впишите сумму из приложения банка, и курс посчитается сам.</small></div></div>`;
  if(ei) L+=`<input type="hidden" id="f-fcur" value="${fc}">`;
  if(t==='transfer') L+=row('pct',`<label for="f-fee">Комиссия за перевод, ${SYM[from?.cur]||'₸'}</label><input id="f-fee" inputmode="decimal" placeholder="0" value="${D.fee||''}">`);
  // Ярлык (метки)
  if(ei) L+=row('hash',D.labels.length?two('Ярлык',esc('#'+D.labels.join(' #'))):two('','Ярлык'),'labPick');
  const sgn=t==='income'?'+':t==='expense'?'−':t==='transfer'?'⇄':'%';
  const bigVal=ff?(D.famount||''):(D.amount||'');
  $('#fullLayer').innerHTML=`<div class="full addv" role="dialog" aria-label="${TYPE_T[t]}">
    <div class="ahead"><button class="ib" data-act="closeAdd" aria-label="Закрыть">${ic('back',2.2)}</button><h1>${D.editId?'Изменить':'Добавить'}</h1>${D.editId?'<span class="ib"></span>':'<button class="p1" data-act="saveAgain" aria-label="Сохранить и добавить ещё">+1</button>'}</div>
    <div class="fbody">
      <div class="aname"><input id="f-note" placeholder="Название" value="${esc(D.note||'')}" aria-label="Название" autocomplete="off"></div>
      <div class="acard"><div class="amtc">
        <button class="sgn" style="background:${TYPE_COL[t]}" ${ei?`data-act="type" data-arg="${t==='expense'?'income':'expense'}" aria-label="${t==='expense'?'Сделать доходом':'Сделать расходом'}"`:'tabindex="-1" aria-hidden="true"'}>${sgn}</button>
        <input id="${ff?'f-fam':'f-amount'}" class="bigamt" inputmode="${kpOn()?'none':'decimal'}" placeholder="0,00" value="${bigVal}" aria-label="Сумма${ff?' в '+fc:''}" autocomplete="off">
        <button class="kbtn" data-act="kpTog" aria-pressed="${kpOn()}" aria-label="${kpOn()?'Скрыть калькулятор':'Показать калькулятор'}">${ic('calc',2)}</button>
        <button class="curp" ${ei?'data-act="curPick"':'disabled'} aria-label="Валюта ${fc}">${FLAG[fc]||''} ${fc}</button></div>
        <div class="acalc" id="calcRes">${!ff&&from&&from.cur!=='KZT'&&D.amount?'≈ '+money(toKZT(D.amount,from)):''}</div>
        ${kpOn()?`<div class="kp" role="group" aria-label="Калькулятор">${KP_KEYS.map(k2=>`<button data-act="kp" data-arg="${k2}" class="${k2==='='?'eq':/[+−×÷%C()⌫]/.test(k2)?'op':''}" aria-label="${KP_LBL[k2]||k2}">${k2}</button>`).join('')}</div>`:''}
      </div>
      <div class="acard alist">${L}</div>
      <div class="acard amemo"><textarea id="f-memo" placeholder="Заметка" aria-label="Заметка" rows="3">${esc(D.memo||'')}</textarea></div>
      <p id="err" class="err" hidden></p></div>
    <div class="abot"><div class="tpill typetabs" role="tablist">${[['expense','Расход','minusc'],['income','Доход','plusc'],['transfer','Перевод','swap'],['loan','Кредит','pct']].map(([k2,n,icn])=>`<button role="tab" data-act="type" data-arg="${k2}" aria-selected="${t===k2}" ${t===k2?`style="color:${TYPE_COL[k2]};background:${TYPE_SOFT[k2]}"`:''}>${ic(icn,2)}<span>${n}</span></button>`).join('')}</div>
      <button class="asave" data-act="saveAdd" aria-label="Сохранить">${ic('save',2)}</button></div></div>`;
  if(!D.editId&&!bigVal) setTimeout(()=>{const a=$('#fullLayer .bigamt');if(a)a.focus()},60);
}
function openCurList(){
  const from=acc(D.acc),fc=D.fcur||from?.cur;
  sheet(`<h3>${D.type==='income'?'Валюта поступления':'Валюта покупки'}</h3><div class="list" style="margin:0 -16px">${Object.keys(CUR).map(c=>`<button class="tx" data-act="setFcur" data-arg="${c}"><div class="cic sm" style="background:var(--surface-2);font-size:20px">${FLAG[c]||esc(CUR[c].s)}</div><div class="t"><b>${c}</b><span>${esc(CUR[c].n)}${c===from?.cur?' · как у счёта':''}</span></div>${fc===c?'<span class="pri" style="font-size:18px">✓</span>':''}</button>`).join('')}</div>
    <span class="small muted">Если валюта не как у счёта, вверху вписываете сумму в этой валюте, а ниже — сколько списал банк. Курс посчитается сам.</span>`,'Валюта');
}
function openPlan(){
  const p=D.plan||{},x=pdate(D.date),dl=x.getDate()+' число';
  const hint={week:'каждый '+WDAYS[(x.getDay()+6)%7].toLowerCase(),month:dl,quarter:dl+' раз в 3 месяца',year:x.getDate()+' '+MONTHS_G[x.getMonth()]};
  sheet(`<h3>Повторять операцию</h3><div class="list" style="margin:0 -16px">
    <button class="tx" data-act="planSet" data-arg=""><div class="t"><b>Не повторять</b></div>${!p.freq?'<span class="pri" style="font-size:18px">✓</span>':''}</button>
    ${Object.entries(FREQ_T).map(([f,n])=>`<button class="tx" data-act="planSet" data-arg="${f}"><div class="t"><b>${n}</b><span>${hint[f]}</span></div>${p.freq===f?'<span class="pri" style="font-size:18px">✓</span>':''}</button>`).join('')}</div>
    <label class="row" style="padding:4px 0"><span>Записывать автоматически<br><span class="small muted">Иначе придёт напоминание и кнопка «Записать»</span></span><input type="checkbox" class="switch" id="pl-auto" ${p.auto?'checked':''}></label>
    <span class="small muted">Операция станет регулярным платежом: появится в напоминаниях, календаре и прогнозе. Изменить можно в «Напоминаниях».</span>`,'Планирование');
}
function openLabs(){
  sheet(`<h3>Ярлыки</h3><div class="chips">${allLabels().map(l=>`<button class="chip" data-act="dlab2" data-arg="${esc(l)}" aria-pressed="${D.labels.includes(l)}">#${esc(l)}</button>`).join('')||'<span class="small muted">Ярлыков пока нет</span>'}</div>
    <div class="two" style="align-items:end"><div class="fld"><label for="lb-new">Новый ярлык</label><input id="lb-new" placeholder="например, отпуск" autocomplete="off"></div><button class="btn out" data-act="labAdd">Добавить</button></div>
    <button class="btn" data-act="closeSheet">Готово</button>`,'Ярлыки');
}
// Поля «Категория» и «Счёт»: по нажатию открывается окно со списком
const ACC_COL={card:'#1E88E5',cash:'#43A047',deposit:'#F9A825',credit:'#E53935'};
const accIcon=a=>roundIcon(a.kind==='cash'?'₸':a.kind==='deposit'?'%':a.cur==='USD'?'$':ic('card',2.2).replace('<svg','<svg width="20" height="20"'),ACC_COL[a.kind]||'#78909C',true);
const pickRow=(icon,label,value,act,arg='')=>`<button class="frow pickf" data-act="${act}" data-arg="${arg}">${icon}<div class="fc"><label>${label}</label><span class="pv">${value}</span></div><span class="chev">›</span></button>`;
function catField(){return pickRow(D.cat?catIcon(D.cat,true):`<div class="cic sm" style="background:var(--surface-2);color:var(--muted)">?</div>`,'Категория',D.cat?catName(D.cat):'<span class="muted">Выберите категорию</span>','pickCatL')}
function accField(f,label,a){return pickRow(a?accIcon(a):'',label,a?`${esc(a.name)} <small>${money(accBalance(a),a.cur)}</small>`:'<span class="muted">Выберите счёт</span>','pickAccL',f)}
function catFreq(t){const cnt={},since=iso(new Date(TODAY.getTime()-120*864e5));for(const o of S.ops) if(o.type===t&&o.date>=since) for(const p of parts(o)) cnt[mainOf(p.cat)]=(cnt[mainOf(p.cat)]||0)+1;return cnt}
function catListHtml(main,q){
  const t=D.type==='income'?'income':'expense',all=t==='income'?INC_CATS:EXP_CATS,ok='<span class="pri" style="font-size:18px">✓</span>';
  const row=(c,act,arg,sub)=>`<button class="tx" data-act="${act}" data-arg="${esc(arg)}">${catIcon(c,true)}<div class="t"><b>${esc(subOf(c)||c)}</b>${sub?`<span>${sub}</span>`:''}</div>${D.cat===arg&&act==='setCat2'?ok:act==='clMain'?(mainOf(D.cat)===c?ok:'')+'<span class="chev">›</span>':''}</button>`;
  if(main){const subs=subsOf(main);
    return row(main,'setCat2',main,'без подкатегории')+subs.map(x=>row(ckey(main,x),'setCat2',ckey(main,x),'')).join('')+`<button class="tx" data-act="subNew" data-arg="${esc(main)}"><div class="cic sm" style="background:var(--surface-2);color:var(--primary)">+</div><div class="t"><b class="pri">Добавить подкатегорию</b></div></button>`}
  if(q){const s=q.toLowerCase(),hits=[];
    for(const m of all){if(m.toLowerCase().includes(s))hits.push(row(m,'setCat2',m,subsOf(m).length?'вся категория':''));for(const x of subsOf(m))if(x.toLowerCase().includes(s))hits.push(row(ckey(m,x),'setCat2',ckey(m,x),esc(m)))}
    return hits.join('')||`<div class="empty">Ничего не нашлось. <button class="tbtn" data-act="catNew" data-arg="${t}">Создать «${esc(q)}»</button></div>`}
  const cnt=catFreq(t),top=Object.keys(cnt).filter(c=>all.includes(c)).sort((a,b)=>cnt[b]-cnt[a]).slice(0,5);
  const m=c=>row(c,'clMain',c,subsOf(c).length?subsOf(c).length+' подкат.: '+esc(subsOf(c).slice(0,3).join(', '))+(subsOf(c).length>3?'…':''):'');
  return (top.length?`<div class="grp"><span>Частые</span><span></span></div>${top.map(m).join('')}<div class="grp"><span>Все категории</span><span></span></div>`:'')+all.map(m).join('')+
    `<button class="tx" data-act="catNew" data-arg="${t}"><div class="cic sm" style="background:var(--surface-2);color:var(--primary)">+</div><div class="t"><b class="pri">Новая категория</b></div></button>`;
}
function openCatList(main){
  R.clMain=main||null;
  sheet(`${main?`<div class="row"><button class="tbtn" style="padding:0" data-act="clBack">‹ Все категории</button><span></span></div><h3>${esc(main)}</h3>`:`<h3>${D.type==='income'?'Категория дохода':'Категория расхода'}</h3><div class="fld"><input id="cl-q" placeholder="Поиск: например, мойка" aria-label="Поиск категории" autocomplete="off"></div>`}
    <div class="list" id="clList" style="margin:0 -16px">${catListHtml(main,'')}</div>`,'Выбор категории');
}
function openAccList(f){
  const t=D.type,list=f==='to'?liveAccs(a=>a.id!==D.acc):t==='income'?accsFor('income'):t==='expense'?accsFor('expense'):liveAccs(a=>t==='loan'?a.kind!=='credit'&&a.kind!=='deposit':true);
  const KN={card:'Карта',cash:'Наличные',deposit:'Депозит',credit:'Кредитная карта'};
  sheet(`<h3>${f==='to'?'На какой счёт':t==='income'?'На какой счёт':'С какого счёта'}</h3><div class="list" style="margin:0 -16px">${list.map(a=>{const b=accBalance(a);return `<button class="tx" data-act="setAcc2" data-arg="${f}|${a.id}">${accIcon(a)}<div class="t"><b>${esc(a.name)}</b><span>${KN[a.kind]||''}${a.cur!=='KZT'?' · '+a.cur:''}</span></div><div class="a ${b<0?'exp':''}">${money(b,a.cur)}</div>${D[f]===a.id?'<span class="pri" style="font-size:18px">✓</span>':''}</button>`}).join('')||'<div class="empty">Счетов нет</div>'}
    <button class="tx" data-act="addAcc"><div class="cic sm" style="background:var(--surface-2);color:var(--primary)">+</div><div class="t"><b class="pri">Добавить счёт</b></div></button></div>`,'Выбор счёта');
}
// Категория и подкатегория — две строки с прокруткой вбок: сначала главная категория, под ней её подкатегории
function catRows(t){
  const all=t==='income'?INC_CATS:EXP_CATS,cnt={},since=iso(new Date(TODAY.getTime()-120*864e5));
  for(const o of S.ops) if(o.type===t&&o.date>=since) for(const p of parts(o)) cnt[mainOf(p.cat)]=(cnt[mainOf(p.cat)]||0)+1;
  const mains=[...all].sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)),M=mainOf(D.cat),sub=subOf(D.cat),subs=M?subsOf(M):[];
  return `<div class="qsec" id="catBox"><div class="qlabel">Категория</div><div class="hrow" id="catChips">${mains.map(c=>`<button class="qchip" data-act="qmain" data-arg="${esc(c)}" aria-pressed="${M===c}"><i style="background:${catColor(c)}"></i><span>${esc(c)}</span></button>`).join('')}<button class="qchip more" data-act="catNew" data-arg="${t}"><span>+ Новая</span></button></div>
    ${M?`<div class="qlabel">Подкатегория · ${esc(M)}</div><div class="hrow" id="subChips"><button class="qchip sm" data-act="qsub" data-arg="" aria-pressed="${!sub}"><span>Без подкатегории</span></button>${subs.map(x=>`<button class="qchip sm" data-act="qsub" data-arg="${esc(x)}" aria-pressed="${sub===x}"><span>${esc(x)}</span></button>`).join('')}<button class="qchip sm more" data-act="subNew" data-arg="${esc(M)}"><span>+ Добавить</span></button></div>`:''}</div>`;
}
function catRowsRedraw(){const b=$('#catBox');if(!b)return;const sl=$('#catChips')?.scrollLeft||0;b.outerHTML=catRows(D.type);const r=$('#catChips');if(r)r.scrollLeft=sl;$('#subChips [aria-pressed="true"]')?.scrollIntoView({block:'nearest',inline:'center'})}
// Частые категории за 120 дней (с подкатегориями) и счета по частоте — для ввода в одно нажатие
function frequentCats(type,n=8){
  const since=iso(new Date(TODAY.getTime()-120*864e5)),cnt={};
  for(const o of S.ops) if(o.type===type&&o.date>=since&&!o.feeFor) for(const p of parts(o)) cnt[p.cat]=(cnt[p.cat]||0)+1;
  const list=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
  for(const c of (type==='income'?INC_CATS:EXP_CATS)) if(list.length<n&&!list.includes(c)) list.push(c);
  return list.slice(0,n);
}
function accsFor(type){
  const cnt={};for(const o of S.ops.slice(-300)) if(o.type===type) cnt[o.acc]=(cnt[o.acc]||0)+1;
  return liveAccs(a=>type==='income'?a.kind!=='credit':true).sort((a,b)=>(cnt[b.id]||0)-(cnt[a.id]||0));
}
function openFromOp(id,edit){
  const o=S.ops.find(x=>x.id===id);if(!o)return;
  D={type:o.type,amount:o.amount,acc:o.acc,to:o.to||S.accounts[1]?.id,toAmount:o.toAmount,trate:o.rate,fcur:o.fcur,famount:o.famount,frate:o.frate,fee:o.fee,cat:o.cat||(o.type==='income'?'Зарплата':'Продукты'),splits:o.splits?o.splits.map(p=>({...p})):null,labels:[...(o.labels||[])],note:o.note||'',memo:o.memo||'',loan:o.loan||S.loans[0]?.id,interest:o.interest,
     date:edit?o.date:TODAY_ISO,time:edit?(o.time||''):nowHM(),cleared:edit?!!o.cleared:false,editId:edit?o.id:null,rec:o.rec};
  drawAdd();
}
function readAdd(){
  const v=id=>document.getElementById(id);
  if(v('f-amount')) D.amount=calc(v('f-amount').value)||'';
  if(v('f-acc')) D.acc=v('f-acc').value; if(v('f-to')) D.to=v('f-to').value;
  if(v('f-fee')) D.fee=calc(v('f-fee').value)||0;
  if(v('f-fcur')) D.fcur=v('f-fcur').value; if(v('f-fam')) D.famount=calc(v('f-fam').value)||''; if(v('f-frate')) D.frate=num(v('f-frate').value)||''; if(v('f-trate')) D.trate=num(v('f-trate').value)||'';
  if(v('f-toAmt')) D.toAmount=num(v('f-toAmt').value)||'';
  if(v('f-loan')) D.loan=v('f-loan').value; if(v('f-int')) D.interest=num(v('f-int').value);
  if(v('f-date')) D.date=v('f-date').value||TODAY_ISO; if(v('f-time')) D.time=v('f-time').value||''; if(v('f-note')) D.note=v('f-note').value.trim(); if(v('f-memo')) D.memo=v('f-memo').value.trim();
  if(v('f-cl')) D.cleared=v('f-cl').checked;
  const nl=v('f-newlab'); if(nl&&nl.value.trim()&&!D.labels.includes(nl.value.trim())) D.labels.push(nl.value.trim());
  if(D.splits) D.splits=D.splits.map((p,i)=>({cat:document.querySelector(`[data-sc="${i}"]`)?.value||p.cat,amount:num(document.querySelector(`[data-sa="${i}"]`)?.value)}));
}
function saveAdd(){
  readAdd();
  const err=m=>{const e=$('#err');e.textContent=m;e.hidden=false};
  if(!D.amount&&D.famount&&D.fcur&&(D.type==='expense'||D.type==='income')) D.amount=fxAmountA(acc(D.acc).cur,D.fcur,D.famount,D.frate||fxDefault(acc(D.acc).cur,D.fcur));
  if(!acc(D.acc)) return err('Сначала добавьте счёт: меню → Счета → «+ Добавить карту или счёт».');
  if(!D.amount){setTimeout(()=>$('#f-amount')?.focus(),0);return err('Введите сумму больше нуля.')}
  if((D.type==='expense'||D.type==='income')&&!D.splits&&!D.cat){openCatList();return err('Выберите категорию.')}
  if(D.type==='transfer'&&D.acc===D.to) return err('Выберите разные счета для перевода.');
  if(D.type==='loan'&&D.interest>D.amount) return err('Проценты не могут быть больше всего платежа.');
  if(D.splits){const s=D.splits.reduce((a,p)=>a+p.amount,0);if(Math.round(s)!==Math.round(D.amount))return err(`Части чека дают ${nf.format(s)}, а сумма ${nf.format(D.amount)}. Поправьте, чтобы совпало.`)}
  const fA=acc(D.acc), fx=D.type==='transfer'&&fA.cur!==acc(D.to).cur;
  if(fx&&!D.toAmount) D.toAmount=fxAmountC(fA.cur,acc(D.to).cur,D.amount,D.trate||fxDefault(fA.cur,acc(D.to).cur));
  const ff=(D.type==='expense'||D.type==='income')&&D.fcur&&D.fcur!==fA.cur;
  if(ff&&!D.famount) return err(`Укажите сумму в ${SYM[D.fcur]||D.fcur}: сколько стоила покупка в валюте.`);
  const o={id:D.editId||uid(),type:D.type,amount:D.amount,acc:D.acc,date:D.date,time:D.time||nowHM()};
  if(D.note)o.note=D.note; if(D.memo)o.memo=D.memo; if(D.cleared)o.cleared=true;
  if(D.type==='expense'||D.type==='income'){o.cat=D.splits?D.splits[0].cat:D.cat;if(D.labels.length)o.labels=[...D.labels]}
  if(D.type==='expense'&&D.splits)o.splits=D.splits.filter(p=>p.amount>0);
  if(D.type==='transfer'){o.to=D.to;if(fx){o.toAmount=D.toAmount;o.rate=fxRate(fA.cur,acc(D.to).cur,D.amount,D.toAmount);rememberRate(fA.cur,acc(D.to).cur,o.rate)}if(D.fee)o.fee=D.fee}
  if(ff){o.fcur=D.fcur;o.famount=D.famount;o.frate=fxRate(fA.cur,D.fcur,D.amount,D.famount);rememberRate(fA.cur,D.fcur,o.frate)}
  if(D.type==='loan'){o.loan=D.loan;o.interest=D.interest||0}
  let NEWREC=null;
  if(!D.editId&&D.plan&&D.plan.freq&&(o.type==='expense'||o.type==='income')){const x=pdate(o.date);NEWREC={id:uid(),name:o.note||subOf(o.cat)||o.cat,type:o.type,amount:o.amount,cat:o.cat,acc:o.acc,freq:D.plan.freq,day:x.getDate(),wday:(x.getDay()+6)%7+1,month:x.getMonth()+1,time:o.time,auto:!!D.plan.auto,created:o.date};S.recurring.push(NEWREC);o.rec=NEWREC.id}
  if(D.editId){const i=S.ops.findIndex(x=>x.id===D.editId);if(D.rec)o.rec=D.rec;S.ops[i]=o}else S.ops.push(o);
  S.ops=S.ops.filter(x=>x.feeFor!==o.id); // комиссия — отдельный расход, привязанный к переводу
  if(o.type==='transfer'&&o.fee) S.ops.push({id:uid(),type:'expense',cat:'Комиссии',amount:o.fee,acc:o.acc,date:o.date,time:o.time,note:'Комиссия за перевод',feeFor:o.id});
  S.lastAcc=S.lastAcc||{};if(!D.editId){S.lastAcc[D.type]=D.acc;if(D.type==='expense'||D.type==='income'){S.lastCur=S.lastCur||{};S.lastCur[D.type]=o.fcur||fA.cur}}
  save();$('#fullLayer').innerHTML='';render();
  LAST_ADD=o.id;
  if(AGAIN){AGAIN=false;openAdd(D.type,{acc:D.acc,date:D.date});return toast(`Сохранено: ${money(o.amount,acc(o.acc)?.cur)}. Вводите следующую`,'Отменить','undoAdd')}
  const fa=acc(o.acc); if(o.type!=='income'&&fa&&fa.kind!=='credit'&&accBalance(fa)<0) return toast(`Сохранено. Внимание: на «${fa.name}» минус ${money(-accBalance(fa),fa.cur)} — проверьте счёт`);
  if(D.editId) return toast('Изменения сохранены');
  if(NEWREC) return toast(`Сохранено и запланировано: ${FREQ_T[NEWREC.freq].toLowerCase()}`,'Отменить','undoAdd');
  const bk=o.type==='expense'?(S.budgets[o.cat]?o.cat:S.budgets[mainOf(o.cat)]?mainOf(o.cat):null):null;
  if(bk&&ym(o.date)===curM){const sp=spentFor(bk,summary(curM)),l=S.budgets[bk];if(sp>l)return toast(`Сохранено. Бюджет «${bk}» превышен на ${money(sp-l)}`);if(sp>=l*.8)return toast(`Сохранено. По «${bk}» потрачено ${Math.round(sp/l*100)}% лимита`)}
  toast('Операция сохранена','Отменить','undoAdd');
}
let PCM=null; // выбранная главная категория в листе выбора
function pickCat(main){
  const type=D.type==='income'?'income':'expense', cats=type==='income'?INC_CATS:EXP_CATS;
  if(main){const subs=subsOf(main);
    sheet(`<div class="row"><h3>${esc(main)}</h3><button class="tbtn" style="padding:0" data-act="pickCat">‹ Все категории</button></div>
      <div class="catgrid"><button data-act="setCat" data-arg="${esc(main)}" aria-pressed="${D.cat===main}">${catIcon(main)}<span>Без подкатегории</span></button>
      ${subs.map(x=>`<button data-act="setCat" data-arg="${esc(ckey(main,x))}" aria-pressed="${D.cat===ckey(main,x)}">${catIcon(ckey(main,x))}<span>${esc(x)}</span></button>`).join('')}
      <button data-act="subNew" data-arg="${esc(main)}"><div class="cic" style="background:var(--surface-2);color:var(--primary)">+</div><span>Новая подкатегория</span></button></div>`,'Подкатегория');return}
  sheet(`<h3>Категория</h3><div class="catgrid">${cats.map(c=>`<button data-act="catMain" data-arg="${esc(c)}" aria-pressed="${mainOf(D.cat)===c}">${catIcon(c)}<span>${esc(c)}${subsOf(c).length?' ›':''}</span></button>`).join('')}<button data-act="catNew" data-arg="${type}"><div class="cic" style="background:var(--surface-2);color:var(--primary)">+</div><span>Новая</span></button></div>
    <span class="small muted">Категории со знаком › содержат подкатегории.</span>`,'Категория');
}
function openSubAdd(main){sheet(`<h3>Новая подкатегория в «${esc(main)}»</h3><div class="fld"><label for="sub-n">Название</label><input id="sub-n" placeholder="${{'Транспорт':'Бензин, такси, парковка…','Кафе':'Кофе, обеды, доставка…','Продукты':'Супермаркет, рынок…'}[main]||'Например: …'}"></div>${subsOf(main).length?`<span class="small muted">Уже есть: ${subsOf(main).map(esc).join(', ')}</span>`:''}<p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="subSave" data-arg="${esc(main)}">Добавить</button>`,'Подкатегория')}
function openOp(id){
  const o=S.ops.find(x=>x.id===id); if(!o) return; const ps=parts(o);
  sheet(`<div class="list" style="margin:0 -16px">${txRow(o)}</div>
    ${ps.length>1?`<div class="note" style="display:flex;flex-direction:column;gap:4px">${ps.map(p=>`<div class="row"><span>${p.cat}</span><b>${money(p.amount)}</b></div>`).join('')}</div>`:''}
    <span class="small muted">${dayLabel(o.date)} ${o.date.slice(0,4)}${o.time?', '+o.time:''}</span>${o.memo?`<div class="note" style="white-space:pre-wrap">${esc(o.memo)}</div>`:''}
    <label class="row"><span>Сверено с банком</span><input type="checkbox" class="switch" data-opcl="${o.id}" ${o.cleared?'checked':''}></label>
    ${o.type==='debt'||o.type==='loanIn'?'<span class="small muted">Эта операция создана из раздела «Кредиты и долги». Её можно удалить, изменить — там.</span>':`<div class="two"><button class="btn out" data-act="opRepeat" data-arg="${o.id}">Повторить</button><button class="btn" data-act="opEdit" data-arg="${o.id}">Изменить</button></div>${o.type==='expense'||o.type==='income'?`<button class="btn text" data-act="tplFrom" data-arg="${o.id}">★ Сохранить как шаблон для быстрого ввода</button>`:''}`}
    <div id="delWrap"><button class="btn danger" style="width:100%" data-act="del1" data-arg="${o.id}">Удалить операцию</button></div>`,'Операция');
}
function openDial(){
  $('#fab').setAttribute('aria-expanded','true');
  $('#dialLayer').innerHTML=`<div class="dscrim" data-act="closeDial"></div><div class="dial">${[['loan','Платёж по кредиту','%','#F57C00'],['transfer','Перевод','⇄','#1E88E5'],['income','Доход','+','#2E9D4E'],['expense','Расход','−','#E53935']].map(([t,n,s,c])=>`<button data-act="add" data-arg="${t}"><span>${n}</span><i style="background:${c}">${s}</i></button>`).join('')}</div>`;
}
function closeDial(){ $('#fab').setAttribute('aria-expanded','false'); $('#dialLayer').innerHTML='' }

// ---------- PIN ----------
let pinBuf='',pinSet=false;
function drawLock(msg){
  $('#lockLayer').innerHTML=`<div class="lock"><b style="font-size:18px;font-weight:500">${pinSet?'Придумайте PIN из 4 цифр':'Введите PIN'}</b><div class="dots">${[0,1,2,3].map(i=>`<i class="${i<pinBuf.length?'f':''}"></i>`).join('')}</div><span class="small" style="opacity:.85">${msg||(pinSet?'PIN хранится в ваших данных приложения':'Забыли PIN? Он показан в Настройках')}</span>
  <div class="keys">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(x=>x===''?'<span></span>':`<button data-act="pin" data-arg="${x}" aria-label="${x==='⌫'?'Стереть':x}">${x}</button>`).join('')}</div>${pinSet?'<button class="btn text" style="color:#fff" data-act="pinCancel">Отмена</button>':''}</div>`;
}
function pinKey(x){
  if(x==='⌫')pinBuf=pinBuf.slice(0,-1);else if(pinBuf.length<4)pinBuf+=x;
  if(pinBuf.length===4){
    if(pinSet){S.pin=pinBuf;save();pinBuf='';pinSet=false;$('#lockLayer').innerHTML='';render();toast('PIN включён. Он понадобится при следующем открытии');return}
    if(pinBuf===S.pin){pinBuf='';$('#lockLayer').innerHTML='';return}
    pinBuf='';return drawLock('Неверный PIN');
  }
  drawLock();
}

// ---------- sheets: budget, goals, debts, export ----------
function openBudgetEdit(){
  sheet(`<h3>Лимиты на месяц</h3><span class="small muted">0 или пусто — без лимита. Подкатегории — под своей категорией.</span>
  <div class="list" style="margin:0 -16px">${catOptions('expense').map(c=>`<div class="srow"${subOf(c)?' style="padding-left:40px"':''}>${catIcon(c,true)}<span>${subOf(c)?esc(subOf(c)):esc(c)}</span><input data-bc="${esc(c)}" inputmode="numeric" value="${S.budgets[c]||''}" aria-label="Лимит ${esc(c)}"></div>`).join('')}</div>
  <button class="btn" data-act="saveBudget">Сохранить</button>`,'Лимиты');
}
// селект счетов; filter — какие счета показать
const accSelect=(id,sel,filter=()=>true,label='Счёт')=>`<div class="fld"><label for="${id}">${label}</label><select id="${id}">${S.accounts.filter(a=>(!a.archived||a.id===sel)&&filter(a)).map(a=>`<option value="${a.id}" ${sel===a.id?'selected':''}>${esc(a.name)} · ${money(accBalance(a),a.cur)}</option>`).join('')}</select></div>`;
const curSelect=(id,sel)=>`<div class="fld"><label for="${id}">Валюта</label><select id="${id}">${Object.keys(CUR).map(c=>`<option value="${c}" ${sel===c?'selected':''}>${c} · ${CUR[c].n}</option>`).join('')}</select></div>`;
const dateFld=(id,label,val=TODAY_ISO)=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="date" value="${val}"></div>`;
const timeFld=(id,label='Время')=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="time" value="${nowHM()}"></div>`;
const setLastTime=id=>{const t=val(id);if(t){S.ops[S.ops.length-1].time=t;save()}};
const numFld=(id,label,val='',ph='')=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" inputmode="decimal" value="${val}" placeholder="${ph}"></div>`;
const segBtns=(act,items,cur)=>`<div class="seg">${items.map(([k,n])=>`<button data-act="${act}" data-arg="${k}" aria-pressed="${cur===k}">${n}</button>`).join('')}</div>`;
const val=id=>document.getElementById(id)?.value;

// ---- счёт: добавить / изменить ----
const KIND_INFO={card:['Карта или счёт в банке','Kaspi Gold, Halyk, Freedom, зарплатная карта'],cash:['Наличные','кошелёк, конверт дома, сейф'],deposit:['Депозит','сберегательный счёт, на нём копится подушка'],credit:['Кредитная карта','карта с лимитом банка, долг по ней — обязательство']};
const BANK_QUICK=[['Kaspi Gold','card','KZT'],['Kaspi Депозит','deposit','KZT'],['Halyk','card','KZT'],['Freedom','card','KZT'],['Freedom USD','card','USD'],['Jusan','card','KZT'],['BCC','card','KZT'],['Forte','card','KZT'],['Кошелёк','cash','KZT'],['Конверт','cash','KZT'],['Kaspi Red','credit','KZT']];
let AF;
function openAccAdd(kind){AF={kind:kind||'card'};drawAcc()}
function openAccEdit(id){closeSheet();const a=acc(id);AF={cap:a.capitalize,kind:a.kind,edit:id,cur:a.cur,name:a.name,bal:accBalance(a),rate:a.rate,limit:a.limit,due:a.dueDay,grace:a.graceDays,minPct:a.minPct,crate:a.kind==='credit'?a.rate:undefined};drawAcc()}
function drawAcc(){
  const e=AF.edit&&acc(AF.edit), hasOps=e&&S.ops.some(o=>o.acc===e.id||o.to===e.id);
  const n=val('a-n')??AF.name??'',c=val('a-c')||AF.cur||'KZT',s=val('a-s')??(e?(AF.kind==='credit'?-AF.bal:AF.bal):'');
  const [kt,kd]=KIND_INFO[AF.kind];
  sheet(`<h3>${e?'Изменить: '+esc(e.name):'Новая карта или счёт'}</h3>
    ${e?'':`<span class="small muted">Быстрый выбор</span><div class="chips">${BANK_QUICK.map(([nm,kd2,cu])=>`<button class="chip" data-act="aquick" data-arg="${nm}|${kd2}|${cu}">${nm}</button>`).join('')}</div>`}
    ${segBtns('akind',[['card','Карта'],['cash','Наличные'],['deposit','Депозит'],['credit','Кредитка']],AF.kind)}
    <div class="note"><b>${kt}:</b> ${kd}</div>
    <div class="fld"><label for="a-n">Название</label><input id="a-n" value="${esc(n)}" placeholder="например, ${esc(kd.split(',')[0])}"></div>
    <div class="two">${hasOps?`<div class="fld"><label>Валюта</label><input value="${c}" disabled></div><input type="hidden" id="a-c" value="${c}">`:curSelect('a-c',c)}${numFld('a-s',AF.kind==='credit'?'Долг по карте сейчас':'Остаток сейчас',s,'0')}</div>
    ${e&&hasOps?'<span class="small muted">Если остаток не совпадает с банком, введите верный: приложение поправит начальный остаток, операции не изменятся.</span>':''}
    ${AF.kind==='deposit'?numFld('a-r','Ставка, % годовых',val('a-r')??AF.rate??'','14')+`<label class="row" style="padding:4px 0"><span>Начислять проценты автоматически<br><span class="small muted">в последний день месяца, как доход</span></span><input type="checkbox" class="switch" id="a-cap" ${AF.cap!==false?'checked':''}></label>`:''}
    ${AF.kind==='credit'?`<div class="two">${numFld('a-l','Кредитный лимит',val('a-l')??AF.limit??'','500 000')}${numFld('a-d','Погасить до (число месяца)',val('a-d')??AF.due??'25')}</div>
      <div class="two">${numFld('a-g','Льготный период, дней',val('a-g')??AF.grace??'55')}${numFld('a-mp','Минимальный платёж, % долга',val('a-mp')??AF.minPct??'5')}</div>
      ${numFld('a-cr','Ставка после льготного периода, % годовых',val('a-cr')??AF.crate??'30')}`:''}
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="saveAcc">${e?'Сохранить':'Добавить'}</button>`,'Счёт');
}
function openAccMenu(id){
  const a=acc(id),n=S.ops.filter(o=>o.acc===id||o.to===id).length,b=accBalance(a);
  const item=(act,arg,icon,t,sub,cls='')=>`<button class="tx" data-act="${act}" data-arg="${arg}">${roundIcon(ic(icon,2.2).replace('<svg','<svg width="20" height="20"'),cls||'#78909C')}<div class="t"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div></button>`;
  sheet(`<div class="row"><div><h3>${esc(a.name)}</h3><span class="small muted">${KIND_INFO[a.kind][0]} · ${CUR[a.cur]?.n||a.cur}</span></div><b class="big" style="font-size:22px">${money(b,a.cur)}</b></div>
    <div class="list" style="margin:0 -16px">
      ${item('accOps',id,'search','Операции по счёту',n+' операций','#1E88E5')}
      ${item('accEdit',id,'note','Изменить счёт','название, остаток, ставка, лимит','#F57C00')}
      ${item('accTr',id,'swap','Перевести с этого счёта','на другую карту, в наличные, на депозит','#00897B')}
      ${a.archived?item('accUnarc',id,'ok','Вернуть из архива','счёт снова появится в списках','#2E9D4E'):item('accArc',id,'flag','Отправить в архив','скрыть счёт, операции останутся в истории','#757575')}
      ${n?'':item('accDel',id,'close','Удалить счёт','операций нет, можно удалить','#E53935')}
    </div><div id="arcBox"></div>${n?'<span class="small muted">Счёт с операциями удалить нельзя, чтобы не сломать историю. Его можно отправить в архив.</span>':''}`,'Счёт');
}
// ---- кредит: новый или действующий, у каждого вида своя схема расчёта ----
const KIND_SCHEMES={credit:['annuity','diff'],mortgage:['annuity','diff'],auto:['annuity','diff'],installment:['equal'],micro:['bullet','annuity']};
const SCHEME_HELP={annuity:'Каждый месяц одинаковый платёж. В начале в нём больше процентов, в конце — больше тела долга.',diff:'Тело долга гасится равными частями, проценты начисляются на остаток, поэтому платёж каждый месяц уменьшается.',equal:'Без процентов: сумма делится на равные части по месяцам. Весь платёж идёт в погашение.',bullet:'Берёте на короткий срок и возвращаете всё одним платежом: сумму плюс проценты за каждый день.'};
let LF;
function openLoanAdd(){LF={mode:'existing',kind:'credit',scheme:'annuity'};drawLoan()}
function drawLoan(){
  const v=id=>val(id)??'', sc=LF.scheme, kaz=a=>a.cur==='KZT'&&a.kind!=='credit'&&a.kind!=='deposit';
  const schemes=KIND_SCHEMES[LF.kind];
  let fields='';
  if(LF.mode==='new'){
    if(sc==='bullet') fields=`<div class="two">${numFld('l-sum','Сумма, ₸',v('l-sum'))}${numFld('l-days','Срок, дней',v('l-days'),'30')}</div>
      <div class="two">${numFld('l-rd','Ставка, % в день',v('l-rd'),'0.3')}${dateFld('l-date','Дата получения',v('l-date')||TODAY_ISO)}</div>`;
    else fields=`<div class="two">${numFld('l-sum','Сумма, ₸',v('l-sum'))}${numFld('l-term','Срок, мес.',v('l-term'),sc==='equal'?'12':'24')}</div>
      <div class="two">${sc==='equal'?'':numFld('l-r','Ставка, % годовых',v('l-r'),'18')}${numFld('l-d','День платежа',v('l-d')||'15')}</div>
      ${sc==='equal'?'':numFld('l-p',sc==='diff'?'Первый платёж · посчитаю сам':'Ежемесячный платёж · посчитаю сам',v('l-p'))}
      ${dateFld('l-date','Дата получения',v('l-date')||TODAY_ISO)}`;
    fields+=`${segBtns('ldest',[['acc','Деньги на счёт'],['buy','Сразу на покупку']],LF.dest||(LF.kind==='installment'?'buy':'acc'))}
      ${(LF.dest||(LF.kind==='installment'?'buy':'acc'))==='acc'?accSelect('l-to',LF.to||'kaspi',kaz,'Зачислить на счёт'):`<div class="fld"><label for="l-cat">Что купили</label><select id="l-cat">${EXP_CATS.map(c=>`<option ${c==='Техника'?'selected':''}>${c}</option>`).join('')}</select></div><input type="hidden" id="l-to" value="kaspi">`}`;
  } else {
    if(sc==='bullet') fields=`<div class="two">${numFld('l-bal','Сколько взяли (тело), ₸',v('l-bal'))}${numFld('l-rd','Ставка, % в день',v('l-rd'),'0.3')}</div>
      <div class="two">${dateFld('l-since','Когда взяли',v('l-since')||TODAY_ISO)}${dateFld('l-end','Вернуть до',v('l-end'))}</div>`;
    else if(sc==='equal') fields=`<div class="two">${numFld('l-p','Ежемесячный платёж, ₸ *',v('l-p'))}${numFld('l-d','День платежа',v('l-d')||'5')}</div>
      <div class="note">Заполните одно из двух: остаток или дату последнего платежа.</div>
      <div class="two">${numFld('l-bal','Остаток, ₸',v('l-bal'),'не знаю')}${dateFld('l-end','Последний платёж',v('l-end'))}</div>`;
    else fields=`<div class="two">${numFld('l-p',sc==='diff'?'Платёж в этом месяце, ₸ *':'Ежемесячный платёж, ₸ *',v('l-p'))}${numFld('l-d','День платежа',v('l-d')||'15')}</div>
      <div class="note"><b>Заполните только то, что знаете.</b> Остальное посчитаю по платежу.</div>
      <div class="two">${numFld('l-bal','Остаток долга, ₸',v('l-bal'),'не знаю')}${numFld('l-r','Ставка, % годовых',v('l-r'),'не знаю')}</div>
      ${dateFld('l-end','Дата последнего платежа (если знаю)',v('l-end'))}
      ${sc==='annuity'?`<button class="tbtn" style="align-self:flex-start;padding:0" data-act="lorig">${LF.orig?'− Скрыть':'+ Помню, как брал: сумма, срок, дата'}</button>
      ${LF.orig?`<div class="two">${numFld('l-os','Сумма при получении, ₸',v('l-os'))}${numFld('l-ot','Срок, мес.',v('l-ot'))}</div>${dateFld('l-oi','Когда получил',v('l-oi'))}`:''}`:''}`;
  }
  sheet(`<div id="loanForm" style="display:flex;flex-direction:column;gap:12px"><h3>Добавить кредит</h3>
    ${segBtns('lmode',[['existing','Уже плачу'],['new','Беру новый']],LF.mode)}
    <div class="fld"><label>Вид</label><div class="chips">${Object.entries(LOAN_KINDS).map(([k,n])=>`<button class="chip" data-act="lkind" data-arg="${k}" aria-pressed="${LF.kind===k}">${n}</button>`).join('')}</div></div>
    ${schemes.length>1?`<div class="fld"><label>Как гасится</label>${segBtns('lscheme',schemes.map(x=>[x,LOAN_SCHEMES[x]]),sc)}</div>`:''}
    <span class="small muted">${SCHEME_HELP[sc]}</span>
    <div class="fld"><label for="l-n">Название</label><input id="l-n" value="${esc(v('l-n'))}" placeholder="${{credit:'Kaspi кредит',installment:'Рассрочка iPhone',mortgage:'Ипотека Отбасы',auto:'Автокредит',micro:'Микрокредит'}[LF.kind]}"></div>
    ${fields}
    ${sc==='bullet'?'':accSelect('l-acc',LF.acc||'kaspi',kaz,'С какой карты платить')}
    ${sc==='bullet'&&LF.mode==='existing'?accSelect('l-acc',LF.acc||'kaspi',kaz,'С какой карты вернёте'):''}
    ${sc==='bullet'&&LF.mode==='new'?accSelect('l-acc',LF.acc||'kaspi',kaz,'С какой карты вернёте'):''}
    <div class="note" id="l-calc">${loanCalcText()}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="saveLoan">Добавить</button></div>`,'Добавить кредит');
}
function readExisting(){const o=id=>{const v=val(id);return v===undefined||v===''?undefined:num(v)};
  return {scheme:LF.scheme,payment:num(val('l-p')),balance:o('l-bal'),rate:o('l-r'),rateDay:o('l-rd'),since:val('l-since')||null,endDate:val('l-end')||null,origSum:o('l-os'),origTerm:o('l-ot'),issueDate:val('l-oi')||null,kind:LF.kind}}
function readNew(){ // посчитать новый кредит: платёж, переплата
  const sc=LF.scheme,sum=num(val('l-sum'));
  if(sc==='bullet'){const days=num(val('l-days')),rd=num(val('l-rd'));if(!sum||!days)return null;const int=Math.round(sum*rd/100*days);return {sum,days,rate:rd*365,payment:sum+int,interest:int,total:sum+int,end:iso(new Date(new Date(val('l-date')||TODAY_ISO).getTime()+days*864e5))}}
  const n=num(val('l-term')),r=sc==='equal'?0:num(val('l-r'));if(!sum||!n)return null;
  if(sc==='equal'){const p=Math.round(sum/n);return {sum,n,rate:0,payment:p,interest:0,total:sum}}
  if(sc==='diff'){const body=sum/n;let b=sum,int=0;for(let i=0;i<n;i++){int+=b*r/1200;b-=body}return {sum,n,rate:r,payment:Math.round(body+sum*r/1200),last:Math.round(body+body*r/1200),bodyPart:Math.round(body),interest:Math.round(int),total:Math.round(sum+int)}}
  const p=num(val('l-p'))||annuity(sum,r,n);return {sum,n,rate:r,payment:Math.round(p),interest:Math.round(p*n-sum),total:Math.round(p*n)};
}
function loanCalcText(){
  const d=num(val('l-d'))||1;
  if(LF.mode==='existing'){const x=solveLoanScheme(readExisting());if(!x.ok)return `<span class="${num(val('l-p'))||num(val('l-bal'))?'exp':''}">${x.msg}</span>`;
    if(x.bullet) return `<b>Вернуть ${fmtDate(val('l-end'))}:</b> <b>${money(x.bullet.total)}</b> = ${money(x.balance)} + проценты <b class="exp">${money(x.interest)}</b> (${x.notes[0]}).`;
    const end=new Date(TODAY.getFullYear(),TODAY.getMonth()+x.monthsLeft,d);
    return `<b>Посчитал:</b> остаток <b>${money(x.balance)}</b>${LF.scheme==='equal'?'':`, ставка <b>${x.rate}%</b>`}, осталось <b>${x.monthsLeft}</b> платежей, закроется в <b>${MONTHS[end.getMonth()].toLowerCase()} ${end.getFullYear()}</b>.${x.interest?` Переплата впереди: <b class="exp">${money(x.interest)}</b>.`:' Без переплаты.'}${x.bodyPart?` Тело в каждом платеже ${money(x.bodyPart)}.`:''}${x.notes.length?'<br><span class="small">'+x.notes.join('; ')+'.</span>':''}`}
  const x=readNew(); if(!x) return 'Укажите сумму и срок: посчитаю платёж и переплату.';
  if(LF.scheme==='bullet') return `Вернуть <b>${fmtDate(x.end)}</b> одним платежом <b>${money(x.total)}</b>. Проценты <b class="exp">${money(x.interest)}</b>, это ${x.rate.toFixed(0)}% годовых.`;
  if(LF.scheme==='equal') return `Платёж <b>${money(x.payment)}</b> в месяц, ${x.n} платежей. Без процентов, всего вернёте <b>${money(x.total)}</b>.`;
  if(LF.scheme==='diff') return `Первый платёж <b>${money(x.payment)}</b>, последний <b>${money(x.last)}</b>. Всего вернёте <b>${money(x.total)}</b>, переплата <b class="exp">${money(x.interest)}</b>.`;
  return `Платёж <b>${money(x.payment)}</b> в месяц, всего вернёте <b>${money(x.total)}</b>, переплата <b class="exp">${money(x.interest)}</b>.`;
}

// ---- оплата кредита / кредитки ----
function openLoanPay(id,early){
  const l=S.loans.find(x=>x.id===id),bal=loanBalance(l),nx=loanNext(l),sc=schemeOf(l);
  R.early={id,mode:'term'};
  sheet(`<h3>${early?'Досрочное погашение':'Оплата'}: ${esc(l.name)}</h3><span class="small muted">Остаток долга ${money(bal)}${sc==='equal'?'. Рассрочка без процентов.':''}</span>
    ${early?`<span class="small muted">Если вносите досрочно не в день платежа, банк сначала спишет проценты, набежавшие с прошлого платежа. Впишите их, если видите в приложении банка.</span>`:''}
    <div class="two">${numFld('p-a',early?'Сумма досрочно, ₸':'Сумма, ₸',early?'':nx.amount)}${numFld('p-i','Из них проценты, ₸',early?0:nx.interest)}</div>
    ${early&&sc!=='bullet'?`<div class="fld"><label>Что сделал банк с остатком</label>${segBtns('earlyMode',[['term','Сократил срок'],['payment','Уменьшил платёж']],'term')}</div><div class="note" id="earlyOut">Введите сумму — покажу, как изменится кредит.</div>`:''}
    ${accSelect('p-acc',l.acc,a=>a.cur==='KZT'&&a.kind!=='deposit','Списать с карты')}
    <div class="two">${dateFld('p-d','Дата оплаты')}${timeFld('p-t')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--loan);color:#fff" data-act="doPayLoan" data-arg="${id}${early?':early':''}">${early?'Внести досрочно':'Оплатить'}</button>`,'Оплата кредита');
}
function earlyText(){
  const c=R.early;if(!c||!$('#earlyOut'))return;const l=S.loans.find(x=>x.id===c.id),x=num(val('p-a'))-num(val('p-i'));
  if(x<=0){$('#earlyOut').textContent='Введите сумму — покажу, как изменится кредит.';return}
  const p=earlyPreview(l,x,c.mode);
  if(p.closed){$('#earlyOut').innerHTML=`<b>Кредит закроется полностью.</b> Экономия на процентах: <b class="inc">${money(p.saved)}</b>.`;return}
  const end=p.after.end?fmtDate(p.after.end)+' '+p.after.end.slice(0,4):'—';
  $('#earlyOut').innerHTML=c.mode==='term'?`Платёж останется <b>${money(loanNext(l).amount)}</b>, кредит закроется <b>${end}</b> — на <b>${p.months} мес. раньше</b>. Экономия на процентах: <b class="inc">${money(p.saved)}</b>.`
    :`Срок прежний (до ${end}), новый платёж <b>${money(p.after.next)}</b> вместо ${money(loanNext(l).amount)}. Экономия на процентах: <b class="inc">${money(p.saved)}</b>.`;
}
function openCardPay(id){
  const a=acc(id),used=cardDebt(a),mn=cardMin(a);
  sheet(`<h3>Погасить ${esc(a.name)}</h3><span class="small muted">Долг по карте ${money(used)}. Погасите всё до ${fmtDate(nextDate(a.dueDay))}, и проценты не начислятся.</span>
    <div class="chips"><button class="chip" data-act="cardAmt" data-arg="${used}">Всю сумму · ${k(used)}</button><button class="chip" data-act="cardAmt" data-arg="${mn}">Минимальный · ${k(mn)}</button></div>
    ${numFld('c-a','Сумма, ₸',used)}${accSelect('c-acc','kaspi',x=>x.cur==='KZT'&&x.kind!=='credit'&&x.kind!=='deposit','С какой карты')}<div class="two">${dateFld('c-d','Дата')}${timeFld('c-t')}</div>
    <div class="small muted">Если внести только минимальный платёж, на остаток начислится около ${money(Math.round((used-mn)*(a.rate??30)/1200))} процентов в месяц.</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="doPayCard" data-arg="${id}">Погасить</button>`,'Погашение кредитки');
}

// ---- долги ----
let DF;
function openDebtAdd(dir,moreId){
  const d=moreId&&S.debts.find(x=>x.id===moreId);
  DF={dir:d?d.dir:dir,more:moreId||null,via:true};
  const owed=DF.dir==='owed';
  sheet(`<h3>${d?(owed?'Дать ещё: ':'Занять ещё: ')+esc(d.person):owed?'Дал в долг':'Взял в долг'}</h3>
    ${d?'':`<div class="fld"><label for="d-p">${owed?'Кому дал':'У кого взял'}</label><input id="d-p" placeholder="Имя"></div>`}
    <div class="two">${numFld('d-a','Сумма')}${d?`<div class="fld"><label>Валюта долга</label><input value="${d.cur}" disabled></div>`:curSelect('d-c','KZT')}</div>
    ${d?'':`<div class="two">${dateFld('d-d','Вернуть до',iso(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,TODAY.getDate())))}<div class="fld"><label for="d-n">Комментарий</label><input id="d-n" placeholder="на что"></div></div>`}
    <label class="row" style="padding:4px 0"><span>${owed?'Деньги ушли с моего счёта':'Деньги пришли на мой счёт'}<br><span class="small muted">Выключите для старого долга, чтобы не менять остатки</span></span><input type="checkbox" class="switch" id="d-via" checked></label>
    <div id="d-viaBox">${accSelect('d-acc','kaspi',a=>a.kind!=='credit',owed?'С какого счёта':'На какой счёт')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="saveDebt">Сохранить</button>`,'Долг');
}
// Блок «сколько фактически на счёте + курс». A — валюта счёта, C — валюта суммы baseId
function renderFx(){const c=R.fx;if(!c)return;const el=$('#'+c.box);if(!el)return;
  if(!c.A||c.A===c.C){el.innerHTML='';return}
  const base=num(val(c.baseId)), r=c.r||fxDefault(c.A,c.C), x=fxAmountA(c.A,c.C,base,r);
  el.innerHTML=`<div class="two">${numFld(c.p+'-x',c.xLabel+', '+(SYM[c.A]||c.A),x||'')}${numFld(c.p+'-r','Курс, '+fxLabel(c.A,c.C),r)}</div><span class="small muted">Впишите сумму из приложения банка — курс посчитается сам. Или впишите курс.</span>`}
function openSettle(id){
  const d=S.debts.find(x=>x.id===id),b=debtBalance(d),owed=d.dir==='owed';
  const def=S.accounts.find(a=>a.cur===d.cur&&a.kind!=='credit')?.id||'kaspi';
  sheet(`<h3>${owed?esc(d.person)+' возвращает':'Вернуть '+esc(d.person)}</h3><span class="small muted">Остаток долга ${money(b,d.cur)}. Можно вернуть частично.</span>
    ${numFld('s-a','Сумма, '+(SYM[d.cur]||d.cur),b)}
    ${accSelect('s-acc',def,a=>a.kind!=='credit',owed?'Получил на счёт':'Плачу со счёта')}
    <div id="s-conv"></div>
    <div class="two">${dateFld('s-d','Дата')}${timeFld('s-t')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--${owed?'inc':'exp'});color:#fff" data-act="doSettle" data-arg="${id}">${owed?'Получил':'Вернул'}</button>`,'Возврат долга');
  R.fx={box:'s-conv',p:'s',A:acc(def).cur,C:d.cur,baseId:'s-a',accId:'s-acc',xLabel:owed?'Получено на счёт':'Списано со счёта'};renderFx();
}
function updSettleConv(d){return;const el=$('#s-conv');if(!el)return;const a=acc(val('s-acc'));const x=num(val('s-a'));el.textContent=a&&a.cur!==d.cur&&x?`С пересчётом по курсу: ${money(conv(x,d.cur,a.cur),a.cur)} на счёте «${a.name}».`:''}

// ---- цели ----
function openGoalAdd(){
  sheet(`<h3>Новая цель</h3><div class="fld"><label for="g-n">Название</label><input id="g-n" placeholder="Машина, свадьба, ремонт…"></div>
  ${accSelect('g-acc','env',a=>a.kind!=='credit','Где копите эти деньги')}
  <span class="small muted">Цель будет в валюте этого счёта. Наличные удобно держать на отдельном счёте «Конверт».</span>
  <div class="two">${numFld('g-t','Сколько нужно')}${numFld('g-s','Уже отложено','0')}</div>
  ${dateFld('g-d','К какой дате',iso(new Date(TODAY.getFullYear()+1,TODAY.getMonth(),1)))}
  <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="saveGoal">Создать</button>`,'Новая цель');
}
function openGoalMove(id,dir){
  const g=S.goals.find(x=>x.id===id),cur=goalCur(g),a=acc(g.acc),inn=dir==='in';
  sheet(`<h3>${inn?'Пополнить':'Снять из цели'}: ${esc(g.name)}</h3><span class="small muted">Деньги цели лежат на счёте «${esc(a?.name)}». Отложено ${money(g.saved,cur)}.</span>
    ${numFld('gm-a','Сумма, '+(SYM[cur]||cur))}
    ${accSelect('gm-acc',inn?'kaspi':g.acc,x=>x.kind!=='credit',inn?'Откуда берёте деньги':'Куда переводите')}
    <div class="small muted" id="gm-hint">${goalHint(g,inn)}</div><div id="gm-fx"></div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--inc);color:#fff" data-act="doGoalMove" data-arg="${id}:${dir}">${inn?'Пополнить':'Снять'}</button>`,'Цель');
  R.fx={box:'gm-fx',p:'gm',A:acc(inn?'kaspi':g.acc)?.cur,C:cur,baseId:'gm-a',accId:'gm-acc',xLabel:inn?'Списано со счёта':'Зачислено на счёт'};if((inn?'kaspi':g.acc)===g.acc)R.fx.A=cur;renderFx();
}
function goalHint(g,inn){const sel=val('gm-acc');if(!sel)return '';const a=acc(sel),gc=goalCur(g),x=num(val('gm-a'));
  if(sel===g.acc) return inn?'Деньги уже на счёте цели: просто отмечу их как отложенные, остаток счёта не изменится.':'Деньги останутся на этом счёте, но перестанут считаться отложенными.';
  return (inn?`Создам перевод «${a.name}» → «${acc(g.acc).name}».`:`Создам перевод «${acc(g.acc).name}» → «${a.name}».`)+(a.cur!==gc&&x?` По курсу это ${money(conv(x,gc,a.cur),a.cur)}.`:'')}
function openDepMove(arg){
  const [dir,id]=arg.split(':'),d=acc(id),inn=dir==='in';
  sheet(`<h3>${inn?'Пополнить':'Снять с'} «${esc(d.name)}»</h3><span class="small muted">На депозите ${money(accBalance(d),d.cur)}.</span>
    ${numFld('dm-a','Сумма, '+(SYM[d.cur]||d.cur))}${accSelect('dm-acc','kaspi',x=>x.kind!=='credit'&&x.kind!=='deposit',inn?'Откуда':'Куда')}<div class="two">${dateFld('dm-d','Дата')}${timeFld('dm-t')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--inc);color:#fff" data-act="doDepMove" data-arg="${arg}">${inn?'Пополнить':'Снять'}</button>`,'Депозит');
}
const serr=m=>{const e=$('#serr');e.textContent=m;e.hidden=false};

function openLimit(cat){
  const ms=[prevM(curM),prevM(prevM(curM)),prevM(prevM(prevM(curM)))].map(m=>summary(m));
  const last=c=>Math.round(spentFor(c,ms[0])), avg=c=>Math.round(ms.reduce((s2,x)=>s2+spentFor(c,x),0)/3/1000)*1000;
  const free=catOptions('expense').filter(c=>!S.budgets[c]);
  sheet(`<h3>${cat?(S.budgets[cat]?'Лимит: ':'Новый лимит: ')+esc(cat):'Новый лимит'}</h3>
    ${cat?'':`<div class="fld"><label for="lim-c">Категория или подкатегория</label><select id="lim-c">${free.map(c=>`<option value="${esc(c)}">${subOf(c)?'   › '+esc(subOf(c))+' ('+esc(mainOf(c))+')':esc(c)}</option>`).join('')}</select></div>`}
    ${numFld('lim-a','Сколько можно тратить в месяц, ₸',cat?S.budgets[cat]||'':'')}
    ${cat?`<div class="chips"><button class="chip" data-act="limQuick" data-arg="${last(cat)}">Как в прошлом месяце · ${k(last(cat))}</button><button class="chip" data-act="limQuick" data-arg="${avg(cat)}">Среднее за 3 мес. · ${k(avg(cat))}</button><button class="chip" data-act="limQuick" data-arg="${Math.round(avg(cat)*0.9/1000)*1000}">На 10% меньше · ${k(avg(cat)*0.9)}</button></div>
      <span class="small muted">В этом месяце уже потрачено ${money(spentFor(cat,summary(curM)))}.${!subOf(cat)&&subsOf(cat).length?' Лимит на всю категорию, включая подкатегории.':''}</span>`:'<span class="small muted">Лимит действует каждый месяц, пока вы его не измените.</span>'}
    <p id="serr" class="err" style="padding:0" hidden></p>
    ${cat&&S.budgets[cat]?`<div class="two"><button class="btn danger" data-act="delLimit" data-arg="${esc(cat)}">Удалить</button><button class="btn" data-act="saveLimit" data-arg="${esc(cat)}">Сохранить</button></div>`:`<button class="btn" data-act="saveLimit" data-arg="${esc(cat||'')}">Сохранить</button>`}`,'Лимит');
}
// ---- регулярные платежи: добавить / изменить ----
let RF;
function openRec(id){const r=id&&S.recurring.find(x=>x.id===id);RF=r?{...r}:{type:'expense',cat:'Связь',acc:'kaspi',day:TODAY.getDate(),auto:false};drawRec()}
function drawRec(){
  const cats=RF.type==='income'?INC_CATS:EXP_CATS, v=id=>val(id);
  sheet(`<h3>${RF.id?'Регулярный платёж':'Новый регулярный платёж'}</h3>
    ${segBtns('rtype',[['expense','Расход'],['income','Доход']],RF.type)}
    <div class="fld"><label for="r-n">Название</label><input id="r-n" value="${esc(v('r-n')??RF.name??'')}" placeholder="${RF.type==='income'?'Зарплата, аренда квартиры…':'Интернет, аренда, подписка…'}"></div>
    ${segBtns('rfreq',[['week','Неделя'],['month','Месяц'],['quarter','Квартал'],['year','Год']],freqOf(RF))}
    <div class="two">${numFld('r-a','Сумма, ₸',v('r-a')??RF.amount??'')}${freqOf(RF)==='week'?`<div class="fld"><label for="r-w">День недели</label><select id="r-w">${WDAYS.map((w,i)=>`<option value="${i+1}" ${(+(v('r-w')??RF.wday??1))===i+1?'selected':''}>${w}</option>`).join('')}</select></div>`:numFld('r-d','Число месяца',v('r-d')??RF.day)}</div>
    ${['quarter','year'].includes(freqOf(RF))?`<div class="fld"><label for="r-m">${freqOf(RF)==='year'?'Месяц':'Первый месяц квартала'}</label><select id="r-m">${MONTHS.map((m,i)=>`<option value="${i+1}" ${(+(v('r-m')??RF.month??TODAY.getMonth()+1))===i+1?'selected':''}>${m}</option>`).join('')}</select></div>`:''}
    <div class="fld"><label for="r-t">Время напоминания</label><input id="r-t" type="time" value="${v('r-t')??RF.time??'09:00'}"></div>
    <div class="two"><div class="fld"><label for="r-c">Категория</label><select id="r-c">${catOptions(RF.type).map(c=>`<option value="${esc(c)}" ${c===(v('r-c')??RF.cat)?'selected':''}>${subOf(c)?'  › '+esc(subOf(c)):esc(c)}</option>`).join('')}</select></div>${accSelect('r-acc',v('r-acc')??RF.acc,a=>a.kind!=='deposit',RF.type==='income'?'На счёт':'Со счёта')}</div>
    <label class="row" style="padding:4px 0"><span>Записывать автоматически<br><span class="small muted">Иначе придёт напоминание и кнопка «Записать»</span></span><input type="checkbox" class="switch" id="r-auto" ${RF.auto?'checked':''}></label>
    <p id="serr" class="err" style="padding:0" hidden></p>
    ${RF.id?`<div class="two"><button class="btn danger" data-act="recDel" data-arg="${RF.id}">Удалить</button><button class="btn" data-act="recSave">Сохранить</button></div>`:'<button class="btn" data-act="recSave">Добавить</button>'}`,'Регулярный платёж');
}
// ---- свои категории ----
function openCatAdd(type){sheet(`<h3>Новая категория ${type==='income'?'дохода':'расхода'}</h3><div class="fld"><label for="cat-n">Название</label><input id="cat-n" placeholder="${type==='income'?'Фриланс, аренда…':'Ребёнок, машина, обучение…'}"></div><p id="serr" class="err" style="padding:0" hidden></p><button class="btn" data-act="catSave" data-arg="${type}">Добавить</button>`,'Категория')}
// ---- изменить кредит ----
function openLoanEdit(id){
  const l=S.loans.find(x=>x.id===id),sc=schemeOf(l),kaz=a=>a.cur==='KZT'&&a.kind!=='credit'&&a.kind!=='deposit';
  sheet(`<h3>Изменить: ${esc(l.name)}</h3>
    <div class="fld"><label for="le-n">Название</label><input id="le-n" value="${esc(l.name)}"></div>
    ${accSelect('le-acc',l.acc,kaz,'С какой карты платить')}
    ${sc==='bullet'?`<div class="two">${dateFld('le-end','Вернуть до',l.endDate)}${numFld('le-rd','Ставка, % в день',Math.round(l.rate/365*1000)/1000)}</div>`:
     `<div class="two">${numFld('le-d','День платежа',l.day)}<div class="fld"><label for="le-t">Время напоминания</label><input id="le-t" type="time" value="${l.time||'10:00'}"></div></div>${sc==='equal'?'':numFld('le-r','Ставка, % годовых',l.rate)}
      ${sc==='diff'?numFld('le-b','Тело в каждом платеже, ₸',l.bodyPart):numFld('le-p','Ежемесячный платёж, ₸',l.payment)}`}
    ${numFld('le-bal','Остаток долга по данным банка, ₸',loanBalance(l))}<span class="small muted">Если остаток в приложении банка другой, впишите его: приложение подстроит долг, история платежей не изменится.</span>
    <div id="leDel"><div class="two"><button class="btn danger" data-act="loanDel1" data-arg="${id}">Удалить</button><button class="btn" data-act="loanSave" data-arg="${id}">Сохранить</button></div></div>`,'Изменить кредит');
}
// ---- изменить долг ----
function openDebtEdit(id){
  const d=S.debts.find(x=>x.id===id);
  sheet(`<h3>Изменить долг</h3><div class="fld"><label for="de-p">${d.dir==='owed'?'Кто должен':'Кому должен'}</label><input id="de-p" value="${esc(d.person)}"></div>
    <div class="two">${dateFld('de-d','Вернуть до',d.due)}<div class="fld"><label for="de-n">Комментарий</label><input id="de-n" value="${esc(d.note||'')}"></div></div>
    <span class="small muted">Сумму меняют кнопки «${d.dir==='owed'?'Дать ещё':'Занять ещё'}» и «${d.dir==='owed'?'Мне вернули':'Вернуть'}», чтобы сохранялась история.</span>
    <div id="deDel"><div class="two"><button class="btn danger" data-act="debtDel1" data-arg="${id}">Удалить</button><button class="btn" data-act="debtSave" data-arg="${id}">Сохранить</button></div></div>`,'Изменить долг');
}
// ---- изменить цель / подушку ----
function openGoalEdit(id){
  const g=S.goals.find(x=>x.id===id);
  sheet(`<h3>Изменить цель</h3><div class="fld"><label for="ge-n">Название</label><input id="ge-n" value="${esc(g.name)}"></div>
    <div class="two">${numFld('ge-t','Сколько нужно, '+(SYM[goalCur(g)]||''),g.target)}${dateFld('ge-d','К какой дате',g.deadline)}</div>
    ${accSelect('ge-acc',g.acc,a=>a.kind!=='credit','Где лежат деньги')}
    <span class="small muted">Если меняете счёт, сами деньги не переводятся: перенесите их переводом.</span>
    <div id="geDel"><div class="two"><button class="btn danger" data-act="goalDel1" data-arg="${id}">Удалить</button><button class="btn" data-act="goalSave" data-arg="${id}">Сохранить</button></div></div>`,'Изменить цель');
}
function openCushion(){sheet(`<h3>Подушка безопасности</h3><span class="small muted">На сколько месяцев расходов копить. Обычно советуют 3–6 месяцев, при нестабильном доходе больше.</span>
  <div class="chips">${[3,6,9,12].map(n=>`<button class="chip" data-act="cushionSet" data-arg="${n}" aria-pressed="${(S.cushionMonths||3)===n}">${n} мес. · ${k(avgMonthlyOut()*n)}</button>`).join('')}</div>`,'Подушка')}
// подтверждение удаления внутри листа
const confirmDel=(box,act,id,text)=>{$('#'+box).innerHTML=`<span class="small exp">${text}</span><div class="two" style="margin-top:8px"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn danger" data-act="${act}" data-arg="${id}">Да, удалить</button></div>`};

// Кнопка «+» делает то, что логично для раздела
const fabCtx=()=>R.page==='main'&&R.tab==='rem'?{label:()=>'Регулярный',fn:()=>openRec()}:FAB_CTX[R.page];
const FAB_CTX={
  accounts:{label:()=>'Карта или счёт',fn:()=>openAccAdd()},
  budget:{label:()=>'Лимит',fn:()=>openLimit('')},
  cats:{label:()=>'Категория',fn:()=>openCatAdd(R.catsT==='income'?'income':'expense')},
  goals:{label:()=>'Цель',fn:()=>openGoalAdd()},
  debts:{label:()=>({loans:'Кредит',cards:'Кредитка',owe:'Взял в долг',owed:'Дал в долг'})[R.debts],fn:()=>R.debts==='loans'?openLoanAdd():R.debts==='cards'?openAccAdd('credit'):openDebtAdd(R.debts)}
};

// ---------- events ----------
const ACT={
  drawer:openDrawer, closeDrawer:()=>{$('#drawerLayer').innerHTML=''}, go:a=>go(a),
  tab:a=>{R.page='main';R.tab=a;render();window.scrollTo(0,0)},
  search:()=>{R.page='main';R.tab='ops';render();setTimeout(()=>$('#q')?.focus(),0)},
  debts:a=>{R.debts=a;render()}, goDebts:a=>{R.debts=a;go('debts')},
  rep:a=>{R.rep=a;render()}, goRep:a=>{R.rep=a;go('reports')},
  repM:a=>{const [f,t]=shiftRange(R.rp.from,R.rp.to,+a);Object.assign(R.rp,{from:f,to:t});render()},
  repPick:()=>drawRepPick(),
  repPreset:a=>{Object.assign(R.rp,repPresets()[a][1]());closeSheet();render()},
  repCmp:a=>{const f=val('rp-from'),t=val('rp-to');R.rp.cmp=a;render();drawRepPick(f,t)},
  repCustom:()=>{let f=val('rp-from'),t=val('rp-to');if(!f||!t)return toast('Укажите обе даты: с какого и по какое число');if(f>t)[f,t]=[t,f];Object.assign(R.rp,{from:f,to:t});closeSheet();render()},
  calM:a=>{R.calM=a==='1'?nextM(R.calM):prevM(R.calM);R.calDay=R.calM===curM?TODAY_ISO:R.calM+'-01';render()},
  calDay:a=>{R.calDay=a;render()},
  opType:a=>{R.F.type=a;R.opLimit=200;render()}, opMore:()=>{R.opLimit=(R.opLimit||200)+200;const l=filtered();$('#opsList').innerHTML=grouped(l)},
  opsPeriod:()=>drawOpsPeriod(),
  opsPreset:a=>{R.F.preset=a;R.opLimit=200;closeSheet();render()},
  opsCustom:()=>{let f=val('op-from')||'',t=val('op-to')||'';if(f&&t&&f>t)[f,t]=[t,f];Object.assign(R.F,f||t?{preset:'custom',from:f,to:t}:{preset:'all',from:'',to:''});R.opLimit=200;closeSheet();render()},
  opsShift:a=>{const F=R.F,[f,t]=presetRange(F);if(f<='0000'||t>='9999')return;const [nf_,nt]=shiftRange(f,t,+a);Object.assign(F,{preset:'custom',from:nf_,to:nt});R.opLimit=200;render()},
  openFilter, ft:a=>{readSwitches();const [f,v,m]=a.split('|');if(m==='1'){FT[f]=FT[f].includes(v)?FT[f].filter(x=>x!==v):[...FT[f],v]}else FT[f]=v;drawFilter()},
  ftNoLabel:()=>{readSwitches();FT.noLabel=!FT.noLabel;if(FT.noLabel)FT.labels=[];drawFilter()},
  ftStatus:a=>{readSwitches();FT.status=a;drawFilter()}, ftGroup:a=>{readSwitches();FT.group=a;drawFilter()}, ftCompact:a=>{readSwitches();FT.compact=a==='1';drawFilter()},
  applyFilter:()=>{readFilterInputs();readSwitches();R.F=FT;R.opLimit=200;closeSheet();render();window.scrollTo(0,0)},
  resetFilter:()=>{R.F=defaultF();R.opQ='';closeSheet();render()},
  saveFilter:()=>{readFilterInputs();readSwitches();const n=val('ft-name').trim();if(!n)return toast('Введите название фильтра');S.savedFilters=S.savedFilters||[];S.savedFilters.push({name:n,f:JSON.parse(JSON.stringify(FT))});save();drawFilter();toast(`Фильтр «${n}» сохранён`)},
  applySaved:a=>{const sf=S.savedFilters[+a];R.F=JSON.parse(JSON.stringify(sf.f));closeSheet();R.page='main';R.tab='ops';render();toast(`Фильтр «${sf.name}»`)},
  delSaved:a=>{S.savedFilters.splice(+a,1);save();drawFilter()},
  accOps:a=>{closeSheet();R.page='main';R.tab='ops';R.F={...defaultF(),accs:[a]};render();window.scrollTo(0,0)},
  op:a=>openOp(a), closeSheet,
  del1:a=>{$('#delWrap').innerHTML=`<div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn danger" data-act="del2" data-arg="${a}">Да, удалить</button></div>`},
  del2:a=>{const i=S.ops.findIndex(x=>x.id===a);LAST_DEL={op:S.ops[i],i,fee:S.ops.find(x=>x.feeFor===a)};S.ops.splice(i,1);S.ops=S.ops.filter(x=>x.feeFor!==a);save();closeSheet();render();toast('Операция удалена','Отменить','undoDel')},
  undoDel:()=>{if(!LAST_DEL)return;S.ops.splice(LAST_DEL.i,0,LAST_DEL.op);if(LAST_DEL.fee)S.ops.push(LAST_DEL.fee);LAST_DEL=null;save();render();toast('Операция восстановлена')},
  tplUse:a=>{const t=S.templates.find(x=>x.id===a);addOp({type:t.type,amount:t.amount,cat:t.cat,acc:t.acc,note:t.name});LAST_ADD=S.ops[S.ops.length-1].id;render();toast(`Записано: ${t.name} ${money(t.amount)}`,'Отменить','undoAdd')},
  undoAdd:()=>{S.ops=S.ops.filter(x=>x.id!==LAST_ADD);save();render();toast('Отменено')},
  tplFrom:a=>{const o=S.ops.find(x=>x.id===a);S.templates=S.templates||[];S.templates.push({id:uid(),name:o.note||o.cat,type:o.type,amount:o.amount,cat:o.cat,acc:o.acc});save();closeSheet();render();toast('Шаблон добавлен на главную')},
  tplDel:a=>{S.templates=S.templates.filter(x=>x.id!==a);save();render();toast('Шаблон удалён')},
  exportF:()=>sheet(`<h3>Экспорт: ${filtered().length} операций</h3><span class="small muted">Только то, что сейчас показано по фильтру. Скопируйте и вставьте в Excel или Google Таблицы.</span><div class="fld"><textarea id="csvOut" readonly aria-label="CSV">${esc(exportCSV(filtered()))}</textarea></div><button class="btn" data-act="copyCsv">Скопировать</button>`,'Экспорт'),
  opEdit:a=>{closeSheet();openFromOp(a,true)}, opRepeat:a=>{closeSheet();openFromOp(a,false)},
  kpTog:()=>{readAdd();try{localStorage.setItem('myfin-kp',kpOn()?'0':'1')}catch(e){}drawAdd()},
  kp:k2=>{const i=$('#fullLayer .bigamt');if(!i)return;let e=String(i.value||'').replace(/\./g,',').replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−');
    if(k2==='='){const v=calcEval(e);if(v===null||v<=0){i.value=e;kpRes(true);return}e=String(v).replace('.',',')}else e=calcStep(e,k2);
    i.value=e;kpRes()},
  fab:()=>{const c=fabCtx();if(c)return c.fn();openAdd('expense')}, closeDial,
  add:a=>openAdd(a), closeAdd:()=>{$('#fullLayer').innerHTML=''}, saveAdd, saveAgain:()=>{AGAIN=true;saveAdd();AGAIN=false},
  pickCatL:()=>{readAdd();openCatList()}, clMain:a=>{if(!subsOf(a).length){D.cat=a;closeSheet();drawAdd();return}openCatList(a)}, clBack:()=>openCatList(),
  setCat2:a=>{D.cat=a;closeSheet();drawAdd()},
  pickAccL:f=>{readAdd();openAccList(f)},
  setAcc2:a=>{const [f,id]=a.split('|'),c0=acc(D[f])?.cur;D[f]=id;if(acc(id)?.cur!==c0){D.fcur='';D.trate='';D.toAmount=''}if(f==='acc'&&D.to===id)D.to=liveAccs(x=>x.id!==id)[0]?.id;closeSheet();drawAdd()},
  qmain:a=>{D.cat=a;catRowsRedraw();$('#err').hidden=true},
  qsub:a=>{const m=mainOf(D.cat);if(!m)return;D.cat=a?ckey(m,a):m;catRowsRedraw();$('#err').hidden=true},
  qcat:(a,b)=>{D.cat=a;document.querySelectorAll('#catChips .qchip').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#err').hidden=true},
  qacc:(a,b)=>{const cur0=acc(D.acc)?.cur;readAdd();D.acc=a;if(acc(a).cur!==cur0||D.type==='transfer'){D.fcur='';drawAdd();return}$('#f-acc').value=a;document.querySelectorAll('#accChips .qchip').forEach(x=>x.setAttribute('aria-pressed',x===b))},
  qto:a=>{readAdd();D.to=a;D.trate='';drawAdd()},
  moreOn:()=>{readAdd();D.more=true;drawAdd()},
  pickDT:a=>{const i=$('#f-'+a);if(!i)return;try{i.showPicker()}catch(e){i.style.pointerEvents='auto';i.focus();i.click()}},
  curPick:()=>{readAdd();openCurList()},
  setFcur:c=>{const f=acc(D.acc);if(!f)return;const was=(D.fcur||f.cur)!==f.cur;
    if(c===f.cur){if(was)D.amount=D.famount||D.amount;D.fcur=f.cur;D.famount='';D.frate=''}
    else{if(!was){D.famount=D.amount||''}D.fcur=c;D.frate='';D.amount=D.famount?fxAmountA(f.cur,c,D.famount,fxDefault(f.cur,c))||'':''}
    closeSheet();drawAdd()},
  planPick:()=>{readAdd();openPlan()},
  planSet:f=>{D.plan=f?{freq:f,auto:!!$('#pl-auto')?.checked}:null;closeSheet();drawAdd()},
  labPick:()=>{readAdd();openLabs()},
  dlab2:a=>{D.labels=D.labels.includes(a)?D.labels.filter(x=>x!==a):[...D.labels,a];openLabs();drawAdd()},
  labAdd:()=>{const n=val('lb-new').replace(/[<>"&#]/g,'').trim();if(!n)return;if(!D.labels.includes(n))D.labels.push(n);openLabs();drawAdd()},
  allAcc:()=>{readAdd();D.allAcc=true;drawAdd()},
  type:a=>{readAdd();D.type=a;D.cat=null;if(S.remLast!==false){D.acc=(S.lastAcc||{})[a]||D.acc;const lc=(S.lastCur||{})[a];if(lc&&CUR[lc]&&(a==='expense'||a==='income'))D.fcur=lc}if(a!=='expense')D.splits=null;if(a==='loan'){const l=S.loans.find(x=>x.id===D.loan)||S.loans[0];if(l){const nx=loanNext(l);D.loan=l.id;D.acc=l.acc;D.interest=nx.interest;D.amount=D.amount||nx.amount}}drawAdd()},
  pickCat:()=>{if($('#fullLayer').innerHTML)readAdd();pickCat()}, setCat:a=>{D.cat=a;closeSheet();drawAdd()},
  catMain:a=>{if($('#fullLayer').innerHTML&&!$('#sheetLayer').innerHTML)readAdd();if(!subsOf(a).length&&$('#sheetLayer').innerHTML){D.cat=a;closeSheet();drawAdd();return}pickCat(a)},
  subNew:a=>openSubAdd(a),
  subSave:a=>{const n=val('sub-n').replace(/[<>"&]/g,'').trim();if(!n)return serr('Введите название.');if(n.includes('›'))return serr('Без символа ›.');S.subcats=S.subcats||{};const L=(S.subcats[a]=S.subcats[a]||[]);if(L.includes(n))return serr('Такая подкатегория уже есть.');L.push(n);save();
    if(D&&$('#fullLayer').innerHTML){D.cat=ckey(a,n);closeSheet();drawAdd()}else{closeSheet();render()}toast(`Подкатегория «${a} › ${n}» добавлена`)},
  subDel:a=>{const [m2,n]=a.split('|');S.subcats[m2]=S.subcats[m2].filter(x=>x!==n);delete S.budgets[ckey(m2,n)];save();render();toast(`Подкатегория «${n}» удалена. Старые операции её сохранят`)},
  doSplit:()=>{readAdd();D.splits=[{cat:D.cat,amount:D.amount||''},{cat:'Бытовое',amount:''}];drawAdd()},
  noSplit:()=>{readAdd();D.splits=null;drawAdd()}, addSplit:()=>{readAdd();D.splits.push({cat:'Другое',amount:''});drawAdd()},
  sdel:a=>{readAdd();D.splits.splice(+a,1);if(D.splits.length<2){D.cat=D.splits[0]?.cat||D.cat;D.splits=null}drawAdd()},
  dlab:a=>{readAdd();D.labels=D.labels.includes(a)?D.labels.filter(x=>x!==a):[...D.labels,a];drawAdd()},
  recNow:a=>openRecPay(a+'|'+TODAY_ISO), recPay:a=>openRecPay(a),
  doRecPay:a=>{const r=S.recurring.find(x=>x.id===a),x=num(val('rp-a'));if(!x)return serr('Введите сумму.');addOp({type:r.type,amount:x,cat:r.cat,acc:val('rp-acc'),note:r.name,rec:r.id,date:val('rp-d')||TODAY_ISO,time:val('rp-t')||nowHM()});closeSheet();render();toast(`Записано: ${r.name} ${money(x)} с «${acc(val('rp-acc'))?.name}»`)},
  remF:a=>{const [k2,v2]=a.split(':');R.rem[k2]=v2;render()},
  recNew:()=>openRec(), recEdit:a=>openRec(a), rfreq:a=>{RF.freq=a;RF.name=val('r-n');RF.amount=val('r-a');drawRec()}, rtype:a=>{RF.type=a;RF.cat=a==='income'?'Зарплата':'Связь';drawRec()},
  recSave:()=>{const n=val('r-n').trim(),a=num(val('r-a')),d=num(val('r-d'));if(!n)return serr('Введите название.');if(!a)return serr('Введите сумму.');if(freqOf(RF)!=='week'&&!(d>=1&&d<=31))return serr('Число месяца от 1 до 31.');
    const r={...RF,name:n,amount:a,day:d||1,wday:+(val('r-w')||RF.wday||1),month:+(val('r-m')||RF.month||1),time:val('r-t')||'09:00',cat:val('r-c'),acc:val('r-acc'),auto:$('#r-auto').checked};if(RF.id){S.recurring[S.recurring.findIndex(x=>x.id===RF.id)]=r}else{r.id=uid();r.created=TODAY_ISO;S.recurring.push(r)}save();closeSheet();render();toast(`«${n}»: ${recLabel(r)}`)},
  recDel:a=>{S.recurring=S.recurring.filter(x=>x.id!==a);save();closeSheet();render();toast('Регулярный платёж удалён')},
  catNew:a=>openCatAdd(a),
  catSave:a=>{const n=val('cat-n').replace(/[<>"&›]/g,'').trim();if(!n)return serr('Введите название.');const list=a==='income'?INC_CATS:EXP_CATS;if(list.includes(n))return serr('Такая категория уже есть.');S.customCats=S.customCats||{expense:[],income:[]};S.customCats[a].push(n);mergeCats();save();if(D&&$('#fullLayer').innerHTML){readAdd();D.cat=n;closeSheet();drawAdd()}else{closeSheet();render()}toast(`Категория «${n}» добавлена`)},
  catDel:a=>{const [t,n]=a.split('|');S.customCats[t]=S.customCats[t].filter(x=>x!==n);const L=t==='income'?INC_CATS:EXP_CATS;L.splice(L.indexOf(n),1);save();render();toast(`Категория «${n}» удалена. Старые операции её сохранят`)},
  loanEdit:a=>openLoanEdit(a), loanView:a=>{R.loanView=a;render()}, debtView:a=>{R.debtView=a;render()},
  loanArc:a=>{const l=S.loans.find(x=>x.id===a),b=loanBalance(l);sheet(`<h3>${esc(l.name)} в архив?</h3><span class="small muted">${b>0?`Остаток ${money(b)} перестанет учитываться в долгах и напоминаниях. Так делают, если кредит закрыт через рефинансирование или погашен вне приложения.`:'Кредит закрыт, в архиве он будет храниться с историей платежей.'}</span><div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn" data-act="loanArc2" data-arg="${a}">В архив</button></div>`,'Архив')},
  loanArc2:a=>{S.loans.find(x=>x.id===a).archived=true;save();closeSheet();render();toast('Кредит в архиве: «Кредиты → Архив»')},
  loanUnarc:a=>{S.loans.find(x=>x.id===a).archived=false;save();render();toast('Кредит снова в активных')},
  debtArc:a=>{S.debts.find(x=>x.id===a).archived=true;save();render();toast('Долг в архиве')},
  debtUnarc:a=>{S.debts.find(x=>x.id===a).archived=false;save();render();toast('Долг снова в активных')},
  loanSave:a=>{const l=S.loans.find(x=>x.id===a),sc=schemeOf(l);l.name=val('le-n').trim()||l.name;l.acc=val('le-acc');{const nb=num(val('le-bal'));if(val('le-bal')!==''&&nb!==loanBalance(l))l.adj=(l.adj||0)+(nb-loanBalance(l))}if(val('le-t'))l.time=val('le-t');
    if(sc==='bullet'){l.endDate=val('le-end')||l.endDate;l.rate=num(val('le-rd'))*365;l.day=+l.endDate.slice(8)}else{l.day=num(val('le-d'))||l.day;if(sc!=='equal')l.rate=num(val('le-r'));if(sc==='diff')l.bodyPart=num(val('le-b'))||l.bodyPart;else l.payment=num(val('le-p'))||l.payment}
    save();closeSheet();render();toast('Кредит сохранён')},
  loanDel1:a=>confirmDel('leDel','loanDel2',a,'Кредит пропадёт из списка. Уже записанные платежи останутся в операциях.'),
  loanDel2:a=>{S.loans=S.loans.filter(x=>x.id!==a);save();closeSheet();render();toast('Кредит удалён')},
  debtEdit:a=>openDebtEdit(a),
  debtSave:a=>{const d=S.debts.find(x=>x.id===a);d.person=val('de-p').trim()||d.person;d.due=val('de-d')||d.due;d.note=val('de-n');save();closeSheet();render();toast('Сохранено')},
  debtDel1:a=>confirmDel('deDel','debtDel2',a,'Долг пропадёт из списка. Операции с деньгами останутся.'),
  debtDel2:a=>{S.debts=S.debts.filter(x=>x.id!==a);save();closeSheet();render();toast('Долг удалён')},
  goalEdit:a=>openGoalEdit(a),
  goalSave:a=>{const g=S.goals.find(x=>x.id===a);g.name=val('ge-n').trim()||g.name;g.target=num(val('ge-t'))||g.target;g.deadline=val('ge-d')||g.deadline;g.acc=val('ge-acc');save();closeSheet();render();toast('Цель сохранена')},
  goalDel1:a=>confirmDel('geDel','goalDel2',a,'Цель удалится. Деньги останутся на счёте.'),
  goalDel2:a=>{S.goals=S.goals.filter(x=>x.id!==a);save();closeSheet();render();toast('Цель удалена')},
  cushionEdit:openCushion, cushionSet:a=>{S.cushionMonths=+a;save();closeSheet();render();toast(`Подушка: ${a} мес. расходов`)},
  backup:()=>sheet(`<h3>Резервная копия</h3><span class="small muted">Все данные: счета, операции, кредиты, долги, цели, бюджет, настройки. В демо файл скачать нельзя: скопируйте текст и сохраните, например, себе в Telegram. В APK будет кнопка «Сохранить файл».</span><div class="fld"><textarea id="bkOut" readonly aria-label="Резервная копия">${esc(backupJSON())}</textarea></div><button class="btn" data-act="copyBk">Скопировать</button>`,'Резервная копия'),
  copyBk:()=>{const t=$('#bkOut');try{navigator.clipboard.writeText(t.value).then(()=>toast('Скопировано'),()=>{t.select();toast('Текст выделен, скопируйте вручную')})}catch(e){t.select()}},
  editBudget:openBudgetEdit, limit:a=>openLimit(a),
  limQuick:a=>{$('#lim-a').value=a},
  saveLimit:a=>{const c=a||val('lim-c'),v=num(val('lim-a'));if(!c)return serr('Выберите категорию.');if(!v)return serr('Введите сумму лимита.');S.budgets[c]=v;save();closeSheet();render();toast(`Лимит «${c}»: ${money(v)} в месяц`)},
  delLimit:a=>{delete S.budgets[a];save();closeSheet();render();toast(`Лимит «${a}» удалён`)},
  saveBudget:()=>{document.querySelectorAll('[data-bc]').forEach(i=>{const v=num(i.value);if(v>0)S.budgets[i.dataset.bc]=v;else delete S.budgets[i.dataset.bc]});save();closeSheet();render();toast('Лимиты сохранены')},
  addGoal:openGoalAdd,
  saveGoal:()=>{const n=val('g-n').trim(),t=num(val('g-t')),sv=num(val('g-s')),d=val('g-d'),a=val('g-acc');if(!n||!t||!d)return serr('Заполните название, сумму и дату.');if(d<=TODAY_ISO)return serr('Дата цели должна быть в будущем.');S.goals.push({id:uid(),name:n,target:t,saved:sv,deadline:d,acc:a});save();closeSheet();render();toast(`Цель создана, деньги копятся на «${acc(a).name}»`)},
  goalIn:a=>openGoalMove(a,'in'), goalOut:a=>openGoalMove(a,'out'),
  doGoalMove:arg=>{const [id,dir]=arg.split(':'),g=S.goals.find(x=>x.id===id),x=num(val('gm-a')),a=val('gm-acc');if(!x)return serr('Введите сумму.');if(dir==='out'&&x>g.saved)return serr(`В цели отложено только ${money(g.saved,goalCur(g))}.`);{const xa=R.fx&&R.fx.A!==R.fx.C&&a!==g.acc?num(val('gm-x')):0;dir==='in'?goalTopup(id,x,a,xa||undefined):goalWithdraw(id,x,a,xa||undefined);if(xa)rememberRate(R.fx.A,R.fx.C,fxRate(R.fx.A,R.fx.C,xa,x))}closeSheet();render();toast(`${g.name}: ${dir==='in'?'+':'−'}${money(x,goalCur(g))}`)},
  delGoal:a=>{S.goals=S.goals.filter(x=>x.id!==a);save();render();toast('Цель удалена. Деньги остались на счёте')},
  depMove:a=>{if(!a.split(':')[1])return toast('Сначала добавьте счёт-депозит');openDepMove(a)},
  doDepMove:arg=>{const [dir,id]=arg.split(':'),x=num(val('dm-a')),o=val('dm-acc'),d=val('dm-d');if(!x)return serr('Введите сумму.');const dep=acc(id),other=acc(o);
    if(dir==='in'){transfer(o,id,round2(conv(x,dep.cur,other.cur)),'Пополнение депозита',d);const last=S.ops[S.ops.length-1];if(dep.cur!==other.cur)last.toAmount=x}else transfer(id,o,x,'Снятие с депозита',d);
    setLastTime('dm-t');closeSheet();render();toast(dir==='in'?'Депозит пополнен':'Деньги сняты с депозита')},
  addDebt:a=>openDebtAdd(a), debtMore:a=>openDebtAdd(null,a),
  saveDebt:()=>{const x=num(val('d-a')),via=$('#d-via').checked,ac=via?val('d-acc'):null;if(!x)return serr('Введите сумму.');
    if(DF.more){const d=S.debts.find(y=>y.id===DF.more);if(via){const a=acc(ac);addOp({type:'debt',debt:d.id,kind:d.dir==='owed'?'out':'in',amount:round2(conv(x,d.cur,a.cur)),debtAmount:x,acc:a.id,note:d.dir==='owed'?'Дал в долг':'Взял в долг'})}else{d.start=round2(d.start+x);save()}closeSheet();render();return toast(`${d.person}: долг увеличен на ${money(x,d.cur)}`)}
    const p=val('d-p').trim();if(!p)return serr('Укажите имя.');createDebt({dir:DF.dir,person:p,amount:x,cur:val('d-c'),due:val('d-d'),note:val('d-n'),viaAcc:ac});R.debts=DF.dir;closeSheet();go('debts');toast(DF.dir==='owed'?`Записал: ${p} должен ${money(x,val('d-c')||'KZT')}`:'Долг добавлен')},
  settle:a=>openSettle(a),
  doSettle:a=>{const d=S.debts.find(y=>y.id===a),x=num(val('s-a'));if(!x)return serr('Введите сумму.');if(x>debtBalance(d)+0.01)return serr(`Остаток долга только ${money(debtBalance(d),d.cur)}.`);{const xa=R.fx&&R.fx.A!==R.fx.C?num(val('s-x')):0;if(R.fx&&R.fx.A!==R.fx.C&&!xa)return serr('Укажите, сколько фактически на счёте.');settleDebt(a,x,val('s-acc'),val('s-d'),xa||undefined);if(xa)rememberRate(R.fx.A,R.fx.C,fxRate(R.fx.A,R.fx.C,xa,x))}setLastTime('s-t');closeSheet();render();toast(debtBalance(d)>0?`Осталось ${money(debtBalance(d),d.cur)}`:`${d.person}: долг закрыт полностью`)},
  addAcc:()=>openAccAdd(), akind:a=>{AF.kind=a;AF.cur=val('a-c');drawAcc()},
  aquick:a=>{const [nm,kd,cu]=a.split('|');AF.kind=kd;AF.cur=cu;drawAcc();$('#a-n').value=nm;},
  accMenu:a=>openAccMenu(a), accEdit:a=>openAccEdit(a), toggleArc:()=>{R.showArc=!R.showArc;render()},
  accArc:a=>{const x=acc(a),b=accBalance(x);if(b!==0&&!R.arcOk){R.arcOk=a;$('#arcBox').innerHTML=`<div class="note"><b>На счёте ${money(b,x.cur)}.</b> Обычно остаток сначала переводят на другой счёт. Если отправить так, эти деньги продолжат учитываться в «Деньги сейчас».</div><div class="two" style="margin-top:8px"><button class="btn out" data-act="accTr" data-arg="${a}">Перевести остаток</button><button class="btn" data-act="accArc" data-arg="${a}">Всё равно в архив</button></div>`;return}
    R.arcOk=null;x.archived=true;save();closeSheet();render();toast(`«${x.name}» в архиве. Операции сохранены`)},
  accUnarc:a=>{acc(a).archived=false;save();closeSheet();render();toast(`«${acc(a).name}» снова активен`)},
  accTr:a=>{closeSheet();openAdd('transfer');D.acc=a;D.to=liveAccs(x=>x.id!==a&&x.kind!=='credit')[0]?.id;const b=accBalance(acc(a));if(b>0)D.amount=b;drawAdd()},
  accDel:a=>{const x=acc(a);S.accounts=S.accounts.filter(y=>y.id!==a);save();closeSheet();render();toast(`Счёт «${x.name}» удалён`)},
  saveAcc:()=>{const n=val('a-n').trim();if(!n)return serr('Введите название.');const cur=val('a-c');let bal=num(val('a-s'));if(AF.kind==='credit')bal=-Math.abs(bal);
    let a=AF.edit?acc(AF.edit):{id:uid(),start:0};a.name=n;a.kind=AF.kind;a.cur=cur;
    if(AF.edit){a.start=round2(a.start+(bal-accBalance(a)))}else{a.start=bal;S.accounts.push(a)}
    if(a.kind==='credit'){a.limit=num(val('a-l'))||a.limit||0;a.dueDay=num(val('a-d'))||25;a.graceDays=num(val('a-g'))||55;a.minPct=num(val('a-mp'))||5;a.rate=num(val('a-cr'))||30}
    if(a.kind==='deposit'){a.rate=num(val('a-r'));a.capitalize=!!document.getElementById('a-cap')?.checked}if(cur!=='KZT'&&!S.rates[cur])S.rates[cur]=1;save();closeSheet();render();toast(AF.edit?`Счёт «${n}» сохранён`:`Добавлено: ${n}`)},
  addLoan:openLoanAdd, lmode:a=>{LF.mode=a;drawLoan()}, lkind:a=>{LF.kind=a;LF.scheme=KIND_SCHEMES[a][0];LF.dest=null;drawLoan()}, lscheme:a=>{LF.scheme=a;drawLoan()}, ldest:a=>{LF.dest=a;LF.to=val('l-to');drawLoan()},
  cardAmt:a=>{$('#c-a').value=a},
  lorig:()=>{LF.orig=!LF.orig;drawLoan()},
  saveLoan:()=>{const n=val('l-n').trim(),d=num(val('l-d'))||15,a=val('l-acc'),sc=LF.scheme;if(!n)return serr('Введите название.');
    if(LF.mode==='existing'){const x=solveLoanScheme(readExisting());if(!x.ok)return serr(x.msg);
      createLoan({mode:'existing',name:n,kind:LF.kind,scheme:sc,rate:x.rate,payment:sc==='bullet'?x.bullet.total:num(val('l-p')),bodyPart:x.bodyPart,day:sc==='bullet'?+val('l-end').slice(8):d,acc:a,sum:x.balance,endDate:sc==='bullet'?val('l-end'):null,since:sc==='bullet'?val('l-since'):null})}
    else{const x=readNew();if(!x)return serr('Укажите сумму и срок.');const dest=LF.dest||(LF.kind==='installment'?'buy':'acc');
      createLoan({mode:'new',name:n,kind:LF.kind,scheme:sc,rate:x.rate,payment:x.payment,bodyPart:x.bodyPart,day:sc==='bullet'?+x.end.slice(8):d,acc:a,sum:x.sum,term:x.n,date:val('l-date')||TODAY_ISO,endDate:x.end,toAcc:val('l-to'),purchaseCat:dest==='buy'?val('l-cat'):null})}
    R.debts='loans';closeSheet();go('debts');toast(`«${n}» добавлен`)},
  payLoan:a=>openLoanPay(a,false), payLoanEarly:a=>openLoanPay(a,true),
  earlyMode:(a,b)=>{R.early.mode=a;document.querySelectorAll('[data-act="earlyMode"]').forEach(x=>x.setAttribute('aria-pressed',x===b));earlyText()},
  doPayLoan:arg=>{const [a,em]=arg.split(':'),early=em==='early',l=S.loans.find(x=>x.id===a),x=num(val('p-a')),i=num(val('p-i'));if(!x)return serr('Введите сумму.');if(i>x)return serr('Проценты не могут быть больше платежа.');if(x-i>loanBalance(l)+1)return serr(`Тело долга только ${money(loanBalance(l))}. Уменьшите сумму.`);
    let p=null; if(early&&schemeOf(l)!=='bullet'){p=earlyPreview(l,x-i,R.early.mode)}
    payLoan(a,x,i,val('p-acc'),val('p-d'),early);setLastTime('p-t');
    if(p&&!p.closed&&R.early.mode==='payment'){if(schemeOf(l)==='diff')l.bodyPart=p.bodyPart;else l.payment=p.payment;save()}
    closeSheet();render();
    if(loanBalance(l)<=0) return toast(`${l.name} погашен полностью и перенесён в архив`);
    toast(!early?`Оплачено. Остаток ${money(loanBalance(l))}`:R.early.mode==='payment'?`Новый платёж ${money(loanNext(l).amount)}. Остаток ${money(loanBalance(l))}`:`Срок сокращён на ${p?.months||0} мес. Остаток ${money(loanBalance(l))}`)},
  payCard:a=>openCardPay(a),
  doPayCard:a=>{const x=num(val('c-a'));if(!x)return serr('Введите сумму.');transfer(val('c-acc'),a,x,'Погашение кредитки',val('c-d'));setLastTime('c-t');closeSheet();render();toast('Кредитка погашена на '+money(x))},
  imode:(a,b)=>{importMode=a;document.querySelectorAll('[data-act="imode"]').forEach(x=>x.setAttribute('aria-pressed',x===b))},
  export:()=>sheet(`<h3>Экспорт CSV</h3><span class="small muted">${S.ops.length} операций. В демо файл скачать нельзя, поэтому показываю текст: скопируйте и вставьте в Excel или Google Таблицы.</span><div class="fld"><textarea id="csvOut" readonly aria-label="CSV">${esc(exportCSV())}</textarea></div><button class="btn" data-act="copyCsv">Скопировать</button>`,'Экспорт'),
  copyCsv:()=>{const t=$('#csvOut');try{navigator.clipboard.writeText(t.value).then(()=>toast('Скопировано'),()=>{t.select();toast('Текст выделен, скопируйте вручную')})}catch(e){t.select()}},
  reset:()=>{S=demo();save();R.rp=defaultRp();R.F=defaultF();render();toast('Демо-данные восстановлены')},
  pin:a=>pinKey(a), pinCancel:()=>{pinSet=false;pinBuf='';$('#lockLayer').innerHTML='';render()}
};
document.addEventListener('click',e=>{
  if(e.target.closest('#fab')) return ACT.fab();
  const b=e.target.closest('[data-act]'); if(!b) return;
  const f=ACT[b.dataset.act]; if(f){ if(b.tagName==='LABEL') return; f(b.dataset.arg,b) }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.hc){S.ui.home[t.dataset.hc]=t.checked;save();return}
  if((t.id==='ft-from'||t.id==='ft-to')&&FT){readSwitches();FT.preset='custom';drawFilter();return}
  if(t.dataset.opcl){const o=S.ops.find(x=>x.id===t.dataset.opcl);o.cleared=t.checked;save();render();return}
  if(t.id==='pinOn'){if(t.checked){pinSet=true;pinBuf='';drawLock()}else{S.pin=null;save();render();toast('PIN выключен')}return}
  if(t.id==='remAcc'){R.rem.acc=t.value;render();return}
  if(t.id==='f-loan'){readAdd();const l=S.loans.find(x=>x.id===t.value),nx=loanNext(l);D.interest=nx.interest;D.amount=nx.amount;D.acc=l.acc;drawAdd();return}
  if(t.id==='f-acc'||t.id==='f-to'){readAdd();D.trate='';D.frate='';drawAdd();return}
  if(t.id==='f-fcur'){readAdd();D.frate='';drawAdd();return}
  if(t.id==='f-date'||t.id==='f-time'){readAdd();drawAdd();return}
  if(R.fx&&t.id===R.fx.accId){R.fx.A=acc(t.value)?.cur;R.fx.r=null;if(t.id==='gm-acc'){const g=S.goals.find(x=>x.id===$('[data-act="doGoalMove"]').dataset.arg.split(':')[0]);if(t.value===g.acc)R.fx.A=R.fx.C}renderFx()}
  if(t.dataset.st){acc(t.dataset.st).start=num(t.value);save();return}
  if(t.id==='remLast'){S.remLast=t.checked;save();render();toast(t.checked?'Буду запоминать последний счёт и валюту':'Запоминание счёта и валюты выключено');return}
  if(t.id==='fxAuto'){S.fxManual=!t.checked;if(t.checked){S.rateManual={};if(FX.last)applyAutoRates(FX.last.rates,FX.last.date)}save();render();toast(t.checked?'Курсы снова обновляются автоматически':'Курсы теперь только вручную');return}
  if(t.id==='fxAdd'&&t.value){S.rates[t.value]=(FX.last&&FX.last.rates[t.value])||1;if(S.fxManual||!FX.last?.rates[t.value]){S.rateManual=S.rateManual||{};S.rateManual[t.value]=true}save();render();toast(`Добавлена валюта ${t.value}. Проверьте курс`);return}
  if(t.dataset.rate){const c=t.dataset.rate;S.rates[c]=num(t.value)||S.rates[c];S.rateManual=S.rateManual||{};S.rateManual[c]=true;save();render();return}
  if(t.id==='d-via'){const b=$('#d-viaBox');if(b)b.hidden=!t.checked;return}
  if(t.id==='s-acc'){updSettleConv(S.debts.find(x=>x.id===$('[data-act="doSettle"]').dataset.arg));return}
  if(t.id==='gm-acc'){const g=S.goals.find(x=>x.id===$('[data-act="doGoalMove"]').dataset.arg.split(':')[0]);$('#gm-hint').textContent=goalHint(g,$('[data-act="doGoalMove"]').dataset.arg.endsWith('in'));return}
  if(t.closest&&t.closest('#loanForm')){$('#l-calc').innerHTML=loanCalcText();return}
  if(t.id==='restore'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const n=restoreJSON(String(r.result));R.page='main';R.tab='dash';render();toast(`Восстановлено: ${n} операций`)}catch(e){toast('Не получилось: '+e.message)}};r.readAsText(t.files[0]);return}
  if(t.id==='imp'&&t.files[0]){const r=new FileReader();r.onload=()=>{const res=importBluecoins(String(r.result));if(res.err)return toast(res.err);R.page='main';R.tab='ops';R.rp=defaultRp();R.F=defaultF();render();toast(`Импортировано ${res.ok} операций${res.skip?`, пропущено ${res.skip}`:''}. Проверьте начальные остатки в Настройках`)};r.readAsText(t.files[0]);return}
});
document.addEventListener('input',e=>{
  const t=e.target;
  // фактический курс: пересчёт в обе стороны
  if(D&&$('#fullLayer').innerHTML){const fA=acc(D.acc);
    if(t.id==='f-fam'||t.id==='f-frate'){const fc=val('f-fcur'),x=fxAmountA(fA.cur,fc,calc(val('f-fam')),num(val('f-frate')));if(x){$('#f-amount').value=x;D.amount=x}return}
    if(t.id==='f-amount'&&$('#f-fam')&&calc(val('f-fam'))&&calc(t.value)){$('#f-frate').value=fxRate(fA.cur,val('f-fcur'),calc(t.value),calc(val('f-fam')))}
    if(t.id==='f-toAmt'&&calc(val('f-amount'))&&num(t.value)){$('#f-trate').value=fxRate(fA.cur,acc(D.to).cur,calc(val('f-amount')),num(t.value));return}
    if(t.id==='f-trate'&&calc(val('f-amount'))){$('#f-toAmt').value=fxAmountC(fA.cur,acc(D.to).cur,calc(val('f-amount')),num(t.value))||'';return}
    if(t.id==='f-amount'&&$('#f-trate')&&!num(val('f-toAmt'))){$('#f-toAmt').placeholder=nf2.format(fxAmountC(fA.cur,acc(D.to).cur,calc(t.value),num(val('f-trate'))))}}
  if(R.fx&&$('#'+R.fx.box)){const c=R.fx;
    if(t.id===c.baseId||t.id===c.p+'-r'){const r=num(val(c.p+'-r'))||c.r||fxDefault(c.A,c.C);c.r=r;const x=fxAmountA(c.A,c.C,num(val(c.baseId)),r);const xi=$('#'+c.p+'-x');if(xi&&c.A!==c.C)xi.value=x||'';if(t.id===c.p+'-r')return}
    if(t.id===c.p+'-x'){const r=fxRate(c.A,c.C,num(t.value),num(val(c.baseId)));if(r){c.r=r;$('#'+c.p+'-r').value=r}return}}
  if(t.classList&&t.classList.contains('bigamt')){const r=$('#calcRes');if(r){const raw=t.value,v=calc(raw),f=acc(D?.acc);r.textContent=/[+\-*/×÷−]/.test(raw.slice(1))&&v?'= '+nf2.format(v):(f&&f.cur!=='KZT'&&v?'≈ '+money(toKZT(v,f)):'')}}
  if(t.id==='q'){R.opQ=t.value;const l=filtered();$('#opsList').innerHTML=grouped(l);$('#opsTot').innerHTML=totalsLine(l);return}
  if(t.closest&&t.closest('#loanForm')){$('#l-calc').innerHTML=loanCalcText();return}
  if(t.id==='s-a'){updSettleConv(S.debts.find(x=>x.id===$('[data-act="doSettle"]').dataset.arg));return}
  if(t.id==='gm-a'){const ar=$('[data-act="doGoalMove"]').dataset.arg;$('#gm-hint').textContent=goalHint(S.goals.find(x=>x.id===ar.split(':')[0]),ar.endsWith('in'));return}
  if(t.id==='p-a'||t.id==='p-i'){earlyText()}
  if(t.dataset.early){const l=S.loans.find(x=>x.id===t.dataset.early),x=num(t.value),out=document.querySelector(`[data-early-out="${l.id}"]`),bal=loanBalance(l);
    if(!x){out.textContent='Введите сумму: посчитаю, на сколько раньше закроете и сколько процентов сэкономите.';return}
    if(x>=bal){out.innerHTML=`Хватит закрыть кредит полностью и сэкономить <b>${money(amortize(bal,l.rate,l.payment).interest)}</b> процентов.`;return}
    const A=amortize(bal,l.rate,l.payment),B=amortize(bal-x,l.rate,l.payment);out.innerHTML=`Закроете на <b>${A.n-B.n} мес.</b> раньше и сэкономите <b class="inc">${money(A.interest-B.interest)}</b> процентов.`;return}
  if((t.dataset.sa!==undefined||t.id==='f-amount')&&D&&D.splits){readAdd();const s=D.splits.reduce((a,p)=>a+(p.amount||0),0),sp=$('#splitSum');if(sp){sp.textContent=`распределено ${nf.format(s)} из ${nf.format(Number(D.amount)||0)}`;sp.className=s&&D.amount&&s!==Number(D.amount)?'exp':'muted'}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();closeDial();$('#drawerLayer').innerHTML=''}});
if(S.ui.home.flow===undefined) S.ui.home.flow=true; if(S.ui.home.cash===undefined){S.ui.home.cash=true;S.ui.home.capital=false}
// запуск — в конце plan.js, когда загружены все экраны
