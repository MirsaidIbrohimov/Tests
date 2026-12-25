// API testlari. Ishga tushirish: node tests/api.test.js  (PHP yo'li: PHP=/yo'l/php; tayyor bo'sh server: API_URL=http://.../api.php)
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const { QUIZZES, qid } = require('../data.js');
const root = path.join(__dirname, '..'), port = 8100 + Math.floor(Math.random() * 800), url = process.env.API_URL || `http://127.0.0.1:${port}/api.php`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lms-'));
assert.equal(fs.readFileSync(path.join(root, 'answers.php'), 'utf8'), require('./build-answers.js'), 'answers.php eskirgan: node tests/build-answers.js');
const php = process.env.API_URL ? { kill() {} } : spawn(process.env.PHP || 'php', [...(process.env.PHP_ARGS || '').split(' ').filter(Boolean), '-S', `127.0.0.1:${port}`, '-t', root],
  { env: { ...process.env, DATA_DIR: dir, ADMIN_PASSWORD: 'test-parol-123' }, stdio: 'ignore' });
const call = async d => (await fetch(url, { method: 'POST', body: JSON.stringify(d) })).json();
const err = async (d, re) => assert.match((await call(d)).error || 'XATO CHIQMADI', re);
(async () => {
  for (let i = 0; ; i++) try { await fetch(url); break; } catch (e) { if (i > 50) throw e; await new Promise(r => setTimeout(r, 100)); }
  const ali = { name: 'Ali', surname: 'Valiyev', login: 'Ali_01', password: 'maxfiy1' };
  assert.match((await (await fetch(url)).json()).error, /POST/);
  await err({ a: 'register', ...ali, password: '123' }, /6 belgi/);
  const { token } = await call({ a: 'register', ...ali }); assert.match(token, /^[0-9a-f]{48}$/);
  await err({ a: 'register', ...ali, name: ' ALI ' }, /band/);
  await err({ a: 'register', ...ali, name: 'Vali', login: 'ALI_01' }, /login band/);
  await err({ a: 'register', ...ali, name: 'Vali', login: 'a b' }, /Login 3/);
  await err({ a: 'login', login: 'Ali Valiyev', password: ali.password }, /noto/);
  await err({ a: 'login', login: '', password: ali.password }, /noto/);
  await err({ a: 'me', token: 'x' }, /^auth$/);
  await err({ a: 'me', token: ['x'] }, /^auth$/);
  const q = QUIZZES[0], w = QUIZZES[1], ans = d => call({ a: 'answer', token, ...d });
  assert.equal((await ans({ k: 'q', id: qid(q), pick: q.a })).delta, 10);
  assert.equal((await ans({ k: 'q', id: qid(q), pick: q.a })).delta, 0, 'takror javobga ball yo‘q');
  assert.equal((await ans({ k: 'q', id: qid(w), pick: (w.a + 1) % 4, ok: true })).delta, -5, 'ok:true bilan aldab bo‘lmaydi');
  await err({ a: 'answer', token, k: 'q', id: 'soxta1', pick: 0 }, /^id$/);
  await err({ a: 'answer', token, k: 't', id: 'd99', ok: true }, /^id$/);
  assert.equal((await ans({ k: 't', id: 's14', ok: false })).delta, -5);
  assert.equal((await ans({ k: 't', id: 's14', ok: false })).delta, 0);
  let me = await ans({ k: 't', id: 's14', ok: true }); assert.equal(me.delta, 25); assert.deepEqual(me.solved, ['s14']); assert.equal(me.streak, 1);
  await ans({ k: 'view', id: 'd1' }); assert.equal((await ans({ k: 't', id: 'd1', ok: true })).delta, 0, 'javob ko‘rilgach ball yo‘q');
  me = await call({ a: 'progress', token, done: [1, 2, 2, 99, 'x'], best: { topic_1: 80, '<b>': 5, quick: 900 } });
  assert.deepEqual([me.done, me.best], [[1, 2], { topic_1: 80 }]);
  const second = (await call({ a: 'login', login: ' ali_01 ', password: ali.password })).token; assert.deepEqual((await call({ a: 'me', token: second })).done, [1, 2]);
  await call({ a: 'logout', token: second }); await err({ a: 'me', token: second }, /^auth$/);
  assert.equal((await call({ a: 'board', token })).list[0].total, 25);
  assert.equal((await call({ a: 'rename', token, name: 'Alisher', surname: 'Valiyev' })).name, 'Alisher');
  // admin
  const adm = d => call({ pass: 'test-parol-123', ...d });
  await err({ a: 'a_list', pass: 'xato' }, /Parol/);
  let l = await adm({ a: 'a_save', t: 1, q: 'Yangi?', o: ['a', 'b', 'c', 'd'], ans: 2, e: '' }); const nq = l.questions[0];
  await err({ pass: 'test-parol-123', a: 'a_save', t: 1, q: 'Y?', o: ['a', 'a', 'c', 'd'], ans: 2 }, /farq/);
  assert.equal((await ans({ k: 'q', id: nq.id, pick: 2 })).delta, 10);
  assert.ok(!JSON.stringify(l).includes('$2y$') && !JSON.stringify(l).includes(token), 'parol xeshi chiqmasin');
  const np = (await adm({ a: 'a_user_pass', id: l.users[0].id })).newPass; await err({ a: 'me', token }, /^auth$/);
  assert.ok((await call({ a: 'login', login: 'ALI_01', password: np })).token);
  for (let i = 0; i < 5; i++) await err({ a: 'login', login: 'ali_01', password: 'xatoparol' }, /noto/);
  await err({ a: 'login', login: 'ali_01', password: np }, /Ko‘p xato/);
  assert.equal((await adm({ a: 'a_user_del', id: l.users[0].id })).users.length, 0);
  if (!process.env.API_URL) { // login paydo bo'lishidan oldingi foydalanuvchi «Ism Familiya» bilan kiradi
    await call({ a: 'register', name: 'Eski', surname: 'Talaba', login: 'eski', password: 'parol123' });
    const f = path.join(dir, 'db.php'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"login":"eski",', ''));
    assert.ok((await call({ a: 'login', login: 'eski talaba', password: 'parol123' })).token);
    for (const u of (await adm({ a: 'a_list' })).users) await adm({ a: 'a_user_del', id: u.id });
  }
  // bir vaqtda 25 ta ro'yxatdan o'tish
  await Promise.all(Array.from({ length: 25 }, (_, i) => call({ a: 'register', name: 'N' + i, surname: 'S', login: 'user' + i, password: 'parol123' })));
  assert.equal((await adm({ a: 'a_list' })).users.length, 25);
  assert.equal(await (await fetch(url.replace('api.php', 'answers.php'))).text(), '', 'answers.php hech narsa ko‘rsatmasin');
  console.log('API TESTLARI: HAMMASI O‘TDI');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => { php.kill(); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 300); });
