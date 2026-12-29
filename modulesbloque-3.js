/* ── Zoom de la aplicación completa ── */
(function(){
  var KEY='__app_zoom',MIN=0.5,MAX=2,BASE='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no';
  var UA=navigator.userAgent||'';
  var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(UA)||(navigator.maxTouchPoints>0)||(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
  var mode=mobile?'meta':'css';
  function land(){try{return window.matchMedia?window.matchMedia('(orientation:landscape)').matches:window.innerWidth>window.innerHeight;}catch(e){return window.innerWidth>window.innerHeight;}}
  function sw(){var a=screen.width||window.innerWidth,b=screen.height||a;return land()?Math.max(a,b):Math.min(a,b);}
  function okz(v){return v>=MIN&&v<=MAX;}
  (function(){var C=window.__cc=window.__cc||{};
C.put=function(){var t=C.tg,h=C.I.value,r=parseInt(h.substr(1,2),16),g=parseInt(h.substr(3,2),16),b=parseInt(h.substr(5,2),16),A=Math.round(t.a*100)/100,o,M,m,l,d,H=0,S=0;
if(t.f=='h')o='#'+h.slice(1)+(t.al?('0'+Math.round(t.a*255).toString(16)).slice(-2):'');
else if(t.f=='r')o=(t.al?'rgba(':'rgb(')+r+', '+g+', '+b+(t.al?', '+A:'')+')';
else{r/=255;g/=255;b/=255;M=Math.max(r,g,b);m=Math.min(r,g,b);l=(M+m)/2;d=M-m;if(d){S=d/(1-Math.abs(2*l-1));H=60*(M==r?(g-b)/d+(g<b?6:0):M==g?(b-r)/d+2:(r-g)/d+4)}
o=(t.al?'hsla(':'hsl(')+Math.round(H)+', '+Math.round(S*100)+'%, '+Math.round(l*100)+'%'+(t.al?', '+A:'')+')'}
if(!t.m){t.m=1;window.__undoMark&&window.__undoMark()}C.E.setRangeText(o,t.s,t.e,'preserve');t.e=t.s+o.length;C.d=1;C.E.dispatchEvent(new Event('input',{bubbles:true}))};})();
function get(){try{var v=parseFloat(localStorage.getItem(KEY));return okz(v)?v:1;}catch(e){return 1;}}
  function meta(){return document.querySelector('meta[name="viewport"]');}
  function applyMeta(z){
    var m=meta();if(!m)return 0;
    var W=Math.round(sw()/z);
    m.setAttribute('content',z===1?BASE:'width='+W+',initial-scale='+z+',minimum-scale='+z+',maximum-scale='+z+',user-scalable=no');
    return W;
  }
  function applyCss(z){
    document.documentElement.style.zoom=(z===1?'':z);
    window.__cssZoom=z;
    window.dispatchEvent(new Event('resize'));
  }
  function apply(z){
    if(mode==='meta'){
      applyCss(1);
      var W=applyMeta(z);
      if(z!==1)setTimeout(function(){
        if(get()!==z||mode!=='meta')return;
        if(Math.abs(window.innerWidth-W)>12){mode='css';applyMeta(1);applyCss(z);paint();}
      },900);
    }else{
      applyMeta(1);applyCss(z);
    }
    paint();
    setTimeout(function(){try{if(window.__relayoutEditor)window.__relayoutEditor();}catch(e){}},450);
    try{if(window.__setAppHBurst)window.__setAppHBurst();}catch(e){}
  }
  function paint(){
    var z=get(),pop=document.getElementById('zoom-pop');
    var v=document.getElementById('zp-val');if(v)v.textContent=Math.round(z*100)+'%';
    if(pop){pop.style.transform='scale('+(1/z)+')';pop.style.top=(64/z)+'px';pop.style.right=(10/z)+'px';}
  }
  window.getAppZoom=get;
  window.setAppZoom=function(z){
    z=Math.min(MAX,Math.max(MIN,Math.round(z*10)/10));
    try{localStorage.setItem(KEY,String(z));localStorage.removeItem(KEY+'_l');localStorage.removeItem(KEY+'_p');}catch(e){}
    apply(z);
  };
  window.stepAppZoom=function(d){window.setAppZoom(get()+d);};
  window.openZoomPanel=function(){var pop=document.getElementById('zoom-pop');if(!pop)return;pop.style.display='flex';paint();};
  window.closeZoomPanel=function(){var pop=document.getElementById('zoom-pop');if(pop)pop.style.display='none';};
  if(get()!==1)apply(get());
  /* Re-sincroniza zoom y altura al volver de otra app, al girar la pantalla o al cambiar de tamano */
  var lastFix=0;
  function resync(){
    try{
      if(typeof window.__setAppHBurst==='function')window.__setAppHBurst();
      var z=get();
      if(mode!=='meta'||z===1)return;
      var m=meta();if(!m)return;
      var W=Math.round(sw()/z);
      var want='width='+W+',initial-scale='+z+',minimum-scale='+z+',maximum-scale='+z+',user-scalable=no';
      var now=Date.now();
      if(m.getAttribute('content')!==want){lastFix=now;applyMeta(z);}
      else if(Math.abs(window.innerWidth-W)>12&&now-lastFix>1200){
        lastFix=now;m.setAttribute('content',BASE);
        setTimeout(function(){if(get()===z&&mode==='meta')applyMeta(z);},80);
      }
    }catch(e){}
  }
  function burst(){
    [0,150,400,900,1700].forEach(function(t){setTimeout(resync,t);});
    setTimeout(function(){try{if(window.__relayoutEditor)window.__relayoutEditor();}catch(e){}},1000);
  }
  function onRot(){[120,500,1200].forEach(function(t){setTimeout(function(){try{apply(get());}catch(e){}},t);});burst();}
  window.addEventListener('orientationchange',onRot);
  if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',onRot);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)burst();});
  window.addEventListener('pageshow',burst);
  window.addEventListener('focus',burst);
  var rsT;window.addEventListener('resize',function(){clearTimeout(rsT);rsT=setTimeout(resync,250);},{passive:true});
  document.addEventListener('DOMContentLoaded',function(){
    var pop=document.createElement('div');pop.id='zoom-pop';
    pop.innerHTML='<button id="zp-minus" aria-label="Achicar">&minus;</button><span id="zp-val">100%</span><button id="zp-plus" aria-label="Agrandar">+</button><button id="zp-reset">Reiniciar</button><button id="zp-x" aria-label="Cerrar">&times;</button>';
    document.body.appendChild(pop);
    document.getElementById('zp-minus').addEventListener('click',function(){window.stepAppZoom(-0.1);});
    document.getElementById('zp-plus').addEventListener('click',function(){window.stepAppZoom(0.1);});
    document.getElementById('zp-reset').addEventListener('click',function(){window.setAppZoom(1);});
    document.getElementById('zp-x').addEventListener('click',window.closeZoomPanel);
    var t=document.getElementById('mbtools');
    if(t&&t.parentNode){
      var b=t.cloneNode(true);b.id='mbzoom';b.title='Zoom de la aplicación';
      var sv=b.querySelector('svg');if(sv)sv.innerHTML='<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M8 11h6M11 8v6"/>';
      var sp=b.querySelector('span');if(sp)sp.textContent='Zoom';
      t.parentNode.insertBefore(b,t);
      b.addEventListener('click',function(){var o=document.getElementById('zoom-pop');if(o&&o.style.display==='flex')window.closeZoomPanel();else window.openZoomPanel();});
    }
    paint();
  });
})();
/* Editor cómodo: se activa/desactiva desde Herramientas (por defecto activado) */
window.isEdComfortOn=function(){try{return localStorage.getItem('__ed_comfort')!=='0';}catch(e){return true;}};
/* Reconstruye los números de línea con la altura real de línea (cambia al girar o al cambiar de modo) */
window.__relayoutEditor=function(){
  try{
    if(window.__resetLnH)window.__resetLnH();
    var ln=document.getElementById('ln');if(ln)ln.innerHTML='';
    if(typeof renderLN==='function')renderLN();
  }catch(e){}
};
(function(){var o=window.__relayoutEditor,sg='';if(typeof o!=='function')return;window.__relayoutEditor=function(){try{var e=document.getElementById('ed'),c=e&&getComputedStyle(e),s=(e?e.clientWidth+'x'+e.clientHeight:'')+'|'+innerWidth+'x'+innerHeight+'|'+(window.__cssZoom||1)+'|'+(c?c.lineHeight+c.fontSize:'')+'|'+document.documentElement.className.replace(/ph-\S+/g,'');if(s===sg)return;sg=s;}catch(x){}return o.apply(this,arguments);};})();
window.setEdComfort=function(on){
  document.documentElement.classList.toggle('ed-comfort',!!on);
  try{localStorage.setItem('__ed_comfort',on?'1':'0');}catch(e){}
  setTimeout(function(){try{window.dispatchEvent(new Event('resize'));window.__relayoutEditor();var ed=document.getElementById('ed');if(ed)ed.dispatchEvent(new Event('scroll'));}catch(e){}},60);
};
/* Modo compacto (por defecto desactivado = diseño de siempre) */
window.isUiCompact=function(){try{return localStorage.getItem('__ui_compact')==='1';}catch(e){return false;}};
function __compactSidebarSync(on){
  var sb=document.getElementById('sidebar');if(!sb)return;
  if(on){
    sb.classList.add('hide');
    document.querySelectorAll('.abt.on').forEach(function(b){b.classList.remove('on');});
  }else{
    var hid=false;try{hid=localStorage.getItem('af_sb_hidden')==='1';}catch(e){}
    sb.classList.toggle('hide',hid);
    if(!hid&&!document.querySelector('.abt.on')){var f=document.getElementById('abt-files');if(f)f.classList.add('on');}
  }
}
window.__isPhoneDevice=function(){try{var S=screen,N=navigator,s=Math.min(S.width,S.height),L=Math.max(S.width,S.height),u=N.userAgent||'',d=N.userAgentData,m=d&&typeof d.mobile==='boolean'?d.mobile:/Mobi|iPhone|iPod/.test(u),t=N.maxTouchPoints>0||(window.matchMedia&&matchMedia('(pointer:coarse)').matches);if(!t||/iPad/.test(u)||(/Macintosh/.test(u)&&N.maxTouchPoints>1))return false;if(s>900&&m&&L/s>=1.7&&devicePixelRatio>=1.5)s/=devicePixelRatio;return s<=480||(s<700&&m&&L/s>=1.7);}catch(e){return false;}};
window.__detectDevice=function(){return window.__isPhoneDevice()?'phone':(navigator.maxTouchPoints>0?'tablet':'desktop');};
window.isUiPhone=function(){try{var v=localStorage.getItem('__ui_phone');if(v===null&&localStorage.getItem('__ui_compact')!=='1'){return window.__isPhoneDevice();}return v==='1';}catch(e){return false;}};
function __isDrawerMode(){return document.documentElement.classList.contains('ui-compact');}
function __uiRelayout(){setTimeout(function(){try{window.dispatchEvent(new Event('resize'));window.__relayoutEditor();}catch(e){}},80);}
window.setUiCompact=function(on){
  var h=document.documentElement;
  try{localStorage.setItem('__ui_compact',on?'1':'0');if(on)localStorage.setItem('__ui_phone','0');}catch(e){}
  if(on)h.classList.remove('ui-phone','ph-sheet-open','ph-menu-open');
  h.classList.toggle('ui-compact',!!on);
  __compactSidebarSync(!!on);
  __uiRelayout();
};
/* Modo dispositivo: teléfono (diseño completo para celular; desactivado = diseño tablet/PC de siempre) */
window.setUiPhone=function(on){
  var h=document.documentElement;
  try{localStorage.setItem('__ui_phone',on?'1':'0');if(on)localStorage.setItem('__ui_compact','0');}catch(e){}
  h.classList.toggle('ui-phone',!!on);
  h.classList.toggle('ui-compact',!!on);
  if(!on)h.classList.remove('ph-sheet-open','ph-menu-open');
  if(on)setTimeout(function(){window.dispatchEvent(new Event('ph-phone-on'));},250);
  __compactSidebarSync(!!on);
  __uiRelayout();
};
document.documentElement.classList.toggle('ui-phone',window.isUiPhone());
document.documentElement.classList.toggle('ui-compact',window.isUiCompact()||window.isUiPhone());
document.addEventListener('DOMContentLoaded',function(){
  var sb=document.getElementById('sidebar');if(!sb)return;
  var scrim=document.createElement('div');scrim.id='compact-scrim';document.body.appendChild(scrim);
  function drawerState(){document.documentElement.classList.toggle('compact-drawer-open',__isDrawerMode()&&!sb.classList.contains('hide'));}
  function closeDrawer(){sb.classList.add('hide');document.querySelectorAll('.abt.on').forEach(function(b){b.classList.remove('on');});}
  new MutationObserver(drawerState).observe(sb,{attributes:true,attributeFilter:['class']});
  scrim.addEventListener('click',closeDrawer);
  var ft=document.getElementById('filetree');
  if(ft)ft.addEventListener('click',function(e){
    if(!__isDrawerMode())return;
    var r=e.target.closest&&e.target.closest('.frow');
    if(r&&!r.classList.contains('fdir')&&!e.target.closest('.fdel'))setTimeout(closeDrawer,150);
  });
  var af=document.getElementById('abt-files');
  if(af)af.addEventListener('click',function(e){
    if(!__isDrawerMode())return;
    e.stopImmediatePropagation();
    var open=!sb.classList.contains('hide')&&af.classList.contains('on');
    document.querySelectorAll('.abt.on').forEach(function(b){b.classList.remove('on');});
    if(open){sb.classList.add('hide');return;}
    Array.prototype.forEach.call(sb.children,function(c){c.style.display=(c.id==='sb-explorer')?'flex':'none';});
    af.classList.add('on');sb.classList.remove('hide');
  },true);
  if(__isDrawerMode())__compactSidebarSync(true);
  drawerState();
});

document.addEventListener('DOMContentLoaded',function(){
  var H=document.documentElement,mb=document.getElementById('menubar'),app=mb&&mb.parentNode;
  if(!app)return;
  function svg(d,sz){return '<svg viewBox="0 0 24 24" width="'+(sz||22)+'" height="'+(sz||22)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';}
  var I={menu:'M4 6h16M4 12h16M4 18h16',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-4.5-4.5',dots:'M12 5v.01M12 12v.01M12 19v.01',play:'M7 4l13 8-13 8z',x:'M6 6l12 12M18 6L6 18',dot:'M12 12h.01'};
  var bar=document.createElement('div');bar.id='ph-appbar';
  bar.innerHTML='<button id="ph-b-files" aria-label="Archivos">'+svg(I.menu)+'</button><div id="ph-title">CodeIDE</div><button id="ph-b-more" aria-label="Más opciones">'+svg(I.dots)+'</button>';
  app.insertBefore(bar,mb);
  document.getElementById('ph-b-files').addEventListener('click',function(){var a=document.getElementById('abt-files');if(a)a.click();});
  function phTitle(){
    if(!H.classList.contains('ui-phone'))return;
    var t=document.querySelector('#tabs .tab.active'),el=document.getElementById('ph-title');
    var n=t?t.textContent.replace(/[✕×●]/g,'').trim():'CodeIDE';
    if(el&&el.textContent!==n)el.textContent=n||'CodeIDE';
  }
  (function(){var tb=document.getElementById('tabs'),p=0;
    function sc(){if(p)return;p=1;setTimeout(function(){p=0;phTitle();},120);}
    if(tb&&window.MutationObserver)new MutationObserver(sc).observe(tb,{childList:true,subtree:true,attributes:true,attributeFilter:['class'],characterData:true});else setInterval(phTitle,1500);
    window.addEventListener('ph-phone-on',phTitle);phTitle();
  })();
  /* hoja inferior: la consola integrada */
  var ic=document.getElementById('ic');
  if(ic){
    var hd=document.createElement('div');hd.id='ph-handle';ic.insertBefore(hd,ic.firstChild);
    var y0=null;
    hd.addEventListener('click',function(){H.classList.toggle('ph-sheet-open');});
    hd.addEventListener('touchstart',function(e){y0=e.touches[0].clientY;},{passive:true});
    hd.addEventListener('touchend',function(e){
      if(y0===null)return;var dy=e.changedTouches[0].clientY-y0;y0=null;
      if(dy<-25){H.classList.add('ph-sheet-open');e.preventDefault();}else if(dy>25){H.classList.remove('ph-sheet-open');e.preventDefault();}
    });
    var tabs=document.getElementById('ic-tabs'),cons=tabs&&tabs.querySelector('[data-tab="console"]');
    if(tabs){
      var ia=document.createElement('button');ia.className='ph-ia-tab';ia.textContent='IA';
      if(cons&&cons.nextSibling)tabs.insertBefore(ia,cons.nextSibling);else tabs.appendChild(ia);
      ia.addEventListener('click',function(e){
        e.stopPropagation();H.classList.remove('ph-sheet-open');
        var a=document.getElementById('mbai');if(a)a.click();
      });
      tabs.addEventListener('click',function(e){
        if(H.classList.contains('ui-phone')&&e.target.closest&&e.target.closest('.ic-tab'))H.classList.add('ph-sheet-open');
      });
    }
    var ed=document.getElementById('ed');
    if(ed)ed.addEventListener('focus',function(){H.classList.remove('ph-sheet-open');});
    var vv=window.visualViewport;
    if(vv){var kbT=0;vv.addEventListener('resize',function(){clearTimeout(kbT);kbT=setTimeout(function(){H.classList.toggle('ph-kb',H.classList.contains('ui-phone')&&(window.innerHeight-vv.height)>140);},60);});}
  }
  /* menú ordenado con buscador */
  var GROUPS=[
    ['Archivo',[['mbnew','Nuevo'],['mbopen','Abrir'],['mbrename','Renombrar'],['mbimport','Importar'],['mbexport','Exportar']]],
    ['Editar',[['mbreplace','Reemplazar'],['mbcomment','Comentar'],['mbdupline','Duplicar línea'],['mbsnip','Snippets']]],
    ['Ejecutar y ver',[['mbrun','Ejecutar'],['mbbrowser','Internet'],['mbsplit','Separar'],['mbclear','Limpiar']]],
    ['Proyecto',[['abt-files','Explorador'],['abt-search','Buscar en todo'],['abt-git','GitHub y Git'],['abt-timeline','Historial'],['abt-bookmarks','Marcadores'],['abt-plugins','Plugins'],['mbconnectors','Conectores']]],
    ['Asistentes',[['mbai','IA'],['abt-mcp',''],['abt-run','']]],
    ['Sistema',[['mbzoom','Zoom'],['mbtools','Herramientas'],['__exit','Salir del modo teléfono']]]
  ];
  var menu=document.createElement('div');menu.id='ph-menu';
  menu.innerHTML='<div id="ph-mh"><input id="ph-q" type="search" placeholder="Buscar acción…" autocomplete="off"><button id="ph-mx" aria-label="Cerrar">'+svg(I.x)+'</button></div><div id="ph-mbody"></div>';
  document.body.appendChild(menu);
  var body=document.getElementById('ph-mbody'),q=document.getElementById('ph-q');
  function recents(){try{return JSON.parse(localStorage.getItem('__ph_recent')||'[]');}catch(e){return [];}}
  function addRecent(id){try{var r=recents().filter(function(x){return x!==id;});r.unshift(id);localStorage.setItem('__ph_recent',JSON.stringify(r.slice(0,6)));}catch(e){}}
  function info(id,label){
    if(id==='__exit')return {label:label,icon:svg(I.x)};
    var el=document.getElementById(id);if(!el)return null;
    var lb=label||el.getAttribute('title')||el.getAttribute('aria-label')||el.textContent.trim();
    if(!lb)return null;
    var sv=el.querySelector('svg'),ic2=sv?sv.outerHTML.replace(/<svg/,'<svg width="22" height="22"'):svg(I.dot);
    return {label:lb,icon:ic2};
  }
  function tile(id,inf){return '<button class="ph-tile" data-id="'+id+'">'+inf.icon+'<span>'+inf.label+'</span></button>';}
  function render(v){
    v=(v||'').trim().toLowerCase();var out='',seen={};
    var all={};var GX=GROUPS.slice();if(window.__cideBtnIds&&window.__cideBtnIds.length)GX.push(['Extras',window.__cideBtnIds.map(function(i){return [i,''];})]);GX.forEach(function(g){g[1].forEach(function(it){var inf=info(it[0],it[1]);if(inf)all[it[0]]=inf;});});
    if(!v){
      var rc=recents().filter(function(id){return all[id];});
      if(rc.length)out+='<div class="ph-sec">Usado hace poco</div><div class="ph-grid">'+rc.map(function(id){return tile(id,all[id]);}).join('')+'</div>';
    }
    var G=GROUPS.slice();if(window.__cideBtnIds&&window.__cideBtnIds.length)G.push(['Extras',window.__cideBtnIds.map(function(i){return [i,''];})]);
    G.forEach(function(g){
      var items=g[1].filter(function(it){var inf=all[it[0]];return inf&&(!v||inf.label.toLowerCase().indexOf(v)>-1||g[0].toLowerCase().indexOf(v)>-1);});
      if(items.length)out+='<div class="ph-sec">'+g[0]+'</div><div class="ph-grid">'+items.map(function(it){return tile(it[0],all[it[0]]);}).join('')+'</div>';
    });
    body.innerHTML=out||'<div class="ph-sec">Sin resultados. Prueba con otra palabra.</div>';
  }
  /* herramientas rápidas: deslizar a la izquierda (borde derecho o barra superior) */
  var QDEF=['mbrun','mbai','abt-search','mbsnip','mbreplace','mbbrowser','mbtools','mbzoom'],LB={},qp=null,qb=null,qs=null,gx=null,gy=0,gq=0,gt=0;
  var AL={mbrun:'correr ejecutar run play probar',mbbrowser:'internet navegador web preview',mbhotreload:'recargar vivo live',mbsplit:'dividir split',mbclear:'borrar consola',mbnew:'crear archivo',mbexport:'descargar guardar zip',mbimport:'subir cargar zip',mbreplace:'cambiar',mbcomment:'comentario',mbsnip:'plantillas atajos',mbconnectors:'api integraciones',mbai:'ia asistente chat claude gpt','abt-search':'buscar todo proyecto grep','abt-git':'github commit push repo','abt-timeline':'versiones cambios','abt-plugins':'extensiones addons','abt-mcp':'mcp servidor conectar','abt-files':'explorador carpetas',mbtools:'ajustes configuracion tema'};
  function PHR(v){render(v);}
  function PHQ(v){v=(v||'').trim().toLowerCase();var ids=v?[]:recents().concat(QDEF),s={};
    GROUPS.forEach(function(g){g[1].forEach(function(it){var f=info(it[0],it[1]);if(f&&v&&f.label.toLowerCase().indexOf(v)>-1)ids.push(it[0]);});});
    qb.innerHTML=ids.filter(function(i){return !s[i]&&(s[i]=1);}).map(function(i){var f=info(i,'');return f?tile(i,f):'';}).join('')||'<div class="ph-sec">Sin resultados</div>';}
  function closeQuick(){H.classList.remove('ph-quick-open');}
  function openQuick(){
    if(!qp){
      var st=document.createElement('style');st.textContent='#ph-quick,#ph-quick-x{display:none}html.ui-phone.ph-quick-open #ph-quick{display:flex}html.ui-phone.ph-quick-open #ph-quick-x{display:block}#ph-quick-x{position:fixed;top:0;left:0;right:0;bottom:0;z-index:74;background:#0008}#ph-quick{position:fixed;top:0;right:0;bottom:0;width:min(78vw,320px);z-index:75;flex-direction:column;background:var(--bg1);border-left:1px solid var(--bd2);box-shadow:-8px 0 28px #000a;padding-top:env(safe-area-inset-top,0px);padding-right:env(safe-area-inset-right,0px);animation:phq .18s ease}@keyframes phq{from{transform:translateX(100%)}to{transform:none}}#ph-quick .ph-grid{grid-template-columns:repeat(2,1fr)}.ph-qh{display:flex;align-items:center;padding:10px 12px;border-bottom:1px solid var(--bd2);font-size:14px;font-weight:600;color:var(--t1)}.ph-qh span{flex:1}.ph-qh button{width:44px;height:44px;background:none;border:none;color:var(--t1)}.ph-qb{flex:1;overflow-y:auto;padding:4px 12px 28px}#ph-qs{margin:8px 12px 0;height:42px;border-radius:12px;border:1px solid var(--bd2);background:var(--bg3);color:var(--t1);padding:0 14px;font-size:16px;box-sizing:border-box;flex-shrink:0}';document.head.appendChild(st);
      var sc=document.createElement('div');sc.id='ph-quick-x';document.body.appendChild(sc);sc.addEventListener('click',closeQuick);
      qp=document.createElement('div');qp.id='ph-quick';qp.innerHTML='<div class="ph-qh"><span>Herramientas rápidas</span><button id="ph-quick-c" aria-label="Cerrar">'+svg(I.x)+'</button></div><input id="ph-qs" type="search" placeholder="Buscar herramienta…" autocomplete="off"><div class="ph-qb"></div>';document.body.appendChild(qp);qb=qp.querySelector('.ph-qb');qs=qp.querySelector('#ph-qs');qs.addEventListener('input',function(){PHQ(qs.value);});
      qp.addEventListener('click',function(e){
        if(e.target.closest&&e.target.closest('#ph-quick-c')){closeQuick();return;}
        var t=e.target.closest&&e.target.closest('.ph-tile');if(!t)return;
        var id=t.getAttribute('data-id');closeQuick();addRecent(id);
        setTimeout(function(){var el=document.getElementById(id);if(el)el.click();},90);
      });
    }
    H.classList.remove('ph-sheet-open');qs.value='';PHQ('');H.classList.add('ph-quick-open');
  }
  /* barra de arriba del escritorio en el celular: tocar el título o deslizar hacia abajo la barra superior */
  var TG=[['Archivo',[['mbnew','Nuevo'],['mbopen','Abrir'],['mbexport','Descargar'],['mbimport','Importar'],['mbrename','Renombrar']]],['Ejecutar',[['mbrun','Ejecutar'],['mbbrowser','Internet'],['mbsplit','Separar'],['mbsplit2','Split']]],['Editar',[['mbsnip','Snippets'],['mbcomment','Comentar'],['mbdupline','Duplicar'],['mbreplace','Reemplazar'],['mbtools','Herramientas'],['mbconnectors','Conectores'],['mbai','IA']]]],tp=null,tpi=0;
  function closeTop(){H.classList.remove('ph-top-open');}
  function fillTop(){
    var h='';TG[tpi][1].forEach(function(it){var inf=info(it[0],it[1]);if(inf)h+=tile(it[0],inf);});
    tp.querySelector('.ph-tb').innerHTML='<div class="ph-grid">'+h+'</div>';
    tp.querySelectorAll('.ph-tt').forEach(function(b,i){b.classList.toggle('sel',i===tpi);});
  }
  function openTop(){
    if(window.__phLeft){window.__phLeft();return;}
    if(!tp){
      var sc=document.createElement('div');sc.id='ph-top-x';document.body.appendChild(sc);sc.addEventListener('click',closeTop);
      tp=document.createElement('div');tp.id='ph-top';
      tp.innerHTML='<div class="ph-tts">'+TG.map(function(g,i){return '<button class="ph-tt" data-i="'+i+'">'+g[0]+'</button>';}).join('')+'</div><div class="ph-tb"></div>';
      document.body.appendChild(tp);
      tp.addEventListener('click',function(e){
        var b=e.target.closest&&e.target.closest('.ph-tt');if(b){tpi=+b.getAttribute('data-i');fillTop();return;}
        var t=e.target.closest&&e.target.closest('.ph-tile');if(!t)return;
        var id=t.getAttribute('data-id');closeTop();addRecent(id);
        setTimeout(function(){var el=document.getElementById(id);if(el)el.click();},90);
      });
    }
    H.classList.remove('ph-sheet-open','ph-quick-open','ph-menu-open');fillTop();H.classList.add('ph-top-open');
  }
  function actById(id){var el=document.getElementById(id);if(el)el.click();}
  function openTab(t){var b=document.querySelector('#ic-tabs [data-tab="'+t+'"]');H.classList.add('ph-sheet-open');if(b)b.click();}
  function insTxt(t){
    var ed=document.getElementById('ed');if(!ed)return;ed.focus({preventScroll:true});
    var ok=false;try{ok=document.execCommand('insertText',false,t);}catch(e){}
    if(!ok){ed.setRangeText(t,ed.selectionStart,ed.selectionEnd,'end');ed.dispatchEvent(new Event('input',{bubbles:true}));}
  }
  function openMenu(focus){H.classList.add('ph-menu-open');q.value='';PHR('');if(focus)setTimeout(function(){q.focus();},60);}
  function closeMenu(){H.classList.remove('ph-menu-open');q.blur();}
  document.addEventListener('touchstart',function(e){
    if(!H.classList.contains('ui-phone')||H.classList.contains('ph-menu-open')){gx=null;return;}
    var t=e.touches[0],tg=e.target;gy=t.clientY;gt=(tg.closest&&tg.closest('#ph-appbar'))?1:0;
    if(H.classList.contains('ph-quick-open')){gq=1;gx=(tg.closest&&tg.closest('#ph-quick'))?t.clientX:null;return;}
    gq=0;gx=(t.clientX>window.innerWidth-28||(tg.closest&&tg.closest('#ph-appbar')))?t.clientX:null;
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(gx===null)return;var t=e.changedTouches[0],dx=t.clientX-gx,dy=t.clientY-gy;gx=null;
    if(gt&&!gq&&dy>50&&Math.abs(dx)<40){openTop();return;}
    if(Math.abs(dy)>45)return;
    if(gq){if(dx>60)closeQuick();return;}
    if(dx<-60)openQuick();
  },{passive:true});
  function mkNav(){
    if(document.getElementById('ph-nav'))return;
    var it=[['files','Archivos','M3 6h7l2 2h9v11H3z'],['search','Buscar',I.search],['run','Ejecutar',I.play],['term','Terminal','M4 5h16v14H4z M8 10l3 2-3 2 M13 15h3'],['more','Más',I.dots]];
    var n=document.createElement('div');n.id='ph-nav';
    n.innerHTML=it.map(function(x){var r=x[0]==='run';return '<button data-a="'+x[0]+'"'+(r?' id="ph-nav-run" aria-label="Ejecutar"':'')+'>'+svg(x[2],r?26:22)+(r?'':'<span>'+x[1]+'</span>')+'</button>';}).join('');
    document.body.appendChild(n);
    n.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('button');if(!b)return;var a=b.getAttribute('data-a');
      if(a==='files')actById('abt-files');else if(a==='search')actById('abt-search');else if(a==='run')actById('mbrun');else if(a==='term')openTab('terminal');else openMenu(false);
    });
  }
  document.getElementById('ph-b-more').addEventListener('click',function(){openMenu(false);});
  document.getElementById('ph-title').addEventListener('click',openTop);
  document.getElementById('ph-mx').addEventListener('click',closeMenu);
  window.__phC={H:H,svg:svg,I:I,openMenu:openMenu,closeMenu:closeMenu,mkNav:mkNav,actById:actById,openTab:openTab,insTxt:insTxt};
  q.addEventListener('input',function(){PHR(q.value);});
  body.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.ph-tile');if(!t)return;
    var id=t.getAttribute('data-id');closeMenu();
    if(id==='__exit'){window.setUiPhone(false);return;}
    addRecent(id);
    setTimeout(function(){var el=document.getElementById(id);if(el)el.click();},90);
  });
});
document.documentElement.classList.toggle('ed-comfort',window.isEdComfortOn());
/* Al girar la pantalla, vuelve a alinear números de línea y el editor */
(function(){
  function resync(){
    try{
      var ed=document.getElementById('ed'),ln=document.getElementById('ln');
      window.__relayoutEditor();
      setTimeout(function(){if(ed&&ln){ln.scrollTop=ed.scrollTop;ed.dispatchEvent(new Event('scroll'));}},200);
      window.dispatchEvent(new Event('resize'));
    }catch(e){}
  }
  window.addEventListener('orientationchange',function(){setTimeout(resync,250);setTimeout(resync,600);});
  if(window.matchMedia){
    var mq=window.matchMedia('(orientation:portrait)');
    var h=function(){setTimeout(resync,250);};
    if(mq.addEventListener)mq.addEventListener('change',h);else if(mq.addListener)mq.addListener(h);
  }
})();
