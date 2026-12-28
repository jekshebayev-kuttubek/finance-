// ================= core: data + calculations (будет перенесено в APK без изменений) =================
const TODAY = (()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())})();   // реальная дата устройства
const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const MONTHS_G = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const nf = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
const nf2 = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
// Валюты: код, символ, символ перед числом?, дробная часть?
const CUR = {KZT:{s:'₸',n:'Тенге'},USD:{s:'$',n:'Доллар США',pre:true,dec:true},EUR:{s:'€',n:'Евро',pre:true,dec:true},RUB:{s:'₽',n:'Рубль'},KGS:{s:'сом',n:'Сом'},CNY:{s:'¥',n:'Юань',pre:true,dec:true}};
const SYM = Object.fromEntries(Object.entries(CUR).map(([k,v])=>[k,v.s]));
const money = (n,cur='KZT') => { const c=CUR[cur]||{s:cur}; const v=c.dec?nf2.format(n):nf.format(Math.round(n)); return c.pre?(n<0?'−':'')+c.s+(c.dec?nf2.format(Math.abs(n)):nf.format(Math.abs(Math.round(n)))):v+' '+c.s };
const sgn = (n,cur='KZT') => (n>0?'+':n<0?'−':'') + money(Math.abs(n),cur);
const k = n => Math.abs(n)>=1000? nf.format(Math.round(n/1000))+'k' : nf.format(Math.round(n));
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const ym = d => d.slice(0,7);
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid = () => Math.random().toString(36).slice(2,9);
const $ = s => document.querySelector(s);
const num = s => Number(String(s??'').replace(/\s/g,'').replace(',','.').replace(/[^\d.\-]/g,''))||0;
const TODAY_ISO = iso(TODAY), curM = TODAY_ISO.slice(0,7);
const nowHM = () => {const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const stamp = o => o.date+' '+(o.time||'00:00');            // для сортировки по дате и времени
const byStampDesc = (a,b) => stamp(b).localeCompare(stamp(a));
function prevM(m){const [y,mo]=m.split('-').map(Number);return iso(new Date(y,mo-2,1)).slice(0,7)}
function nextM(m){const [y,mo]=m.split('-').map(Number);return iso(new Date(y,mo,1)).slice(0,7)}
function mName(m){const [y,mo]=m.split('-').map(Number);return MONTHS[mo-1]+' '+y}
function mShort(m){return MONTHS[Number(m.slice(5))-1].slice(0,3)}
// ---------- периоды: произвольный диапазон дат «с — по» ----------
const pdate = s => {const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays = (s,n) => {const x=pdate(s);x.setDate(x.getDate()+n);return iso(x)};
const eomOf = s => {const x=pdate(s);return iso(new Date(x.getFullYear(),x.getMonth()+1,0))};
const daysIn = (f,t) => Math.round((pdate(t)-pdate(f))/864e5)+1;
// диапазон состоит из целых месяцев? → сколько месяцев, иначе 0
function wholeMonths(f,t){if(f.slice(8)!=='01'||t!==eomOf(t))return 0;return monthsBetween(pdate(f),pdate(t))+1}
// сдвинуть период на его же длину вперёд/назад (месяц → месяц, квартал → квартал, 10 дней → 10 дней)
const mAdd = (s,n) => {const x=pdate(s);return iso(new Date(x.getFullYear(),x.getMonth()+n,1))};
function shiftRange(f,t,dir){const n=wholeMonths(f,t);if(n){const a=mAdd(f,dir*n);return [a,eomOf(mAdd(a,n-1))]}const L=daysIn(f,t);return [addDays(f,dir*L),addDays(t,dir*L)]}
// тот же период год назад
function yoyRange(f,t){const n=wholeMonths(f,t);const back=s=>{const x=pdate(s);const y=new Date(x.getFullYear()-1,x.getMonth(),1);return iso(new Date(y.getFullYear(),y.getMonth(),Math.min(x.getDate(),new Date(y.getFullYear(),y.getMonth()+1,0).getDate())))};return [back(f),n?eomOf(back(t)):back(t)]}
const dShort = s => {const x=pdate(s);return x.getDate()+' '+MONTHS_G[x.getMonth()].slice(0,3)+(x.getFullYear()!==TODAY.getFullYear()?' '+x.getFullYear():'')};
// подпись периода: «Октябрь 2026», «4 кв. 2026», «2026 год», «1 окт — 15 окт»
function rangeLabel(f,t){
  if(!f&&!t) return 'Всё время';
  if(!f||f<='0000') return 'по '+dShort(t); if(!t||t>='9999') return 'с '+dShort(f);
  if(f===t) return dShort(f)+(f===TODAY_ISO?' (сегодня)':'');
  const n=wholeMonths(f,t),y=f.slice(0,4),mo=+f.slice(5,7);
  if(n===1) return mName(f.slice(0,7));
  if(n===3&&(mo-1)%3===0) return ((mo-1)/3+1)+' кв. '+y;
  if(n===12&&mo===1) return y+' год';
  if(n) return mShort(f.slice(0,7))+(t.slice(0,4)!==y?' '+y:'')+' — '+mShort(t.slice(0,7))+' '+t.slice(0,4);
  return dShort(f)+' — '+dShort(t);
}
// короткая подпись для столбца таблицы
function rangeShort(f,t){
  const n=wholeMonths(f,t),y=f.slice(0,4),mo=+f.slice(5,7),yy=y!==String(TODAY.getFullYear())?' '+y:'';
  if(n===1) return mShort(f.slice(0,7))+yy;
  if(n===3&&(mo-1)%3===0) return 'К'+((mo-1)/3+1)+yy;
  if(n===12&&mo===1) return y;
  if(n){const ty=t.slice(0,4),cy=String(TODAY.getFullYear());return mShort(f.slice(0,7))+(y!==ty?" '"+y.slice(2):'')+'–'+mShort(t.slice(0,7))+(y!==ty||ty!==cy?" '"+ty.slice(2):'')}
  const d=s=>{const x=pdate(s);return x.getDate()+'.'+pad(x.getMonth()+1)};
  return f===t?d(f)+yy:d(f)+'–'+d(t)+yy;
}
function fmtDate(d){const x=new Date(d);return x.getDate()+' '+MONTHS_G[x.getMonth()]}
function monthsBetween(a,b){return (b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()}
function addMonths(dateIso,n,day){const d=new Date(dateIso);return iso(new Date(d.getFullYear(),d.getMonth()+n,day||d.getDate()))}

// ================= demo data =================
const EXP_CATS=['Продукты','Кафе','Транспорт','Автомобиль','Аренда','Связь','Спорт','Развлечения','Одежда','Здоровье','Бытовое','Подарки','Подписки','Отдых','Техника','Образование','Дети','Комиссии','Другое'];
const INC_CATS=['Зарплата','Подработка','Бизнес','Подарок','Кэшбэк','Проценты по депозиту','Другое'];
// Подкатегории: в операции хранится ключ «Главная › Подкатегория» (или просто «Главная»)
const SEP=' › ';
const mainOf=c=>String(c||'').split(SEP)[0];
const subOf=c=>String(c||'').split(SEP)[1]||'';
const ckey=(m,sub)=>sub?m+SEP+sub:m;
const subsOf=m=>(S.subcats&&S.subcats[m])||[];
const catOptions=type=>(type==='income'?INC_CATS:EXP_CATS).flatMap(m=>[m,...subsOf(m).map(x=>ckey(m,x))]);
const LOAN_KINDS={credit:'Кредит',installment:'Рассрочка',mortgage:'Ипотека',auto:'Автокредит',micro:'Микрокредит'};
function demo(){
  const accounts=[
    {id:'kaspi',name:'Kaspi Gold',kind:'card',cur:'KZT',start:150000},
    {id:'halyk',name:'Halyk карта',kind:'card',cur:'KZT',start:30000},
    {id:'cash',name:'Наличные',kind:'cash',cur:'KZT',start:45000},
    {id:'env',name:'Конверт дома',kind:'cash',cur:'KZT',start:150000},
    {id:'usd',name:'Freedom USD',kind:'card',cur:'USD',start:900},
    {id:'dep',name:'Депозит Kaspi',kind:'deposit',cur:'KZT',start:290000,rate:14},
    {id:'jusan',name:'Jusan (старая карта)',kind:'card',cur:'KZT',start:15000,archived:true},
    {id:'cc',name:'Кредитка Halyk',kind:'credit',cur:'KZT',start:-60000,limit:500000,dueDay:25,graceDays:55,rate:30,minPct:5}
  ];
  const loans=[
    {id:'kcred',name:'Кредит Kaspi',kind:'credit',start:1400000,rate:18,payment:62000,day:15,acc:'kaspi'},
    {id:'inst',name:'Рассрочка: телефон',kind:'installment',start:240000,rate:0,payment:30000,day:5,acc:'kaspi'},
    {id:'old',name:'Кредит Halyk (старый)',kind:'credit',start:27500,orig:300000,rate:20,payment:28000,day:20,acc:'halyk',date:'2025-08-20',paidOff:'2026-07-20'},
    {id:'micro',name:'Микрокредит',kind:'micro',scheme:'bullet',start:100000,rate:54.75,payment:0,day:9,acc:'kaspi',date:'2026-10-10',endDate:'2026-11-09'}
  ];
  const debts=[
    {id:'d1',dir:'owe',person:'Азамат',start:50000,cur:'KZT',due:'2026-11-30',note:'занял на ремонт'},
    {id:'d2',dir:'owed',person:'Ерлан',start:0,cur:'KZT',due:'2026-11-10',note:''},
    {id:'d3',dir:'owed',person:'Данияр',start:0,cur:'USD',due:'2026-12-31',note:'на билеты'}
  ];
  const ops=[]; const lb={kcred:1400000,inst:240000}; let seq=0;
  const TIME_OF={'Аренда':'10:05','Зарплата':'09:12','Связь':'08:40','Спорт':'19:20','Кафе':'13:25','Продукты':'18:45','Транспорт':'08:15','Развлечения':'21:10','Подписки':'03:00'};
  const tm=o=>o.cat&&TIME_OF[o.cat]?TIME_OF[o.cat]:o.type==='loan'?'11:30':o.type==='transfer'?'12:'+pad((seq*7)%60):pad(9+(seq*5)%12)+':'+pad((seq*13)%60);
  const months=[['2026-07',31,1.05],['2026-08',31,.95],['2026-09',30,1],['2026-10',Math.min(21,Math.max(1,TODAY.getDate())),1.1]];
  for(const [m,last,v] of months){
    const add=(d,o)=>{ if(d<=last){seq++; ops.push({id:uid(),date:m+'-'+pad(d),time:tm(o),...o})} };
    const E=(d,amount,cat,acc,x={})=>add(d,{type:'expense',amount:amount>=1000?Math.round(amount/100)*100:amount,cat,acc,...x});
    const I=(d,amount,cat,acc,x={})=>add(d,{type:'income',amount,cat,acc,...x});
    const T=(d,amount,acc,to,x={})=>add(d,{type:'transfer',amount,acc,to,...x});
    const L=(d,id)=>{ if(d>last) return; const l=loans.find(x=>x.id===id); const interest=Math.round(lb[id]*l.rate/1200); lb[id]-= (l.payment-interest); add(d,{type:'loan',amount:l.payment,loan:id,interest,acc:l.acc}) };
    E(1,150000,'Аренда','kaspi');
    E(2,24000*v,'Продукты','kaspi',{note:'Magnum'});
    E(3,10000*v,'Кафе','cash');
    I(5,520000,'Зарплата','kaspi');
    L(5,'inst');
    T(5,40000,'kaspi','cash',{note:'Снял наличные'});
    T(5,25000,'kaspi','halyk');
    T(6,m==='2026-10'?70000:60000,'kaspi','dep',{note:'На подушку'});
    E(7,6000,'Связь','kaspi');
    E(8,25000,'Спорт','kaspi',{note:'Абонемент'});
    if(m==='2026-10') E(9,27400,'Продукты','kaspi',{note:'Small',splits:[{cat:'Продукты',amount:18000},{cat:'Бытовое',amount:9400}]});
    else E(9,23000*v,'Продукты','kaspi');
    E(10,13000,'Транспорт','halyk');
    E(11,15000*v,'Кафе','cc');
    E(12,20,'Подписки','usd',{note:'ChatGPT'});
    E(14,15000*v,'Развлечения','cash');
    L(15,'kcred');
    E(16,25000*v,'Продукты','cc');
    if(m==='2026-07'){add(20,{type:'loan',loan:'old',amount:28000,interest:500,acc:'halyk',note:'Последний платёж'});E(8,5000,'Кафе','jusan');T(25,10000,'jusan','kaspi',{note:'Закрыл Jusan'});E(17,38000,'Отдых','kaspi',{note:'Иссык-Куль, жильё',labels:['Отпуск']});E(18,18000,'Транспорт','kaspi',{note:'Дорога',labels:['Отпуск']});E(19,22000,'Кафе','cash',{labels:['Отпуск']});I(20,80000,'Подработка','kaspi')}
    if(m==='2026-08'){E(17,42000,'Бытовое','kaspi',{note:'Краска, инструменты',labels:['Ремонт']});E(24,26000,'Бытовое','cc',{note:'Смеситель',labels:['Ремонт']});add(20,{type:'debt',debt:'d3',kind:'out',amount:100,acc:'usd',note:'Дал в долг'})}
    if(m==='2026-09'){E(18,35000,'Одежда','cc');I(20,80000,'Подработка','kaspi');E(27,12000,'Подарки','cash',{labels:['ДР мамы']});add(10,{type:'debt',debt:'d2',kind:'out',amount:20000,acc:'kaspi',note:'Дал в долг'})}
    if(m==='2026-10'){add(10,{type:'loanIn',loan:'micro',amount:100000,acc:'kaspi',note:'Микрокредит'});E(12,14000,'Здоровье','kaspi');I(19,6200,'Кэшбэк','kaspi');add(3,{type:'debt',debt:'d2',kind:'in',amount:5000,acc:'kaspi',note:'Вернул часть'})}
    E(21,11000,'Транспорт','halyk');
    T(22,70000,'kaspi','cc',{note:'Погашение кредитки'});
    E(23,13000*v,'Кафе','cash');
    E(25,22000*v,'Продукты','kaspi');
    if(m!=='2026-10'){ops.push({id:uid(),type:'income',cat:'Проценты по депозиту',amount:0,acc:'dep',date:m+'-'+pad(last),time:'23:59',note:'Капитализация Депозит Kaspi',auto:true,_dep:true})}
  }
  ops.forEach(o=>{ if(o.date<'2026-10-01') o.cleared=true });
  const SUBMAP=o=>{const c=o.cat,d=+o.date.slice(8);if(c==='Продукты')return o.note?'Супермаркет':'Рынок';if(c==='Кафе')return o.acc==='cc'?'Кофе':d===23?'Доставка':'Обеды';if(c==='Транспорт'&&o.acc==='halyk')return d===10?'Такси':'Общественный';if(c==='Связь')return 'Мобильная';if(c==='Развлечения')return 'Кино';if(c==='Здоровье')return 'Аптека';if(c==='Подписки')return 'Сервисы';return ''};
  ops.forEach(o=>{ if(o.type==='expense'&&!o.splits){const sb=SUBMAP(o);if(sb)o.cat=ckey(o.cat,sb)} if(o.splits) o.splits.forEach(p=>{if(p.cat==='Продукты')p.cat='Продукты › Супермаркет'}) });
  { let b=290000; for(const o of [...ops].sort((x,y)=>stamp(x).localeCompare(stamp(y)))){ if(o._dep){o.amount=Math.round(b*14/1200);delete o._dep} b+= o.acc==='dep'?(o.type==='income'?o.amount:-o.amount):0; if(o.type==='transfer'&&o.to==='dep') b+=o.amount } }
  const D0={
    v:10, accounts, loans, ops, debts,
    rates:{USD:505,EUR:545,RUB:6.2,KGS:5.8,CNY:70}, ratesDate:'2026-10-21',
    subcats:{'Продукты':['Супермаркет','Рынок'],'Кафе':['Обеды','Кофе','Доставка'],'Транспорт':['Такси','Бензин','Общественный'],'Связь':['Мобильная','Интернет'],'Развлечения':['Кино','Игры'],'Здоровье':['Аптека','Врач'],'Подписки':['Сервисы'],'Зарплата':['Основная','Премия']},
    budgets:{'Транспорт › Такси':12000,'Кафе › Доставка':10000,'Продукты':110000,'Кафе':40000,'Транспорт':25000,'Связь':6000,'Спорт':25000,'Развлечения':20000,'Одежда':30000,'Здоровье':15000,'Бытовое':20000,'Подарки':15000,'Подписки':12000,'Аренда':150000},
    recurring:[
      {id:uid(),name:'Аренда',type:'expense',amount:150000,cat:'Аренда',acc:'kaspi',day:1,auto:true},
      {id:uid(),name:'Зарплата',type:'income',amount:520000,cat:'Зарплата',acc:'kaspi',day:5,auto:false},
      {id:uid(),name:'Мобильная связь',type:'expense',amount:6000,cat:'Связь › Мобильная',acc:'kaspi',day:7,auto:true},
      {id:uid(),name:'Абонемент в зал',type:'expense',amount:25000,cat:'Спорт',acc:'kaspi',day:8,auto:false,time:'19:00'},
      {id:uid(),name:'Страховка авто (ОГПО)',type:'expense',amount:32000,cat:'Транспорт',acc:'kaspi',freq:'year',month:3,day:12,auto:false,time:'12:00',created:'2026-07-01'},
      {id:uid(),name:'Мойка авто',type:'expense',amount:3000,cat:'Транспорт',acc:'cash',freq:'week',wday:6,day:1,auto:false,time:'11:00'},
      {id:uid(),name:'Курсы английского',type:'expense',amount:18000,cat:'Другое',acc:'halyk',day:18,auto:false,time:'18:00'},
      {id:uid(),name:'Интернет',type:'expense',amount:8000,cat:'Связь › Интернет',acc:'kaspi',day:26,auto:true},
      {id:uid(),name:'Яндекс Плюс',type:'expense',amount:2900,cat:'Подписки › Сервисы',acc:'kaspi',day:28,auto:true}
    ],
    goals:[
      {id:'cushion',name:'Подушка безопасности',auto:true},
      {id:'g1',name:'Новый ноутбук',target:600000,saved:150000,deadline:'2027-03-01',acc:'env'},
      {id:'g2',name:'Отпуск в Турции',target:1800,saved:300,deadline:'2027-07-01',acc:'usd'}
    ],
    ui:{home:{cash:true,capital:false,flow:true,forecast:true,accounts:true,upcoming:true,budget:true,recent:true}},
    pin:null, lastAuto:'2026-10-21', templates:[{id:'t1',name:'Кофе',type:'expense',amount:1500,cat:'Кафе › Кофе',acc:'kaspi'},{id:'t2',name:'Такси',type:'expense',amount:2000,cat:'Транспорт › Такси',acc:'kaspi'},{id:'t3',name:'Обед',type:'expense',amount:3500,cat:'Кафе › Обеды',acc:'kaspi'},{id:'t4',name:'Magnum',type:'expense',amount:15000,cat:'Продукты › Супермаркет',acc:'kaspi'}], cushionMonths:3, customCats:{expense:[],income:[]}
  };
  return demoShift(D0);
}
// Демо-данные написаны для октября 2026: сдвигаем все даты так, чтобы последний месяц демо был текущим
function demoShift(D0){
  const off=monthsBetween(new Date(2026,9,1),TODAY);
  const sh=s=>{if(!s||!off||!/^\d{4}-\d{2}-\d{2}/.test(s))return s;const [y,m,d]=s.split('-').map(Number);const dim=new Date(y,m-1+off+1,0).getDate();return iso(new Date(y,m-1+off,Math.min(d,dim)))};
  D0.ops.forEach(o=>{o.date=sh(o.date)});
  D0.loans.forEach(l=>{l.date=sh(l.date);l.paidOff=sh(l.paidOff);l.endDate=sh(l.endDate);if(l.endDate&&l.scheme==='bullet')l.day=+l.endDate.slice(8)});
  D0.debts.forEach(d=>{d.due=sh(d.due)});
  D0.goals.forEach(g=>{g.deadline=sh(g.deadline)});
  D0.recurring.forEach(r=>{r.created=sh(r.created)});
  Object.assign(D0,{ratesDate:TODAY_ISO,lastAuto:TODAY_ISO,realDate:TODAY_ISO,demo:true});
  return D0;
}
const KEY='myfin-demo-v10';
let S; try{ S=JSON.parse(localStorage.getItem(KEY)) }catch(e){}
if(!S||S.v!==10) S=demo();
// Свои категории пользователя добавляются к стандартным
// Готовые подкатегории: добавляются один раз (S.subDefaults), свои подкатегории пользователя сохраняются
const DEFAULT_SUBS={'Продукты':['Супермаркет','Рынок','Овощи и фрукты','Мясо и рыба'],'Кафе':['Обеды','Кофе','Доставка','Рестораны'],
  'Транспорт':['Такси','Общественный','Поезд и самолёт'],'Автомобиль':['Топливо','Мойка','ТО и ремонт','Запчасти','Шины','Парковка','Штрафы','Страховка','Налог'],
  'Аренда':['Квартира','Коммунальные'],'Связь':['Мобильная','Интернет','ТВ'],'Спорт':['Абонемент','Инвентарь'],'Развлечения':['Кино','Игры','Концерты','Хобби'],
  'Одежда':['Одежда','Обувь','Аксессуары'],'Здоровье':['Аптека','Врач','Анализы','Стоматолог'],'Бытовое':['Химия','Ремонт','Мебель','Посуда'],
  'Подарки':['Родным','Друзьям','Праздники'],'Подписки':['Сервисы','Музыка и видео'],'Отдых':['Жильё','Билеты','Экскурсии'],
  'Техника':['Телефон','Компьютер','Бытовая техника'],'Образование':['Курсы','Книги','Школа'],'Дети':['Садик','Игрушки','Одежда','Кружки'],'Комиссии':['Банк','Переводы'],
  'Зарплата':['Основная','Премия','Аванс'],'Подработка':['Фриланс','Разовая']};
function ensureSubs(){if(S.subDefaults)return;S.subcats=S.subcats||{};for(const [m,L] of Object.entries(DEFAULT_SUBS)){const cur=S.subcats[m]||[];S.subcats[m]=[...cur,...L.filter(x=>!cur.includes(x))]}S.subDefaults=1}
function mergeCats(){ensureSubs();const c=S.customCats||{expense:[],income:[]};for(const x of c.expense) if(!EXP_CATS.includes(x)) EXP_CATS.splice(EXP_CATS.length-1,0,x);for(const x of c.income) if(!INC_CATS.includes(x)) INC_CATS.splice(INC_CATS.length-1,0,x)}
mergeCats();
// auto=true: служебное сохранение (автозапись, загрузка из облака), не считается правкой пользователя
function save(auto){ if(!auto) S.savedAt=Date.now(); try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){} if(!auto) document.dispatchEvent(new Event('myfin:saved')) }

// ================= currency =================
const acc = id => S.accounts.find(a=>a.id===id);
const rate = cur => cur==='KZT'||!cur?1:(S.rates[cur]||1);
const toKZT = (amount,a) => amount*rate(a?.cur||'KZT');
const conv = (amount,from,to) => amount*rate(from)/rate(to);   // из валюты в валюту через тенге
const round2 = n => Math.round(n*100)/100;
// Фактический курс операции. A — валюта счёта, C — валюта покупки или второго счёта.
// Курс всегда показывается как «сколько тенге за 1 единицу валюты» (если тенге нет в паре — «A за 1 C»)
function fxBase(A,C){if(A==='KZT')return {per:C,unit:'KZT'};if(C==='KZT')return {per:A,unit:'KZT'};return rate(A)>=rate(C)?{per:A,unit:C}:{per:C,unit:A}}
function fxRate(A,C,amtA,amtC){if(!amtA||!amtC)return 0;return round4(fxBase(A,C).per===C?amtA/amtC:amtC/amtA)}
function fxAmountA(A,C,amtC,r){if(!amtC||!r)return 0;return round2(fxBase(A,C).per===C?amtC*r:amtC/r)}       // сколько в валюте счёта
function fxAmountC(A,C,amtA,r){if(!amtA||!r)return 0;return round2(fxBase(A,C).per===C?amtA/r:amtA*r)}       // сколько в валюте C
function fxDefault(A,C){const b=fxBase(A,C);return round4(rate(b.per)/rate(b.unit))}
const fxLabel=(A,C)=>{const b=fxBase(A,C);return `${SYM[b.unit]||b.unit} за 1 ${SYM[b.per]||b.per}`};
const round4=n=>Math.round(n*10000)/10000;
function rememberRate(A,C,r){if(!r||S.fxManual)return false;const b=fxBase(A,C);if(b.unit!=='KZT')return false;S.rates[b.per]=r;S.ratesDate=TODAY_ISO;return true}

// ================= balances =================
const isCash = a => a && a.kind!=='credit';
const parts = o => o.splits&&o.splits.length?o.splits:[{cat:o.cat,amount:o.amount}];
// Что делает операция со счётом: + приход, − расход
function effect(o,accId){
  let v=0;
  if(o.acc===accId){
    if(o.type==='income'||o.type==='loanIn'||(o.type==='debt'&&o.kind==='in')) v+=o.amount; else v-=o.amount;
  }
  if(o.type==='transfer'&&o.to===accId) v+=o.toAmount??o.amount;
  return v;
}
function accBalance(a,before){let b=a.start;for(const o of S.ops){if(before&&o.date>=before)continue;b+=effect(o,a.id)}return b}
function loanBalance(l,before){
  if(l.date&&before&&before<=l.date) return 0;          // новый кредит ещё не выдан на эту дату
  let b=l.start+(l.adj||0);
  for(const o of S.ops) if(o.type==='loan'&&o.loan===l.id&&(!before||o.date<before)) b-=o.amount-(o.interest||0);
  return Math.max(0,Math.round(b));
}
// Схемы погашения: annuity — равные платежи; diff — тело равными частями + проценты на остаток (платёж уменьшается);
// equal — рассрочка без процентов (сумма / срок); bullet — микрокредит одним платежом в конце (простые проценты по дням)
const LOAN_SCHEMES={annuity:'Аннуитет',diff:'Дифференцированный',equal:'Равными частями',bullet:'Одним платежом'};
const DEFAULT_SCHEME={credit:'annuity',mortgage:'annuity',auto:'annuity',installment:'equal',micro:'bullet'};
const schemeOf=l=>l.scheme||DEFAULT_SCHEME[l.kind]||'annuity';
function lastPayDate(l){const d=S.ops.filter(o=>o.type==='loan'&&o.loan===l.id).map(o=>o.date).sort().pop();return d||l.date||TODAY_ISO}
// Платежи по кредиту по месяцам. l.ex['YYYY-MM'] = {date, amount, acc, skip} — правка одного платежа.
// Операция платежа помнит, за какой срок она внесена (o.dueDate): оплата заранее или с опозданием закрывает нужный месяц
function loanPaid(l,m){return S.ops.some(o=>o.type==='loan'&&o.loan===l.id&&!o.early&&(o.dueDate||o.date).slice(0,7)===m)}
function loanOcc(l,max=600){ // предстоящие неоплаченные платежи, с сегодняшнего дня
  const out=[],ex=l.ex||{},paid=new Set(S.ops.filter(o=>o.type==='loan'&&o.loan===l.id&&!o.early).map(o=>(o.dueDate||o.date).slice(0,7)));
  for(let i=0,m=prevM(curM);out.length<max&&i<640;i++,m=nextM(m)){
    const e=ex[m]||{};if(e.skip||paid.has(m)||(!i&&!e.date)) continue;
    const due=dayIn(m,l.day),date=e.date||due;
    if(date<TODAY_ISO||(l.date&&due<=l.date)) continue;
    out.push({due,date,amount:e.amount,acc:e.acc});
  }
  return out;
}
function loanNext(l){ // следующий платёж: сумма, из неё проценты, дата
  const bal=loanBalance(l); if(bal<=0) return {amount:0,interest:0,date:null};
  const sc=schemeOf(l), r=l.rate/1200;
  if(sc==='bullet'){const days=Math.max(0,Math.round((new Date(l.endDate)-new Date(lastPayDate(l)))/864e5));const int=Math.round(bal*l.rate/36500*days);return {amount:bal+int,interest:int,date:l.endDate}}
  const oc=loanOcc(l,1)[0]||{date:nextDate(l.day)},{date,due,acc:payAcc}=oc,int=sc==='equal'?0:Math.round(bal*r);
  if(oc.amount) return {amount:Math.min(oc.amount,bal+int),interest:Math.min(int,oc.amount),date,due,payAcc};
  if(sc==='equal') return {amount:Math.min(l.payment,bal),interest:0,date,due,payAcc};
  if(sc==='diff') return {amount:Math.round(Math.min(l.bodyPart,bal)+int),interest:int,date,due,payAcc};
  return {amount:Math.min(l.payment,bal+int),interest:int,date,due,payAcc};
}
const loanInterestNow = l => loanNext(l).interest;
function loanPlan(l){ // сколько платежей осталось, переплата, дата окончания
  const bal=loanBalance(l), sc=schemeOf(l), r=l.rate/1200;
  if(bal<=0) return {n:0,interest:0,end:null};
  if(sc==='bullet'){const x=loanNext(l);return {n:1,interest:x.interest,end:l.endDate}}
  let n=0,int=0,b=bal;
  if(sc==='diff'){while(b>0.5&&n<600){int+=b*r;b-=Math.min(l.bodyPart,b);n++}}
  else if(sc==='equal'){n=Math.ceil(bal/l.payment)}
  else {const a=amortize(bal,l.rate,l.payment);n=a.n;int=a.interest}
  const end=n===Infinity?null:loanOcc(l,n).pop()?.due||null;
  return {n,interest:Math.round(int),end};
}
const monthlyLoanPay=l=>loanBalance(l)<=0||schemeOf(l)==='bullet'?0:loanNext({...l,ex:null}).amount;
const monthlyLoansTotal=()=>activeLoans().reduce((s,l)=>s+monthlyLoanPay(l),0);
// Архив: кредит закрыт (остаток 0) или убран в архив вручную; счёт в архиве скрыт из списков, но его операции остаются
const loanArchived=l=>!!l.archived||loanBalance(l)<=0;
const activeLoans=()=>S.loans.filter(l=>!loanArchived(l));
const debtArchived=d=>!!d.archived||debtBalance(d)<=0;
const liveAccs=(f=()=>true)=>S.accounts.filter(a=>!a.archived&&f(a));
// Кредитная карта: минимальный платёж и проценты, если не уложиться в льготный период
const cardDebt=a=>Math.max(0,-accBalance(a));
const cardMin=a=>{const d=cardDebt(a);return d?Math.min(d,Math.max(Math.round(d*(a.minPct??5)/100),3000)):0};
const cardInterestMonth=a=>Math.round(cardDebt(a)*(a.rate??30)/1200);
const annuity=(sum,rateY,n)=>{const r=rateY/1200;return r?sum*r/(1-Math.pow(1+r,-n)):sum/n};
// Долги: dir owed = мне должны, owe = я должен. Операции debt: kind out = деньги ушли со счёта, in = пришли на счёт
function debtBalance(d,before){
  let b=d.start;
  for(const o of S.ops){ if(o.type!=='debt'||o.debt!==d.id||(before&&o.date>=before)) continue;
    const v=o.debtAmount??o.amount;
    if(d.dir==='owed') b+= o.kind==='out'?v:-v; else b+= o.kind==='in'?v:-v; }
  return Math.max(0,round2(b));
}
const debtOps = d => S.ops.filter(o=>o.type==='debt'&&o.debt===d.id).sort((a,b)=>b.date.localeCompare(a.date));
function cashTotal(before){return S.accounts.filter(isCash).reduce((s,a)=>s+toKZT(accBalance(a,before),a),0)}
function netWorth(before){
  let assets=0,liab=0;
  for(const a of S.accounts){const b=toKZT(accBalance(a,before),a); if(b>=0) assets+=b; else liab-=b}
  for(const l of S.loans) if(!l.archived) liab+=loanBalance(l,before);
  for(const d of S.debts){ if(d.archived) continue; const v=debtBalance(d,before)*rate(d.cur); if(d.dir==='owed') assets+=v; else liab+=v }
  return {assets,liab,net:assets-liab};
}
// Цели: деньги цели лежат на счёте goal.acc, в его валюте
const goalCur = g => g.auto?'KZT':(acc(g.acc)?.cur||'KZT');
function goalsOnAccount(id){return S.goals.filter(g=>!g.auto&&g.acc===id).reduce((s,g)=>s+g.saved,0)}

// ================= monthly summary (ДДС и P&L) =================
const FIN_LABEL={loanIn:'Получен кредит',lendOut:'Дал в долг',lendBack:'Вернули мне долг',borrowIn:'Взял в долг',borrowBack:'Вернул долг'};
// summary('2026-10') — за месяц; summary('2026-10-01','2026-12-15') — за любой период
// OPF — операции, отобранные фильтром раздела; пока фильтр не задан, считаются все
let OPF=null;
const opsNow=()=>OPF||S.ops;
function summary(m,to){
  const inR=to?(d=>d>=m&&d<=to):(d=>ym(d)===m);
  const r={fxDiff:0,inc:{},exp:{},expSub:{},incSub:{},expCash:{},finIn:{},finOut:{},income:0,expense:0,expenseCash:0,loanPay:0,interest:0,body:0,cardPay:0,toDep:0,labels:{}};
  const addTo=(obj,key,v)=>obj[key]=(obj[key]||0)+v;
  for(const o of opsNow()){
    if(!inR(o.date)) continue;
    const a=acc(o.acc); const f=rate(a?.cur||'KZT');
    if(o.type==='income'){const v=o.amount*f;r.income+=v;addTo(r.inc,mainOf(o.cat),v);if(subOf(o.cat))addTo(r.incSub,o.cat,v)}
    if(o.type==='expense'){
      for(const p of parts(o)){const v=p.amount*f,mc=mainOf(p.cat);r.expense+=v;addTo(r.exp,mc,v);if(subOf(p.cat))addTo(r.expSub,p.cat,v); if(isCash(a)){r.expenseCash+=v;addTo(r.expCash,mc,v)}}
      for(const L of o.labels||[]) addTo(r.labels,L,o.amount*f);
    }
    if(o.type==='loan'){r.loanPay+=o.amount*f;r.interest+=(o.interest||0)*f;r.body+=(o.amount-(o.interest||0))*f}
    if(o.type==='loanIn') addTo(r.finIn,FIN_LABEL.loanIn,o.amount*f);
    if(o.type==='debt'){const d=S.debts.find(x=>x.id===o.debt);const key=d?.dir==='owed'?(o.kind==='out'?'lendOut':'lendBack'):(o.kind==='in'?'borrowIn':'borrowBack');
      addTo(o.kind==='in'?r.finIn:r.finOut,FIN_LABEL[key],o.amount*f)}
    if(o.type==='transfer'){const t=acc(o.to); if(t?.kind==='credit'&&isCash(a)) r.cardPay+=o.amount*f; if(t?.kind==='deposit') r.toDep+=o.amount*f;
      // обмен валюты по фактическому курсу: разница с курсом учёта
      if(t&&isCash(a)&&isCash(t)&&t.cur!==a?.cur) r.fxDiff+=toKZT(o.toAmount??o.amount,t)-o.amount*f}
  }
  const sum=o=>Object.values(o).reduce((s,v)=>s+v,0);
  r.finInTotal=sum(r.finIn); r.finOutTotal=sum(r.finOut);
  r.cashIn=r.income+r.finInTotal; r.cashOut=r.expenseCash+r.loanPay+r.cardPay+r.finOutTotal; r.net=r.cashIn-r.cashOut+r.fxDiff;
  r.profit=r.income-r.expense-r.interest;
  return r;
}
// Сколько потрачено по ключу бюджета (главная категория или подкатегория)
const spentFor=(key,sm)=>subOf(key)?(sm.expSub[key]||0):(sm.exp[key]||0);
function remainingRecurring(m){
  if(m!==curM) return {inc:0,out:0,items:[]};
  let inc=0,out=0; const items=[];
  const eom=iso(new Date(TODAY.getFullYear(),TODAY.getMonth()+1,0)), tmr=iso(new Date(TODAY.getTime()+864e5));
  for(const r of S.recurring) for(const x of recOcc(r,tmr,eom)){ if(recPaid(r,x.due)) continue; if(r.type==='income') inc+=x.amount; else out+=x.amount; items.push({...r,amount:x.amount,day:+x.date.slice(8)}) }
  for(const l of activeLoans()){ const x=loanNext(l); if(x.date&&ym(x.date)===curM&&x.date>TODAY_ISO){out+=x.amount;items.push({name:l.name,amount:x.amount,type:'expense',day:+x.date.slice(8)})} }
  return {inc,out,items};
}
function avgMonthlyOut(){const ms=[prevM(curM),prevM(prevM(curM)),prevM(prevM(prevM(curM)))];return ms.reduce((s,m)=>{const x=summary(m);return s+x.expense+x.loanPay},0)/ms.length}
const cushionTarget=()=>Math.round(avgMonthlyOut()*(S.cushionMonths||3)/10000)*10000;
const depositTotal=()=>S.accounts.filter(a=>a.kind==='deposit').reduce((s,a)=>s+toKZT(accBalance(a),a),0);
function dayIn(m,day){const [y,mo]=m.split('-').map(Number);return m+'-'+pad(Math.min(day||1,new Date(y,mo,0).getDate()))} // число месяца; 31-е в коротком месяце — последний день
function nextDate(day){const d=dayIn(curM,day);return d>TODAY_ISO?d:dayIn(nextM(curM),day)}
// Напоминания: ближайшие и просроченные платежи. acc — с какого счёта, time — во сколько
function upcoming(){
  const list=[];
  for(const l of activeLoans()){
    const x=loanNext(l); if(!x.date) continue;
    const base={name:l.name,amount:x.amount,kind:'loan',loan:l.id,acc:l.acc,time:l.time||'10:00',int:x.interest};
    if(schemeOf(l)!=='bullet') for(const m of [prevM(curM),curM]){const e=(l.ex||{})[m]||{},due=dayIn(m,l.day),date=e.date||due;
      if(date<TODAY_ISO&&(m===curM||e.date)&&!e.skip&&!loanPaid(l,m)&&(!l.date||l.date<due)) list.push({...base,date,due,amount:e.amount||loanNext({...l,ex:null}).amount,acc:e.acc||l.acc,moved:!!e.date,overdue:true})}
    list.push({...base,date:x.date,due:x.due||x.date,acc:x.payAcc||l.acc,moved:!!x.due&&x.due!==x.date,overdue:x.date<TODAY_ISO});
  }
  for(const a of liveAccs(a=>a.kind==='credit')) if(accBalance(a)<0&&a.remSkip!==nextDate(a.dueDay)) list.push({date:nextDate(a.dueDay),name:a.name+': погасить без процентов',amount:-accBalance(a),kind:'card',card:a.id,acc:null,time:null});
  for(const r of S.recurring){
    const base={name:r.name,amount:r.amount,kind:r.type==='income'?'income':'rec',auto:r.auto,rid:r.id,acc:r.acc,cur:acc(r.acc)?.cur,time:r.time||'09:00',freq:recLabel(r)};
    for(const x of recOcc(r,addDays(TODAY_ISO,-400),addDays(TODAY_ISO,-1)))
      if((!r.auto||x.moved)&&x.due>=(r.created||'')&&(x.moved||recPeriod(r,x.due)===recPeriod(r,TODAY_ISO))&&!recPaid(r,x.due)) list.push({...base,...x,overdue:true});
    const next=recOcc(r,TODAY_ISO,addDays(TODAY_ISO,800)).find(x=>!recPaid(r,x.due));
    if(next) list.push({...base,...next,paid:recPaid(r,TODAY_ISO)&&recPeriod(r,next.due)!==recPeriod(r,TODAY_ISO)});
  }

  for(const d of S.debts){const b=debtBalance(d); if(b>0&&!d.archived) list.push({date:d.due,name:(d.dir==='owe'?'Вернуть: ':'Вернёт: ')+d.person,amount:b,cur:d.cur,kind:d.dir,debt:d.id,acc:null,time:null,overdue:d.due<TODAY_ISO})}
  return list.sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')));
}
function allLabels(){const s=new Set();S.ops.forEach(o=>(o.labels||[]).forEach(l=>s.add(l)));return [...s]}
function amortize(balance,rateY,payment){
  const r=rateY/1200; let b=balance,n=0,int=0;
  const eps=Math.max(1,payment*0.005);
  while(b>eps&&n<600){const i=b*r; if(payment<=i) return {n:Infinity,interest:Infinity}; int+=i; b=b+i-payment; n++}
  return {n,interest:Math.round(int)};
}

// ================= actions (создание операций) =================
function addOp(o){ S.ops.push({id:uid(),date:TODAY_ISO,time:nowHM(),...o}); save() }
function payLoan(loanId,amount,interest,accId,date,early,dueDate){ addOp({type:'loan',loan:loanId,amount,interest,acc:accId,date,...(early?{early:true}:dueDate?{dueDate}:{})}) }
// Досрочное погашение: банк либо сокращает срок (платёж тот же), либо уменьшает платёж (срок тот же)
function earlyPreview(l,extra,mode){
  const bal=loanBalance(l),sc=schemeOf(l),before=loanPlan(l),nb=Math.max(0,bal-extra);
  if(nb<=0) return {closed:true,saved:before.interest};
  const tmp={...l,adj:(l.adj||0)-extra};               // кредит «как будто» после платежа
  if(mode==='payment'&&before.n>1){
    if(sc==='diff') tmp.bodyPart=Math.round(nb/before.n); else if(sc==='equal') tmp.payment=Math.ceil(nb/before.n); else tmp.payment=Math.round(annuity(nb,l.rate,before.n));
  }
  const after=(()=>{const save=S.loans;S.loans=S.loans.map(x=>x.id===l.id?tmp:x);const r=loanPlan(tmp);const nx=loanNext(tmp);S.loans=save;return {...r,next:nx.amount}})();
  return {closed:false,before,after,saved:Math.max(0,before.interest-after.interest),payment:tmp.payment,bodyPart:tmp.bodyPart,months:before.n-after.n};
}
function applyEarly(l,extra,mode){const p=earlyPreview(l,extra,mode);if(!p.closed&&mode==='payment'){if(schemeOf(l)==='diff')l.bodyPart=p.bodyPart;else l.payment=p.payment}return p}
function createLoan(f){ // f: {mode:'new'|'existing', name, kind, rate, payment, day, acc, sum, term, date, toAcc, purchaseCat}
  const l={id:uid(),name:f.name,kind:f.kind,scheme:f.scheme,rate:f.rate,payment:Math.round(f.payment||0),day:f.day,acc:f.acc,start:f.sum};
  if(f.bodyPart) l.bodyPart=f.bodyPart; if(f.endDate) l.endDate=f.endDate; if(f.since) l.date=f.since;
  if(f.mode==='new'){ l.date=f.date; l.term=f.term;
    if(f.toAcc){ addOp({type:'loanIn',loan:l.id,amount:f.sum,acc:f.toAcc,date:f.date,note:f.name});
      if(f.purchaseCat) addOp({type:'expense',cat:f.purchaseCat,amount:f.sum,acc:f.toAcc,date:f.date,note:'Покупка: '+f.name}) } }
  S.loans.push(l); save(); return l;
}
function createDebt(f){ // f: {dir, person, amount, cur, due, note, viaAcc, date}
  const d={id:uid(),dir:f.dir,person:f.person,start:f.viaAcc?0:f.amount,cur:f.cur,due:f.due,note:f.note||''};
  S.debts.push(d);
  if(f.viaAcc){ const a=acc(f.viaAcc); addOp({type:'debt',debt:d.id,kind:f.dir==='owed'?'out':'in',amount:round2(conv(f.amount,f.cur,a.cur)),debtAmount:f.amount,acc:a.id,date:f.date||TODAY_ISO,note:f.dir==='owed'?'Дал в долг':'Взял в долг'}) }
  save(); return d;
}
function settleDebt(debtId,amountDebtCur,accId,date,accAmount){ // возврат: мне вернули или я вернул; accAmount — фактически на счёте
  const d=S.debts.find(x=>x.id===debtId), a=acc(accId);
  addOp({type:'debt',debt:d.id,kind:d.dir==='owed'?'in':'out',amount:accAmount||round2(conv(amountDebtCur,d.cur,a.cur)),debtAmount:amountDebtCur,acc:a.id,date:date||TODAY_ISO,note:d.dir==='owed'?'Вернули долг':'Вернул долг'});
}
function transfer(fromId,toId,amount,note,date){ const f=acc(fromId),t=acc(toId); const o={type:'transfer',acc:fromId,to:toId,amount,note,date:date||TODAY_ISO}; if(f.cur!==t.cur) o.toAmount=round2(conv(amount,f.cur,t.cur)); addOp(o); return o }
function goalTopup(goalId,amountGoalCur,fromId,fromAmount){ // деньги переходят со счёта-источника на счёт цели (если это разные счета)
  const g=S.goals.find(x=>x.id===goalId), gc=goalCur(g), from=acc(fromId);
  if(fromId!==g.acc){ const amtFrom=fromAmount||round2(conv(amountGoalCur,gc,from.cur)); transfer(fromId,g.acc,amtFrom,'В цель: '+g.name); const last=S.ops[S.ops.length-1]; if(from.cur!==gc) last.toAmount=amountGoalCur }
  g.saved=round2(g.saved+amountGoalCur); save();
}
function goalWithdraw(goalId,amountGoalCur,toId,toAmount){
  const g=S.goals.find(x=>x.id===goalId), gc=goalCur(g), to=acc(toId);
  if(toId!==g.acc){ transfer(g.acc,toId,amountGoalCur,'Из цели: '+g.name); if(toAmount&&to.cur!==gc) S.ops[S.ops.length-1].toAmount=toAmount }
  g.saved=Math.max(0,round2(g.saved-amountGoalCur)); save();
}
// ================= import / export =================
let importMode='replace';
function parseCSV(text){
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){f+='"';i++} else q=false } else f+=c }
    else if(c==='"') q=true; else if(c===','||c===';'&&!text.slice(0,200).includes(',')){row.push(f);f=''} else if(c==='\n'||c==='\r'){ if(c==='\r'&&text[i+1]==='\n') i++; row.push(f);f=''; if(row.some(x=>x.trim()))rows.push(row); row=[] } else f+=c }
  row.push(f); if(row.some(x=>x.trim())) rows.push(row);
  return rows;
}
function parseDate(s){
  s=String(s).trim(); let m;
  if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)) return m[1]+'-'+pad(m[2])+'-'+pad(m[3]);
  if(m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)) return m[3]+'-'+pad(m[2])+'-'+pad(m[1]);
  if(m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)) return m[3]+'-'+pad(m[1])+'-'+pad(m[2]);
  return null;
}
function importBluecoins(text){
  const rows=parseCSV(text.replace(/^﻿/,'')); if(rows.length<2) return {ok:0,skip:0,err:'Файл пустой или не CSV.'};
  const H=rows[0].map(h=>h.trim().toLowerCase());
  const col=(...names)=>{for(const n of names){const i=H.indexOf(n);if(i>=0)return i}return -1};
  const ci={type:col('type','тип'),date:col('date','дата'),item:col('item or payee','title','название','получатель'),amount:col('amount','сумма'),cat:col('category','категория'),parent:col('parent category','родительская категория'),acc:col('account','счет','счёт'),atype:col('account type','тип счета'),notes:col('notes','заметки'),label:col('label','labels','метки'),cur:col('currency','валюта'),status:col('status','статус')};
  if(ci.date<0||ci.amount<0||ci.acc<0) return {ok:0,skip:0,err:'Не нашёл колонки Date, Amount, Account. Пришлите файл в чат, я подстрою импорт.'};
  if(importMode==='replace'){S.ops=[];S.accounts=[];S.loans=[];S.debts=[];S.recurring=[];S.goals=S.goals.filter(g=>g.auto)}
  const accByName=name=>{name=(name||'Без счёта').trim(); let a=S.accounts.find(x=>x.name.toLowerCase()===name.toLowerCase()); if(!a){a={id:uid(),name,kind:'card',cur:'KZT',start:0};S.accounts.push(a)} return a};
  let ok=0,skip=0; const pend=[];
  for(const r of rows.slice(1)){
    const g=i=>i>=0?(r[i]||'').trim():'';
    const date=parseDate(g(ci.date)); const raw=num(g(ci.amount)); if(!date||!raw){skip++;continue}
    const tmm=g(ci.date).match(/(\d{1,2}):(\d{2})/); const time=tmm?pad(tmm[1])+':'+tmm[2]:undefined;
    const a=accByName(g(ci.acc));
    const at=g(ci.atype).toLowerCase(); if(at.includes('credit')) a.kind='credit'; else if(at.includes('cash')||at.includes('налич')) a.kind='cash'; else if(at.includes('saving')||at.includes('deposit')||at.includes('депоз')) a.kind='deposit',a.rate=a.rate||0;
    if(g(ci.cur)) a.cur=g(ci.cur).toUpperCase(); if(a.cur!=='KZT'&&!S.rates[a.cur]) S.rates[a.cur]=1;
    const t=g(ci.type).toLowerCase();
    const type=t.startsWith('t')||t.startsWith('пер')?'transfer':t.startsWith('i')||t.startsWith('дох')?'income':t.startsWith('e')||t.startsWith('рас')?'expense':(raw>0?'income':'expense');
    const note=[g(ci.item),g(ci.notes)].filter(Boolean).join(' · ');
    const labels=g(ci.label)?g(ci.label).split(/[,;]/).map(x=>x.trim()).filter(Boolean):[];
    if(type==='transfer'){
      const j=pend.findIndex(p=>p.date===date&&Math.abs(p.raw)===Math.abs(raw)&&Math.sign(p.raw)!==Math.sign(raw));
      if(j>=0){const p=pend.splice(j,1)[0];const from=raw<0?a:p.a,to=raw<0?p.a:a;S.ops.push({id:uid(),type:'transfer',date,time,amount:Math.abs(raw),acc:from.id,to:to.id,note:note||p.note,cleared:true});ok++}
      else pend.push({date,raw,a,note});
      continue;
    }
    const sub0=g(ci.cat), par=g(ci.parent); let cat=sub0||'Другое';
    if(par&&sub0&&par!==sub0&&!/transfer|перевод/i.test(par)){S.subcats=S.subcats||{};(S.subcats[par]=S.subcats[par]||[]);if(!S.subcats[par].includes(sub0))S.subcats[par].push(sub0);cat=ckey(par,sub0)}
    const mc=mainOf(cat);
    if(type==='expense'&&!EXP_CATS.includes(mc)){EXP_CATS.splice(EXP_CATS.length-1,0,mc);S.customCats=S.customCats||{expense:[],income:[]};S.customCats.expense.push(mc)}
    if(type==='income'&&!INC_CATS.includes(mc)){INC_CATS.splice(INC_CATS.length-1,0,mc);S.customCats=S.customCats||{expense:[],income:[]};S.customCats.income.push(mc)}
    const o={id:uid(),type,date,time,amount:Math.abs(raw),acc:a.id,cat,cleared:/clear|reconc|свер/i.test(g(ci.status))};
    if(note) o.note=note; if(labels.length) o.labels=labels;
    S.ops.push(o); ok++;
  }
  skip+=pend.length;
  save(); return {ok,skip};
}
function exportCSV(list=S.ops){
  const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
  const lines=['Type,Date,Item or Payee,Amount,Currency,Category,Account,Notes,Label,Status'];
  for(const o of [...list].sort((a,b)=>stamp(a).localeCompare(stamp(b)))){
    const dt=o.date+(o.time?' '+o.time:'');
    const a=acc(o.acc), an=a?.name, cur=a?.cur||'KZT', st=o.cleared?'Reconciled':'';
    if(o.type==='transfer'){lines.push(['t',dt,'Перевод',-o.amount,cur,'',an,o.note,'',st].map(q).join(','));lines.push(['t',dt,'Перевод',o.toAmount??o.amount,acc(o.to)?.cur,'',acc(o.to)?.name,o.note,'',st].map(q).join(','));continue}
    if(o.type==='loan'){lines.push(['e',dt,S.loans.find(l=>l.id===o.loan)?.name,-o.amount,cur,'Кредит',an,`тело ${o.amount-(o.interest||0)}, проценты ${o.interest||0}`,'',st].map(q).join(','));continue}
    if(o.type==='loanIn'){lines.push(['i',dt,o.note,o.amount,cur,'Получен кредит',an,'','',st].map(q).join(','));continue}
    if(o.type==='debt'){const d=S.debts.find(x=>x.id===o.debt);lines.push([o.kind==='in'?'i':'e',dt,d?.person,(o.kind==='in'?1:-1)*o.amount,cur,'Долг',an,o.note,'',st].map(q).join(','));continue}
    for(const p of parts(o)) lines.push([o.type==='income'?'i':'e',dt,'',o.type==='income'?p.amount:-p.amount,cur,p.cat,an,o.note,(o.labels||[]).join(';'),st].map(q).join(','));
  }
  return lines.join('\n');
}

// ================= кредит: досчитать неизвестное по платежу =================
const pvAnnuity=(payment,rateY,n)=>{const r=rateY/1200;return r?payment*(1-Math.pow(1+r,-n))/r:payment*n};
function solveRate(sum,n,payment){ // годовая ставка, при которой аннуитет на sum за n мес = payment
  if(payment*n<=sum+1) return 0;
  let lo=0,hi=300; for(let i=0;i<80;i++){const mid=(lo+hi)/2; annuity(sum,mid,n)>payment?hi=mid:lo=mid} return Math.round((lo+hi)/2*10)/10;
}
// f: {payment, balance?, rate?, monthsLeft?, endDate?, origSum?, origTerm?, issueDate?, kind}
function solveLoan(f){
  const notes=[]; let {payment,balance,rate,monthsLeft}=f; const known=x=>x!==undefined&&x!==null&&x!==''&&!Number.isNaN(x);
  if(!payment) return {ok:false,msg:'Укажите ежемесячный платёж — от него считается всё остальное.'};
  if(!known(monthsLeft)&&f.endDate){monthsLeft=Math.max(1,monthsBetween(TODAY,new Date(f.endDate))+(new Date(f.endDate).getDate()>TODAY.getDate()?1:0));notes.push(`осталось платежей: ${monthsLeft} (по дате окончания)`)}
  if(f.origSum&&f.origTerm&&f.issueDate){const el=Math.max(0,monthsBetween(new Date(f.issueDate),TODAY));
    if(!known(rate)){rate=solveRate(f.origSum,f.origTerm,payment);notes.push(`ставка ${rate}% (по сумме, сроку и платежу при получении)`)}
    if(!known(monthsLeft)){monthsLeft=Math.max(1,f.origTerm-el);notes.push(`осталось платежей: ${monthsLeft} (прошло ${el} мес.)`)}}
  if(!known(rate)&&f.kind==='installment'){rate=0;notes.push('рассрочка: ставка 0%')}
  if(known(balance)&&!known(rate)&&known(monthsLeft)){rate=solveRate(balance,monthsLeft,payment);notes.push(`ставка ≈ ${rate}% (по остатку, платежу и сроку)`)}
  if(!known(balance)&&known(monthsLeft)){
    if(known(rate)){balance=Math.round(pvAnnuity(payment,rate,monthsLeft));notes.push(`остаток долга ≈ ${money(balance)}`)}
    else{balance=Math.round(payment*monthsLeft);rate=0;notes.push(`ставка неизвестна: взял сумму всех оставшихся платежей ${money(balance)}. Реальный долг меньше на проценты — уточните остаток в приложении банка, когда будет время`)}}
  if(!known(balance)) return {ok:false,msg:'Не хватает данных. Укажите остаток долга, или дату последнего платежа, или как брали кредит (сумма, срок, дата).'};
  if(!known(rate)){rate=0;notes.push('ставка не указана: считаю без процентов')}
  const am=amortize(balance,rate,payment);
  if(am.n===Infinity) return {ok:false,msg:'С такой ставкой платёж не покрывает проценты. Проверьте цифры.'};
  if(known(monthsLeft)&&Math.abs(am.n-monthsLeft)>1) notes.push(`по этим цифрам выходит ${am.n} платежей, а не ${monthsLeft}: проверьте ставку и остаток или оставьте ставку пустой, тогда посчитаю её по сроку`);
  return {ok:true,balance,rate,monthsLeft:am.n,interest:am.interest,notes};
}
// Досчитать действующий кредит с учётом схемы погашения
function solveLoanScheme(f){
  const known=x=>x!==undefined&&x!==null&&x!==''&&!Number.isNaN(x);
  const nFromEnd=()=>f.endDate?Math.max(1,monthsBetween(TODAY,new Date(f.endDate))+(new Date(f.endDate).getDate()>TODAY.getDate()?1:0)):undefined;
  if(f.scheme==='equal'){ // рассрочка: без процентов, платёж = остаток / месяцы
    if(!f.payment) return {ok:false,msg:'Укажите ежемесячный платёж по рассрочке.'};
    let b=f.balance,n=f.monthsLeft??nFromEnd(),notes=[];
    if(!known(b)&&n){b=f.payment*n;notes.push(`осталось ${n} платежей × ${money(f.payment)}`)}
    if(!known(b)) return {ok:false,msg:'Укажите остаток или дату последнего платежа.'};
    return {ok:true,balance:Math.round(b),rate:0,monthsLeft:Math.ceil(b/f.payment),interest:0,notes};
  }
  if(f.scheme==='bullet'){ // микрокредит одним платежом: простые проценты по дням
    if(!f.balance||!f.endDate) return {ok:false,msg:'Укажите сумму долга и дату возврата.'};
    const since=f.since||TODAY_ISO, days=Math.max(0,Math.round((new Date(f.endDate)-new Date(since))/864e5)), rateY=(f.rateDay||0)*365;
    const int=Math.round(f.balance*rateY/36500*days);
    return {ok:true,balance:f.balance,rate:rateY,monthsLeft:1,interest:int,notes:[`${days} дн. × ${f.rateDay||0}% в день`],bullet:{total:f.balance+int,days}};
  }
  if(f.scheme==='diff'){ // тело равными долями + проценты на остаток
    if(!f.payment) return {ok:false,msg:'Укажите текущий ежемесячный платёж.'};
    let B=f.balance,rate=f.rate,n=f.monthsLeft??nFromEnd(),notes=[];
    if(!known(B)&&known(rate)&&n){B=Math.round(f.payment/(1/n+rate/1200));notes.push(`остаток ≈ ${money(B)}`)}
    if(known(B)&&!known(rate)&&n){rate=Math.max(0,Math.round((f.payment-B/n)/B*1200*10)/10);notes.push(`ставка ≈ ${rate}%`)}
    if(!known(B)||!known(rate)) return {ok:false,msg:'Для дифференцированной схемы нужны платёж и два из трёх: остаток, ставка, дата последнего платежа.'};
    const bodyPart=f.payment-B*rate/1200; if(bodyPart<=0) return {ok:false,msg:'Платёж меньше процентов. Проверьте цифры.'};
    let b=B,k2=0,int=0;while(b>0.5&&k2<600){int+=b*rate/1200;b-=Math.min(bodyPart,b);k2++}
    return {ok:true,balance:B,rate,monthsLeft:k2,interest:Math.round(int),bodyPart:Math.round(bodyPart),notes};
  }
  return solveLoan(f);
}

// ================= регулярные платежи =================
// Оплачен ли регулярный платёж в месяце m (по ссылке rec или по совпадению категории, суммы и дня)
// Периодичность регулярных: week (r.wday 1–7), month (r.day), quarter и year (r.month + r.day)
const FREQ={week:'Каждую неделю',month:'Каждый месяц',quarter:'Раз в квартал',year:'Раз в год'};
const WDAYS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const freqOf=r=>r.freq||'month';
function recDues(r,fromIso,toIso){ // все даты платежа в интервале
  const out=[],f=freqOf(r),a=new Date(fromIso),b=new Date(toIso);
  if(f==='week'){const d=new Date(a);d.setDate(d.getDate()+(((r.wday||1)-1)-((d.getDay()+6)%7)+7)%7);for(;d<=b;d.setDate(d.getDate()+7))out.push(iso(d));return out}
  const step=f==='month'?1:f==='quarter'?3:12, m0=f==='month'?0:((r.month||1)-1)%step;
  for(let y=a.getFullYear(),m=a.getMonth()-12;;m++){const mm=((m%12)+12)%12,yy=y+Math.floor(m/12);if(new Date(yy,mm,1)>b)break;
    if(f!=='month'&&(mm%step)!==m0)continue;const dim=new Date(yy,mm+1,0).getDate(),d=iso(new Date(yy,mm,Math.min(r.day||1,dim)));if(d>=fromIso&&d<=toIso)out.push(d)}
  return out;
}
function recPeriod(r,d){const f=freqOf(r);if(f==='week'){const x=new Date(d);x.setDate(x.getDate()-(x.getDay()+6)%7);return iso(x)}if(f==='month')return d.slice(0,7);if(f==='quarter')return d.slice(0,4)+'Q'+Math.floor((+d.slice(5,7)-1)/3);return d.slice(0,4)}
// Платежи с учётом правок одного раза: r.ex[период] = {due, date, amount, acc, skip}
function recOcc(r,from,to){
  const ex=r.ex||{},out=[],seen={};
  const put=(due,e)=>{const date=e.date||due;seen[due]=1;if(!e.skip&&date>=from&&date<=to)out.push({due,date,amount:e.amount||r.amount,acc:e.acc||r.acc,moved:!!e.date})};
  for(const due of recDues(r,from,to)) put(due,ex[recPeriod(r,due)]||{});
  for(const e of Object.values(ex)) if(e.date&&!seen[e.due]) put(e.due,e);
  return out.sort((a,b)=>a.date.localeCompare(b.date));
}
function recPaid(r,due){ // due — дата платежа или месяц YYYY-MM
  if(!due) due=recDues(r,iso(new Date(TODAY.getTime()-400*864e5)),TODAY_ISO).pop()||TODAY_ISO; if(due.length===7) due=due+'-'+pad(Math.min(r.day||1,28));
  const per=recPeriod(r,due);
  return S.ops.some(o=>o.rec===r.id&&o.dueDate?recPeriod(r,o.dueDate)===per:recPeriod(r,o.date)===per&&(o.rec===r.id||(!o.rec&&o.type===r.type&&(o.note===r.name||(o.cat===r.cat&&o.amount===r.amount&&o.acc===r.acc)))));
}
const recLabel=r=>{const f=freqOf(r);if(f==='week')return 'каждый '+WDAYS[(r.wday||1)-1].toLowerCase();if(f==='month')return 'каждый месяц '+r.day+'-го';const mn=MONTHS_G[(r.month||1)-1];return (f==='year'?'раз в год ':'раз в квартал с ')+r.day+' '+mn};
// Автозапись: всё, что с флагом «авто» и наступило с прошлого запуска, записывается само
// autoRange: всё, что с флагом «авто» и наступило после from по to включительно. dry — только посчитать
// Автозапись не считается правкой пользователя: иначе устройство со старыми данными, записав автоплатёж при запуске,
// выглядело бы «новее» облака и затёрло его. S.autoNew — есть автозаписи, которые ещё не отправлены в облако
function addAuto(o){S.ops.push({id:uid(),date:TODAY_ISO,time:nowHM(),...o});S.autoNew=1;save(true)}
function autoRange(from,to,dry){
  const done=[], start=addDays(from,1);
  for(const r of S.recurring) if(r.auto) for(const x of recOcc(r,start,to)) if(!recPaid(r,x.due)){if(!dry)addAuto({type:r.type,amount:x.amount,cat:r.cat,acc:x.acc,date:x.date,time:r.time||'09:00',note:r.name,rec:r.id,dueDate:x.due});done.push({name:r.name,date:x.date,amount:x.amount,type:r.type,cur:acc(x.acc)?.cur})}
  // Капитализация депозитов: в последний день месяца проценты зачисляются на депозит
  for(let d=pdate(start);iso(d)<=to;d.setDate(d.getDate()+1)){
    const nx=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1); if(nx.getDate()!==1) continue;
    for(const a of liveAccs(x=>x.kind==='deposit'&&x.rate&&x.capitalize!==false)){const int=depInterest(a,iso(d));if(int>0){if(!dry)addAuto({type:'income',cat:'Проценты по депозиту',amount:int,acc:a.id,date:iso(d),time:'23:59',note:'Капитализация '+a.name,auto:true});done.push({name:'проценты «'+a.name+'»',date:iso(d),amount:int,type:'income',cur:a.cur})}}
  }
  return done;
}
function runAuto(){
  // Первый запуск с реальной датой: раньше «сегодня» было зашито (21.10.2026). Пропущенные с тех пор автоплатежи
  // не записываем молча, а предлагаем на главной: записать или пропустить
  if(!S.realDate){S.realDate=TODAY_ISO;if(S.lastAuto&&S.lastAuto<TODAY_ISO){const n=autoRange(S.lastAuto,TODAY_ISO,true).length;if(n)S.autoGap={from:S.lastAuto,to:TODAY_ISO}}S.lastAuto=TODAY_ISO;save(true);return []}
  const from=S.lastAuto||TODAY_ISO; if(from>=TODAY_ISO){S.lastAuto=TODAY_ISO;return []}
  const done=autoRange(from,TODAY_ISO);
  S.lastAuto=TODAY_ISO; save(true); return done;
}
// Проценты за месяц: на остаток на конец месяца (упрощённо, как считают большинство банков РК)
function depInterest(a,lastDayIso){if(S.ops.some(o=>o.acc===a.id&&o.cat==='Проценты по депозиту'&&ym(o.date)===ym(lastDayIso)))return 0;return round2(accBalance(a,iso(new Date(new Date(lastDayIso).getTime()+864e5)))*a.rate/1200)}
const depInterestTotal=a=>S.ops.filter(o=>o.acc===a.id&&o.cat==='Проценты по депозиту').reduce((s,o)=>s+o.amount,0);
// Полная резервная копия: все данные приложения одним файлом
const backupJSON=()=>JSON.stringify({app:'myfin',version:S.v,created:TODAY_ISO,data:S});
function restoreJSON(text){const x=JSON.parse(text);const d=x.data||x;if(!d.accounts||!d.ops)throw new Error('Это не резервная копия приложения');S=d;mergeCats();save();return S.ops.length}

// ================= план, прогноз, графики кредитов, аналитика =================
const mAddM=(m,n)=>iso(new Date(+m.slice(0,4),+m.slice(5,7)-1+n,1)).slice(0,7);
const dimOf=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const firstOpMonth=()=>S.ops.reduce((m,o)=>o.date&&o.date.slice(0,7)<m?o.date.slice(0,7):m,curM);
// Регулярный платёж в пересчёте на месяц, в тенге
const recMonthly=r=>{const f=freqOf(r),v=toKZT(r.amount,acc(r.acc));return f==='week'?v*52/12:f==='quarter'?v/3:f==='year'?v/12:v};
// Полные прошлые месяцы с операциями (до n штук), новые первыми
function pastMonths(n){const out=[],first=firstOpMonth();let m=prevM(curM);while(out.length<n&&m>=first){out.push(m);m=prevM(m)}return out}

// ---------- график платежей по кредиту ----------
// Строки: дата, платёж, проценты, тело, остаток после платежа. Если платёж не покрывает проценты — never:true
function loanSchedule(l){
  const bal=loanBalance(l),sc=schemeOf(l),r=l.rate/1200,rows=[];
  if(bal<=0) return rows;
  if(sc==='bullet'){const x=loanNext(l);rows.push({date:l.endDate,pay:x.amount,int:x.interest,body:bal,bal:0});return rows}
  let b=bal;
  for(const oc of loanOcc(l)){
    if(b<=0.5) break;
    const int=sc==='equal'?0:b*r;let body;
    if(oc.amount) body=Math.min(oc.amount-int,b);
    else if(sc==='equal') body=Math.min(l.payment||b,b);
    else if(sc==='diff') body=Math.min(l.bodyPart||b,b);
    else {body=Math.min((l.payment||0)-int,b);if(body<=0){rows.never=true;break}
      if(b-body<=Math.max(1,l.payment*.005)) body=b} // копеечный хвост от округлений — в последний платёж
    b-=body;rows.push({date:oc.date,due:oc.due,pay:Math.round(body+int),int:Math.round(int),body:Math.round(body),bal:Math.max(0,Math.round(b))});
  }
  return rows;
}
// Куда выгоднее направить досрочный платёж: экономия процентов по каждому кредиту
function earlyAdvice(extra){
  return activeLoans().filter(l=>schemeOf(l)!=='bullet'&&l.rate>0).map(l=>{const bal=loanBalance(l),x=Math.min(extra,bal),p=earlyPreview(l,x,'term');
    return {l,x,saved:p.closed?p.saved:p.saved,months:p.closed?loanPlan(l).n:p.months,closed:p.closed}}).sort((a,b)=>b.l.rate-a.l.rate||b.saved-a.saved);
}

// ---------- годовой план доходов и расходов ----------
// S.plans['2027'] = {inc:{Категория:[12 сумм]}, exp:{Категория:[12 сумм]}} — по главным категориям, в тенге
const planOf=y=>(S.plans&&S.plans[y])||null;
function planEnsure(y){S.plans=S.plans||{};return S.plans[y]=S.plans[y]||{inc:{},exp:{}}}
const sum12=o=>Object.values(o||{}).reduce((s,a)=>s+a.reduce((x,v)=>x+(+v||0),0),0);
function planMonth(m){const p=planOf(m.slice(0,4));if(!p)return null;const i=+m.slice(5,7)-1;
  const inc=Object.values(p.inc||{}).reduce((s,a)=>s+(+a[i]||0),0),exp=Object.values(p.exp||{}).reduce((s,a)=>s+(+a[i]||0),0);
  return inc||exp?{inc,exp}:null}
// Черновик плана: доходы — средние за последние месяцы, расходы — лимит бюджета, если есть, иначе среднее;
// регулярные платежи раз в год / квартал попадают в свой месяц
function planDraft(y){
  const ms=pastMonths(3),n=Math.max(1,ms.length),sm=ms.map(m=>summary(m)),avg=k2=>{const o={};for(const s of sm)for(const [c,v] of Object.entries(s[k2]))o[c]=(o[c]||0)+v/n;return o};
  const ai=avg('inc'),ae=avg('exp'),p={inc:{},exp:{}},r100=v=>Math.round(v/1000)*1000;
  for(const [c,v] of Object.entries(ai)) if(v>=1000) p.inc[c]=Array(12).fill(r100(v));
  const lim={};for(const k2 of Object.keys(S.budgets)){const mc=mainOf(k2);if(!subOf(k2))lim[mc]=S.budgets[k2];else if(!S.budgets[mc])lim[mc]=(lim[mc]||0)+S.budgets[k2]}
  for(const c of new Set([...Object.keys(ae),...Object.keys(lim)])){const v=lim[c]??ae[c];if(v>=1000)p.exp[c]=Array(12).fill(r100(v))}
  for(const r of S.recurring){const f=freqOf(r);if(f!=='year'&&f!=='quarter')continue;const c=mainOf(r.cat),side=r.type==='income'?'inc':'exp',a=p[side][c]=p[side][c]||Array(12).fill(0);
    for(const d of recDues(r,y+'-01-01',y+'-12-31')){const i=+d.slice(5,7)-1;a[i]+=Math.round(toKZT(r.amount,acc(r.acc)))}}
  return p;
}
// Факт по главным категориям за месяц (доходы и расходы, без кредитов — как в P&L)
function factMonth(m){const s=summary(m);return {inc:s.inc,exp:s.exp,income:s.income,expense:s.expense,interest:s.interest,loanPay:s.loanPay}}

// ---------- прогноз на N месяцев ----------
// Переменные траты: средние расходы за прошлые месяцы минус то, что уже учтено регулярными платежами
function variableSpend(){
  const ms=pastMonths(3);let avg;
  if(ms.length) avg=ms.reduce((s,m)=>s+summary(m).expense,0)/ms.length;
  else{const d=TODAY.getDate();avg=summary(curM).expense/d*dimOf(curM)}
  const rec=S.recurring.filter(r=>r.type==='expense').reduce((s,r)=>s+recMonthly(r),0);
  return Math.max(0,avg-rec);
}
// S.fcEdit['YYYY-MM'] = {inc, exp} — суммы месяца, вписанные вручную (действуют, если на месяц нет годового плана)
// S.fcItems = [{id,type,name,amount,rep:'once'|'month',m,till,on}] — задуманные покупки и доходы: «смогу или нет»
const fcItemIn=(x,m)=>x.rep==='month'?m>=x.m&&(!x.till||m<=x.till):m===x.m;
function fcApply(rows,items){let c=0;return rows.map(r=>{const L=(items||[]).filter(x=>x.on!==false&&fcItemIn(x,r.m)),sum=t=>L.filter(x=>x.type===t).reduce((s,x)=>s+x.amount,0),i=sum('income'),e=sum('expense');
  c+=i-e;return {...r,inc:r.inc+i,exp:r.exp+e,net:r.net+i-e,cash:r.cash+c,free:r.free+c,items:L}})}
const forecast=(n=12)=>fcApply(forecastBase(n),S.fcItems);
// Хватит ли денег: самый низкий остаток, и сколько не хватает в месяц до этого момента
function fcFit(rows){
  const low=rows.reduce((a,r)=>r.cash<a.cash?r:a,rows[0]),lowF=rows.reduce((a,r)=>r.free<a.free?r:a,rows[0]);
  return {low,lowF,state:low.cash<0?'no':lowF.free<0?'goals':'yes',cut:Math.max(0,...rows.map((r,i)=>-r.cash/(i+1)))};
}
function forecastBase(n=12){
  const rows=[],sched=activeLoans().map(l=>({l,rows:loanSchedule(l)})),vs=variableSpend();
  const goals=S.goals.filter(g=>!g.auto&&g.deadline>TODAY_ISO);
  let cash=cashTotal(),reserved=S.goals.filter(g=>!g.auto).reduce((s,g)=>s+g.saved*rate(goalCur(g)),0);
  const gSaved=Object.fromEntries(goals.map(g=>[g.id,g.saved]));
  const depRate=S.accounts.filter(a=>a.kind==='deposit'&&!a.archived&&a.rate).map(a=>({a}));
  const mtd=summary(curM);
  for(let i=0;i<n;i++){
    const m=mAddM(curM,i),from=i?m+'-01':addDays(TODAY_ISO,1),to=m+'-'+pad(dimOf(m)),frac=i?1:Math.max(0,(dimOf(m)-TODAY.getDate())/dimOf(m));
    let recI=0,recE=0;
    for(const r of S.recurring) for(const x of recOcc(r,from,to)){if(i<2&&recPaid(r,x.due))continue;const v=toKZT(x.amount,acc(x.acc));r.type==='income'?recI+=v:recE+=v}
    const plan=planMonth(m),ed=(S.fcEdit||{})[m];let inc,exp,src;
    if(plan){inc=i?plan.inc:Math.max(0,plan.inc-mtd.income);exp=i?plan.exp:Math.max(0,plan.exp-mtd.expense);src='plan'}
    else{inc=recI;exp=recE+vs*frac;src='habit';if(ed){inc=ed.inc??inc;exp=ed.exp??exp;src='edit'}}
    const depInt=src==='edit'&&ed.inc!==undefined?0:depRate.reduce((s,{a})=>s+toKZT(accBalance(a),a)*a.rate/1200,0)*frac;
    let loans=0,debt=0;
    for(const x of sched){loans+=x.rows.filter(r=>(!i||r.date>=from)&&r.date<=to).reduce((s,r)=>s+r.pay,0);const last=x.rows.filter(r=>r.date<=to).pop();debt+=last?last.bal:loanBalance(x.l)}
    // цели: каждый месяц откладываем нужную долю; в месяц срока цель считается потраченной на то, ради чего копили
    let toGoals=0,goalSpend=0;const spent=[];
    for(const g of goals){if(gSaved[g.id]===null)continue;const v=rate(goalCur(g));
      if(g.deadline<=to){goalSpend+=gSaved[g.id]*v;spent.push(g.name);gSaved[g.id]=null;continue}
      const left=Math.max(0,g.target-gSaved[g.id]),ml=Math.max(1,monthsBetween(pdate(m+'-01'),pdate(g.deadline)));const x=left/ml;gSaved[g.id]+=x;toGoals+=x*v}
    const net=inc+depInt-exp-loans-goalSpend;cash+=net;reserved+=toGoals-goalSpend;
    rows.push({m,inc:inc+depInt,exp,loans,net,cash,toGoals,goalSpend,spent,free:cash-reserved,debt,src});
  }
  return rows;
}

// ---------- аналитика ----------
// Норма сбережений за месяц: какая доля дохода осталась после расходов и платежей по кредитам
function savingsRate(m){const s=summary(m),out=s.expense+s.loanPay;return {m,income:s.income,out,saved:s.income-out,rate:s.income?(s.income-out)/s.income*100:null}}
// Где расходы растут: этот месяц по сегодняшнее число против того же отрезка прошлого месяца
function spendTips(){
  const d=TODAY.getDate(),pm=prevM(curM),pd=Math.min(d,dimOf(pm));
  const a=summary(curM+'-01',TODAY_ISO),b=summary(pm+'-01',pm+'-'+pad(pd));
  const list=Object.keys({...a.exp,...b.exp}).map(c=>{const x=a.exp[c]||0,y=b.exp[c]||0;return {c,x,y,d:x-y,p:y?(x-y)/y*100:null}})
    .filter(t=>t.d>=Math.max(3000,t.y*.2)).sort((p,q)=>q.d-p.d);
  return {list,total:{x:a.expense,y:b.expense},day:d,pm};
}

// ---------- курсы валют ----------
// S.rateManual[код]=true — курс задан вручную и автообновление его не трогает
// S.fxManual=true — все курсы только вручную: автообновление и операции обмена их не меняют
function applyAutoRates(rates,date){
  if(S.fxManual) return 0;
  let ch=0;S.rateManual=S.rateManual||{};
  for(const c of Object.keys(CUR)) if(c!=='KZT'&&rates[c]>0&&!S.rateManual[c]&&(S.rates[c]!==undefined||S.accounts.some(a=>a.cur===c))){if(S.rates[c]!==rates[c])ch++;S.rates[c]=rates[c]}
  if(!S.ratesDate||date>=S.ratesDate){S.ratesDate=date;S.ratesAuto=date}
  return ch;
}
