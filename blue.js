// ================= Оформление в стиле Bluecoins: шапка, вкладки, строки операций, графики, отчёты =================

// ---------- тема ----------
const THEMES=[['black','Чёрная'],['light','Светлая'],['auto','Как в системе']];
const themeGet=()=>{try{return localStorage.getItem('myfin-theme')||'black'}catch(e){return 'black'}};
const lightMq=window.matchMedia('(prefers-color-scheme: light)');
function themeApply(){const t=themeGet();document.documentElement.dataset.skin=t==='light'||(t==='auto'&&lightMq.matches)?'light':'black'}
lightMq.addEventListener&&lightMq.addEventListener('change',themeApply);
themeApply();
const themeCard=()=>card('Внешний вид','',segBtns('theme',THEMES,themeGet()));

// ---------- значки категорий ----------
const CAT_GLYPH=[
  [/мойк/,'local_car_wash'],[/парков/,'local_parking'],[/топлив|бензин|азс|заправ/,'local_gas_station'],[/такси/,'local_taxi'],[/автобус|проезд|метро/,'directions_bus'],[/поезд|ж\/д|электрич/,'train'],[/авиа|самол|билет/,'flight'],[/ремонт|\bто\b|^то$|сервис/,'build'],[/платн.*дорог/,'toll'],[/страхов/,'security'],[/штраф/,'gavel'],[/авто|машин/,'directions_car'],[/транспорт|перевоз/,'directions_bus'],
  [/продукт|магазин|супермаркет/,'shopping_cart'],[/фаст|уличн/,'fastfood'],[/кофе/,'local_cafe'],[/кафе|ресторан|еда|обед|ужин|доставк/,'restaurant'],
  [/аренд|квартир|жиль|ипотек|дом/,'home'],[/коммун|электр|свет/,'bolt'],[/вода/,'water_drop'],[/интернет|wi-?fi/,'wifi'],[/связь|телефон|мобил/,'phone_android'],
  [/спорт|зал|фитнес/,'fitness_center'],[/кино|фильм/,'movie'],[/игр/,'videogame_asset'],[/музык/,'music_note'],[/подписк|youtube|netflix/,'subscriptions'],[/развлеч|досуг/,'star'],
  [/одежд|обув/,'checkroom'],[/лекарств|аптек/,'medication'],[/здоров|врач|медиц|стомат/,'medical_services'],[/красот|салон|космет/,'spa'],[/стриж|парикм|барбер/,'content_cut'],
  [/бытов|хозяй|химия/,'cleaning_services'],[/мебел/,'chair'],[/рожден|праздник/,'cake'],[/подар/,'redeem'],[/благотвор|помощь/,'volunteer_activism'],[/цвет/,'local_florist'],
  [/отель|гостин/,'hotel'],[/отдых|отпуск|путеш/,'beach_access'],[/техник|гаджет|электроник/,'devices'],[/образован|учеб|курс|школ/,'school'],[/книг/,'menu_book'],[/дет|ребен|ребён/,'child_care'],[/животн|корм|питом/,'pets'],[/сигарет|табак/,'smoking_rooms'],
  [/процент|вклад|депозит/,'savings'],[/комисс|банк/,'account_balance'],[/кредит|долг|рассроч/,'credit_card'],[/кэшбэк|кешбэк|бонус/,'currency_exchange'],[/зарплат|аванс|оклад/,'payments'],[/подработ|фриланс/,'handyman'],[/бизнес|работ/,'work'],[/друг|проч|разн|други/,'format_list_bulleted']];
function catGlyph(c){
  for(const s of [subOf(c),mainOf(c)]){const x=s.toLowerCase();if(!x)continue;for(const [re,n] of CAT_GLYPH)if(re.test(x))return mi(n)}
  return `<b>${esc(String(subOf(c)||c||'?').slice(0,1).toUpperCase())}</b>`;
}
const isIncCat=c=>INC_CATS.includes(mainOf(c))&&!EXP_CATS.includes(mainOf(c));

// ---------- шапка и вкладки ----------
const MAIN_TABS=[['dash','Главный','dashboard'],['ops','Транзакции','format_list_bulleted'],['rem','Напоминания','alarm'],['bal','Баланс','account_balance'],['bud','Бюджет','shopping_basket'],['pl','Чистая прибыль','assignment'],['pay','Получатели','bookmarks'],['lab','Ярлыки','tag']];
const tabsBar=(act,items,cur)=>`<div class="tabsbar" role="tablist">${items.map(([k2,n,i])=>`<button role="tab" data-act="${act}" data-arg="${k2}" aria-selected="${cur===k2}">${i&&cur===k2?mi(i):''}<span>${n}</span></button>`).join('')}</div>`;
const roundBtn=(icon,act,arg,label,cls='')=>`<button class="ib rb ${cls}" data-act="${act}" data-arg="${arg}" aria-label="${label}">${mi(icon)}</button>`;
function renderBar(){
  const old=document.querySelector('.tabsbar'),keep=old?old.scrollLeft:0;
  let tabs='';
  if(R.page==='main') tabs=tabsBar('tab',MAIN_TABS,R.tab);
  if(R.page==='debts') tabs=tabsBar('debts',[['loans','Кредиты'],['cards','Кредитки'],['owe','Я должен'],['owed','Мне должны']],R.debts);
  if(R.page==='reports'){
    tabs=tabsBar('rep',[['sum','Итоги'],['trend','Динамика'],['dds','ДДС'],['pl','Прибыль/убыток'],['nw','Капитал']],R.rep);
    if(R.rep!=='nw'&&R.rep!=='trend'){const P=R.rp,first=S.ops.reduce((m,o)=>o.date<m?o.date:m,TODAY_ISO);
      tabs+=`<div class="monthbar pbar"><button class="ib" data-act="repM" data-arg="-1" aria-label="Предыдущий период" ${P.to<first?'disabled':''}>${ic('left')}</button><button class="plbl" data-act="repPick">${mi('calendar_month',18)} ${esc(rangeLabel(P.from,P.to))}</button><button class="ib" data-act="repM" data-arg="1" aria-label="Следующий период" ${P.to>=TODAY_ISO?'disabled':''}>${ic('right')}</button></div>`;}
  }
  if(R.page==='plan') tabs=planTabs();
  const main=R.page==='main',fk=fKey();
  $('#barWrap').innerHTML=`<div class="appbar"><button class="ib mb" data-act="drawer" aria-label="Меню">${mi('menu')}</button><h1${main?' class="vh"':''}>${TITLES[R.page]}</h1>${main?'<span style="flex:1"></span>':''}
    ${main&&R.tab==='ops'?'':roundBtn('search','search','','Поиск')}${fk?roundBtn('edit_note','openFilter','','Фильтр',fCount(fk)?'on':''):''}${R.page!=='settings'?roundBtn('settings','go','settings','Настройки'):''}</div>${tabs}`;
  const bar=document.querySelector('.tabsbar'),sel=bar&&bar.querySelector('[aria-selected="true"]');
  if(sel){bar.scrollLeft=keep;const l=sel.offsetLeft-bar.offsetLeft,r=l+sel.offsetWidth;if(l-40<bar.scrollLeft||r+40>bar.scrollLeft+bar.clientWidth)bar.scrollLeft=l-(bar.clientWidth-sel.offsetWidth)/2}
  document.body.dataset.page=main?'main-'+R.tab:R.page;
  RB=null;
}
const NAV_ICON={main:'dashboard',accounts:'account_balance',budget:'pie_chart',cats:'category',plan:'trending_up',calendar:'calendar_month',debts:'credit_card',goals:'flag',reports:'bar_chart'};
function openDrawer(){
  const item=(act,arg,icon,n,on)=>`<button data-act="${act}" data-arg="${arg}" ${on?'aria-current="page"':''}>${mi(icon)}${n}</button>`;
  $('#drawerLayer').innerHTML=`<div class="scrim" data-act="closeDrawer"></div><aside class="drawer" aria-label="Меню"><div class="dh"><b>Мои финансы</b><span>Доходы, расходы и планы</span></div>
  <div class="dacc"><span class="cic" style="background:var(--primary)">${mi('account_balance_wallet')}</span><div><span>Деньги сейчас</span><strong>${money(cashTotal())}</strong></div></div>
  <nav>${PAGES.map(([p,n])=>item('go',p,NAV_ICON[p],n,R.page===p)).join('')}<hr>${item('xlsx','','download','Экспорт в Excel')}${item('go','settings','settings','Настройки',R.page==='settings')}</nav></aside>`;
}

// ---------- строка операции ----------
// Остаток счёта после каждой операции: считается один раз за перерисовку
let RB=null;
function runBal(){
  if(RB) return RB;
  RB={};const b={};for(const a of S.accounts) b[a.id]=a.start;
  for(const o of [...S.ops].sort((x,y)=>stamp(x).localeCompare(stamp(y)))){
    for(const id of new Set([o.acc,o.to])) if(id in b) b[id]+=effect(o,id);
    RB[o.id]=b[o.acc];
  }
  return RB;
}
function opView(o){
  const a=acc(o.acc),cur=a?.cur||'KZT';
  if(o.type==='income') return {icon:catIcon(o.cat,false,'income'),title:o.note||subOf(o.cat)||o.cat,sub:o.note?subOf(o.cat)||o.cat:mainOf(o.cat),amt:money(o.amount,cur),cls:'inc'};
  if(o.type==='expense'){const ps=parts(o),many=ps.length>1;return {icon:many?roundIcon(mi('receipt_long'),'var(--exp)'):catIcon(o.cat,false,'expense'),title:o.note||(many?'Разделённый чек':subOf(o.cat)||o.cat),sub:many?ps.map(p=>subOf(p.cat)||p.cat).join(', '):o.note?subOf(o.cat)||o.cat:mainOf(o.cat),amt:money(-o.amount,cur),cls:'exp'}}
  if(o.type==='transfer') return {icon:roundIcon(mi('swap_horiz'),'var(--tr)'),title:`${a?.name||''} → ${acc(o.to)?.name||''}`,sub:o.note?`${o.note} (Перевод)`:'(Перевод)',extra:o.fee?'комиссия '+money(o.fee,cur):'',amt:money(o.amount,cur),cls:'pri'};
  if(o.type==='loan'){const l=S.loans.find(x=>x.id===o.loan);return {icon:roundIcon(mi('credit_card'),'var(--loan)'),title:(l?l.name:'Платёж по кредиту')+(o.early?' · досрочно':''),sub:'Кредит',extra:`тело ${k(o.amount-(o.interest||0))} · проценты ${k(o.interest||0)}`,amt:money(-o.amount,cur),cls:'exp'}}
  if(o.type==='loanIn') return {icon:roundIcon(mi('credit_card'),'var(--loan)'),title:'Получен кредит',sub:o.note||'Кредит',amt:money(o.amount,cur),cls:'inc'};
  const d=S.debts.find(x=>x.id===o.debt),out=o.kind==='out';
  return {icon:roundIcon(mi('handshake'),out?'var(--exp)':'var(--inc)'),title:(o.note||'Долг')+': '+(d?.person||''),sub:'Долг',extra:o.debtAmount&&d&&d.cur!==cur?money(o.debtAmount,d.cur):'',amt:money(out?-o.amount:o.amount,cur),cls:out?'exp':'inc'};
}
const opConv=o=>{const a=acc(o.acc),cur=a?.cur||'KZT',to=acc(o.to);
  return o.fcur?`${money(o.famount,o.fcur)} · курс ${nf2.format(o.frate)}`:o.type==='transfer'&&o.toAmount&&to&&to.cur!==cur?`→ ${money(o.toAmount,to.cur)} · курс ${nf2.format(o.rate||fxRate(cur,to.cur,o.amount,o.toAmount))}`:cur!=='KZT'?`≈ ${money(toKZT(o.amount,a))}`:''};
function txRow(o){
  const a=acc(o.acc),v=opView(o),bal=runBal()[o.id],conv=opConv(o);
  const tags=(o.labels||[]).map(l=>`<i class="lab">#${esc(l)}</i>`).join('')+(o.cleared?'<i class="chk" title="Сверено">✓</i>':'');
  const line3=[v.extra,o.memo?String(o.memo).split('\n')[0]:''].filter(Boolean).join(' · ');
  return `<button class="tx op" data-act="op" data-arg="${o.id}">${v.icon}<div class="t"><div class="l1"><b>${esc(v.title)}${tags}</b><span class="am ${v.cls}">${v.amt}</span></div>
    <div class="l2"><span>${esc(v.sub)}</span><span class="ba">${esc(a?.name||'')}${bal===undefined?'':` <b>${money(bal,a?.cur)}</b>`}</span></div>${line3||conv?`<div class="l3"><i>${esc(line3)}</i><span>${conv}</span></div>`:''}</div></button>`;
}
const WD=['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];
function openOp(id){
  const o=S.ops.find(x=>x.id===id); if(!o) return; const ps=parts(o),v=opView(o),a=acc(o.acc),conv=opConv(o);
  const kind={expense:'Расход',income:'Доход',transfer:'Перевод',loan:'Платёж по кредиту',loanIn:'Получен кредит',debt:'Долг'}[o.type];
  const line=(icon,small,big)=>`<div class="odr">${icon}<div><small>${small}</small><span>${big}</span></div></div>`;
  const ei=o.type==='expense'||o.type==='income',locked=o.type==='debt'||o.type==='loanIn';
  sheet(`<div class="odh">${kind}</div><div><div class="odt">${esc(v.title)}</div><div class="odd">${mi('calendar_month',18)} ${pdate(o.date).getDate()} ${MONTHS_G[pdate(o.date).getMonth()]} ${o.date.slice(0,4)}${o.time?' '+o.time:''}</div>
    <div class="oda ${v.cls}">${v.amt}</div>${conv?`<span class="small muted">${conv}</span>`:''}</div>
    ${ei&&ps.length<2?line(mi('format_list_bulleted'),esc(mainOf(o.cat)),esc(subOf(o.cat)||o.cat)):''}
    ${ps.length>1?`<div class="note" style="display:flex;flex-direction:column;gap:4px">${ps.map(p=>`<div class="row"><span>${esc(p.cat)}</span><b>${money(p.amount,a?.cur)}</b></div>`).join('')}</div>`:''}
    ${line(mi('account_balance_wallet'),o.type==='transfer'?'Откуда → куда':'Счёт',esc(a?.name||'')+(o.to?' → '+esc(acc(o.to)?.name||''):''))}
    ${(o.labels||[]).length?line(mi('tag'),'Ярлыки',esc(o.labels.map(l=>'#'+l).join(' '))):''}
    ${v.extra?`<span class="small muted">${esc(v.extra)}</span>`:''}${o.memo?`<div class="odm">${esc(o.memo)}</div>`:''}<hr class="odl">
    <button class="odb" data-act="blSimilar" data-arg="${o.id}">${mi('search')}Показать похожие транзакции</button>
    ${locked?'':`<button class="odb" data-act="opRepeat" data-arg="${o.id}">${mi('content_copy')}Создать копию</button>`}
    ${ei?`<button class="odb" data-act="tplFrom" data-arg="${o.id}">${mi('star')}Сохранить как шаблон</button>`:''}
    <label class="row"><span>Сверено с банком</span><input type="checkbox" class="switch" data-opcl="${o.id}" ${o.cleared?'checked':''}></label>
    ${locked?'<span class="small muted">Эта операция создана из раздела «Кредиты и долги», изменить её можно там.</span>':''}
    <div class="odf"><div id="delWrap"><button class="btn danger" data-act="del1" data-arg="${o.id}">Удалить</button></div>${locked?'':`<button class="odedit" data-act="opEdit" data-arg="${o.id}">Редактировать ${mi('edit',22)}</button>`}</div>`,'Операция');
}

// ---------- выбор категории и счёта ----------
function catListHtml(main,q){
  const t=D.type==='income'?'income':'expense',all=t==='income'?INC_CATS:EXP_CATS,s=(q||'').toLowerCase();
  const tile=c=>`<button data-act="setCat2" data-arg="${esc(c)}" aria-pressed="${D.cat===c}"><span class="cw">${catIcon(c,false,t)}${D.cat===c?`<i>${mi('check_circle')}</i>`:''}</span><span>${esc(subOf(c)||c)}</span></button>`;
  const plus=m=>`<button data-act="subNew" data-arg="${esc(m)}"><span class="cic plus">${mi('add')}</span><span>Добавить</span></button>`;
  const group=(n,items)=>items?`<h4>${esc(n)}</h4><div class="cgrid">${items}</div>`:'';
  if(main) return group(main,tile(main)+subsOf(main).map(x=>tile(ckey(main,x))).join('')+plus(main));
  if(s){const h=all.map(m=>{const keys=[m,...subsOf(m).map(x=>ckey(m,x))];return group(m,(m.toLowerCase().includes(s)?keys:keys.filter(c=>subOf(c).toLowerCase().includes(s))).map(tile).join(''))}).join('');
    return h||`<div class="empty">Ничего не нашлось</div>`}
  const cnt={},since=iso(new Date(TODAY.getTime()-120*864e5));
  for(const o of S.ops) if(o.type===t&&o.date>=since) for(const p of parts(o)) cnt[p.cat]=(cnt[p.cat]||0)+1;
  const opts=catOptions(t),top=Object.keys(cnt).filter(c=>opts.includes(c)).sort((x,y)=>cnt[y]-cnt[x]).slice(0,6),solo=all.filter(m=>!subsOf(m).length);
  return group('Частые',top.map(tile).join(''))+all.filter(m=>subsOf(m).length).map(m=>group(m,tile(m)+subsOf(m).map(x=>tile(ckey(m,x))).join('')+plus(m))).join('')+group(solo.length===all.length?'Все категории':'Без подкатегорий',solo.map(tile).join(''));
}
function openCatList(main){
  R.clMain=main||null;const t=D.type==='income'?'income':'expense';
  sheet(`<div class="spill">${mi('search')}<input id="cl-q" placeholder="Поиск" aria-label="Поиск категории" autocomplete="off"><button data-act="catNew" data-arg="${t}">Новая</button></div>${main?`<button class="tbtn" style="padding:0;align-self:flex-start" data-act="clBack">‹ Все категории</button>`:''}
    <div id="clList">${catListHtml(main,'')}</div>`,'Выбор категории');
}
function openAccList(f){
  const t=D.type,list=f==='to'?liveAccs(a=>a.id!==D.acc):t==='income'?accsFor('income'):t==='expense'?accsFor('expense'):liveAccs(a=>t==='loan'?a.kind!=='credit'&&a.kind!=='deposit':true);
  const G=[['card','Банк'],['cash','Наличные деньги'],['deposit','Депозит'],['credit','Кредитные карты']];
  sheet(`<div class="row"><h3>${f==='to'||t==='income'?'На какой счёт':'С какого счёта'}</h3><button class="pillb" data-act="addAcc">Новый</button></div><div class="alst">${G.map(([kd,n])=>{const L=list.filter(a=>a.kind===kd);return L.length?`<h4>${n}</h4>`+L.map(a=>{const b=accBalance(a);return `<button data-act="setAcc2" data-arg="${f}|${a.id}"><div><b>${esc(a.name)}</b><span class="${b<0?'exp':'inc'}">${money(b,a.cur)}</span></div>${D[f]===a.id?mi('check_circle'):''}</button>`}).join(''):''}).join('')||'<div class="empty">Счетов нет</div>'}</div>`,'Выбор счёта');
}

// ---------- календарь ----------
const kc=n=>{const a=Math.abs(n);return a>=1e6?nf2.format(Math.round(a/1e4)/100)+'M':a>=1000?String(Math.round(a/100)/10).replace('.',',')+'k':nf.format(Math.round(a))};
function calGrid(act,F){
  const [y,mo]=R.calM.split('-').map(Number),dim=new Date(y,mo,0).getDate(),shift=(new Date(y,mo-1,1).getDay()+6)%7,by={};
  const at=d=>by[d]=by[d]||{i:0,o:0,t:0,p:0};
  for(const o of opsNow()){if(ym(o.date)!==R.calM)continue;const x=at(+o.date.slice(8)),v=toKZT(o.amount,acc(o.acc)),f=flowSign(o);if(f>0)x.i+=v;else if(f<0)x.o+=v;else x.t+=v}
  if(R.calM>=curM&&!OPF&&(!F||F.showPlan)){const tmr=iso(new Date(TODAY.getTime()+864e5)),eom=R.calM+'-'+pad(dim);
    for(const r of S.recurring) for(const x of recOcc(r,tmr,eom)) if(ym(x.date)===R.calM&&!recPaid(r,x.due)) at(+x.date.slice(8)).p+=x.amount;
    for(const l of activeLoans()){const x=loanNext(l);if(x.date&&x.date>TODAY_ISO&&ym(x.date)===R.calM)at(+x.date.slice(8)).p+=x.amount}}
  const prevDim=new Date(y,mo-1,0).getDate();
  let cells=['пн','вт','ср','чт','пт','сб','вс'].map(d=>`<div class="h">${d}</div>`).join('');
  for(let i=shift;i>0;i--) cells+=`<div class="x">${prevDim-i+1}</div>`;
  for(let d=1;d<=dim;d++){const ds=R.calM+'-'+pad(d),x=by[d]||{};
    cells+=`<button data-act="${act}" data-arg="${ds}" aria-pressed="${act==='calDay'&&R.calDay===ds}" class="${ds===TODAY_ISO?'today':''}"><b>${d}</b>${x.i?`<span class="inc">+${kc(x.i)}</span>`:''}${x.o?`<span class="exp">-${kc(x.o)}</span>`:''}${x.t?`<span class="pri">${kc(x.t)}</span>`:''}${x.p?`<span class="muted">план ${kc(x.p)}</span>`:''}</button>`}
  for(let i=1;i<=(7-(shift+dim)%7)%7;i++) cells+=`<div class="x">${i}</div>`;
  return `<div class="calh"><button class="ib" data-act="calM" data-arg="-1" aria-label="Предыдущий месяц">${mi('chevron_left')}</button><span>${mName(R.calM)}</span><button class="ib" data-act="calM" data-arg="1" aria-label="Следующий месяц">${mi('chevron_right')}</button></div><div class="cal">${cells}</div>`;
}
function calendarPage(){
  const s=summary(R.calM),dayOps=opsNow().filter(o=>o.date===R.calDay).sort(byStampDesc),after=addDays(R.calDay,1);
  return `${fNote('cal')}<section class="card">${calGrid('calDay',FS('cal'))}</section>
  <div class="tot2"><div><span>ДОХОД</span><b class="inc">${money(s.income)}</b></div><div><span>РАСХОД</span><b class="exp">${money(s.expense+s.loanPay)}</b></div></div>
  <section class="card"><div class="list"><div class="dayh"><span>${dayLabel(R.calDay)}</span><span>остаток ${money(cashTotal(after))}</span></div>${dayOps.map(txRow).join('')||'<div class="empty">В этот день операций нет</div>'}</div></section>`;
}

// ---------- графики главного экрана ----------
const PIE_COL=['#E53364','#5A80EA','#02A36C','#FF8F4F','#D81B8C','#7B2CBF','#4B3FA7','#2CA6C9','#00897B','#4A90F5','#5CB85C','#E6B800','#8D6E63'];
const dcard=(title,rep,body,fk)=>`<section class="card dc"><div class="card-h"><h2>${title}</h2><span class="dcb">${rep?roundBtn('arrow_drop_down',rep[0],rep[1],'Открыть отчёт: '+title,'nb'):''}${fk?roundBtn('edit_note','openFilter','c:'+fk,'Фильтр: '+title,'nb'+(fCount('c:'+fk)?' on':'')):''}</span></div>${body}</section>`;
const niceMax=m=>{const p=10**Math.floor(Math.log10(m||1));return [1,1.5,2,3,4,5,8,10].map(x=>x*p).find(x=>x>=m)||m};
const tick=v=>Math.abs(v)>=1e6?nf2.format(v/1e6)+'М':nf.format(v);
function barsSvg(labels,A,B){
  const W=340,H=130,l=52,t=6,b=18,mx=niceMax(Math.max(1,...A,...B)),y=v=>t+(H-t-b)*(1-Math.max(0,v)/mx),gw=(W-l-6)/labels.length,w=Math.min(44,gw*.42);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Расход и доход по месяцам">${[0,1,2,3,4].map(i=>{const v=mx*i/4;return `<line x1="${l}" x2="${W-4}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${l-6}" y="${y(v)+4}" text-anchor="end">${tick(v)}</text>`}).join('')}
    ${labels.map((n,i)=>{const c=l+gw*(i+.5),bar=(v,x,col)=>`<rect x="${x}" y="${y(v)}" width="${w}" height="${Math.max(0,H-b-y(v))}" rx="4" fill="${col}"/>`;return bar(A[i],c-w-1,'var(--exp)')+bar(B[i],c+1,'var(--inc)')+`<text x="${c}" y="${H-4}" text-anchor="middle">${n}</text>`}).join('')}</svg>`;
}
function lineSvg(vals,labels,col,fill){
  const W=340,H=140,l=62,t=8,b=20,hi=Math.max(0,...vals),lo=Math.min(0,...vals),step=niceMax(Math.max(1,hi-lo)/4),mn=Math.floor(lo/step)*step,mx=Math.max(mn+step,Math.ceil(hi/step)*step),ticks=[];for(let v=mn;v<=mx+step/2;v+=step)ticks.push(v);
  const x=i=>l+8+(W-l-26)*(vals.length<2?.5:i/(vals.length-1)),y=v=>t+(H-t-b)*(1-(v-mn)/(mx-mn)),d=vals.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join(' '),st=Math.ceil(labels.length/6);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="График">${ticks.map(v=>{return `<line x1="${l}" x2="${W-4}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/><text x="${l-6}" y="${y(v)+4}" text-anchor="end">${tick(v)}</text>`}).join('')}
    ${fill?`<path d="${d} L${x(vals.length-1)} ${y(mn)} L${x(0)} ${y(mn)} Z" fill="${col}" opacity=".28"/>`:''}<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/>
    ${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="var(--fg)" stroke="${col}" stroke-width="1.4"/>`).join('')}${labels.map((n,i)=>i%st?'':`<text x="${x(i)}" y="${H-4}" text-anchor="middle">${n}</text>`).join('')}</svg>`;
}
const mTable=(cols,rows)=>`<table class="mt"><tr><th>Тип</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map(([n,col,...v])=>`<tr><td><i style="background:${col}"></i>${n}</td>${v.map(x=>`<td class="${x>0?'inc':x<0?'exp':''}">${money(x)}</td>`).join('')}</tr>`).join('')}</table>`;
const outOf=s=>s.expense+s.loanPay;
const last3=()=>[mAddM(curM,-2),prevM(curM),curM];
const mLow=m=>mShort(m).toLowerCase()+'.';
const cardW=(key,fn)=>{const F=FS('c:'+key);return noCur(withF(F,fn),F)};
function dailyCard(){
  const F=FS('c:daily');
  const days=[...Array(7)].map((_,i)=>addDays(TODAY_ISO,i-6)),out={},inn={},from=addDays(TODAY_ISO,-29);
  for(const o of opsNow()){if(o.date<from||o.date>TODAY_ISO)continue;const v=toKZT(o.amount,acc(o.acc));if(o.type==='expense'||o.type==='loan')out[o.date]=(out[o.date]||0)+v;if(o.type==='income')inn[o.date]=(inn[o.date]||0)+v}
  const avg=(o,n)=>{const f=addDays(TODAY_ISO,1-n);return Object.keys(o).filter(d=>d>=f).reduce((s,d)=>s+o[d],0)/n},vals=days.map(d=>out[d]||0),iv=days.map(d=>F.income?inn[d]||0:0),mx=Math.max(1,...vals,...iv),br=(v,c)=>v?`<div><span>${kc(v)} ₸</span><i class="${c}" style="height:${Math.max(3,v/mx*72)}px"></i></div>`:'';
  return dcard('Ежедневный отчёт',['tab','ops'],`<div class="dbars">${days.map((d,i)=>`<div><div class="dbp">${br(vals[i],'')}${br(iv[i],'in')}</div><b>${WD[pdate(d).getDay()].toLowerCase()}</b></div>`).join('')}</div>
    <table class="mt"><tr><th></th><th>Расход</th><th>Доход</th></tr>${[7,30].map(n=>`<tr><td>За ${n} дней в среднем</td><td class="exp">${money(0-avg(out,n))}</td><td class="inc">${money(avg(inn,n))}</td></tr>`).join('')}</table>`,'daily');
}
function pieCard(m){
  const L=Object.entries(m.exp).filter(x=>x[1]>0);if(m.loanPay>0)L.push(['Кредиты',m.loanPay]);L.sort((a,b)=>b[1]-a[1]);
  const tot=L.reduce((s,x)=>s+x[1],0),pt=a=>[60+58*Math.sin(a),60-58*Math.cos(a)];let a0=0;
  const sl=L.map(([n,v],i)=>{const a1=a0+v/tot*Math.PI*2,[x0,y0]=pt(a0),[x1,y1]=pt(a1),md=(a0+a1)/2,sh=v/tot,col=PIE_COL[i%PIE_COL.length];
    const p=L.length===1?`<circle cx="60" cy="60" r="58" fill="${col}"/>`:`<path d="M60 60L${x0.toFixed(2)} ${y0.toFixed(2)}A58 58 0 ${a1-a0>Math.PI?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${col}"/>`;a0=a1;
    return [p,sh>=.05?`<text x="${60+38*Math.sin(md)}" y="${63-38*Math.cos(md)}" text-anchor="middle">${Math.round(sh*100)}%</text>`:'']});
  return dcard('Отчёт по бюджету',['tab','bud'],`${L.length?`<div class="pie"><svg viewBox="0 0 120 120" role="img" aria-label="Расходы по категориям">${sl.map(x=>x[0]).join('')}${sl.map(x=>x[1]).join('')}</svg><div>${L.slice(0,6).map(([n],i)=>`<span><i style="background:${PIE_COL[i]}"></i>${esc(n)}</span>`).join('')}</div></div>`:'<div class="empty">В этом месяце расходов ещё нет</div>'}
    <div class="tot2"><div><span>ДОХОД</span><b class="inc">${money(m.income)}</b></div><div><span>РАСХОД</span><b class="exp">${money(outOf(m))}</b></div></div>`,'pie');
}
function profitCard(){
  const ms=last3(),s=ms.map(x=>summary(x)),two=s.slice(1);
  return dcard('Чистая прибыль',['tab','pl'],barsSvg(ms.map(mLow),s.map(outOf),s.map(x=>x.income))+mTable(ms.slice(1).map(mLow),[['Доход','var(--inc)',...two.map(x=>x.income)],['Расход','var(--exp)',...two.map(x=>-outOf(x))],['Чистая прибыль','var(--primary)',...two.map(x=>x.income-outOf(x))]]),'profit');
}
function capitalCard(){
  const ms=[];let m=firstOpMonth();if(m<mAddM(curM,-11))m=mAddM(curM,-11);while(m<=curM){ms.push(m);m=nextM(m)}
  const w=ms.map(x=>netWorth(x===curM?undefined:nextM(x)+'-01')),two=[netWorth(curM+'-01'),netWorth()];
  return dcard('Чистый капитал',['goRep','nw'],lineSvg(w.map(x=>x.net),ms.map(mLow),'var(--primary)')+mTable([mLow(prevM(curM)),mLow(curM)],[['Активы','var(--inc)',...two.map(x=>x.assets)],['Пассивы','var(--exp)',...two.map(x=>-x.liab)],['Чистый капитал','var(--primary)',...two.map(x=>x.net)]]));
}
function favCard(){
  const F=FS('c:fav'),L=liveAccs(a=>!F.accs.length||F.accs.includes(a.id));if(!L.length)return '';
  return dcard('Избранный счёт',null,`<div class="fav">${L.map(a=>{const b=accBalance(a);return `<button data-act="accMenu" data-arg="${a.id}"><span>${esc(a.name)}</span><b class="${b<0?'exp':b>0?'inc':''}">${money(b,a.cur)}</b></button>`}).join('')}</div>
    <div class="favt"><b class="inc">Итого: ${money(L.reduce((s,a)=>s+toKZT(accBalance(a),a),0))}</b><span>Остаток на сегодня: ${fmtDate(TODAY_ISO)} ${TODAY.getFullYear()} г.</span></div><button class="outp" data-act="tab" data-arg="bal">Баланс</button>`,'fav');
}
function cashflowCard(){
  const ms=last3(),s=ms.map(x=>summary(x)),two=s.slice(1);
  return dcard('Движение денег',['goRep','dds'],barsSvg(ms.map(mLow),s.map(x=>x.cashOut),s.map(x=>x.cashIn))+`<div class="lgd"><span><i style="background:var(--exp)"></i>Расход</span><span><i style="background:var(--inc)"></i>Приход</span></div>`+mTable(ms.slice(1).map(mLow),[['Приход','var(--inc)',...two.map(x=>x.cashIn)],['Расход','var(--exp)',...two.map(x=>-x.cashOut)],['Движение денег','var(--primary)',...two.map(x=>x.net)]]),'cashflow');
}
function accLineCard(){
  const from=addDays(TODAY_ISO,-29),cnt={};for(const o of S.ops)if(o.date>=from&&o.date<=TODAY_ISO)cnt[o.acc]=(cnt[o.acc]||0)+1;
  const pick=acc(FS('c:accline').accs[0]),a=pick||liveAccs().sort((x,y)=>(cnt[y.id]||0)-(cnt[x.id]||0))[0];if(!a||!pick&&!cnt[a.id])return '';
  const days=[...Array(30)].map((_,i)=>addDays(from,i)),v=days.map(d=>accBalance(a,addDays(d,1)));
  return dcard(esc(a.name),['accMenu',a.id],lineSvg(v,days.map(d=>d.slice(8)+'.'+d.slice(5,7)),'var(--inc)',true)+`<div class="lastb">Последний баланс <b class="${v[29]<0?'exp':'inc'}">${money(v[29],a.cur)}</b></div>`,'accline');
}

// ---------- вкладки-отчёты ----------
const grpHead=(key,n,badge,cells)=>`<button class="gh" data-act="blTog" data-arg="${esc(key)}" aria-expanded="${!R.shut[key]}">${mi('expand_circle_down')}<b>${esc(n)}</b>${badge!==''?`<em>${badge}</em>`:''}${cells}</button>`;
R.shut={};
// цвет — стало лучше или хуже, направление — выросла или уменьшилась сама сумма
const arrow=(x,y)=>{const d=y-x,up=x<=0&&y<=0?d<0:d>0;return Math.abs(d)<.5?'<i class="pri">–</i>':`<i class="${d>0?'inc':'exp'}">${up?'▲':'▼'}</i>`};
const two2=(x,y)=>`<span class="v2"><span class="${x>0?'inc':x<0?'exp':''}">${money(x)}</span><span class="${y>0?'inc':y<0?'exp':''}">${money(y)}${arrow(x,y)}</span></span>`;
const pnav=()=>`<div class="pnav"><button data-act="repM" data-arg="-1" aria-label="Предыдущий период">${mi('chevron_left')}</button><button data-act="repPick" aria-label="Выбрать период">${mi('menu')}</button><button data-act="repM" data-arg="1" aria-label="Следующий период">${mi('chevron_right')}</button></div>`;
const perLine=()=>`<div class="perl">${rangeText(R.rp.from,R.rp.to)}</div>`;
const rangeText=(f,t)=>{const s=d=>{const x=pdate(d);return `${x.getDate()} ${MONTHS_G[x.getMonth()]} ${x.getFullYear()} г.`};return f===t?s(f):s(f)+' – '+s(t)};
// с какой датой сравнивать баланс: значение — первый день ПОСЛЕ нужной даты
const BAL_CMP={week:['Конец предыдущей недели',()=>iso(new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()-(TODAY.getDay()+6)%7))],prev:['Конец прошлого месяца',()=>curM+'-01'],
  mago:['В то же время в прошлом месяце',()=>addDays(yoyBack(1),1)],quarter:['Конец прошлого квартала',()=>{const m=TODAY.getMonth();return iso(new Date(TODAY.getFullYear(),m-m%3,1))}],
  year:['Конец прошлого года',()=>curM.slice(0,4)+'-01-01'],yago:['В то же время в прошлом году',()=>addDays(yoyBack(12),1)],custom:['Пользовательская дата',F=>addDays(F.from||addDays(curM+'-01',-1),1)]};
const yoyBack=n=>{const y=TODAY.getFullYear(),m=TODAY.getMonth()-n;return iso(new Date(y,m,Math.min(TODAY.getDate(),new Date(y,m+1,0).getDate())))};
function balPage(){
  // остатки по фильтру «Сверено / Не сверено» считаются только по таким операциям
  const F=FS('bal'),keep=S.ops;
  try{if(F.status!=='all')S.ops=keep.filter(o=>matchF(o,{...F_COND,status:F.status}));return noCur(balBody(F),F)}finally{S.ops=keep}
}
function balBody(F){
  const b0=BAL_CMP[F.preset][1](F),d0=addDays(b0,-1),T=F.nowOnly?(x,y)=>`<span class="v2"><span></span><span class="${y>0?'inc':y<0?'exp':''}">${money(y)}</span></span>`:two2;
  const ok=id=>!F.accs.length||F.accs.includes(id),nz=i=>F.nowOnly?i.y:i.x||i.y;
  const item=(n,x,y,act,arg)=>({n,x,y,act,arg}),accs=kd=>S.accounts.filter(a=>a.kind===kd&&ok(a.id)&&(F.hidden||!a.archived)).map(a=>item(a.name,toKZT(accBalance(a,b0),a),toKZT(accBalance(a),a),'accMenu',a.id)).filter(i=>nz(i)||!F.noZero&&!acc(i.arg).archived);
  const debts=(dir,sg)=>S.debts.filter(d=>d.dir===dir&&!d.archived&&ok('d:'+d.id)).map(d=>item(d.person,sg*debtBalance(d,b0)*rate(d.cur),sg*debtBalance(d)*rate(d.cur),'goDebts',dir)).filter(nz);
  const A=[['Банк',accs('card')],['Депозит',accs('deposit')],['Наличные деньги',accs('cash')],['Мне должны',debts('owed',1)]],
    P=[['Кредитные карты',accs('credit')],['Кредиты',S.loans.filter(l=>!l.archived&&ok('l:'+l.id)).map(l=>item(l.name,-loanBalance(l,b0),-loanBalance(l),'goDebts','loans')).filter(nz)],['Я должен',debts('owe',-1)]];
  const sum=(L,f)=>L.reduce((s,i)=>s+i[f],0),all=(G,f)=>G.reduce((s,g)=>s+sum(g[1],f),0);
  const sec=(t,G)=>{const X=all(G,'x'),Y=all(G,'y');if(!G.some(g=>g[1].length))return '';
    return `<div class="sech"><b>${t}</b>${T(X,Y)}</div>`+G.filter(g=>g[1].length).map(([n,L])=>{const x=sum(L,'x'),y=sum(L,'y'),pc=v=>Y?Math.round(v/Y*100):0,key='bal|'+n;
      return grpHead(key,n,pc(y)>0?pc(y)+'%':'',T(x,y))+(R.shut[key]?'':`<div class="gcard">${L.map(i=>`<button class="gr col" data-act="${i.act}" data-arg="${esc(i.arg)}"><span class="gn">${esc(i.n)}${pc(i.y)>1?`<em>${pc(i.y)}%</em>`:''}</span>${T(i.x,i.y)}</button>`).join('')}</div>`)}).join('')};
  const X=all(A,'x')+all(P,'x'),Y=all(A,'y')+all(P,'y');
  return `<div class="rtop"><button class="ib pri" data-act="goRep" data-arg="nw" aria-label="График капитала">${mi('trending_up')}</button><button class="outp" data-act="openFilter" data-arg="range">${mi('calendar_month')}${BAL_CMP[F.preset][0]}</button></div>${fNote('bal')}
    <div class="cols2"><span>${F.nowOnly?'':rangeText(d0,d0)}</span><span>${rangeText(TODAY_ISO,TODAY_ISO)}</span></div>${sec('АКТИВЫ',A)}${sec('ПАССИВЫ',P)}<div class="sech"><b>${F.accs.length||F.status!=='all'||!F.hidden?'ИТОГО ПО ФИЛЬТРУ':'ЧИСТЫЙ КАПИТАЛ'}</b>${T(X,Y)}</div>
    ${S.accounts.length?'':'<div class="empty">Добавьте первый счёт: меню → Счета</div>'}`;
}
// расходы/доходы, сгруппированные по главным категориям; s и p — итоги периода и периода сравнения
function catGroups(type,s,p,opt={}){
  const alpha=(a,b)=>String(a).localeCompare(String(b),'ru'),az=opt.bySum===false,ex=opt.extra||[];
  const inc=type==='income',by=inc?s.inc:s.exp,sub=inc?s.incSub:s.expSub,pb=p?(inc?p.inc:p.exp):{},ps=p?(inc?p.incSub:p.expSub):{},keys=[...new Set([...Object.keys(by),...Object.keys(pb),...ex.map(mainOf)])].sort((a,b)=>az?alpha(a,b):(by[b]||0)-(by[a]||0));
  const G=[],solo=[];
  for(const m of keys){
    const subs=[...new Set([...Object.keys(sub),...Object.keys(ps),...ex.filter(subOf)])].filter(x=>mainOf(x)===m).sort((a,b)=>az?alpha(a,b):(sub[b]||0)-(sub[a]||0)),it=subs.map(c=>({c,n:subOf(c),v:sub[c]||0,p:ps[c]||0}));
    const rest={c:m,n:subs.length?'Без подкатегории':m,v:(by[m]||0)-it.reduce((q,i)=>q+i.v,0),p:(pb[m]||0)-it.reduce((q,i)=>q+i.p,0)};
    if(!subs.length){solo.push(rest);continue} if(rest.v>.5||rest.p>.5)it.push(rest);
    G.push({n:m,v:by[m]||0,p:pb[m]||0,items:it});
  }
  if(!inc&&(s.loanPay||p?.loanPay)) solo.push({c:'Кредиты',n:'Платежи по кредитам',v:s.loanPay,p:p?.loanPay||0});
  solo.sort((a,b)=>az?alpha(a.n,b.n):b.v-a.v);
  if(solo.length) G.push({n:G.length?'Остальные категории':inc?'Все доходы':'Все расходы',v:solo.reduce((q,i)=>q+i.v,0),p:solo.reduce((q,i)=>q+i.p,0),items:solo});
  if(opt.noZero) return G.map(g=>({...g,items:g.items.filter(i=>Math.abs(i.v)>=.5)})).filter(g=>g.items.length);
  return G;
}
function budPage(){
  // лимиты заданы на все траты категории, поэтому при отборе по счёту, ярлыку или статусу их не показываем
  const F=FS('bud'),s=withF(F,()=>summary(R.rp.from,R.rp.to)),mon=F.accs.length||F.labels.length||F.noLabel||F.hasLabel||F.status!=='all'?0:wholeMonths(R.rp.from,R.rp.to);
  const extra=mon?Object.keys(S.budgets).filter(c=>!F.cats.length||catIn(c,F)):[];
  const sec=(t,type,tot)=>{const G=catGroups(type,s,null,{...F,extra:type==='expense'?extra:[]}),cl=type==='income'?'inc':'exp';if(!G.length)return '';
    return `<div class="sech one"><b>${t}</b><strong class="${cl}">${money(tot)}</strong></div>`+G.map(g=>{const key='bud|'+type+g.n;return grpHead(key,g.n,'',`<strong class="${cl}">${money(g.v)}</strong>`)+(R.shut[key]?'':`<div class="gcard">${g.items.map(i=>{const lim=type==='expense'&&mon&&S.budgets[i.c]?S.budgets[i.c]*mon:0,r=lim?i.v/lim:0;
      return `<button class="gr" data-act="blCat" data-arg="${esc(type+'|'+i.c)}">${catIcon(i.c,true,type)}<span class="gn">${esc(i.n)}${lim?`<small>лимит ${money(lim)}</small><span class="bar"><i class="${r>=1?'exp':r>=.8?'warn':''}" style="width:${Math.min(100,r*100)}%"></i></span>`:''}</span><strong class="${i.v?cl:''}">${money(i.v)}</strong></button>`}).join('')}</div>`)}).join('')};
  return `<div class="rtop"><button class="ib pri" data-act="goRep" data-arg="trend" aria-label="Динамика">${mi('trending_up')}</button><button class="outp" data-act="go" data-arg="budget">${mi('category')}Настроить бюджет</button></div>${fNote('bud')}${perLine()}
    ${noCur(F.expFirst?sec('РАСХОД','expense',outOf(s))+sec('ДОХОД','income',s.income):sec('ДОХОД','income',s.income)+sec('РАСХОД','expense',outOf(s)),F)}${s.income||outOf(s)?'':'<div class="empty">За этот период операций нет</div>'}${pnav()}`;
}
function plPage(){
  const P=R.rp,[pf,pt]=P.cmp==='yoy'?yoyRange(P.from,P.to):shiftRange(P.from,P.to,-1),F=FS('pl'),s=withF(F,()=>summary(P.from,P.to)),p=F.nowOnly?undefined:withF(F,()=>summary(pf,pt)),T=F.nowOnly?(x,y)=>`<span class="v2"><span></span><span class="${y>0?'inc':y<0?'exp':''}">${money(y)}</span></span>`:two2,sh=(f,t)=>`${f.slice(8)}.${f.slice(5,7)}.${f.slice(2,4)} –<br>${t.slice(8)}.${t.slice(5,7)}.${t.slice(2,4)}`;
  const sec=(t,type,x,y)=>{const G=catGroups(type,s,p,F),sg=type==='income'?1:-1,pc=v=>y?Math.round(v/y*100)+'%':'';if(!G.length)return '';
    return `<div class="sech"><b>${t}</b>${T(sg*x,sg*y)}</div>`+G.map(g=>{const key='pl|'+type+g.n;return grpHead(key,g.n,g.v?pc(g.v):'',T(sg*g.p,sg*g.v))+(R.shut[key]?'':`<div class="gcard">${g.items.map(i=>`<button class="gr col" data-act="blCat" data-arg="${esc(type+'|'+i.c)}"><span class="gn">${catIcon(i.c,true,type)}${esc(i.n)}${i.v?`<em>${pc(i.v)}</em>`:''}</span>${T(sg*i.p,sg*i.v)}</button>`).join('')}</div>`)}).join('')};
  const nx=p?p.income-outOf(p):0,ny=s.income-outOf(s);
  const E=sec('РАСХОД','expense',p?outOf(p):0,outOf(s)),I=sec('ДОХОД','income',p?p.income:0,s.income);
  return `<div class="rtop"><button class="tlb" data-act="goRep" data-arg="trend">${mi('trending_up')}Временная шкала</button><button class="outp" data-act="repPick">${mi('calendar_month')}${esc(rangeLabel(P.from,P.to))}</button></div>${fNote('pl')}
    <div class="cols2"><span>${p?sh(pf,pt):''}</span><span>${sh(P.from,P.to)}</span></div>${noCur((F.expFirst?E+I:I+E)+`<div class="sech"><b>ЧИСТАЯ ПРИБЫЛЬ</b>${T(nx,ny)}</div>`,F)}${pnav()}`;
}
function flowBars(L,act,icon){
  const mx=Math.max(1,...L.map(x=>Math.abs(x[1])));
  return L.length?`<div class="fbars">${L.map(([n,v,arg])=>`<button data-act="${act}" data-arg="${esc(arg)}"><span class="row"><span>${icon}${esc(n)}</span><b class="${v>0?'inc':v<0?'exp':''}">${money(v)}</b></span><span class="bar"><i class="${v>0?'inc':'exp'}" style="width:${Math.max(1,Math.abs(v)/mx*100)}%"></i></span></button>`).join('')}</div>`:'<div class="empty">За этот период операций нет</div>';
}
const perOps=F=>fops(F).filter(o=>o.date>=R.rp.from&&o.date<=R.rp.to&&(o.type==='income'||o.type==='expense'));
const flowSort=(by,F)=>Object.entries(by).filter(x=>!F.noZero||Math.abs(x[1])>=.5).sort((a,b)=>F.bySum?Math.abs(b[1])-Math.abs(a[1]):a[0].localeCompare(b[0],'ru'));
function payPage(){
  const F=FS('pay'),by={};for(const o of perOps(F)){const n=(o.note||'').trim();by[n]=(by[n]||0)+flowSign(o)*toKZT(o.amount,acc(o.acc))}
  return fNote('pay')+perLine()+noCur(flowBars(flowSort(by,F).map(([n,v])=>[n||'(Без названия)',v,n]),'blPay',''),F)+pnav();
}
function labPage(){
  const F=FS('lab'),by={};for(const o of perOps(F))for(const l of (o.labels||[]).length?o.labels:[''])if(!F.labels.length||F.labels.includes(l))by[l]=(by[l]||0)+flowSign(o)*toKZT(o.amount,acc(o.acc));
  return fNote('lab')+perLine()+noCur(flowBars(flowSort(by,F).map(([n,v])=>[n||'(Нет ярлыков)',v,n]),'blLab',mi('tag')),F)+pnav();
}
// открыть список транзакций с фильтром за период отчёта
// условия текущего раздела (счёт, ярлык, статус…) переходят в список вместе с нажатой строкой
function opsWith(f,q){const k=fKey(),b=k&&k!=='ops'&&k!=='bal'?FS(k):F_COND,keep={};for(const x of ['type','cats','accs','labels','noLabel','hasLabel','status'])keep[x]=b[x];
  R.F=Object.assign(defaultF(),keep,{preset:'custom',from:R.rp.from,to:R.rp.to},f);R.opQ=q||'';R.opLimit=200;R.page='main';R.tab='ops';closeSheet();render();window.scrollTo(0,0)}
Object.assign(ACT,{
  theme:a=>{try{localStorage.setItem('myfin-theme',a)}catch(e){}themeApply();render()},
  blTog:a=>{R.shut[a]=!R.shut[a];render()},
  blDay:a=>{R.calDay=a;go('calendar')},
  blCat:a=>{const [t,c]=a.split('|');if(c==='Кредиты')return opsWith({type:'loan',cats:[]});opsWith({type:t,cats:[c]})},
  blPay:a=>opsWith({},a), blLab:a=>opsWith(a?{labels:[a]}:{noLabel:true}),
  blSimilar:id=>{const o=S.ops.find(x=>x.id===id);if(!o)return;const ei=o.type==='income'||o.type==='expense';opsWith({preset:'all',from:'',to:'',type:o.type==='loanIn'?'loan':o.type,cats:ei&&!o.note?[o.cat]:[]},ei?o.note||'':'')}
});
