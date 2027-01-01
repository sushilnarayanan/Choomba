# Merge a batch of questions written as {P:"paper",N:qn,...} into a subject data file, filling id/key from NTA data.
import sys,re,csv,json
src,dst,keys_csv,qdir=sys.argv[1:5]
figs=dict(a.split('=') for a in sys.argv[5:])  # name=WxH
keys={}
for r in csv.reader(open(keys_csv)):
    if len(r)>=6:keys[r[4].strip()]=r[5].strip().strip('"')
b=open(src).read()
def fix(m):
    p,n=m.group(1),int(m.group(2))
    meta=next(x for x in json.load(open(f'{qdir}/{p}/meta.json')) if x['q']==n)
    k=keys.get(meta['qid'])
    if k is None: raise SystemExit(f'no key for {p} Q{n} {meta["qid"]}')
    return f'{{id:"{meta["qid"]}",key:"{k}",paper:"{p}",qn:{n},'
b=re.sub(r'\{P:"([^"]+)",N:(\d+),',fix,b)
d=open(dst).read().rstrip()
assert d.endswith('];')
d=d[:-2].rstrip();d=d+(',' if not d.endswith('[') else '')+'\n\n'+b.strip()+'\n];\n'
for name,wh in figs.items():
    w,h=wh.split('x');fv=re.search(r'const (\w*FIGS)=\{',d).group(1);d=d.replace(f'const {fv}={{',f'const {fv}={{{name}:[{w},{h}],',1)
open(dst,'w').write(d)
print('merged',len(re.findall(r'\{id:"',b)))
