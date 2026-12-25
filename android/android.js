// Android-оболочка: сохранение файлов (резервная копия, Excel) в папку «Загрузки».
(function(){
  if(!window.AndroidApp) return;
  function b64(data){
    if(typeof data==='string') data=new TextEncoder().encode(data);
    else if(data instanceof ArrayBuffer) data=new Uint8Array(data);
    var s='',ch=0x8000;
    for(var i=0;i<data.length;i+=ch) s+=String.fromCharCode.apply(null,data.subarray(i,i+ch));
    return btoa(s);
  }
  function mime(n){return /\.xlsx$/i.test(n)?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\.json$/i.test(n)?'application/json':/\.csv$/i.test(n)?'text/csv':'application/octet-stream'}
  var downloads={save:function(o){return new Promise(function(res,rej){
    var r=AndroidApp.save(String(o.filename||'file'),b64(o.data),mime(o.filename||''));
    if(r==='ok'){res();if(window.toast)setTimeout(function(){toast('Файл сохранён в «Загрузки»')},300)}
    else{var e=new Error(r);e.code=r==='permission'?'declined':'failed';rej(e)}
  })}};
  window.claude={use:function(name){return Promise.resolve(name==='downloads'?downloads:null)}};
})();
// Кнопка «Назад»: закрыть окно/меню, затем вернуться на главную.
window.__androidBack=function(){
  try{
    var sh=document.getElementById('sheetLayer');if(sh&&sh.innerHTML.trim()){closeSheet();return true}
    var dr=document.getElementById('drawerLayer');if(dr&&dr.innerHTML.trim()){dr.innerHTML='';return true}
    if(typeof R!=='undefined'&&R.page&&R.page!=='main'){go('main');return true}
  }catch(e){}
  return false;
};
