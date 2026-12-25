// ================= Свайпы влево / вправо (только касание) =================
// По экрану: соседняя вкладка (Обзор ↔ Операции ↔ Напоминания, отчёты, кредиты…), а если вкладок нет — соседний месяц/период.
// В форме операции: Расход ↔ Доход ↔ Перевод ↔ Кредит.
// По строке операции в списке: влево — удалить (с «Отменить»), вправо — изменить.
(function(){
  const TH=70, ROW_TH=90;
  let st=null, skipClick=0;
  const scrollsX=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.scrollWidth>n.clientWidth+4){const o=getComputedStyle(n).overflowX;if(o==='auto'||o==='scroll')return true}}return false};
  const isOpRow=el=>{const r=el.closest('.tx[data-act="op"]');return r&&r.closest('#view')?r:null};
  function zone(t){
    if(t.closest('input,textarea,select,[contenteditable],.kp')) return null;
    if(t.closest('#sheetLayer .sheet,#sheetLayer [role=dialog],#drawerLayer *,#calcLayer *')) return null;
    if($('#sheetLayer')&&$('#sheetLayer').children.length) return null;
    if(t.closest('#fullLayer')) return $('#fullLayer .typetabs')?'form':null;
    if($('#fullLayer')&&$('#fullLayer').children.length) return null;
    if(scrollsX(t)) return null;
    return 'page';
  }
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){st=null;return}
    const t=e.target,z=zone(t);if(!z){st=null;return}
    const p=e.touches[0];st={x:p.clientX,y:p.clientY,z,row:z==='page'?isOpRow(t):null,dir:null,dx:0};
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!st)return;const p=e.touches[0],dx=p.clientX-st.x,dy=p.clientY-st.y;
    if(!st.dir){if(Math.abs(dx)<12&&Math.abs(dy)<12)return;st.dir=Math.abs(dx)>Math.abs(dy)*1.4?'h':'v';if(st.dir==='v'){st=null;return}}
    st.dx=dx;
    if(st.row){e.preventDefault();rowDrag(st.row,dx)}
  },{passive:false});
  document.addEventListener('touchend',()=>{
    const s=st;st=null;if(!s||s.dir!=='h')return;
    skipClick=Date.now();
    if(s.row){rowEnd(s.row,s.dx);return}
    if(Math.abs(s.dx)<TH)return;
    flip(s.z,s.dx<0?1:-1);
  },{passive:true});
  document.addEventListener('touchcancel',()=>{if(st&&st.row)rowDrag(st.row,0);st=null},{passive:true});
  document.addEventListener('click',e=>{if(Date.now()-skipClick<350){e.stopPropagation();e.preventDefault()}},true);

  // ---- строка операции ----
  function rowDrag(r,dx){
    const k=Math.max(-160,Math.min(160,dx)),a=Math.abs(k),ok=a>=ROW_TH;
    [...r.children].forEach(c=>{c.style.transform=k?`translateX(${k}px)`:'';c.style.transition='none'});
    r.classList.toggle('swl',k<0);r.classList.toggle('swr',k>0);r.classList.toggle('swok',ok);
    r.style.background=k<0?`linear-gradient(to left,var(--exp,#d32f2f) ${a}px,var(--surface) ${a}px)`:k>0?`linear-gradient(to right,var(--primary) ${a}px,var(--surface) ${a}px)`:'';
  }
  function rowEnd(r,dx){
    const id=r.dataset.arg;
    if(Math.abs(dx)<ROW_TH){[...r.children].forEach(c=>{c.style.transition='transform .18s';c.style.transform=''});r.style.background='';r.classList.remove('swl','swr','swok');return}
    const o=S.ops.find(x=>x.id===id);rowDrag(r,0);if(!o)return;
    if(o.type==='debt'||o.type==='loanIn'){toast('Эта операция меняется в разделе «Кредиты и долги»');return}
    if(dx<0) ACT.del2(id); else ACT.opEdit(id);
  }

  // ---- вкладки / периоды ----
  function flip(z,d){
    if(z==='form'){const tabs=[...document.querySelectorAll('#fullLayer .typetabs [role=tab]')],i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=tabs[i+d];if(n){press(n);nudge($('#fullLayer .fbody'),d)}return}
    const tabs=[...document.querySelectorAll('.tabsbar [role=tab]')];
    if(tabs.length){const i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true'),n=tabs[i+d];if(n){press(n);const m=[...document.querySelectorAll('.tabsbar [role=tab]')][i+d];m&&m.scrollIntoView&&m.scrollIntoView({block:'nearest',inline:'center'});nudge($('#view'),d)}return}
    const bar=document.querySelector('.monthbar');if(!bar)return;
    const arrows=[...bar.querySelectorAll('button.ib')],b=d>0?arrows[arrows.length-1]:arrows[0];
    if(arrows.length>=2&&b&&!b.disabled){press(b);nudge($('#view'),d)}
  }
  const press=b=>{const f=ACT[b.dataset.act];if(f)f(b.dataset.arg,b)};
  function nudge(el,d){if(el&&el.animate)el.animate([{transform:`translateX(${d*36}px)`,opacity:.4},{transform:'none',opacity:1}],{duration:200,easing:'ease-out'})}
})();
