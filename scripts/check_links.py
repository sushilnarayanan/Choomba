"""Check every tool URL. Usage: python3 scripts/check_links.py [data/tools.json]"""
import json, sys, concurrent.futures, urllib.request, ssl

path = sys.argv[1] if len(sys.argv) > 1 else "data/tools.json"
tools = json.load(open(path))["tools"]
UA = {"User-Agent": "Mozilla/5.0 (musthire link checker)"}

def check(t):
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(t["url"], headers=UA, method=method)
            with urllib.request.urlopen(req, timeout=15, context=ssl.create_default_context()) as r:
                return t["name"], r.status, r.geturl()
        except urllib.error.HTTPError as e:
            if method == "GET":
                return t["name"], e.code, t["url"]
        except Exception as e:
            if method == "GET":
                return t["name"], f"ERR {type(e).__name__}", t["url"]
    return t["name"], "?", t["url"]

with concurrent.futures.ThreadPoolExecutor(16) as ex:
    results = list(ex.map(check, tools))

bad = [r for r in results if not (isinstance(r[1], int) and r[1] < 400)]
for name, status, final in sorted(results, key=lambda r: str(r[1])):
    flag = "" if (isinstance(status, int) and status < 400) else "  <-- CHECK"
    print(f"{str(status):>18}  {name:38} {final}{flag}")
print(f"\n{len(results) - len(bad)}/{len(results)} OK. 403s are often bot-blocking, so open those in a browser.")
