/* Turns lesson steps into whiteboard ops with positions worked out automatically.
   Steps: "S:" caption · "#" heading · "!" boxed result (green) · "b:"/"r:"/"g:" ink ·
   "?" the student's slip · ">" next column · "F:name" figure · plain text = black ink. */
function FLOW(steps,figs,o){
  const NW=(o&&o.wrap)||34,NB=(o&&o.bwrap)||27;
  const TOP=48,MAX=488,ops=[],over=[];let col='L',y=TOP,first=true;
  const wrap=(s,n)=>{const out=[];let cur='';for(const w of s.split(' ')){if((cur+' '+w).trim().length>n&&cur){out.push(cur);cur=w}else cur=(cur+' '+w).trim()}if(cur)out.push(cur);return out};
  const room=h=>{if(y+h>MAX){if(col==='L'){col='R';y=TOP;first=true}else over.push(y+h)}};
  for(const raw of steps){
    if(raw.startsWith('S:')){ops.push({t:'say',s:raw.slice(2)});continue}
    if(raw==='>'){if(col==='L'){col='R';y=TOP;first=true}continue}
    if(raw==='?'){room(84);ops.push({t:'miss',c:col,x:14,y:y+28});y+=84;first=false;continue}
    if(raw.startsWith('F:')){const k=raw.slice(2),d=(figs&&figs[k])||[300,200];let w=Math.min(440,d[0]*1.5),h=Math.round(w*d[1]/d[0]);if(h>200){h=200;w=Math.round(h*d[0]/d[1])};room(h+14);ops.push({t:'img',c:col,x:10,y:y+4,w,h,src:'fig/'+k+'.webp'});y+=h+14;first=false;continue}
    if(raw.startsWith('#')){const gap=first?0:10;room(gap+56);y+=first?0:gap;ops.push({t:'h',c:col,x:10,y:y+36,s:raw.slice(1)});y+=56;first=false;continue}
    if(raw.startsWith('!')){const s=raw.slice(1),lines=wrap(s,NB);for(const l of lines){room(62);ops.push({t:'w',c:col,x:22,y:y+40,s:l,i:'g',z:30});ops.push({t:'d',c:col,d:`M8 ${y+6} H460 V${y+56} H8 Z`,i:'g',sw:2.5,ar:false});y+=62}first=false;continue}
    let ink='k',s=raw;const m=raw.match(/^([brg]):(.*)$/);if(m){ink=m[1];s=m[2]}
    for(const l of wrap(s,NW)){room(44);ops.push({t:'w',c:col,x:14,y:y+32,s:l,i:ink});y+=44}
    first=false;
  }
  return over.length?Object.assign(ops,{overflow:over}):ops;
}
if(typeof module!=='undefined')module.exports={FLOW};
