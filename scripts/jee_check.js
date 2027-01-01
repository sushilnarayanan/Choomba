// Checks Samjho question data: answers vs NTA key (via option IDs from the paper), check questions, lesson layout.
// Usage: node scripts/jee_check.js src/jee/data/physics.js /path/to/nta/q
const fs=require('fs'),path=require('path'),vm=require('vm');
const [file,qdir]=process.argv.slice(2);
const ctx={};vm.createContext(ctx);const src=fs.readFileSync(file,'utf8'),qv=src.match(/const (\w+)=\[/)[1],fv=src.match(/const (\w*FIGS)=\{/)[1];vm.runInContext(src+`;this.PQ=${qv};this.FIGS=${fv};`,ctx);
const {FLOW}=require(path.resolve(__dirname,'../src/jee/flow.js'));
let bad=0;const err=(q,m)=>{bad++;console.log(`✗ ${q.paper} Q${q.qn} ${q.tp}: ${m}`)};
const seen=new Set();
for(const q of ctx.PQ){
  if(seen.has(q.id))err(q,'duplicate id');seen.add(q.id);
  for(const k of ['id','key','paper','qn','unit','tp','q','why','les','chk'])if(q[k]===undefined)err(q,'missing '+k);
  // answer vs NTA key
  if(q.o){
    if(q.o.length!==4)err(q,'needs 4 options');
    if(qdir){const meta=JSON.parse(fs.readFileSync(path.join(qdir,q.paper,'meta.json'),'utf8')).find(m=>m.q===q.qn);
      if(!meta)err(q,'question not in paper');else{
        if(meta.qid!==q.id)err(q,`id ${q.id} ≠ paper ${meta.qid}`);
        const oid=meta.opts[q.a],keys=String(q.key).split(/[ ,]|or/).filter(Boolean);
        if(!keys.includes(oid))err(q,`answer option ${oid} ≠ NTA key ${q.key}`)}}
    if(q.oi&&q.oi.length!==4)err(q,'oi needs 4 images');
    for(const i of Object.keys(q.miss||{}))if(+i===q.a)err(q,'miss written for the correct option');
    for(let i=0;i<4;i++)if(i!==q.a&&!(q.alt||[]).includes(i)&&!(q.miss||{})[i])err(q,'no miss lines for option '+i);
    for(const i of q.alt||[]){const meta=qdir&&JSON.parse(fs.readFileSync(path.join(qdir,q.paper,'meta.json'),'utf8')).find(m=>m.q===q.qn);if(meta&&!String(q.key).includes(meta.opts[i]))err(q,'alt answer not in NTA key')}
  }else{
    {const ks=String(q.key).split(/\s*OR\s*/i).map(Number);if(!ks.includes(Number(q.a)))err(q,`numeric answer ${q.a} ≠ NTA key ${q.key}`);for(const v of q.alt||[])if(!ks.includes(Number(v)))err(q,'alt value not in NTA key')}
    if(!q.miss||!q.miss.n)err(q,'numeric needs miss.n');
  }
  for(const [i,m] of Object.entries(q.miss||{}))for(const l of m)if(l.length>38)err(q,`miss ${i} line too long: "${l}"`);
  for(const [w] of q.terms||[])if(!q.q.includes(w))err(q,`term not in text: "${w}"`);
  if(q.fig&&!ctx.FIGS[q.fig])err(q,'unknown fig '+q.fig);
  const c=q.chk;if(c){if(c.o&&(c.o.length!==4||!(c.a>=0&&c.a<4)))err(q,'check question options');if(!c.o&&typeof c.a!=='number')err(q,'check numeric answer');}
  if(!Array.isArray(q.les)||q.les.length<2)err(q,'needs 2 lesson variants');
  (q.les||[]).forEach((v,k)=>{const ops=FLOW(v,ctx.FIGS);if(ops.overflow)err(q,`lesson ${k+1} overflows the board (${ops.overflow})`);
    if(!v.includes('?')&&k===0)err(q,'lesson 1 has no ? slip line');
    for(const s of v)if(s.startsWith('#')&&s.length>27)err(q,`heading too long: ${s}`)});
}
console.log(`${ctx.PQ.length} questions checked, ${bad} problems`);process.exit(bad?1:0);
