// ══ Deteccion temprana: si la URL trae ?share=ID, mostramos SOLO el proyecto publicado ══
// y detenemos la carga del resto de la app (login, editor, etc no hacen falta para esto).
(function(){
  var params=new URLSearchParams(window.location.search);
  var shareId=params.get('share');
  if(!shareId)return;

  document.write('<style>body{margin:0;background:#050508;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-height:100vh;color:#9ba5c2;font-family:monospace;}@keyframes sp{to{transform:rotate(360deg);}}</style>');
  document.write('<div id="__share_loading__" style="width:32px;height:32px;border:3px solid #1e1e38;border-top-color:#7c6aff;border-radius:50%;animation:sp 0.7s linear infinite;"></div><span id="__share_msg__">Cargando proyecto compartido...</span>');

  window.stop&&window.addEventListener('DOMContentLoaded',function(){
    var sbScript=document.createElement('script');
    sbScript.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
    sbScript.onload=function(){
      try{
        var sb=window.supabase.createClient(
          'https://raowehpieoxkeqgbapez.supabase.co',
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhb3dlaHBpZW94a2VxZ2JhcGV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3Mjk3NTksImV4cCI6MjA5MzMwNTc1OX0.zMCSApZa3hVmrfNKL7ErCo4a8_V1egjrg4T5pV9SsjQ'
        );
        sb.rpc('proyecto_compartido',{p_id:shareId}).maybeSingle().then(function(res){
          if(res.error||!res.data){
            var msg=document.getElementById('__share_msg__');
            var loader=document.getElementById('__share_loading__');
            if(loader)loader.style.display='none';
            if(msg){msg.textContent='Este proyecto ya no está disponible';msg.style.color='#ff5555';}
            return;
          }
          var data=res.data;
          var finalHtml=data.html;

          if(data.is_pwa){
            // Generar un manifest.json dinamico (Blob URL) con el nombre/icono/color elegidos por el creador
            var manifest={
              name:data.nombre,
              short_name:data.nombre.slice(0,12),
              start_url:window.location.href,
              display:'standalone',
              background_color:'#050508',
              theme_color:data.theme_color||'#7c6aff',
              icons:[{src:data.icon_data_url,sizes:'192x192',type:'image/svg+xml'},{src:data.icon_data_url,sizes:'512x512',type:'image/svg+xml'}]
            };
            var manifestBlob=new Blob([JSON.stringify(manifest)],{type:'application/json'});
            var manifestUrl=URL.createObjectURL(manifestBlob);

            var pwaTags='<link rel="manifest" href="'+manifestUrl+'">'
              +'<meta name="theme-color" content="'+(data.theme_color||'#7c6aff')+'">'
              +(data.icon_data_url?'<link rel="icon" href="'+data.icon_data_url+'"><link rel="apple-touch-icon" href="'+data.icon_data_url+'">':'')
              +'<script>if("serviceWorker" in navigator){navigator.serviceWorker.register("data:application/javascript,"+encodeURIComponent("self.addEventListener(\'fetch\',function(e){e.respondWith(fetch(e.request).catch(function(){return caches.match(e.request);}));});"));}<\/script>';

            // Insertar las etiquetas PWA dentro del <head> del proyecto del usuario
            if(finalHtml.indexOf('<head>')>-1){
              finalHtml=finalHtml.replace('<head>','<head>'+pwaTags);
            } else {
              finalHtml=pwaTags+finalHtml;
            }
          }

          var fr=document.createElement('iframe');fr.sandbox='allow-scripts allow-forms allow-modals allow-popups';
          fr.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:2147483647';
          fr.srcdoc=finalHtml;document.documentElement.appendChild(fr);
        });
      }catch(e){ console.error('Error cargando proyecto compartido:',e); }
    };
    document.head.appendChild(sbScript);
  });

  // Marcar globalmente para que el resto de scripts sepan que no deben inicializar nada mas
  window.__CODEIDE_SHARE_MODE__=true;
})();
