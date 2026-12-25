// Python'ni alohida oqimda ishga tushiradi: cheksiz sikl sahifani qotirmaydi, lms.js uni to'xtata oladi.
const V = 'https://cdn.jsdelivr.net/pyodide/v0.29.0/full/';
let ready;
async function boot() {
  importScripts(V + 'pyodide.js');
  const py = await loadPyodide({ indexURL: V });
  const r = await fetch('check.py');
  if (!r.ok) throw new Error('check.py yuklanmadi');
  py.runPython(await r.text());
  return py;
}
onmessage = async e => {
  const { id, code, test, stdin } = e.data;
  try {
    const py = await (ready ||= boot());
    postMessage({ id, started: true });
    postMessage({ id, result: JSON.parse(py.globals.get('run_task')(code, test || '', stdin || '20')) });
  } catch (x) { ready = null; postMessage({ id, fail: String(x && x.message || x) }); }
};
