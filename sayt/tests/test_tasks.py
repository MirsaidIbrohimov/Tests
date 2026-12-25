"""Har bir masala: boshlang'ich kod o'tmasligi, namunaviy yechim o'tishi kerak. Ishga tushirish: python tests/test_tasks.py"""
import json, pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root))
from check import run_task

js = "const d=require('./data.js');process.stdout.write(JSON.stringify(d.TASKS))"
tasks = json.loads(subprocess.run(["node", "-e", js], cwd=root, capture_output=True, check=True).stdout.decode("utf-8"))
bad = []
for t in tasks:
    s, r = json.loads(run_task(t["start"], t["test"])), json.loads(run_task(t["sol"], t["test"]))
    if s["ok"]: bad.append(t["id"] + ": boshlang'ich kod o'tib ketdi")
    if not r["ok"]: bad.append(f"{t['id']}: yechim o'tmadi {r}")
print(len(tasks), "ta masala tekshirildi")
print("\n".join(bad) or "HAMMASI TO'G'RI")
sys.exit(bool(bad))
