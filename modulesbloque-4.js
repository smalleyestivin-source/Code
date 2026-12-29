/* Sincroniza la altura de la app con la pantalla visible (barra de direcciones / barras del sistema) */
(function(){
  function setH(){
    try{
      var h=Math.max(window.innerHeight,(window.visualViewport&&window.visualViewport.height)||0)/(window.__cssZoom||1);
      if(h>0) document.documentElement.style.setProperty('--app-h',h+'px');
      /* Re-sincroniza la altura cuando el visor cambia de escala (zoom) sin disparar 'resize' */
      if(!window.__setAppH){window.__setAppH=setH;window.__setAppHBurst=function(){[60,200,450,900,1500].forEach(function(t){setTimeout(setH,t);});};if(window.visualViewport)window.visualViewport.addEventListener('resize',setH);}
    }catch(e){}
  }
  setH();
  window.addEventListener('resize',setH);
  window.addEventListener('orientationchange',function(){setTimeout(setH,150);});
  window.addEventListener('pageshow',setH);
  document.addEventListener('DOMContentLoaded',setH);
  window.addEventListener('load',function(){setH();setTimeout(setH,300);});
})();
