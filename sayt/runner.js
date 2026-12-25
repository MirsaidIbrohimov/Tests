// Python'ni (Brython) alohida oqimda ishga tushiradi: cheksiz sikl sahifani qotirmaydi, sahifa uni to'xtata oladi.
self.window = self;
let ready, stdlib = false;
async function boot() {
  importScripts('py/brython.min.js');
  const r = await fetch('check.py' + self.location.search);
  if (!r.ok) throw new Error('check.py yuklanmadi');
  return await r.text();
}
onmessage = async e => {
  const { id, code, test, stdin } = e.data;
  if (e.data.warm) { ready ||= boot(); ready.catch(() => { ready = null; }); return; }
  try {
    const check = await (ready ||= boot());
    if (!stdlib && /\b(import|from)\b/.test(code)) { importScripts('py/brython_stdlib.js'); stdlib = true; }
    postMessage({ id, started: true });
    self.lmsJob = [code, test || '', stdin || '20'];
    self.lmsDone = (out, error, ok) => postMessage({ id, result: { out, error, ok } });
    __BRYTHON__.runPythonSource(check + '\nfrom browser import self as _w\n_w.lmsDone(*run_task(*[str(x) for x in _w.lmsJob]))\n', 'lms_check');
  } catch (x) { ready = null; postMessage({ id, fail: String(x && x.message || x) }); }
};
