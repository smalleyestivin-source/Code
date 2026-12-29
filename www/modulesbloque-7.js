/* Flechas del panel: abajo lo deja solo con las pestañas; arriba lo abre y agranda */
window.addEventListener('load',function(){
  var ic=document.getElementById('ic'),old=document.getElementById('ic-resize-btn');
  if(!ic||!old)return;
  var up=old.cloneNode(true),down=old.cloneNode(true);
  down.id='ic-down-btn';
  up.textContent='⬆';up.title='Subir panel';down.textContent='⬇';down.title='Bajar panel';
  [up,down].forEach(function(b){b.style.minWidth='36px';b.style.height='100%';b.style.fontSize='14px';});
  old.parentNode.replaceChild(up,old);
  up.parentNode.insertBefore(down,up);
  function shut(){return ic.offsetHeight<=40;}
  down.addEventListener('click',function(){ic.style.height='33px';});
  up.addEventListener('click',function(){ic.style.height=shut()?'180px':'320px';});
  document.querySelectorAll('.ic-tab').forEach(function(t){t.addEventListener('click',function(){if(t.dataset.tab!=='terminal'&&shut())ic.style.height='180px';});});
});
