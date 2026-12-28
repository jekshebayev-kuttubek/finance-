// ================= Сохранность данных =================
// 1) Облако: данные копируются в личное хранилище владельца (data/users/<id>/…).
//    Его видит только сам пользователь: ни другие зрители по ссылке, ни автор страницы.
// 2) Резервная копия файлом .json и напоминание раз в месяц.
const SYNC={state:'init',msg:'',db:null,uid:null,cloudAt:0,sent:{},busy:false,again:false,timer:null,ready:false,okAt:0,retried:false};
const SYNC_KEY='myfin-sync';
try{const x=JSON.parse(localStorage.getItem(SYNC_KEY)||'{}');SYNC.cloudAt=x.cloudAt||0;SYNC.okAt=x.okAt||0}catch(e){}
const syncKeep=()=>{try{localStorage.setItem(SYNC_KEY,JSON.stringify({cloudAt:SYNC.cloudAt,okAt:SYNC.okAt}))}catch(e){}};
const PART_BYTES=180000;
const enc=new TextEncoder();
// короткий отпечаток строки (FNV-1a), чтобы не отправлять неизменённые месяцы
const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return (h>>>0).toString(36)+'.'+s.length};

// Данные режутся на документы: «meta» (всё, кроме операций) и операции по месяцам
function syncBuild(){
  const byM={};
  for(const o of S.ops){const m=/^\d{4}-\d{2}/.test(o.date||'')?o.date.slice(0,7):'0000-00';(byM[m]=byM[m]||[]).push(o)}
  const parts={};
  for(const m of Object.keys(byM).sort()){
    const L=byM[m],full=JSON.stringify(L),n=Math.max(1,Math.ceil(enc.encode(full).length/PART_BYTES)),size=Math.ceil(L.length/n);
    for(let i=0;i<n;i++) parts[`ops-${m}-${i}`]=n===1?full:JSON.stringify(L.slice(i*size,(i+1)*size));
  }
  const {ops,...rest}=S;
  return {data:JSON.stringify(rest),parts};
}
const col=()=>`data/users/${SYNC.uid}`;

function setSync(state,msg=''){SYNC.state=state;SYNC.msg=msg;const el=document.getElementById('syncStatus');if(el) el.innerHTML=syncStatusHtml()}
function syncFail(e){
  const c=e&&e.code;
  if(c==='invalid_argument'&&!SYNC.wrote){setSync('readonly');return}
  if(c==='invalid_argument') return setSync('error','Облако отклонило сохранение: '+(e.message||'ошибка данных'));
  if(c==='quota_exceeded') return setSync('error','Место в облаке закончилось. Данные сохранены в браузере, скачайте резервную копию.');
  if(c==='revoked'||c==='not_granted'||c==='capability_disabled'||c==='capability_removed'){SYNC.db=null;return setSync('off')}
  setSync('wait');
}

function syncSchedule(){if(!SYNC.db||!SYNC.ready)return;clearTimeout(SYNC.timer);SYNC.timer=setTimeout(syncPush,1500)}
document.addEventListener('myfin:saved',syncSchedule);

async function syncPush(){
  if(!SYNC.db||!SYNC.ready)return;
  if(SYNC.busy){SYNC.again=true;return}
  SYNC.busy=true;setSync('saving');
  try{
    if(!S.savedAt||S.autoNew){S.savedAt=Date.now();delete S.autoNew;save(true)}
    const savedAt=S.savedAt,{data,parts}=syncBuild(),hashes={};
    if(enc.encode(data).length>250000) throw {code:'invalid_argument',message:'слишком много настроек для одного документа'};
    for(const [id,s] of Object.entries(parts)){
      const h=fnv(s);hashes[id]=h;
      if(SYNC.sent[id]!==h){await SYNC.db.doc(`${col()}/${id}`).set({ops:s});SYNC.sent[id]=h}
    }
    await SYNC.db.doc(`${col()}/meta`).set({app:'myfin',v:S.v,savedAt,hashes,data});
    for(const id of Object.keys(SYNC.sent)) if(!(id in parts)){await SYNC.db.doc(`${col()}/${id}`).delete();delete SYNC.sent[id]}
    SYNC.wrote=true;SYNC.cloudAt=savedAt;SYNC.okAt=Date.now();SYNC.retried=false;syncKeep();setSync('ok');
  }catch(e){
    if((!e||!e.code||e.code==='unavailable')&&!SYNC.retried){SYNC.retried=true;SYNC.again=true;setSync('wait')}
    else syncFail(e);
  }
  SYNC.busy=false;
  if(SYNC.again){SYNC.again=false;clearTimeout(SYNC.timer);SYNC.timer=setTimeout(syncPush,SYNC.retried?4000+Math.random()*3000:300)}
}

async function syncPull(m){
  setSync('saving','Загружаю из облака…');
  const sent={},ops=[];
  for(const id of Object.keys(m.hashes||{}).sort()){
    const snap=await SYNC.db.doc(`${col()}/${id}`).get();
    if(!snap.exists) throw {code:'unavailable',message:'часть данных ещё не дошла'};
    const s=snap.data().ops;sent[id]=fnv(s);ops.push(...JSON.parse(s));
  }
  const rest=JSON.parse(m.data);
  if(!rest||!Array.isArray(rest.accounts)) throw {code:'invalid_argument',message:'в облаке повреждённые данные'};
  const hadPin=!!S.pin;
  S={...rest,ops,savedAt:m.savedAt};
  mergeCats();save(true);
  SYNC.sent=sent;SYNC.cloudAt=m.savedAt;SYNC.okAt=Date.now();syncKeep();
  const done=runAuto();
  render();setSync('ok');
  if(!hadPin&&S.pin) drawLock();
  if(S.autoNew) syncSchedule();
  return done;
}

const layersOpen=()=>['#fullLayer','#sheetLayer','#lockLayer'].some(q=>document.querySelector(q)?.innerHTML.trim());

async function onMeta(snap,first){
  const m=snap.exists?snap.data():null;
  if(first){
    SYNC.ready=true;
    if(m) SYNC.sent=Object.fromEntries(Object.keys(m.hashes||{}).map(id=>[id,null]));
    const local=S.savedAt||0;
    if(!m){ if(local) return syncPush(); return setSync('ok','Пока нечего сохранять: облако начнёт работать после первого изменения.') }
    // на устройстве демо-данные, а в облаке настоящие: облако важнее, даже если демо «новее»
    const cloudReal=!!S.demo&&!/"demo":true/.test(m.data||'');
    if(m.savedAt>local||cloudReal){const d=await syncPull(m);toast(d.length?'Данные загружены из облака. Записано автоматически: '+d.map(r=>r.name).join(', '):'Данные загружены из облака');return}
    if(local>m.savedAt) return syncPush();
    SYNC.sent=Object.fromEntries(Object.entries(m.hashes||{}));SYNC.cloudAt=m.savedAt;SYNC.okAt=Date.now();syncKeep();return S.autoNew?syncPush():setSync('ok');
  }
  // изменения с другого устройства
  if(!m||snap.metadata.hasPendingWrites||SYNC.busy) return;
  if(m.savedAt>SYNC.cloudAt&&m.savedAt>(S.savedAt||0)){
    if(layersOpen()){toast('Данные изменились на другом устройстве','Обновить','syncPullNow');SYNC.pending=m;return}
    await syncPull(m);toast('Обновлено с другого устройства');
  }
}

(async()=>{
  try{
    if(!window.claude||typeof claude.use!=='function') return setSync('off');
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    const uid=user?await user.id():null;
    if(!db||!uid) return setSync('off');
    SYNC.db=db;SYNC.uid=uid;
    const t=setTimeout(()=>{if(!SYNC.ready)setSync('wait')},10000);
    let first=true;
    db.doc(`${col()}/meta`).onSnapshot(snap=>{
      if(snap.metadata.fromCache&&first) return;
      clearTimeout(t);const f=first;first=false;
      onMeta(snap,f).catch(syncFail);
    },e=>{clearTimeout(t);syncFail(e)});
  }catch(e){setSync('off')}
})();

// ---------- статус в настройках ----------
const agoText=ts=>{if(!ts)return '';const d=new Date(ts),t=`${pad(d.getHours())}:${pad(d.getMinutes())}`;const day=iso(d);return day===iso(new Date())?`сегодня в ${t}`:`${fmtDate(day)} в ${t}`};
function syncStatusHtml(){
  const S1={
    init:['muted','Подключаюсь к облаку…'],
    saving:['muted',SYNC.msg||'Сохраняю в облако…'],
    ok:['inc',SYNC.msg||('Сохранено в облаке'+(SYNC.okAt?' · '+agoText(SYNC.okAt):''))],
    wait:['warn','Нет связи с облаком. Данные сохранены в этом браузере и отправятся, когда связь появится.'],
    readonly:['warn','Облако доступно только владельцу приложения. Ваши данные хранятся только в этом браузере.'],
    off:['warn','Облако не подключено: данные хранятся только в этом браузере. Откройте приложение на claude.ai под своим аккаунтом.'],
    error:['exp',SYNC.msg||'Не получилось сохранить в облако.'],
  }[SYNC.state]||['muted',''];
  return `<span class="${S1[0]}">${esc(S1[1])}</span>`;
}
function syncCard(){
  const can=SYNC.db&&SYNC.ready&&SYNC.state!=='readonly';
  return `<section class="card"><div class="card-h"><h2>Облачное сохранение</h2><span>автоматически</span></div><div class="card-b">
    <div id="syncStatus">${syncStatusHtml()}</div>
    <span class="small muted">Каждое изменение копируется в ваше личное облачное хранилище. Его видите только вы: другие люди по ссылке на приложение видят демо-данные. На другом устройстве откройте приложение под тем же аккаунтом Claude, и данные подтянутся сами.</span>
    ${can?'<button class="btn out" data-act="syncNow">Сохранить сейчас</button>':''}
  </div></section>`;
}

// ---------- резервная копия файлом ----------
let DL=null;(async()=>{try{if(window.claude&&claude.use)DL=await claude.use('downloads')}catch(e){}})();
const daysSince=d=>d?Math.floor((new Date(TODAY_ISO)-new Date(d))/864e5):null;
async function downloadBackup(){
  if(!DL) return ACT_BACKUP_SHEET();
  try{
    await DL.save({filename:`myfin-backup-${TODAY_ISO}.json`,data:backupJSON()});
    S.lastBackup=TODAY_ISO;delete S.backupSnooze;save();closeSheet();render();toast('Резервная копия сохранена');
  }catch(e){
    if(e&&e.code==='declined') return toast('Сохранение отменено');
    if(e&&e.code==='rate_limited') return toast('Подождите пару секунд и попробуйте снова');
    DL=null;ACT_BACKUP_SHEET();
  }
}
const ACT_BACKUP_SHEET=ACT.backup;
ACT.backup=downloadBackup;
ACT.backupText=()=>{ACT_BACKUP_SHEET();S.lastBackup=TODAY_ISO;delete S.backupSnooze;save()};
ACT.backupLater=()=>{const d=new Date(TODAY);d.setDate(d.getDate()+7);S.backupSnooze=iso(d);save();render()};
const ACT_RESET=ACT.reset;
ACT.reset=()=>sheet(`<h3>Сбросить к демо-данным?</h3><span class="small muted">Все ваши счета, операции, кредиты и цели будут заменены демо-данными${SYNC.db&&SYNC.ready?', в том числе в облаке':''}. Сначала скачайте резервную копию.</span><div class="two"><button class="btn out" data-act="closeSheet">Отмена</button><button class="btn danger" data-act="resetYes">Сбросить</button></div>`,'Сброс');
ACT.resetYes=()=>{closeSheet();ACT_RESET()};
ACT.syncNow=()=>{if(!S.savedAt)S.savedAt=Date.now();save(true);syncPush()};
ACT.syncPullNow=()=>{const m=SYNC.pending;SYNC.pending=null;if(!m)return;closeSheet();$('#fullLayer').innerHTML='';syncPull(m).then(()=>toast('Обновлено с другого устройства')).catch(syncFail)};

function backupReminder(){
  if(!S.savedAt) return '';                          // чистые демо-данные: напоминать не о чем
  if(S.backupSnooze&&S.backupSnooze>TODAY_ISO) return '';
  const n=daysSince(S.lastBackup);
  if(n!==null&&n<30) return '';
  const cloud=SYNC.state==='ok'||SYNC.state==='saving';
  return card('Резервная копия',n===null?'ещё ни разу':`${n} дн. назад`,
    `<span>${cloud?'Данные сохраняются в облаке, но раз в месяц стоит скачать копию файлом: так их не потерять ни при каких обстоятельствах.':'Сейчас данные хранятся только в этом браузере. Если очистить браузер, они пропадут. Скачайте копию файлом.'}</span>`,
    `<button class="tbtn" style="color:var(--on-primary);background:var(--primary);margin:6px 8px 6px 0" data-act="backup">Скачать копию</button>${more('Позже','backupLater')}`);
}

const _dash=dash;
dash=function(){return backupReminder()+_dash()};
const _settingsPage=settingsPage;
settingsPage=function(){
  const n=daysSince(S.lastBackup);
  const html=_settingsPage().replace('<button class="btn" data-act="backup">Создать резервную копию</button>',
    `<button class="btn" data-act="backup">${DL?'Скачать резервную копию (.json)':'Создать резервную копию'}</button><span class="small muted">Последняя копия: ${n===null?'ещё не было':n===0?'сегодня':n+' дн. назад'}.${DL?' <button class="tbtn" data-act="backupText">Показать текстом</button>':''}</span>`);
  return syncCard()+html;
};
render();
