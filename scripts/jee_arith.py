"""Arithmetic spot-check for Samjho data: finds purely numeric 'A = B' steps in explanations,
miss lines, lessons and check questions, evaluates both sides, and flags mismatches.
Usage: python3 scripts/jee_arith.py src/jee/data/physics.js [...]"""
import re, sys, json, math, subprocess, warnings
warnings.filterwarnings('ignore')

SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻', '0123456789-')
def to_py(s):
    s = s.replace('−', '-').replace('–', '-').replace('×', '*').replace('·', '*').replace('÷', '/')
    s = re.sub(r'10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)', lambda m: '10**(' + m.group(1).translate(SUP) + ')', s)
    s = re.sub(r'([\d\)])([²³⁴⁵⁶⁷⁸⁹]+)', lambda m: m.group(1) + '**' + m.group(2).translate(SUP), s)
    s = re.sub(r'√\(', 'math.sqrt(', s)
    s = re.sub(r'√(\d+(?:\.\d+)?)', r'math.sqrt(\1)', s)
    s = s.replace('π', 'math.pi')
    return s

NUM = re.compile(r'^[\d\s\.\+\-\*/\(\)]*$|^.*math\..*$')
def ev(side):
    side = side.strip().rstrip('.,;:')
    py = to_py(side)
    chk = re.sub(r'math\.(sqrt|pi)', '', py)
    if not re.fullmatch(r'[\d\s\.\+\-\*/\(\)]+', chk) or not re.search(r'\d', chk):
        return None
    if re.match(r'\s*[\+\*/]', py) or re.search(r'\d\s+\d', py) or re.search(r'\)\s*\(|\d\(', py):
        return None
    if any(abs(float(e)) > 40 for e in re.findall(r'\*\*\(?(-?\d+(?:\.\d+)?)', py)):
        return None
    if re.fullmatch(r'\s*-?\d+(\.\d+)?\s*', py) and False:
        return None
    try:
        v = eval(py, {'math': math, '__builtins__': {}})
        return float(v) if isinstance(v, (int, float)) else None
    except Exception:
        return None

def texts(q):
    out = [('why', q.get('why', ''))]
    for k, lines in (q.get('miss') or {}).items():
        out += [('miss', l) for l in lines]
    for i, v in enumerate(q.get('les') or []):
        out += [(f'les{i+1}', s.lstrip('!#?>').split(':', 1)[-1] if s[:2] in ('S:', 'b:', 'r:', 'g:') else s.lstrip('!#')) for s in v]
    c = q.get('chk') or {}
    out += [('chk', c.get('why', ''))]
    return out

def main(files):
    js = "const fs=require('fs'),vm=require('vm');let all=[];for(const f of process.argv.slice(1)){const c={};vm.createContext(c);const s=fs.readFileSync(f,'utf8');const v=s.match(/const (\\w+)=\\[/)[1];vm.runInContext(s+';this.Q='+v,c);all=all.concat(c.Q)}process.stdout.write(JSON.stringify(all))"
    data = json.loads(subprocess.check_output(['node', '-e', js] + files))
    bad = 0
    for q in data:
        for where, t in texts(q):
            # split into sentences/clauses, then chains of '='
            for clause in re.split(r'[;:,]\s|\.\s|→|⇒|\bso\b|\bgives\b', t):
                parts = clause.split('=')
                if len(parts) < 2: continue
                vals = []
                for p in parts:
                    # take the trailing numeric chunk on the left, leading on the right
                    vals.append(ev(p))
                for a, b, pa, pb in zip(vals, vals[1:], parts, parts[1:]):
                    if a is None or b is None: continue
                    if b == 0 and abs(a) < 1e-9: continue
                    tol = 0.03 * max(abs(a), abs(b), 1e-12)
                    if abs(a - b) > tol:
                        bad += 1
                        print(f"✗ {q['paper']} Q{q['qn']} {where}: {pa.strip()} = {pb.strip()}  ({a:.6g} vs {b:.6g})")
    print(f'{len(data)} questions scanned, {bad} arithmetic mismatches')

main(sys.argv[1:])
