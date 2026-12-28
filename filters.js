// ================= Фильтры разделов, как в Bluecoins: одна кнопка в шапке, общий лист, сохранённые фильтры =================
R.fl={};
const REM_PRESETS={month:'Этот месяц',today:'Сегодня',week:'Эта неделя',next7:'Ближайшие 7 дней',next30:'Ближайшие 30 дней',nextmonth:'Следующий месяц',quarter:'Этот квартал',year:'Этот год',all:'Все',custom:'Пользовательские даты'};
const F_TYPES={ops:[['all','Все'],['expense','Расход'],['income','Доход'],['transfer','Перевод'],['loan','Кредиты'],['debt','Долги']],
  rem:[['all','Все'],['rec','Регулярные платежи'],['income','Доход'],['loan','Кредиты'],['card','Кредитные карты'],['debt','Долги'],['overdue','Просроченные']],
  pay:[['all','Все (кроме переводов)'],['expense','Расход'],['income','Доход']]};
F_TYPES.lab=F_TYPES.pay;F_TYPES.cal=F_TYPES.ops;
const F_STATUS=[['all','(Нет фильтра)'],['cleared','Сверено'],['none','Не сверено']];
const SW={showTotal:'Показать общую сумму',trInTotal:'Показать итог переводов',showBal:'Показать баланс счёта',oldest:'Показать старейшую дату первой',icons:'Показывать значки категорий',
  noZero:'Исключить нулевые суммы',cur:'Отображать валюту',hidden:'Показывать скрытые счета',nowOnly:'Показывать только текущий остаток',expFirst:'Сначала отобразить категории расходов',bySum:'Сортировать по сумме',
  every:'Показывать каждый повтор платежа',income:'Показать доход',showPlan:'Показывать запланированные платежи'};
const CCAL=['cats','accs','labels','status'];
// f — поля листа, v — переключатели «Другие настройки» со значениями по умолчанию
const F_SEC={
  ops:{t:'Транзакции',f:['q','sum','range','type',...CCAL,'row'],v:{showTotal:true,trInTotal:false,showBal:true,oldest:false},row:{icons:true,group:'day',style:'normal'}},
  rem:{t:'Напоминания',f:['q','sum','range','type','cats','accs'],v:{showTotal:true,every:false},preset:'month'},
  bal:{t:'Баланс',f:['range','accs','status'],v:{noZero:false,cur:true,hidden:true,nowOnly:false},preset:'prev'},
  bud:{t:'Бюджет',f:['range',...CCAL],v:{noZero:false,cur:true,expFirst:true,bySum:true}},
  pl:{t:'Чистая прибыль',f:['range',...CCAL],v:{noZero:false,cur:true,nowOnly:false,expFirst:true,bySum:true}},
  pay:{t:'Получатели',f:['range','type',...CCAL],v:{noZero:false,cur:true,bySum:true}},
  lab:{t:'Ярлыки',f:['range','type',...CCAL],v:{cur:true,bySum:true}},
  cal:{t:'Календарь',f:['type',...CCAL],v:{showPlan:true}},
  rep:{t:'Отчёты',f:['range',...CCAL],v:{}},
  'c:daily':{t:'Ежедневный отчёт',f:CCAL,v:{cur:true,income:false}},
  'c:pie':{t:'Отчёт по бюджету',f:CCAL,v:{cur:true}},
  'c:profit':{t:'Чистая прибыль',f:CCAL,v:{cur:true}},
  'c:cashflow':{t:'Движение денег',f:CCAL,v:{cur:true}},
  'c:fav':{t:'Избранный счёт',f:['accs'],v:{}},
  'c:accline':{t:'График счёта',f:['acc1'],v:{}}
};
const RP_SEC=['bud','pl','pay','lab','rep']; // у этих вкладок общий период отчёта R.rp
const fKey=()=>R.page==='main'?(R.tab==='dash'?null:R.tab):R.page==='calendar'?'cal':R.page==='reports'&&(R.rep==='sum'||R.rep==='pl')?'rep':null;

// ---------- состояние ----------
const viewAll=()=>{try{return JSON.parse(localStorage.getItem('myfin-fview'))||{}}catch(e){return {}}};
const viewDef=k=>({...F_SEC[k].v,...(F_SEC[k].row||{})});
const viewKeep=(k,F)=>{const a=viewAll(),v={};for(const x in viewDef(k))v[x]=F[x];a[k]=v;try{localStorage.setItem('myfin-fview',JSON.stringify(a))}catch(e){}};
function baseF(k,factory){return {...F_COND,cats:[],accs:[],labels:[],preset:F_SEC[k].preset||'all',...viewDef(k),...(factory?{}:viewAll()[k]||{})}}
const isCard=k=>k.startsWith('c:');
function FS(k){
  if(k==='ops') return R.F||(R.F=defaultF());
  if(isCard(k)){const f=S.ui.cardF?.[k.slice(2)];return {...baseF(k),...(f||{}),accs:(f?.accs||[]).filter(acc)}}
  return R.fl[k]||(R.fl[k]=baseF(k));
}
const fCount=k=>{const F=FS(k);let n=['cats','accs','labels'].filter(x=>F[x].length).length;
  if(F.type!=='all')n++;if(F.status!=='all')n++;if(F.noLabel||F.hasLabel)n++;if(F.amin!==''||F.amax!=='')n++;if(k==='ops'?R.opQ.trim():F.q.trim())n++;
  if(k==='ops'&&F.preset!=='all'||k==='rem'&&F.preset!=='month')n++;return n};
// операции раздела; у разделённого чека при отборе по категории остаются только подходящие части
function fops(F){
  const L=S.ops.filter(o=>matchF(o,F));
  return F.cats.length?L.map(o=>{if(!o.splits||!o.splits.length)return o;const p=o.splits.filter(x=>catIn(x.cat,F));return p.length===o.splits.length?o:{...o,splits:p,amount:p.reduce((s,x)=>s+x.amount,0)}}):L;
}
const hasCond=F=>F.cats.length||F.accs.length||F.labels.length||F.noLabel||F.hasLabel||F.status!=='all'||F.type!=='all';
function withF(F,fn){if(!hasCond(F))return fn();const old=OPF;OPF=fops(F);try{return fn()}finally{OPF=old}}
const noCur=(h,F)=>F.cur===false?h.replace(/[\s\u00a0\u202f]*₸/g,''):h;
{const c=calendarPage;calendarPage=()=>withF(FS('cal'),c);const r=reportsPage;reportsPage=()=>fKey()==='rep'?fNote('rep')+withF(FS('rep'),r):r()}

// ---------- подписи ----------
const catTxt=c=>c===LOAN_CAT?'Платежи по кредитам':c;
const accTxt=id=>id.startsWith('l:')?S.loans.find(l=>'l:'+l.id===id)?.name:id.startsWith('d:')?S.debts.find(d=>'d:'+d.id===id)?.person:acc(id)?.name;
const many=(L,f)=>L.length>2?'Выбрано: '+L.length:L.map(f).filter(Boolean).join(', ');
function fChips(k){
  const F=FS(k),o=[],q=k==='ops'?R.opQ:F.q,kn=(L,n,f)=>L.length>2?`${n}: ${L.length}`:L.map(f).filter(Boolean).join(', ');
  if(q.trim())o.push('«'+q.trim()+'»');
  if(k==='ops'&&F.preset!=='all'){const [a,b]=presetRange(F);o.push(F.preset==='custom'?rangeLabel(a,b):PRESETS[F.preset])}
  if(k==='rem'&&F.preset!=='month')o.push(F.preset==='custom'?rangeLabel(F.from,F.to):REM_PRESETS[F.preset]);
  if(F.type!=='all')o.push(F_TYPES[k].find(x=>x[0]===F.type)?.[1]||'');
  if(F.cats.length)o.push(kn(F.cats,'Категории',catTxt)); if(F.accs.length)o.push(kn(F.accs,'Счета',accTxt));
  if(F.labels.length)o.push(kn(F.labels,'Ярлыки',l=>'#'+l)); if(F.noLabel)o.push('Нет ярлыков'); if(F.hasLabel)o.push('С ярлыками');
  if(F.status!=='all')o.push(F_STATUS.find(x=>x[0]===F.status)[1]);
  if(F.amin!==''||F.amax!=='')o.push(`Сумма${F.amin!==''?' от '+nf.format(num(F.amin)):''}${F.amax!==''?' до '+nf.format(num(F.amax)):''}`);
  return o;
}
const fNote=k=>{const c=fChips(k);return c.length?`<div class="fnote"><button data-act="openFilter">Фильтр: <b>${c.map(esc).join(' · ')}</b></button>${k==='ops'?'<button class="tbtn" data-act="exportF">Экспорт</button>':''}<button class="tbtn" data-act="resetFilter">Сбросить</button></div>`:''};

// ---------- лист фильтра ----------
let FLS=null; // {k раздел, F черновик, q, open раскрытый список, view, shut}
const rpPresets=()=>Object.entries(PRESETS);
function rpRange(F){let [f,t]=presetRange(F);if(f<='0000')f=firstOpMonth()+'-01';if(t>='9999')t=eomOf(TODAY_ISO);return [f,t]}
function rpDraft(F){const P=R.rp,hit=rpPresets().find(([p])=>p!=='custom'&&(([a,b])=>a===P.from&&b===P.to)(rpRange({preset:p})));Object.assign(F,hit?{preset:hit[0],from:'',to:''}:{preset:'custom',from:P.from,to:P.to})}
function openFilterSheet(arg){
  const k=F_SEC[arg]?arg:fKey();if(!k)return;
  const F=JSON.parse(JSON.stringify(FS(k)));if(RP_SEC.includes(k))rpDraft(F);
  FLS={k,F,open:arg==='range'?'range':'',view:'main',shut:{},help:false};if(k==='ops')F.q=R.opQ;
  sheet('','Фильтр: '+F_SEC[k].t);const s=$('#sheetLayer .sheet');s.classList.add('fsheet');fxDraw();
}
const fxAccs=k=>{const g=[['card','Банк'],['cash','Наличные деньги'],['deposit','Депозит'],['credit','Кредитные карты']].map(([kd,n])=>[n,S.accounts.filter(a=>a.kind===kd).map(a=>[a.id,a.name+(a.archived?' (архив)':'')])]);
  if(k==='bal')g.push(['Кредиты',S.loans.filter(l=>!l.archived).map(l=>['l:'+l.id,l.name])],['Долги с людьми',S.debts.filter(d=>!d.archived).map(d=>['d:'+d.id,d.person])]);
  return g.filter(x=>x[1].length)};
function fxDraw(){
  const {k,F}=FLS,sec=F_SEC[k],box=$('#sheetLayer .in'),sh=$('#sheetLayer .sheet');if(!box)return;
  const top=sh.scrollTop,bar=(ok,no='Отмена')=>`<div class="fbar"><button data-act="fxNo">${no}</button>${ok?`<button class="ok" data-act="fxOk">${ok}</button>`:'<span></span>'}</div>`,grab='<div class="grab"></div>';
  if(FLS.view==='multi'){
    box.innerHTML=`${grab}<div class="mhead"><div class="spill"><input id="fxQ" placeholder="Поиск" aria-label="Поиск" autocomplete="off">${mi('search')}</div><button class="frb" data-act="fxAll" aria-label="Выбрать все или снять">${mi('done_all')}</button></div><div id="fxList">${fxMulti('')}</div>${bar('OK')}`;sh.scrollTop=0;return}
  if(FLS.view==='save'){
    box.innerHTML=`${grab}<h3>Сохранить фильтр</h3><div class="fx"><label for="fxName">Название</label><input id="fxName" class="fxi" placeholder="Например: Кафе за месяц" autocomplete="off"></div><span class="small muted">Фильтр появится в списке сохранённых раздела «${sec.t}».</span>${bar('Сохранить')}`;sh.scrollTop=0;return}
  if(FLS.view==='saved'){
    const L=(S.savedFilters||[]).map((x,i)=>[x,i]).filter(([x])=>(x.k||'ops')===k);
    box.innerHTML=`${grab}<h3>Сохранённые фильтры</h3><div>${L.map(([x,i])=>`<div class="sfr"><button data-act="fxUse" data-arg="${i}">${esc(x.name)}</button><button class="frb" style="border:0;color:var(--exp)" data-act="fxDel" data-arg="${i}" aria-label="Удалить ${esc(x.name)}">${mi('delete')}</button></div>`).join('')||'<div class="empty">Здесь пока пусто. Настройте фильтр и нажмите на дискету.</div>'}</div>${bar('','Назад')}`;sh.scrollTop=0;return}
  const sel=(id,label,cur,opts,val,multi)=>`<div class="fx"><span class="lb">${label}</span><div class="fxr"><button class="fxs" data-act="fxOpen" data-arg="${id}" aria-expanded="${FLS.open===id}" aria-label="${label}: ${esc(cur)}"><span>${esc(cur)}</span>${mi('arrow_drop_down')}</button>${multi?`<button class="fxm${F[id].length?' on':''}" data-act="fxMultiOpen" data-arg="${id}" aria-label="${label}: выбрать несколько">${mi('filter_list')}</button>`:''}</div>
    ${FLS.open===id?`<div class="fxl" role="listbox">${opts.map(([v,n])=>`<button role="option" data-act="fxSet" data-arg="${esc(id+'|'+v)}" aria-selected="${v===val}">${esc(n)}</button>`).join('')}</div>`:''}</div>`;
  const by=(L,v)=>L.find(x=>x[0]===v)?.[1]||L[0][1],sw=x=>`<label class="sw"><span>${SW[x]}</span><input type="checkbox" class="switch" data-fxsw="${x}" ${F[x]?'checked':''}></label>`;
  const grp=(id,n,body)=>`<div class="fgr"><button data-act="fxFold" data-arg="${id}" aria-expanded="${!FLS.shut[id]}">${n}${mi('expand_more')}</button>${FLS.shut[id]?'':body}</div>`;
  const inp=(id,ph,v,t='text')=>`<input class="fxi" data-fx="${id}" type="${t}" ${t==='text'?'inputmode="decimal" autocomplete="off"':''} placeholder="${ph}" value="${esc(v)}" aria-label="${ph||id}">`;
  const W={
    q:()=>`<div class="spill"><input data-fx="q" value="${esc(F.q)}" placeholder="${k==='rem'?'Поиск по названию или счёту':'Поиск по названию, счёту, заметке…'}" aria-label="Поиск" autocomplete="off">${mi('search')}</div>`,
    sum:()=>`<div class="two"><div class="fx"><span class="lb">Сумма от, ₸</span>${inp('amin','0',F.amin)}</div><div class="fx"><span class="lb">Сумма до, ₸</span>${inp('amax','0',F.amax)}</div></div>`,
    range:()=>{const L=k==='bal'?Object.entries(BAL_CMP).map(([a,b])=>[a,b[0]]):k==='rem'?Object.entries(REM_PRESETS):rpPresets();
      return sel('range',k==='bal'?'Сравнить с датой':'Диапазон дат',by(L,F.preset),L,F.preset)+(F.preset!=='custom'?'':k==='bal'?`<div class="fx"><span class="lb">Дата</span>${inp('from','',F.from,'date')}</div>`:`<div class="two"><div class="fx"><span class="lb">С</span>${inp('from','',F.from,'date')}</div><div class="fx"><span class="lb">По</span>${inp('to','',F.to,'date')}</div></div>`)},
    type:()=>sel('type','Тип транзакции',by(F_TYPES[k],F.type),F_TYPES[k],F.type),
    cats:()=>{const L=[['','Все категории'],...new Set([...EXP_CATS,...INC_CATS])].map(c=>Array.isArray(c)?c:[c,c]).concat([[LOAN_CAT,catTxt(LOAN_CAT)]]);return sel('cats','Категория',F.cats.length?many(F.cats,catTxt):'Все категории',L,F.cats.length===1?F.cats[0]:F.cats.length?null:'',true)},
    accs:()=>sel('accs','Счёт',F.accs.length?many(F.accs,accTxt):'Все счета',[['','Все счета'],...fxAccs(k).flatMap(g=>g[1])],F.accs.length===1?F.accs[0]:F.accs.length?null:'',true),
    acc1:()=>sel('accs','Счёт',F.accs.length?accTxt(F.accs[0]):'Самый активный счёт',[['','Самый активный счёт'],...S.accounts.map(a=>[a.id,a.name])],F.accs[0]||''),
    labels:()=>{const v=F.noLabel?'§no':F.hasLabel?'§yes':'';return sel('labels','Ярлыки',F.labels.length?many(F.labels,l=>'#'+l):F.noLabel?'(Нет ярлыков)':F.hasLabel?'(С ярлыками)':'(Нет фильтра)',[['','(Нет фильтра)'],['§no','(Нет ярлыков)'],['§yes','(С ярлыками)'],...allLabels().map(l=>[l,l])],F.labels.length===1?F.labels[0]:F.labels.length?null:v,true)},
    status:()=>sel('status','Статус',by(F_STATUS,F.status),F_STATUS,F.status),
    row:()=>{const G=[['day','По дням'],['week','По неделям'],['month','По месяцам']],T=[['normal','Нормальный'],['compact','Компакт'],['mini','Минимальный']];
      return grp('row','Стиль строк',sel('style','Вид строки',by(T,F.style),T,F.style)+sel('group','Группировать',by(G,F.group),G,F.group)+sw('icons'))}
  };
  const vs=Object.keys(sec.v);
  box.innerHTML=`${grab}<div class="ftop"><button class="outp" data-act="fxHelp" aria-expanded="${FLS.help}">${mi('help')}Помощь</button><button class="frb" data-act="fxReset" aria-label="Сбросить">${mi('restart_alt')}</button><button class="frb" data-act="fxView" data-arg="save" aria-label="Сохранить фильтр">${mi('save')}</button><button class="frb" data-act="fxView" data-arg="saved" aria-label="Сохранённые фильтры">${mi('folder')}</button></div>
    ${FLS.help?`<div class="note">Фильтр действует на «${sec.t}». Выберите одно значение из списка или несколько кнопкой справа. ↺ возвращает исходный вид, дискета сохраняет набор условий, папка открывает сохранённые. Когда фильтр включён, его кнопка синяя.${RP_SEC.includes(k)?' Диапазон дат общий для вкладок «Бюджет», «Чистая прибыль», «Получатели», «Ярлыки» и для отчётов.':''}${k==='bal'?' С отбором по статусу остаток равен начальному остатку плюс только такие операции.':''}</div>`:''}
    ${sec.f.map(x=>W[x]()).join('')}${vs.length?grp('other','Другие настройки',vs.map(sw).join('')):''}${bar('OK')}`;
  sh.scrollTop=top;
  const l=box.querySelector('.fxl'),c=l&&l.querySelector('[aria-selected="true"]');if(c)l.scrollTop=c.offsetTop-l.offsetTop-90;
}
// список с выбором нескольких значений
function fxGroups(){
  const {k,field}=FLS;
  if(field==='accs') return [['',fxAccs(k).map(([n,L])=>[n,L.map(([v,t])=>({v,t}))])]];
  if(field==='labels') return [['',[['',allLabels().map(l=>({v:l,t:'#'+l}))]]]];
  const mk=(t,L)=>L.map(m=>[m,[{v:m,t:subsOf(m).length?'Вся категория':m,i:catIcon(m,true,t)},...subsOf(m).map(x=>({v:ckey(m,x),t:x,m,i:catIcon(ckey(m,x),true,t)}))]]);
  return [['Расход',[...mk('expense',EXP_CATS),['Кредиты',[{v:LOAN_CAT,t:catTxt(LOAN_CAT),i:roundIcon(mi('credit_card'),'var(--loan)',true)}]]]],['Доход',mk('income',INC_CATS.filter(c=>!EXP_CATS.includes(c)))]];
}
function fxMulti(q){
  const s=q.trim().toLowerCase(),on=i=>FLS.sel.includes(i.v)||i.m&&FLS.sel.includes(i.m);
  return fxGroups().map(([h,G])=>{const b=G.map(([n,L])=>{const l=s?(n.toLowerCase().includes(s)?L:L.filter(i=>i.t.toLowerCase().includes(s))):L;
    return l.length?(n?`<h5>${esc(n)}</h5>`:'')+l.map(i=>`<button class="mi1" data-act="fxPick" data-arg="${esc(i.v)}" aria-pressed="${!!on(i)}">${i.i||''}<span>${esc(i.t)}</span>${mi('check_circle')}</button>`).join(''):''}).join('');return b?(h?`<h4>${h}</h4>`:'')+b:''}).join('')||'<div class="empty">Ничего не нашлось</div>';
}
const fxListDraw=()=>{$('#fxList').innerHTML=fxMulti($('#fxQ')?.value||'')};
function fxApply(k,F0){
  const F=JSON.parse(JSON.stringify(F0));
  for(const x of ['amin','amax']) if(F[x]!==''){const s=String(F[x]).trim(),v=calc(s);F[x]=v?v:/^0*$/.test(s)?'':num(s)||''}
  if(F.amin!==''&&F.amax!==''&&F.amin>F.amax)[F.amin,F.amax]=[F.amax,F.amin];
  if(F.preset==='custom'&&k!=='bal'){if(F.from&&F.to&&F.from>F.to)[F.from,F.to]=[F.to,F.from];if(!F.from&&!F.to)F.preset=k==='rem'?'month':'all'}
  if(k==='bal'&&F.preset==='custom'&&!F.from)F.preset='prev';
  if(k==='bal'&&F.from>TODAY_ISO)F.from=TODAY_ISO;
  if(RP_SEC.includes(k)){const [f,t]=rpRange(F);Object.assign(R.rp,{from:f,to:t});Object.assign(F,{preset:'all',from:'',to:''})}
  if(isCard(k)){S.ui.cardF=S.ui.cardF||{};S.ui.cardF[k.slice(2)]=F;save()}
  else{viewKeep(k,F);if(k==='ops'){R.opQ=F.q;F.q='';R.F=F;R.opLimit=200}else R.fl[k]=F}
  closeSheet();FLS=null;render();if(!isCard(k))window.scrollTo(0,0);
}
Object.assign(ACT,{
  openFilter:a=>openFilterSheet(a),
  resetFilter:()=>{const k=fKey();if(k==='ops'){R.F=defaultF();R.opQ=''}else if(k){const p=k==='bal'?{preset:FS(k).preset,from:FS(k).from}:{};R.fl[k]={...baseF(k),...p}}closeSheet();render()},
  fxOpen:a=>{FLS.open=FLS.open===a?'':a;fxDraw()},
  fxSet:a=>{const i=a.indexOf('|'),id=a.slice(0,i),v=a.slice(i+1),F=FLS.F;FLS.open='';
    if(id==='range'){if(v==='custom'&&F.preset!=='custom'){const [f,t]=FLS.k==='bal'?[addDays(BAL_CMP[F.preset][1](F),-1),'']:presetRange(F);F.from=f<='0000'?'':f;F.to=t>='9999'?'':t}F.preset=v}
    else if(id==='cats'||id==='accs')F[id]=v?[v]:[];
    else if(id==='labels'){F.noLabel=v==='§no';F.hasLabel=v==='§yes';F.labels=v&&v[0]!=='§'?[v]:[]}
    else F[id]=v;fxDraw()},
  fxFold:a=>{FLS.shut[a]=!FLS.shut[a];fxDraw()}, fxHelp:()=>{FLS.help=!FLS.help;fxDraw()},
  fxReset:()=>{const k=FLS.k,f=baseF(k,true);if(RP_SEC.includes(k))f.preset='month';FLS.F=f;FLS.open='';fxDraw();toast('Исходные настройки. Нажмите OK, чтобы применить')},
  fxView:a=>{FLS.view=a;fxDraw();if(a==='save')$('#fxName').focus()},
  fxMultiOpen:a=>{FLS.field=a;FLS.sel=[...FLS.F[a]];FLS.top=$('#sheetLayer .sheet').scrollTop;FLS.view='multi';fxDraw()},
  fxPick:v=>{let L=FLS.sel;const m=FLS.field==='cats'&&subOf(v)?mainOf(v):null;
    if(m&&L.includes(m))L=[...L.filter(x=>x!==m),...subsOf(m).map(x=>ckey(m,x)).filter(x=>x!==v)];   // снята одна подкатегория из целой категории
    else if(L.includes(v))L=L.filter(x=>x!==v);
    else L=[...(FLS.field==='cats'&&!m?L.filter(x=>mainOf(x)!==v):L),v];
    FLS.sel=L;const t=$('#sheetLayer .sheet').scrollTop;fxListDraw();$('#sheetLayer .sheet').scrollTop=t},
  fxAll:()=>{const all=[...new Set(fxGroups().flatMap(g=>g[1].flatMap(x=>x[1].filter(i=>!i.m).map(i=>i.v))))];FLS.sel=all.every(v=>FLS.sel.includes(v))?[]:all;fxListDraw()},
  fxNo:()=>{if(FLS.view==='main'){closeSheet();FLS=null;return}const t=FLS.view==='multi'?FLS.top:0;FLS.view='main';fxDraw();$('#sheetLayer .sheet').scrollTop=t},
  fxOk:()=>{
    if(FLS.view==='multi'){FLS.F[FLS.field]=FLS.sel;if(FLS.field==='labels')FLS.F.noLabel=FLS.F.hasLabel=false;FLS.view='main';FLS.open='';fxDraw();$('#sheetLayer .sheet').scrollTop=FLS.top;return}
    if(FLS.view==='save'){const n=val('fxName').trim();if(!n)return toast('Введите название фильтра');S.savedFilters=S.savedFilters||[];S.savedFilters.push({name:n,k:FLS.k,f:JSON.parse(JSON.stringify(FLS.F))});save();FLS.view='main';fxDraw();return toast(`Фильтр «${n}» сохранён`)}
    fxApply(FLS.k,FLS.F)},
  fxUse:i=>{const x=S.savedFilters[+i],f={...baseF(FLS.k,true),...x.f};if(x.f.compact)f.style='mini';f.accs=f.accs.filter(accTxt);fxApply(FLS.k,f);toast(`Фильтр «${x.name}»`)},
  fxDel:i=>{const n=S.savedFilters[+i].name;S.savedFilters.splice(+i,1);save();fxDraw();toast(`Фильтр «${n}» удалён`)}
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='fxQ')return fxListDraw();if(FLS&&t.dataset.fx)FLS.F[t.dataset.fx]=t.value;if(t.dataset.fxsw&&FLS)FLS.F[t.dataset.fxsw]=t.checked});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&FLS&&e.target.closest&&e.target.closest('.fsheet input:not(#fxQ)')){e.preventDefault();e.target.blur();ACT.fxOk()}});
