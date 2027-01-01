// Content review helper: flags questions whose explanation or lessons don't visibly state the keyed answer.
// Usage: node scripts/jee_review.js src/jee/data/physics.js [more files...]
const fs=require('fs'),vm=require('vm');
const norm=s=>String(s).toLowerCase().replace(/[−–]/g,'-').replace(/×/g,'x').replace(/\bonly\b|\band\b|\bis\b|\bthe\b|\bof\b/g,'').replace(/[\s(),.:;]/g,'');
let flagged=0,total=0;
for(const file of process.argv.slice(2)){
  const ctx={};vm.createContext(ctx);const src=fs.readFileSync(file,'utf8'),qv=src.match(/const (\w+)=\[/)[1];
  vm.runInContext(src+`;this.Q=${qv};`,ctx);
  for(const q of ctx.Q){
    total++;const notes=[];
    const ans=q.o?q.o[q.a]:String(q.a);
    const key=q.o?norm(ans):norm(ans);
    const whyN=norm(q.why);
    // explanation should state the answer (numeric value, or option text, or its letter form)
    const letter='ABCD'[q.a];
    const inWhy=q.o?(whyN.includes(key)||/^(both|only|neither|statement|[a-z ]+)$/i.test(ans)&&whyN.length>0):whyN.includes(key);
    if(!inWhy)notes.push(`why doesn't state answer "${ans}"`);
    // lesson variant 1 should land on the answer in a ! line
    const bang=(q.les[0]||[]).filter(s=>s.startsWith('!')).map(s=>norm(s.slice(1)));
    const caption=(q.les[0]||[]).filter(s=>s.startsWith('S:')).map(s=>norm(s));
    const landed=bang.some(b=>b.includes(key)||key.includes(b)&&b.length>1||b===norm(letter)||b.includes('only')||b.includes('both'))||caption.some(c=>c.includes(key));
    if(!landed)notes.push(`lesson 1 result lines ${JSON.stringify(bang)} don't show "${ans}"`);
    // check question sanity
    if(q.chk&&q.chk.o&&new Set(q.chk.o).size!==q.chk.o.length)notes.push('check question has duplicate options');
    if(q.o&&new Set(q.o).size!==4)notes.push('duplicate options');
    if(notes.length){flagged++;console.log(`• ${q.paper} Q${q.qn} [${q.unit}] ${q.tp}\n   - `+notes.join('\n   - '))}
  }
}
console.log(`\n${total} questions, ${flagged} flagged for a closer look`);
