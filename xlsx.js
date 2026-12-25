// ================= Экспорт всех данных в Excel (.xlsx) — без внешних библиотек, работает офлайн =================
const XL={
  crcT:(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k2=0;k2<8;k2++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})(),
  crc(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=XL.crcT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0},
  // zip без сжатия (store): Excel открывает такие файлы
  zip(files){
    const enc=new TextEncoder(),parts=[],cen=[];let off=0;
    for(const [name,text] of files){
      const nb=enc.encode(name),data=enc.encode(text),crc=XL.crc(data),h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);
      parts.push(new Uint8Array(h.buffer),nb,data);
      const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
      cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+data.length;
    }
    const cs=cen.reduce((s,p)=>s+p.length,0),e=new DataView(new ArrayBuffer(22));
    e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    const all=[...parts,...cen,new Uint8Array(e.buffer)],out=new Uint8Array(all.reduce((s,p)=>s+p.length,0));let p=0;for(const a of all){out.set(a,p);p+=a.length}
    return out;
  },
  x:s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  col:i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s},
  // лист: заголовок жирным, первая строка закреплена, ширина колонок по содержимому, числа — числами
  sheet(rows){
    const w=[];rows.forEach(r=>r.forEach((v,i)=>{w[i]=Math.min(50,Math.max(w[i]||8,String(v??'').length+2))}));
    const body=rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{const ref=XL.col(ci)+(ri+1),st=ri===0?' s="1"':typeof v==='number'?' s="2"':'';
      if(v===null||v===undefined||v==='')return ri===0?`<c r="${ref}"${st}/>`:'';
      return typeof v==='number'&&Number.isFinite(v)?`<c r="${ref}"${st}><v>${Math.round(v*100)/100}</v></c>`:`<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${XL.x(v)}</t></is></c>`}).join('')}</row>`).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x,i)=>`<col min="${i+1}" max="${i+1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${body}</sheetData>${rows.length>1?`<autoFilter ref="A1:${XL.col(Math.max(0,rows[0].length-1))}${rows.length}"/>`:''}</worksheet>`;
  },
  book(sheets){
    const f=[['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map(([n],i)=>`<sheet name="${XL.x(n.slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.##"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3F0FC"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/></cellXfs></styleSheet>`]];
    sheets.forEach(([,r],i)=>f.push([`xl/worksheets/sheet${i+1}.xml`,XL.sheet(r)]));
    return XL.zip(f);
  }
};
const TYPE_RU={expense:'Расход',income:'Доход',transfer:'Перевод',loan:'Платёж по кредиту',loanIn:'Получен кредит',debt:'Долг'};
const KIND_RU={card:'Карта/счёт',cash:'Наличные',deposit:'Депозит',credit:'Кредитная карта'};
function exportWorkbook(){
  const an=id=>acc(id)?.name||'',sheets=[];
  // 1. Операции — по строке на каждую часть разделённого чека
  const ops=[['Дата','Время','Тип','Категория','Подкатегория','Сумма','Валюта','Сумма, ₸','Счёт','На счёт / кредит / человек','Комментарий','Метки','Сверено']];
  for(const o of [...S.ops].sort((a,b)=>stamp(a).localeCompare(stamp(b)))){
    const a=acc(o.acc),cur=a?.cur||'KZT',sg=flowSign(o),who=o.type==='transfer'?an(o.to):o.type==='loan'||o.type==='loanIn'?S.loans.find(l=>l.id===o.loan)?.name||'':o.type==='debt'?S.debts.find(d=>d.id===o.debt)?.person||'':'';
    const base=(cat,amt)=>[o.date,o.time||'',TYPE_RU[o.type]||o.type,mainOf(cat)||'',subOf(cat)||'',sg?sg*amt:amt,cur,Math.round(toKZT(sg?sg*amt:amt,a)),a?.name||'',who,[o.note,o.memo].filter(Boolean).join(' — '),(o.labels||[]).join(', '),o.cleared?'да':''];
    if(o.type==='expense') for(const p of parts(o)) ops.push(base(p.cat,p.amount));
    else if(o.type==='loan') ops.push([...base('Кредит',o.amount).slice(0,11),`тело ${o.amount-(o.interest||0)}, проценты ${o.interest||0}`,o.cleared?'да':'']);
    else ops.push(base(o.type==='transfer'?'':o.type==='income'?o.cat:o.type==='debt'?'Долг':'Кредит',o.amount));
  }
  sheets.push(['Операции',ops]);
  // 2. Счета
  sheets.push(['Счета',[['Счёт','Тип','Валюта','Остаток','Остаток, ₸','Ставка, %','Лимит','В архиве'],...S.accounts.map(a=>[a.name,KIND_RU[a.kind]||a.kind,a.cur,round2(accBalance(a)),Math.round(toKZT(accBalance(a),a)),a.rate||'',a.limit||'',a.archived?'да':''])]]);
  // 3. Кредиты
  sheets.push(['Кредиты',[['Кредит','Вид','Схема','Ставка, %','Остаток долга','Платёж','День платежа','Осталось платежей','Закроется','Переплата впереди','Статус'],...S.loans.map(l=>{const p=loanPlan(l),nx=loanNext(l);return [l.name,LOAN_KINDS[l.kind]||l.kind,LOAN_SCHEMES[schemeOf(l)]||'',l.rate,loanBalance(l),Math.round(nx.amount||0),l.day||'',p.n===Infinity?'':p.n,p.end||'',p.interest===Infinity?'':p.interest,loanArchived(l)?'закрыт/архив':'активен']})]]);
  // 4. График платежей по всем активным кредитам
  const sch=[['Кредит','Дата','Платёж','Проценты','Тело','Остаток после']];for(const l of activeLoans()) for(const r of loanSchedule(l)) sch.push([l.name,r.date,r.pay,r.int,r.body,r.bal]);
  sheets.push(['График кредитов',sch]);
  // 5. Долги
  sheets.push(['Долги',[['Человек','Направление','Остаток','Валюта','Срок','Комментарий','Статус'],...S.debts.map(d=>[d.person,d.dir==='owed'?'Мне должны':'Я должен',debtBalance(d),d.cur,d.due,d.note||'',debtArchived(d)?'закрыт/архив':'активен'])]]);
  // 6. Цели
  sheets.push(['Цели',[['Цель','Накоплено','Цель, сумма','Валюта','Срок','Счёт'],...S.goals.map(g=>g.auto?[g.name,Math.round(depositTotal()),cushionTarget(),'KZT','','депозиты']:[g.name,g.saved,g.target,goalCur(g),g.deadline,an(g.acc)])]]);
  // 7. P&L и ДДС по месяцам
  const pl=[['Месяц','Доходы','Расходы','Проценты по кредитам','Чистая прибыль','Платежи по кредитам','Отложено','Норма сбережений, %','Капитал на конец']];
  for(let m=firstOpMonth();m<=curM;m=nextM(m)){const s=summary(m),sv=s.income-s.expense-s.loanPay;pl.push([m,Math.round(s.income),Math.round(s.expense),Math.round(s.interest),Math.round(s.profit),Math.round(s.loanPay),Math.round(sv),s.income?Math.round(sv/s.income*100):'',Math.round(netWorth(m===curM?undefined:nextM(m)+'-01').net)])}
  sheets.push(['P&L по месяцам',pl]);
  // 8. Расходы по категориям и месяцам
  const ms=[];for(let m=firstOpMonth();m<=curM;m=nextM(m))ms.push(m);const sm=ms.map(m=>summary(m)),cats=[...new Set(sm.flatMap(s=>Object.keys(s.exp)))];
  sheets.push(['Расходы по категориям',[['Категория',...ms,'Итого'],...cats.map(c=>{const v=sm.map(s=>Math.round(s.exp[c]||0));return [c,...v,v.reduce((a,b)=>a+b,0)]})]]);
  // 9. Бюджет, регулярные платежи, план
  sheets.push(['Бюджет',[['Категория','Лимит в месяц',`Потрачено (${mName(curM)})`],...Object.keys(S.budgets).map(c=>[c,S.budgets[c],Math.round(spentFor(c,summary(curM)))])]]);
  sheets.push(['Регулярные',[['Название','Тип','Сумма','Категория','Счёт','Как часто','Авто'],...S.recurring.map(r=>[r.name,r.type==='income'?'Доход':'Расход',r.amount,r.cat,an(r.acc),recLabel(r),r.auto?'да':''])]]);
  for(const y of Object.keys(S.plans||{}).sort()){const p=S.plans[y],rows=[['Тип','Категория',...MONTHS,'Итого']];
    for(const [side,nm] of [['inc','Доход'],['exp','Расход']]) for(const [c,a] of Object.entries(p[side]||{})) rows.push([nm,c,...a.map(v=>+v||0),a.reduce((s,v)=>s+(+v||0),0)]);
    if(rows.length>1) sheets.push(['План '+y,rows])}
  sheets.push(['Прогноз',[['Месяц','Доходы','Расходы','Кредиты','Деньги на конец','Свободно после целей','Долг по кредитам'],...forecast(12).map(r=>[r.m,Math.round(r.inc),Math.round(r.exp+r.goalSpend),Math.round(r.loans),Math.round(r.cash),Math.round(r.free),Math.round(r.debt)])]]);
  return XL.book(sheets);
}
ACT.xlsx=async()=>{
  closeSheet();$('#drawerLayer').innerHTML='';
  let dl=null;try{dl=window.claude&&claude.use?await claude.use('downloads'):null}catch(e){}
  if(!dl) return toast('Скачать файл можно, когда приложение открыто в claude.ai под вашим аккаунтом');
  let bytes;try{bytes=exportWorkbook()}catch(e){return toast('Не получилось собрать файл: '+e.message)}
  try{await dl.save({filename:`Мои финансы ${TODAY_ISO}.xlsx`,data:bytes});toast('Файл Excel сохранён')}
  catch(e){const c=e&&e.code;toast(c==='declined'?'Сохранение отменено':c==='rate_limited'?'Подождите пару секунд и попробуйте снова':c==='host_unavailable'?'Это приложение не умеет сохранять файлы: откройте в браузере или на компьютере':'Не получилось сохранить файл')}
};
