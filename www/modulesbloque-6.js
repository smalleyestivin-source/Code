/* Detector de errores reales (2/3): HTML */
window.__H=function(src,out){
    var L=window.__L;
    var VOID=/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
    var OPT=/^(p|li|dt|dd|tr|td|th|thead|tbody|tfoot|option|optgroup|html|head|body|colgroup|caption|rt|rp)$/;
    var re=/<!\-\-[\s\S]*?(?:\-\->|$)|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g,m,st=[];
    function open(x){if(!OPT.test(x.n))out.push({line:x.l,msg:'HTML: <'+x.n+'> no se cerró'});}
    while((m=re.exec(src))){
      if(!m[2])continue;
      var n=m[2].toLowerCase(),ln=L.at(src,m.index);
      if(m[1]){
        if(VOID.test(n)||OPT.test(n))continue;
        var k=st.length-1;while(k>=0&&st[k].n!==n)k--;
        if(k<0)out.push({line:ln,msg:'HTML: </'+n+'> no tiene etiqueta de apertura'});
        else st.splice(k).slice(1).forEach(open);
        continue;
      }
      if(n==='script'||n==='style'){
        var end=new RegExp('</'+n+'\\s*>','ig');end.lastIndex=re.lastIndex;
        var f=end.exec(src);
        if(!f){out.push({line:ln,msg:'HTML: <'+n+'> no se cerró'});break;}
        var inner=src.slice(re.lastIndex,f.index),off=L.at(src,re.lastIndex);
        var t=(/\btype\s*=\s*["']?([^"'\s>]+)/i.exec(m[3])||[])[1];
        if(n==='style')L.css(inner,off,out);else if(!t||/javascript|^module$/i.test(t))L.js(inner,off,out);
        re.lastIndex=end.lastIndex;continue;
      }
      if(!VOID.test(n)&&!/\/\s*$/.test(m[3]))st.push({n:n,l:ln});
    }
    st.forEach(open);
};
