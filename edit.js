// ================= Правка после создания: платёж из напоминаний, срок кредита, план и прогноз =================
const mGen=m=>MONTHS_G[+m.slice(5,7)-1]+(m.slice(0,4)!==String(TODAY.getFullYear())?' '+m.slice(0,4):'');
const upFirst=s=>s[0].toUpperCase()+s.slice(1);
let UNDO=null;
ACT.undoEdit=()=>{if(!UNDO)return;UNDO();UNDO=null;save();render();toast('Вернул как было')};

// ---------- 1. Напоминание: окно платежа ----------
let REMS={},RU=null;            // показанные платежи и открытый сейчас
const remKey=u=>(u.rid?'r|'+u.rid:u.loan?'l|'+u.loan:u.card?'c|'+u.card:'d|'+u.debt)+'|'+(u.due||u.date);
const remInc=u=>u.kind==='income'||u.kind==='owed';
const remObj=u=>u.rid?S.recurring.find(x=>x.id===u.rid):u.loan?S.loans.find(x=>x.id===u.loan):u.card?acc(u.card):S.debts.find(x=>x.id===u.debt);
const oneTime=u=>u.loan&&schemeOf(remObj(u))==='bullet';     // микрокредит: один платёж, править можно только сам кредит
const exKey=u=>u.rid?recPeriod(remObj(u),u.due):u.due.slice(0,7);
const payWord=u=>u.kind==='income'?'Получил':u.kind==='owed'?'Получить':u.kind==='owe'||oneTime(u)?'Вернуть':u.card?'Погасить':'Оплатить';

function remRow(u){
  const d=pdate(u.date),days=Math.round((d-TODAY)/864e5),a=u.acc&&acc(u.acc),key=remKey(u);REMS[key]=u;
  const paidNow=u.rid&&u.paid&&ym(u.date)!==curM;
  const btn=u.rep||paidNow?'':more(payWord(u),'remPay',esc(key));
  const when=u.overdue?`<b class="exp">просрочено с ${fmtDate(u.date)}</b>`:`${fmtDate(u.date)}${u.time?' в '+u.time:''} · ${days===0?'сегодня':days===1?'завтра':'через '+days+' дн.'}`;
  const from=(u.freq?u.freq+' · ':'')+(a?`${u.kind==='income'?'на':'с'} «${esc(a.name)}»`:u.card?'с какой карты — выберете':u.debt?'счёт выберете при возврате':'');
  const main=`${roundIcon(d.getDate(),u.overdue?'var(--exp)':REM_COL[u.kind]||'#78909C')}<div class="t"><b>${esc(u.name)}</b><span>${when}${u.auto?' · авто':''}${u.moved?' · перенесён':''}${paidNow?' · за этот месяц оплачено ✓':''}</span>${from?`<span>${from}</span>`:''}</div>`;
  return `<div class="tx"><button class="txmain" data-act="rem" data-arg="${esc(key)}" aria-label="Открыть «${esc(u.name)}»">${main}</button><div class="a ${remInc(u)?'inc':''}">${money(u.amount,u.cur)}${btn?`<small>${btn.replace('class="tbtn"','class="tbtn" style="padding:4px 0"')}</small>`:''}</div></div>`;
}
function openRem(key){
  const u=REMS[key],x=u&&remObj(u);if(!x) return closeSheet();RU=u;document.querySelectorAll('.toast').forEach(t=>t.remove());
  const d=pdate(u.date),days=Math.round((d-TODAY)/864e5),a=u.acc&&acc(u.acc),one=oneTime(u);
  const line=(icon,small,big)=>`<div class="odr">${mi(icon)}<div><small>${small}</small><span>${big}</span></div></div>`;
  const btn=(icon,act,label,arg='')=>`<button class="odb" data-act="${act}" data-arg="${esc(arg)}">${mi(icon)}${label}</button>`;
  const kind=u.loan?'Платёж по кредиту':u.card?'Кредитная карта':u.debt?(u.kind==='owe'?'Я должен вернуть':'Мне должны вернуть'):u.kind==='income'?'Регулярный доход':'Регулярный платёж';
  sheet(`<div class="odh">${kind}</div><div><div class="odt">${esc(u.name)}</div><div class="odd">${mi('calendar_month',18)} ${d.getDate()} ${MONTHS_G[d.getMonth()]} ${u.date.slice(0,4)}${u.time?' '+u.time:''} · ${u.overdue?'<b class="exp">просрочено</b>':days===0?'сегодня':days===1?'завтра':'через '+days+' дн.'}</div>
    <div class="oda ${remInc(u)?'inc':'exp'}">${money(u.amount,u.cur)}</div>${u.moved?`<span class="small muted">Перенесён, по графику ${fmtDate(u.due)}</span>`:''}</div>
    ${a?line('account_balance_wallet',u.kind==='income'?'На счёт':'Со счёта',esc(a.name)):''}
    ${u.rid?line('format_list_bulleted','Категория',esc(x.cat))+line('alarm','Повтор',upFirst(u.freq)+(u.auto?' · записывается сам':'')):''}
    ${u.loan?line('account_balance','Остаток долга',money(loanBalance(x))+(u.int?` <small>из платежа проценты ${money(u.int)}</small>`:'')):''}<hr class="odl">
    ${(u.rid||u.loan)&&!one?btn('edit','remOne','Редактировать этот платёж: сумма, дата, счёт'):''}
    ${u.rid?btn('alarm','recEdit','Редактировать все повторы',x.id):''}
    ${u.loan?btn('account_balance','loanEdit','Редактировать кредит: срок, ставка, платёж',x.id)+btn('calendar_month','loanSched','График платежей',x.id):''}
    ${u.card?btn('edit','accEdit','Редактировать карту: день платежа, лимит',x.id):''}
    ${u.debt?btn('edit','debtEdit','Редактировать долг: срок, комментарий',x.id):''}
    <div id="remDel"><div class="odf"><button class="btn danger" data-act="remDel1">Удалить</button><button class="odedit" data-act="remPay" data-arg="${esc(key)}">${payWord(u)} ${mi('check_circle',22)}</button></div></div>`,'Платёж');
}
function openRemOne(){
  const u=RU,x=remObj(u),e=(x.ex||{})[exKey(u)],cur=u.cur||'KZT';
  sheet(`<h3>Только этот платёж</h3><span class="small muted">${esc(u.name)}, по графику ${fmtDate(u.due)}. Остальные платежи не изменятся.</span>
    <div class="two">${numFld('ro-a','Сумма, '+(SYM[cur]||cur),u.amount)}${dateFld('ro-d','Дата',u.date)}</div>
    ${accSelect('ro-acc',u.acc,a=>a.kind!=='deposit'&&(u.rid?a.cur===cur:a.cur==='KZT'),u.kind==='income'?'На какой счёт':'С какого счёта')}
    ${u.loan?'<span class="small muted">Если заплатите меньше или больше обычного, график и дата закрытия кредита пересчитаются.</span>':''}
    <p id="serr" class="err" style="padding:0" hidden></p>
    <div class="two">${e?'<button class="btn out" data-act="remReset">Вернуть как было</button>':`<button class="btn out" data-act="rem" data-arg="${esc(remKey(u))}">Назад</button>`}<button class="btn" data-act="remOneSave">Сохранить</button></div>`,'Правка платежа');
}
// правка одного платежа; e=null — убрать правку
function setEx(u,e){
  const x=remObj(u),key=exKey(u),old=(x.ex||{})[key];x.ex={...x.ex};
  if(e) x.ex[key]=e;else delete x.ex[key];
  if(!Object.keys(x.ex).length) delete x.ex;
  UNDO=()=>{x.ex={...x.ex};if(old)x.ex[key]=old;else delete x.ex[key]};
  save();closeSheet();render();
}
function openRecPay(arg){
  const [id,due]=arg.split('|'),r=S.recurring.find(x=>x.id===id);if(!r) return;
  const e=(r.ex||{})[recPeriod(r,due)]||{},date=e.date||due,A=e.acc||r.acc,cur=acc(A)?.cur||'KZT',inc=r.type==='income';
  sheet(`<h3>${inc?'Получил':'Оплатить'}: ${esc(r.name)}</h3><span class="small muted">По плану ${fmtDate(date)} в ${r.time||'09:00'}, ${inc?'на':'с'} «${esc(acc(A)?.name||'')}». Можно изменить.</span>
    ${numFld('rp-a','Сумма, '+(SYM[cur]||cur),e.amount||r.amount)}${accSelect('rp-acc',A,a=>a.kind!=='deposit',inc?'На какой счёт':'С какого счёта')}
    <div class="two">${dateFld('rp-d','Дата',date<TODAY_ISO?date:TODAY_ISO)}${timeFld('rp-t')}</div>
    <p id="serr" class="err" style="padding:0" hidden></p><button class="btn" style="background:var(--${inc?'inc':'loan'});color:#fff" data-act="doRecPay" data-arg="${id}|${due}">${inc?'Записать доход':'Оплатить'}</button>`,'Регулярный платёж');
}
Object.assign(ACT,{
  rem:openRem, remOne:openRemOne,
  remPay:key=>{const u=REMS[key];if(!u||!remObj(u))return;if(u.rid)openRecPay(u.rid+'|'+u.due);else if(u.loan)openLoanPay(u.loan,false,oneTime(u)?null:u);else if(u.card)openCardPay(u.card);else openSettle(u.debt)},
  recPay:openRecPay,
  doRecPay:arg=>{const [id,dueDate]=arg.split('|'),r=S.recurring.find(x=>x.id===id),x=num(val('rp-a')),A=val('rp-acc');if(!x)return serr('Введите сумму.');
    addOp({type:r.type,amount:x,cat:r.cat,acc:A,note:r.name,rec:r.id,dueDate,date:val('rp-d')||TODAY_ISO,time:val('rp-t')||nowHM()});closeSheet();render();toast(`Записано: ${r.name} ${money(x,acc(A)?.cur)} ${r.type==='income'?'на':'с'} «${acc(A)?.name}»`)},
  remOneSave:()=>{const u=RU,x=remObj(u),a=num(val('ro-a')),d=val('ro-d'),A=val('ro-acc');if(!(a>0))return serr('Введите сумму.');if(!d)return serr('Укажите дату.');
    const old=(x.ex||{})[exKey(u)]||{},e={due:u.due};
    if(d!==u.due)e.date=d;if(A!==x.acc)e.acc=A;
    if(u.rid?a!==x.amount:old.amount||a!==u.amount)e.amount=a;
    setEx(u,Object.keys(e).length>1?e:null);toast(`«${u.name}»: ${money(a,u.cur)}, ${fmtDate(d)}`,'Отменить','undoEdit')},
  remReset:()=>{const u=RU;setEx(u,null);toast(`«${u.name}»: снова по графику`,'Отменить','undoEdit')},
  remDel1:()=>{const u=RU,x=remObj(u),b=(act,label,cls)=>`<button class="btn ${cls}" data-act="${act}" data-arg="${x.id}">${label}</button>`,day=fmtDate(u.date);
    const [text,btns]=u.rid?['Удалить только этот платёж или все повторы? Уже записанные операции останутся.',b('remSkip',`Только этот, ${day}`,'out')+b('recDel','Все повторы','danger')]:
      oneTime(u)?['Кредит пропадёт из списка и напоминаний. Записанные операции останутся.',b('loanDel2','Удалить кредит','danger')]:
      u.loan?['Если убрать только этот платёж, долг не уменьшится, а график сдвинется на месяц. Записанные платежи останутся в операциях.',b('remSkip',`Только этот, ${day}`,'out')+b('loanDel2','Весь кредит','danger')]:
      u.card?['Напоминание за этот месяц исчезнет, долг по карте останется.',b('remSkip','Убрать напоминание','danger')]:
      ['Долг пропадёт из списка. Операции с деньгами останутся.',b('debtDel2','Удалить долг','danger')];
    $('#remDel').innerHTML=`<div style="display:flex;flex-direction:column;gap:10px"><span class="small">${text}</span>${btns}<button class="btn text" data-act="closeSheet">Отмена</button></div>`;
    $('#remDel').scrollIntoView({block:'end'})},
  remSkip:()=>{const u=RU;if(u.card){const a=acc(u.card),old=a.remSkip;a.remSkip=u.date;UNDO=()=>{a.remSkip=old};save();closeSheet();render()}
    else setEx(u,{due:u.due,skip:true});toast(`Убрал платёж ${fmtDate(u.date)}`,'Отменить','undoEdit')},
  recDel:a=>{const i=S.recurring.findIndex(x=>x.id===a);if(i<0)return;const [r]=S.recurring.splice(i,1);UNDO=()=>S.recurring.splice(i,0,r);save();closeSheet();render();toast(`«${r.name}» удалён`,'Отменить','undoEdit')},
  recSave:()=>{const n=val('r-n').trim(),a=num(val('r-a')),wk=freqOf(RF)==='week',d=wk?RF.day||1:num(val('r-d'));if(!n)return serr('Введите название.');if(!a)return serr('Введите сумму.');if(!wk&&!(d>=1&&d<=31))return serr('Число месяца от 1 до 31.');
    const r={...RF,name:n,amount:a,day:d,wday:+(val('r-w')||RF.wday||1),month:+(val('r-m')||RF.month||1),time:val('r-t')||'09:00',cat:val('r-c'),acc:val('r-acc'),auto:$('#r-auto').checked};
    if(RF.id){const i=S.recurring.findIndex(x=>x.id===RF.id),o=S.recurring[i],same=['day','wday','month'].every(f=>(o[f]||1)===r[f])&&freqOf(o)===freqOf(r);
      if(!same){delete r.ex;r.created=TODAY_ISO}   // новое расписание: старые правки отдельных платежей к нему не подходят
      else if(r.ex&&(o.amount!==a||o.acc!==r.acc)) r.ex=Object.fromEntries(Object.entries(r.ex).map(([k2,e])=>{const x={...e};if(o.amount!==a)delete x.amount;if(o.acc!==r.acc)delete x.acc;return [k2,x]}));
      S.recurring[i]=r}
    else{r.id=uid();r.created=TODAY_ISO;S.recurring.push(r)}
    save();closeSheet();render();toast(`«${n}»: ${recLabel(r)}`)}
});

// ---------- 2. Кредит: срок и дата окончания ----------
// Срок не хранится отдельно: он следует из остатка, ставки и платежа. Поэтому при смене срока пересчитывается одно из них (LE.by)
let LE=null;
const LE_FLD={pay:'le-p',rate:'le-r',bal:'le-bal'};
const leRead=()=>({sc:LE.sc,bal:num(val('le-bal')),rate:LE.sc==='equal'?0:num(val('le-r')),pay:num(val('le-p')),day:Math.min(31,Math.max(1,num(val('le-d'))||1))});
function leTerm(x){ // сколько платежей и переплата; diff: pay — тело платежа
  if(x.bal<=0) return {n:0,int:0};if(x.pay<=0) return {n:Infinity,int:0};
  if(x.sc==='annuity'){const a=amortize(x.bal,x.rate,x.pay);return {n:a.n,int:a.interest}}
  const n=Math.ceil((x.bal-.5)/x.pay);let int=0,b=x.bal;if(x.sc==='diff')for(let i=0;i<n&&i<600;i++){int+=b*x.rate/1200;b-=x.pay}
  return {n:n>600?Infinity:n,int:Math.round(int)};
}
const leEnd=(n,day)=>n>0&&n<600?loanOcc({...LE.l,day,...(day!==LE.l.day?{ex:null}:{})},n).pop()?.due||'':'';
function openLoanEdit(id){
  const l=S.loans.find(x=>x.id===id),sc=schemeOf(l),kaz=a=>a.cur==='KZT'&&a.kind!=='credit'&&a.kind!=='deposit',bal=loanBalance(l);
  LE={l,sc,by:'pay',touched:false,err:''};
  const T=sc==='bullet'?null:leTerm({sc,bal,rate:l.rate,pay:sc==='diff'?l.bodyPart:l.payment}),n=T&&isFinite(T.n)?T.n:'';
  const by=sc==='annuity'?[['pay','Платёж'],['rate','Ставку'],['bal','Остаток']]:sc==='equal'?[['pay','Платёж'],['bal','Остаток']]:null;
  const balF=numFld('le-bal','Остаток долга, ₸',bal);
  sheet(`<div id="leForm" style="display:flex;flex-direction:column;gap:12px"><h3>Изменить: ${esc(l.name)}</h3>
    <div class="fld"><label for="le-n">Название</label><input id="le-n" value="${esc(l.name)}"></div>
    ${sc==='bullet'?`<div class="two">${dateFld('le-end','Вернуть до',l.endDate)}${numFld('le-rd','Ставка, % в день',Math.round(l.rate/365*1000)/1000)}</div>${balF}`:
     `<div class="two">${numFld('le-p',sc==='diff'?'Тело в платеже, ₸':'Платёж в месяц, ₸',sc==='diff'?l.bodyPart:l.payment)}${balF}</div>
      <div class="two">${sc==='equal'?'':numFld('le-r','Ставка, % годовых',l.rate)}${numFld('le-d','День платежа',l.day)}</div>
      <div class="two">${numFld('le-k','Осталось платежей',n)}${dateFld('le-end','Последний платёж',n?leEnd(n,l.day):'')}</div>
      ${by?`<div class="fld"><label>Если меняю срок, пересчитать</label>${segBtns('leBy',by,'pay')}</div>`:''}
      <div class="note" id="leOut"></div>`}
    <span class="small muted">Остаток возьмите из приложения банка: долг подстроится, история платежей не изменится.</span>
    ${accSelect('le-acc',l.acc,kaz,'С какой карты платить')}
    ${sc==='bullet'?'':`<div class="fld"><label for="le-t">Время напоминания</label><input id="le-t" type="time" value="${l.time||'10:00'}"></div>`}
    <p id="serr" class="err" style="padding:0" hidden></p>
    <div id="leDel"><div class="two"><button class="btn danger" data-act="loanDel1" data-arg="${id}">Удалить</button><button class="btn" data-act="loanSave" data-arg="${id}">Сохранить</button></div></div></div>`,'Изменить кредит');
  if(sc!=='bullet') leNote();
}
function leNote(){
  const o=$('#leOut');if(!o)return;const x=leRead(),t=leTerm(x);
  if(LE.err){o.innerHTML=`<span class="exp">${LE.err}</span>`;return}
  if(!isFinite(t.n)){o.innerHTML='<span class="exp">Платёж не покрывает проценты: с такими цифрами кредит не закроется.</span>';return}
  if(!t.n){o.textContent='Остаток 0: кредит закрыт.';return}
  const end=leEnd(t.n,x.day),first=x.sc==='diff'?x.pay+x.bal*x.rate/1200:x.pay;
  o.innerHTML=`${x.sc==='diff'?'Ближайший платёж':'Платёж'} <b>${money(first)}</b>, осталось <b>${t.n}</b>, закроется <b>${end?fmtDate(end)+' '+end.slice(0,4):'—'}</b>.${t.int?` Переплата впереди <b class="exp">${money(t.int)}</b>.`:''}`;
}
function leSolve(){ // срок задан: подобрать платёж, ставку или остаток
  const x=leRead(),n=Math.round(num(val('le-k'))),set=(id,v)=>{$('#'+id).value=v};LE.err='';
  if(!(n>=1&&n<600)){LE.err='Укажите, сколько платежей осталось: от 1 до 599.';return}
  if(LE.sc==='diff') return set('le-p',Math.ceil(x.bal/n));
  if(LE.by==='pay') return set('le-p',Math.ceil(LE.sc==='equal'?x.bal/n:annuity(x.bal,x.rate,n)));
  if(LE.by==='bal') return set('le-bal',Math.floor(LE.sc==='equal'?x.pay*n:pvAnnuity(x.pay,x.rate,n)));
  if(x.pay*n<x.bal){LE.err=`${n} платежей по ${money(x.pay)} — это ${money(x.pay*n)}, меньше остатка ${money(x.bal)}. Увеличьте срок или платёж.`;return}
  let lo=0,hi=300;for(let i=0;i<60;i++){const mid=(lo+hi)/2;annuity(x.bal,mid,n)>x.pay?hi=mid:lo=mid}
  set('le-r',Math.floor(lo*100)/100);
}
function leInput(id){
  const day=leRead().day;
  if(id==='le-end'){const e=val('le-end');if(!e)return;LE.touched=true;$('#le-k').value=loanOcc({...LE.l,day}).filter(o=>o.due.slice(0,7)<=e.slice(0,7)).length||'';leSolve();if(!num(val('le-k')))LE.err='Эта дата раньше ближайшего платежа.'}
  else if(id==='le-k'){LE.touched=true;leSolve();if(!LE.err)$('#le-end').value=leEnd(Math.round(num(val('le-k'))),day)}
  else if(id==='le-d'){$('#le-end').value=leEnd(num(val('le-k')),day)}
  else if(['le-p','le-r','le-bal'].includes(id)){
    if(LE.touched&&id!==(LE.sc==='diff'?'le-p':LE_FLD[LE.by])) leSolve();
    else{LE.touched=false;LE.err='';const t=leTerm(leRead());$('#le-k').value=isFinite(t.n)?t.n:'';$('#le-end').value=isFinite(t.n)?leEnd(t.n,day):''}
  }
  leNote();
}
document.addEventListener('input',e=>{if(LE&&LE.sc!=='bullet'&&e.target.closest&&e.target.closest('#leForm'))leInput(e.target.id)});
Object.assign(ACT,{
  leBy:(a,b)=>{LE.by=a;document.querySelectorAll('[data-act="leBy"]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(LE.touched){leSolve();leNote()}},
  loanSave:a=>{const l=S.loans.find(x=>x.id===a),sc=schemeOf(l);if(sc!=='bullet'&&LE.err)return serr(LE.err);
    l.name=val('le-n').trim()||l.name;l.acc=val('le-acc');if(val('le-t'))l.time=val('le-t');
    {const nb=num(val('le-bal'));if(val('le-bal')!==''&&nb!==loanBalance(l))l.adj=(l.adj||0)+(nb-loanBalance(l))}
    if(sc==='bullet'){l.endDate=val('le-end')||l.endDate;l.rate=num(val('le-rd'))*365;l.day=+l.endDate.slice(8)}
    else{const d=leRead().day;if(val('le-d')&&d!==l.day){l.day=d;delete l.ex}
      if(sc!=='equal')l.rate=num(val('le-r'));if(sc==='diff')l.bodyPart=num(val('le-p'))||l.bodyPart;else l.payment=num(val('le-p'))||l.payment}
    save();closeSheet();render();const end=loanBalance(l)>0&&loanPlan(l).end;toast(end?`Кредит сохранён. Закроется ${fmtDate(end)} ${end.slice(0,4)}`:'Кредит сохранён')}
});

// ---------- 3. План и прогноз: правка и «смогу или нет» ----------
const FC_MAX=36;
// вывод по прогнозу: хватает ли денег и что сделать, если нет
function fitNote(rows){
  const f=fcFit(rows),M=m=>upFirst(mIn(m));
  if(f.state==='no') return `<div class="note" style="background:var(--exp-soft)"><b class="exp">Не смогу: ${mIn(f.low.m)} не хватит ${money(-f.low.cash)}.</b> Чтобы хватило, тратьте в месяц на ${money(Math.ceil(f.cut/1000)*1000)} меньше, перенесите покупку или найдите доп. доход.</div>`;
  if(f.state==='goals') return `<div class="note" style="background:var(--warn-soft)"><b>Смогу, но на все цели отложить не успею.</b> ${M(f.lowF.m)} не хватит ${money(-f.lowF.free)} сверх отложенного. Сдвиньте срок цели или уменьшите сумму.</div>`;
  return `<div class="note" style="background:var(--inc-soft)"><b class="inc">Смогу: денег хватает на все платежи и цели.</b> Самый низкий остаток — ${money(f.low.cash)} ${mIn(f.low.m)}.</div>`;
}
const fcShort=()=>{const f=fcFit(forecast(12));return f.state==='no'?`Не хватит ${money(-f.low.cash)} ${mIn(f.low.m)}`:'Денег хватает'};
// отдельная задумка при остальных включённых: x может быть ещё не сохранена
function itemFit(x,base,n){
  const rest=(S.fcItems||[]).filter(i=>i.id!==x.id),run=(it,h)=>fcFit(fcApply(base.slice(0,Math.min(FC_MAX,h)),it)),at=m=>base.findIndex(r=>r.m===m)+1;
  if(x.type==='income') return {ok:true,text:''};
  if(!at(x.m)&&x.rep!=='month') return {ok:true,text:x.m<curM?'месяц уже прошёл':''};
  const h=Math.max(n,at(x.m)),without=run(rest,h),w=run([...rest,{...x,on:true}],h);
  if(w.state==='yes') return {ok:true,text:'смогу'};
  if(w.state==='goals') return {ok:true,text:without.state==='goals'?'смогу, но не на все цели хватит':'смогу, если взять из денег на цели'};
  if(without.state==='no') return {ok:false,text:'не хватает и без этого'};
  if(x.rep!=='month') for(let i=at(x.m);i<base.length;i++) if(run([...rest,{...x,on:true,m:base[i].m}],Math.max(n,i+1)).state!=='no') return {ok:false,text:`не хватит ${money(-w.low.cash)}, получится ${mIn(base[i].m)}`};
  return {ok:false,text:`не хватит ${money(-w.low.cash)} ${mIn(w.low.m)}`};
}
const itemWhen=x=>x.rep==='month'?`каждый месяц с ${mGen(x.m)}${x.till?' по '+mName(x.till).toLowerCase():''}`:mIn(x.m);
function itemsCard(base,n){
  const L=[...(S.fcItems||[])].sort((a,b)=>a.m.localeCompare(b.m));
  return `<section class="card"><div class="card-h"><h2>Смогу или нет?</h2><span>проверка покупок</span></div>
    ${L.length?L.map(x=>{const f=itemFit(x,base,n);return `<div class="srow ${x.on===false?'off':''}"><button class="txmain" data-act="fcItem" data-arg="${x.id}"><div class="t"><b>${esc(x.name)}</b><span>${itemWhen(x)}</span>${f.text?`<span class="${f.ok?'inc':'exp'}">${f.text}</span>`:''}</div><b class="${x.type==='income'?'inc':'exp'}" style="white-space:nowrap">${x.type==='income'?'+':'−'}${money(x.amount)}</b></button><input type="checkbox" class="switch" data-fcsw="${x.id}" aria-label="Учитывать «${esc(x.name)}»" ${x.on===false?'':'checked'}></div>`}).join(''):`<div class="card-b"><span>Добавьте покупку, поездку или новый ежемесячный платёж: прогноз сразу покажет, хватит ли денег и с какого месяца это по силам. В операции ничего не запишется.</span></div>`}
    <div class="card-f">${more('+ Трата','fcItemNew','expense')}${more('+ Доход','fcItemNew','income')}</div></section>`;
}
let FI=null;
function openFcItem(){
  const x=FI,v=id=>val(id),ms=Array.from({length:FC_MAX},(_,i)=>mAddM(curM,i));if(x.m<curM)ms.unshift(x.m);
  const opt=(L,c)=>L.map(m=>`<option value="${m}" ${m===c?'selected':''}>${mName(m)}</option>`).join('');
  sheet(`<div id="fiForm" style="display:flex;flex-direction:column;gap:12px"><h3>${x.id?'Изменить':x.type==='income'?'Новый доход':'Новая трата'}</h3>
    ${segBtns('fiType',[['expense','Трата'],['income','Доход']],x.type)}
    <div class="fld"><label for="fi-n">Название</label><input id="fi-n" value="${esc(x.name||'')}" placeholder="${x.type==='income'?'Премия, подработка…':'Отпуск, телефон, ремонт…'}"></div>
    ${numFld('fi-a',x.rep==='month'?'Сумма в месяц, ₸':'Сумма, ₸',x.amount||'')}
    ${segBtns('fiRep',[['once','Один раз'],['month','Каждый месяц']],x.rep)}
    <div class="${x.rep==='month'?'two':''}"><div class="fld"><label for="fi-m">${x.rep==='month'?'С месяца':'Месяц'}</label><select id="fi-m">${opt(ms,x.m)}</select></div>${x.rep==='month'?`<div class="fld"><label for="fi-t">По месяц</label><select id="fi-t"><option value="">без срока</option>${opt(ms,x.till)}</select></div>`:''}</div>
    <div class="note" id="fiOut"></div><p id="serr" class="err" style="padding:0" hidden></p>
    <div class="two">${x.id?'<button class="btn danger" data-act="fiDel">Удалить</button>':'<button class="btn out" data-act="closeSheet">Отмена</button>'}<button class="btn" data-act="fiSave">Сохранить</button></div></div>`,'Покупка в прогнозе');
  fiNote();
}
function fiRead(){FI.name=val('fi-n').trim();FI.amount=calc(val('fi-a'))||0;FI.m=val('fi-m');if($('#fi-t'))FI.till=val('fi-t')}
function fiNote(){
  const o=$('#fiOut');if(!o)return;if(!FI.amount){o.textContent='Введите сумму: сразу скажу, хватит ли денег.';return}
  const base=FI.base||(FI.base=forecastBase(FC_MAX));
  if(FI.type==='income'){const {base:_,...x}=FI,h=Math.max(R.fcN,base.findIndex(r=>r.m===x.m)+1),f=fcFit(fcApply(base.slice(0,h),[...(S.fcItems||[]).filter(i=>i.id!==x.id),{...x,on:true}]));o.innerHTML=f.state==='no'?`<b class="exp">Всё равно не хватит ${money(-f.low.cash)} ${mIn(f.low.m)}.</b>`:'<b class="inc">С этим доходом денег хватает.</b>';return}
  const f=itemFit(FI,base,R.fcN);o.innerHTML=f.text?`<b class="${f.ok?'inc':'exp'}">${upFirst(f.text)}.</b>`:'';
}
document.addEventListener('input',e=>{if(FI&&e.target.closest&&e.target.closest('#fiForm')){fiRead();fiNote()}});
document.addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.fcsw;if(!id)return;const x=(S.fcItems||[]).find(i=>i.id===id);if(x){x.on=e.target.checked;save();render()}});

// месяц прогноза: доходы и расходы можно вписать свои
function openFcMonth(m){
  if(planMonth(m)) return openPlanMonth(m);
  const i=monthsBetween(TODAY,pdate(m+'-01')),r=forecastBase(i+1)[i],ed=(S.fcEdit||{})[m],cur=m===curM;
  const items=(S.fcItems||[]).filter(x=>x.on!==false&&fcItemIn(x,m)),loans=activeLoans().flatMap(l=>loanSchedule(l).filter(x=>x.date.slice(0,7)===m).map(x=>({n:l.name,...x})));
  sheet(`<h3>${mName(m)}</h3><span class="small muted">${cur?'Сколько ещё ждёте и потратите до конца месяца.':ed?'Суммы вписаны вами.':`Сейчас это расчёт: регулярные платежи плюс обычные траты ≈ ${money(variableSpend())}. Впишите свои цифры, и прогноз пересчитается.`}</span>
    <div class="two">${numFld('fm-i','Доходы, ₸',Math.round(r.inc))}${numFld('fm-e','Расходы, ₸',Math.round(r.exp))}</div>
    <label class="row"><span>И на все следующие месяцы<br><span class="small muted">кроме тех, где есть годовой план</span></span><input type="checkbox" class="switch" id="fm-all"></label>
    ${loans.length?`<div class="note" style="display:flex;flex-direction:column;gap:4px"><b>Кредиты, отдельно от расходов</b>${loans.map(x=>`<div class="row"><span>${esc(x.n)}, ${fmtDate(x.date)}</span><b>${money(x.pay)}</b></div>`).join('')}</div>`:''}
    ${items.length?`<div class="note" style="display:flex;flex-direction:column;gap:4px"><b>Из «Смогу или нет?»</b>${items.map(x=>`<div class="row"><span>${esc(x.name)}</span><b>${x.type==='income'?'+':'−'}${money(x.amount)}</b></div>`).join('')}</div>`:''}
    <div class="two">${ed?`<button class="btn out" data-act="fcMonthReset" data-arg="${m}">Вернуть расчёт</button>`:'<button class="btn out" data-act="closeSheet">Отмена</button>'}<button class="btn" data-act="fcMonthSave" data-arg="${m}">Сохранить</button></div>`,'Месяц прогноза');
  FM={inc:Math.round(r.inc),exp:Math.round(r.exp)};
}
let FM=null;
// месяц годового плана: все категории сразу
function openPlanMonth(m){
  const y=m.slice(0,4),i=+m.slice(5,7)-1,p=planOf(y);if(!p) return;
  const side=(s,title)=>{const o=p[s]||{},cs=Object.keys(o).sort((a,b)=>(+o[b][i]||0)-(+o[a][i]||0));
    return cs.length?`<div class="row"><b>${title}</b><b id="pm-${s}"></b></div>${cs.map(c=>`<div class="srow" style="padding:4px 0;border:0"><span>${esc(c)}</span><input inputmode="decimal" data-pm="${s}|${esc(c)}" value="${o[c][i]||''}" placeholder="0" aria-label="${esc(c)}"></div>`).join('')}`:''};
  sheet(`<div id="pmForm" style="display:flex;flex-direction:column;gap:10px"><h3>План: ${mName(m)}</h3>${side('inc','Доходы')}${side('exp','Расходы')}
    <div class="row"><span>Останется</span><b id="pm-left"></b></div><span class="small muted">Новая категория добавляется в «Плане на год» кнопками «+ Доход» и «+ Расход».</span>
    <div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn" data-act="planMonthSave" data-arg="${m}">Сохранить</button></div></div>`,'План на месяц');
  pmTotals();
}
function pmTotals(){
  const s={inc:0,exp:0};document.querySelectorAll('[data-pm]').forEach(e=>{s[e.dataset.pm.slice(0,3)]+=calc(e.value)||0});
  for(const t of ['inc','exp']){const e=$('#pm-'+t);if(e)e.textContent=money(s[t])}
  const l=$('#pm-left');l.textContent=sgn(s.inc-s.exp);l.className=s.inc<s.exp?'exp':'inc';
}
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.pm)pmTotals()});
function planFitCard(y){
  const last=monthsBetween(TODAY,new Date(+y,11,1))+1;if(last<1||last>FC_MAX) return '';
  return card('Смогу или нет?',`деньги до конца ${y} года`,fitNote(forecast(last))+`<span class="small muted">С учётом денег на счетах, кредитов, целей и задуманных покупок.</span>`,more('Подробный прогноз','planTab','fc'));
}
Object.assign(ACT,{
  fcItem:id=>{FI={...S.fcItems.find(x=>x.id===id)};openFcItem()},
  fcItemNew:t=>{FI={type:t,rep:'once',m:mAddM(curM,1),on:true};openFcItem()},
  fiType:a=>{fiRead();FI.type=a;openFcItem()}, fiRep:a=>{fiRead();FI.rep=a;openFcItem()},
  fiSave:()=>{fiRead();if(!FI.name)return serr('Введите название.');if(!(FI.amount>0))return serr('Введите сумму.');if(FI.rep==='month'&&FI.till&&FI.till<FI.m)return serr('Последний месяц раньше первого.');
    const {base,...x}=FI;if(x.rep!=='month')delete x.till;S.fcItems=S.fcItems||[];
    if(x.id)S.fcItems[S.fcItems.findIndex(i=>i.id===x.id)]=x;else S.fcItems.push({...x,id:uid()});FI=null;save();closeSheet();render();toast(`«${x.name}»: ${fcShort().toLowerCase()}`)},
  fiDel:()=>{const i=S.fcItems.findIndex(x=>x.id===FI.id),[x]=S.fcItems.splice(i,1);UNDO=()=>S.fcItems.splice(i,0,x);FI=null;save();closeSheet();render();toast(`«${x.name}» убрана из прогноза`,'Отменить','undoEdit')},
  fcMonth:openFcMonth,
  fcMonthSave:m=>{const v={inc:calc(val('fm-i'))||0,exp:calc(val('fm-e'))||0},all=$('#fm-all').checked;S.fcEdit={...S.fcEdit};
    const part={...((S.fcEdit||{})[m]||{})};for(const f of ['inc','exp'])if(all||v[f]!==FM[f])part[f]=v[f];
    if(Object.keys(part).length)S.fcEdit[m]=part;
    if(all)for(let i=1,x=nextM(m);i<FC_MAX;i++,x=nextM(x))S.fcEdit[x]={...v};
    save();closeSheet();render();toast(`${mName(m)} сохранён. ${fcShort()}`)},
  fcMonthReset:m=>{const old={...S.fcEdit};S.fcEdit={...S.fcEdit};delete S.fcEdit[m];UNDO=()=>{S.fcEdit=old};save();closeSheet();render();toast(`${mName(m)}: снова расчёт`,'Отменить','undoEdit')},
  fcResetAll:()=>{const old=S.fcEdit;S.fcEdit={};UNDO=()=>{S.fcEdit=old};save();render();toast('Все месяцы снова считаются сами','Отменить','undoEdit')},
  planMonth:openPlanMonth,
  planMonthSave:m=>{const p=planOf(m.slice(0,4)),i=+m.slice(5,7)-1;document.querySelectorAll('[data-pm]').forEach(e=>{const [s,c]=planArg(e.dataset.pm);if(p[s]&&p[s][c])p[s][c][i]=Math.round(calc(e.value)||0)});
    save();closeSheet();render();toast(`План на ${mName(m).toLowerCase()} сохранён. ${fcShort()}`)}
});
