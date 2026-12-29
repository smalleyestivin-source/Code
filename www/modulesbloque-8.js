/* Detector de errores reales (1/3): JavaScript y CSS */
window.__L={
  at:function(s,i){return s.slice(0,i).split('\n').length-1;},
  js:function(src,off,out){
    if(!window.acorn)return;
    var err=null,types=['script','module'];
    for(var i=0;i<2;i++){
      try{acorn.parse(src,{ecmaVersion:'latest',sourceType:types[i],allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true,allowHashBang:true});return;}
      catch(e){if(!err||e.pos>err.pos)err=e;}
    }
    if(err&&err.loc)out.push({line:off+err.loc.line-1,msg:'Error de sintaxis (JS): '+err.message.replace(/ \(\d+:\d+\)$/,'')});
  },
  css:function(src,off,out){
    var s=src.replace(/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g,function(m){return m.replace(/[^\n]/g,' ');});
    var st=[],ln=off;
    for(var i=0;i<s.length;i++){
      var c=s[i];
      if(c==='\n')ln++;
      else if(c==='{')st.push(ln);
      else if(c==='}'){if(st.length)st.pop();else out.push({line:ln,msg:'CSS: hay una "}" de más'});}
      else if(c==='/'&&s[i+1]==='*'){out.push({line:ln,msg:'CSS: comentario sin cerrar'});break;}
    }
    st.forEach(function(l){out.push({line:l,msg:'CSS: este bloque "{" no se cierra'});});
  }
};
