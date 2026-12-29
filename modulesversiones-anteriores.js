/* ═══════════════════════════════════════════════════════════════════
   ALMACÉN SEGURO — guarda tus proyectos en IndexedDB (mucho más grande
   que localStorage, que tiene ~5 MB y fallaba EN SILENCIO).
   • Los datos de proyectos/sesión se escriben en IndexedDB siempre.
   • localStorage se sigue usando mientras quepa (compatibilidad).
   • Se guardan versiones anteriores automáticas (se puede volver atrás).
   • Pide al navegador "almacenamiento persistente" (no se borra solo).
   Debe cargarse ANTES del script principal.
   ═══════════════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  var LS;try{LS=window.localStorage;}catch(e){return;}
  if(!LS||typeof Storage==='undefined')return;
  var WATCH={'cide_project_v1':1,'af_projects_v1':1,'cide_projects_v1':1,'cide_plugins_v2':1,'cide_plug_images':1},GLOBALK={'cide_plugins_v2':1,'cide_plug_images':1};
  var SNAPKEYS={'cide_project_v1':1,'af_projects_v1':1};
  var DB_NAME='cide_store',KV='kv',SNAP='snaps',SNAPM='snapmeta';
  var BIG=1500000,SNAP_EVERY=10*60*1000,SNAP_KEEP=8,READY_CAP=2500;
  var nSet=Storage.prototype.setItem,nGet=Storage.prototype.getItem,nDel=Storage.prototype.removeItem;
  var cache={},pending={},early={},lastSnap={},warned={};
  var db=null,ok=false,hydrated=false,flushT=null;
  var swapping=false,snapOwner=null; // cambio de cuenta en curso / dueño actual del espacio de trabajo
  window.__cideBootPending=true; // el script principal lo apaga al terminar de cargar (evita guardar vacío por error)

  function warnOnce(msg){
    if(warned[msg])return;warned[msg]=1;
    setTimeout(function(){try{if(window.toast)window.toast(msg,'var(--red)');}catch(e){}},1500);
  }
  function tx(store,mode){return db.transaction(store,mode).objectStore(store);}

  function scheduleFlush(ms){
    if(flushT)return;
    flushT=setTimeout(function(){flushT=null;flush();},ms==null?400:ms);
  }
  function failed(batch){
    ok=false; // dejar de confiar en IndexedDB y volver a localStorage
    Object.keys(batch).forEach(function(k){if(batch[k]===null)return;try{nSet.call(LS,k,batch[k]);}catch(e){}});
    warnOnce('⚠ No se pudo guardar en la base de datos del navegador. Haz una copia de seguridad ahora (💾 en Mis Proyectos).');
  }
  function flush(){
    return new Promise(function(res){
      var ks=Object.keys(pending);
      if(!ks.length||!db){res();return;}
      var batch={};ks.forEach(function(k){batch[k]=pending[k];});
      pending={};
      var t;
      try{
        t=db.transaction(KV,'readwrite');
        var st=t.objectStore(KV);
        ks.forEach(function(k){if(batch[k]===null)st.delete(k);else st.put(batch[k],k);});
      }catch(e){failed(batch);res();return;}
      t.oncomplete=function(){res();};
      t.onerror=t.onabort=function(){failed(batch);res();};
    });
  }

  // ── versiones anteriores ──
  function countOf(data){
    try{var o=JSON.parse(data);if(Array.isArray(o))return o.length;if(o&&o.files)return o.files.length;}catch(e){}
    return 0;
  }
  function snapshot(k,data,why){
    if(!db||typeof data!=='string'||!data)return;
    var now=Date.now();
    var id=now+':'+k;
    var meta={id:id,t:now,key:k,n:countOf(data),size:data.length,why:why||'auto',uid:snapOwner||undefined};
    lastSnap[k]=now;
    try{
      var t=db.transaction([SNAP,SNAPM],'readwrite');
      t.objectStore(SNAP).put({id:id,data:data});
      t.objectStore(SNAPM).put(meta);
    }catch(e){return;}
    prune(k);
  }
  function prune(k){
    try{
      var g=tx(SNAPM,'readonly').getAllKeys();
      g.onsuccess=function(){
        var suffix=':'+k;
        var ids=(g.result||[]).filter(function(id){return String(id).slice(-suffix.length)===suffix;}).sort();
        var extra=ids.length-SNAP_KEEP;
        if(extra>0){
          var t=db.transaction([SNAP,SNAPM],'readwrite');
          ids.slice(0,extra).forEach(function(id){t.objectStore(SNAP).delete(id);t.objectStore(SNAPM).delete(id);});
        }
      };
    }catch(e){}
  }
  function maybeSnapshot(k,prev,next){
    if(!SNAPKEYS[k]||typeof prev!=='string'||!prev)return;
    var now=Date.now();
    if(prev.length>2000&&next.length<prev.length*0.5)snapshot(k,prev,'antes de un cambio grande');
    else if(!lastSnap[k]||now-lastSnap[k]>SNAP_EVERY)snapshot(k,prev,'automática');
  }

  // ── lectura/escritura interceptadas (solo las claves de proyectos) ──
  function wSet(k,v){
    if(swapping&&!GLOBALK[k])return; // cambio de cuenta en curso: no dejar que el espacio viejo se vuelva a guardar
    v=String(v);
    maybeSnapshot(k,cache[k],v);
    cache[k]=v;
    if(!ok){
      if(!hydrated)early[k]=v;
      try{nSet.call(LS,k,v);}
      catch(e){warnOnce('⚠ No hay espacio para guardar. Haz una copia de seguridad ahora (💾 en Mis Proyectos).');throw e;}
      return;
    }
    pending[k]=v;scheduleFlush();
    if(v.length>BIG){try{nDel.call(LS,k);}catch(e){}}
    else{try{nSet.call(LS,k,v);}catch(e){try{nDel.call(LS,k);}catch(e2){}}}
  }
  function wGet(k){var v=cache[k];return v===undefined?nGet.call(LS,k):v;}
  function wDel(k){
    if(swapping&&!GLOBALK[k])return;
    var prev=cache[k];
    if(ok&&SNAPKEYS[k]&&typeof prev==='string'&&prev)snapshot(k,prev,'antes de borrar');
    delete cache[k];
    if(ok){pending[k]=null;scheduleFlush();}
    try{nDel.call(LS,k);}catch(e){}
  }
  Storage.prototype.setItem=function(k,v){if(this===LS&&WATCH[k]===1)return wSet(k,v);return nSet.call(this,k,v);};
  Storage.prototype.getItem=function(k){if(this===LS&&WATCH[k]===1)return wGet(k);return nGet.call(this,k);};
  Storage.prototype.removeItem=function(k){if(this===LS&&WATCH[k]===1)return wDel(k);return nDel.call(this,k);};

  // ── arranque: abrir IndexedDB y cargar lo guardado ──
  function hydrate(){
    return new Promise(function(res){
      var keys=Object.keys(WATCH),left=keys.length;
      function one(){if(--left===0)loadSnapMeta();}
      keys.forEach(function(k){
        var r;
        try{r=tx(KV,'readonly').get(k);}catch(e){one();return;}
        r.onsuccess=function(){
          var v=r.result;
          if(typeof v==='string'){if(!(k in cache))cache[k]=v;}
          else{
            var n=null;try{n=nGet.call(LS,k);}catch(e){}
            if(typeof n==='string'){if(!(k in cache))cache[k]=n;pending[k]=n;} // migración desde localStorage
          }
          one();
        };
        r.onerror=one;
      });
      function loadSnapMeta(){
        try{
          var g=tx(SNAPM,'readonly').getAll();
          g.onsuccess=function(){(g.result||[]).forEach(function(s){if(!lastSnap[s.key]||s.t>lastSnap[s.key])lastSnap[s.key]=s.t;});res();};
          g.onerror=function(){res();};
        }catch(e){res();}
      }
    });
  }
  var readyP=new Promise(function(res){
    var fin=false;function done(){if(!fin){fin=true;res();}}
    setTimeout(done,READY_CAP);
    if(!window.indexedDB){done();return;}
    var rq;try{rq=indexedDB.open(DB_NAME,1);}catch(e){done();return;}
    rq.onupgradeneeded=function(){
      var d=rq.result;
      if(!d.objectStoreNames.contains(KV))d.createObjectStore(KV);
      if(!d.objectStoreNames.contains(SNAP))d.createObjectStore(SNAP,{keyPath:'id'});
      if(!d.objectStoreNames.contains(SNAPM))d.createObjectStore(SNAPM,{keyPath:'id'});
    };
    rq.onsuccess=function(){
      db=rq.result;
      db.onversionchange=function(){try{db.close();}catch(e){}ok=false;};
      hydrate().then(function(){
        hydrated=true;ok=true;
        Object.keys(early).forEach(function(k){pending[k]=early[k];});early={};
        scheduleFlush(50);
        try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});}catch(e){}
        done();
      },function(){hydrated=true;done();});
    };
    rq.onerror=rq.onblocked=done;
  });

  try{
    document.addEventListener('visibilitychange',function(){if(document.hidden)flush();});
    window.addEventListener('pagehide',function(){flush();});
  }catch(e){}


  // ── CAMBIO DE CUENTA: cada cuenta conserva SUS datos y no se mezclan ──
  var USER_SMALL_KEYS=['af_snippets','git_token','git_repo','__gh_auto_token','devhub_history','devhub_full_history','devhub_bookmarks','cide_bp','cide_bm','af_learned'];
  function ukey(uid,k){return 'u:'+uid+':'+k;}
  function idbGet(key){return new Promise(function(res){
    if(!db){res(undefined);return;}
    try{var r=tx(KV,'readonly').get(key);r.onsuccess=function(){res(r.result);};r.onerror=function(){res(undefined);};}catch(e){res(undefined);}
  });}
  function idbPut(key,val){return new Promise(function(res){
    if(!db){res(false);return;}
    try{
      var t=db.transaction(KV,'readwrite'),st=t.objectStore(KV);
      if(val==null)st.delete(key);else st.put(val,key);
      t.oncomplete=function(){res(true);};t.onerror=t.onabort=function(){res(false);};
    }catch(e){res(false);}
  });}
  function tagSnapshots(uid){return new Promise(function(res){
    if(!db){res();return;}
    try{
      var g=tx(SNAPM,'readonly').getAll();
      g.onsuccess=function(){
        var list=(g.result||[]).filter(function(m){return !m.uid;});
        if(!list.length){res();return;}
        try{
          var t=db.transaction(SNAPM,'readwrite'),st=t.objectStore(SNAPM);
          list.forEach(function(m){m.uid=uid;st.put(m);});
          t.oncomplete=function(){res();};t.onerror=t.onabort=function(){res();};
        }catch(e){res();}
      };
      g.onerror=function(){res();};
    }catch(e){res();}
  });}
  // Guarda el espacio de trabajo de oldUid, carga el de newUid (o uno vacío). Devuelve true si todo salió bien.
  function switchUser(oldUid,newUid){
    return readyP.then(function(){
      if(!db)return false; // sin base de datos no se puede separar con seguridad
      swapping=true;
      var keys=Object.keys(WATCH).filter(function(k){return !GLOBALK[k];}).concat(USER_SMALL_KEYS);
      return flush().then(function(){
        // 1) guardar a salvo lo de la cuenta anterior
        return Promise.all(keys.map(function(k){
          var v=WATCH[k]===1?wGet(k):nGet.call(LS,k);
          return idbPut(ukey(oldUid,k),typeof v==='string'?v:null);
        }));
      }).then(function(r){
        if(r.some(function(x){return !x;}))throw new Error('stash');
        return tagSnapshots(oldUid);
      }).then(function(){
        // 2) leer lo que tenía guardado la cuenta nueva
        return Promise.all(keys.map(function(k){return idbGet(ukey(newUid,k));}));
      }).then(function(vals){
        // 3) reemplazar el espacio de trabajo
        var jobs=[];
        keys.forEach(function(k,i){
          var v=vals[i];
          if(WATCH[k]===1){
            if(typeof v==='string')cache[k]=v;else delete cache[k];
            jobs.push(idbPut(k,typeof v==='string'?v:null));
            try{nDel.call(LS,k);}catch(e){}
          }else{
            try{if(typeof v==='string')nSet.call(LS,k,v);else nDel.call(LS,k);}catch(e){}
          }
        });
        return Promise.all(jobs);
      }).then(function(r){
        if(r.some(function(x){return !x;}))throw new Error('swap');
        pending={};snapOwner=newUid;
        return true; // swapping queda activo hasta recargar la página
      }).catch(function(){swapping=false;return false;});
    });
  }

  window.__CIDE_STORE={
    ready:readyP,
    setOwner:function(uid){snapOwner=uid||null;},
    switchUser:switchUser,
    usingIDB:function(){return ok;},
    flush:flush,
    listSnapshots:function(){
      return new Promise(function(res){
        if(!db){res([]);return;}
        try{
          var g=tx(SNAPM,'readonly').getAll();
          g.onsuccess=function(){res((g.result||[]).filter(function(m){return !m.uid||m.uid===snapOwner;}).sort(function(a,b){return b.t-a.t;}));};
          g.onerror=function(){res([]);};
        }catch(e){res([]);}
      });
    },
    restoreSnapshot:function(id){
      return new Promise(function(res,rej){
        if(!db){rej(new Error('Sin base de datos'));return;}
        var g;try{g=tx(SNAP,'readonly').get(id);}catch(e){rej(e);return;}
        g.onerror=function(){rej(new Error('No se pudo leer la versión'));};
        g.onsuccess=function(){
          var rec=g.result;
          if(!rec){rej(new Error('Versión no encontrada'));return;}
          var k=String(id).slice(String(id).indexOf(':')+1);
          if(typeof cache[k]==='string'&&cache[k])snapshot(k,cache[k],'antes de restaurar');
          cache[k]=rec.data;pending[k]=rec.data;
          try{nDel.call(LS,k);}catch(e){}
          flush().then(function(){res(k);});
        };
      });
    }
  };
})();
