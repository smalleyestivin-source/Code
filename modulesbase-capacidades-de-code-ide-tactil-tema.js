// ══ BASE: capacidades de Code IDE (táctil, temas, plugins web, IA) ══
(function(){'use strict';
var B=window.cxBase=window.cxBase||{},mods=B.modules=B.modules||{};
B.register=function(id,info){mods[id]=info;};
B.status=function(){return Object.keys(mods).map(function(k){var m=mods[k];return{id:k,name:m.name,ready:typeof m.ready==='function'?!!m.ready():!!m.ready,note:m.note||''};});};
// ── Diseño táctil: respuesta visual y vibración al tocar ──
var KEY='cide_touch_v1',reduce=false,cfg={haptics:true,feedback:true},cur=null;
try{reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){}
try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
var st=document.createElement('style');st.id='cx-touch-css';
st.textContent='button,[role=button],.tool-btn,.cn-btn,.tab,select,summary{touch-action:manipulation;-webkit-tap-highlight-color:transparent}.cx-press{filter:brightness(1.28);transition:filter .06s}';
document.head.appendChild(st);
var SEL='button,[role=button],.tool-btn,.cn-btn,.tab,.cx-btn,summary';
/*BASE3*/
})();
