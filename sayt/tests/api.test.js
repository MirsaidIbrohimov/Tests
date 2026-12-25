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
  // reyting, muzlatish, parol (admin)
  const U = {};
  for (const n of ['a1x', 'b2x', 'c3x']) U[n] = (await call({ a: 'register', name: n, surname: 'R', login: n, password: 'parol123' })).token;
  const list = async () => (await adm({ a: 'a_list' })).users, idOf = async n => (await list()).find(u => u.login === n).id, order = async () => (await list()).map(u => u.login).join();
  const [A, B, C] = [await idOf('a1x'), await idOf('b2x'), await idOf('c3x')];
  await adm({ a: 'a_user_score', id: A, test: 30, task: 50, bonus: 0 }); await adm({ a: 'a_user_score', id: B, test: 40, task: 0, bonus: '1' });
  assert.equal(await order(), 'a1x,b2x,c3x');
  await err({ pass: 'test-parol-123', a: 'a_user_score', id: A, test: 'x', task: 0, bonus: 0 }, /butun son/);
  for (const [id, place, want] of [[C, 1, 'c3x,a1x,b2x'], [C, 2, 'a1x,c3x,b2x'], [B, 2, 'a1x,b2x,c3x'], [A, 3, 'b2x,c3x,a1x'], [A, 2, 'b2x,a1x,c3x'], [C, 99, 'b2x,a1x,c3x'], [C, 2, 'b2x,c3x,a1x']]) {
    await adm({ a: 'a_user_move', id, place }); assert.equal(await order(), want, `${id} -> ${place}`);
  }
  assert.deepEqual((await call({ a: 'board', token: U.a1x })).list.map(u => u.name).join(), 'b2x,c3x,a1x');
  const q9 = QUIZZES[9], b0 = (await call({ a: 'me', token: U.a1x })).total;
  assert.equal((await call({ a: 'answer', token: U.a1x, k: 'q', id: qid(q9), pick: q9.a })).total, b0 + 10, 'tuzatishdan keyin ham ball yig‘iladi');
  await adm({ a: 'a_user_freeze', id: A, days: 7 });
  let fz = await call({ a: 'me', token: U.a1x }); assert.equal(fz.code, 'frozen'); assert.match(fz.error, /gacha muzlatilgan/);
  await err({ a: 'login', login: 'a1x', password: 'parol123' }, /muzlatilgan/); await err({ a: 'login', login: 'a1x', password: 'boshqa12' }, /noto/);
  await adm({ a: 'a_user_freeze', id: A, days: -1 }); assert.equal((await list()).find(u => u.id === A).frozen, 'muddatsiz');
  await adm({ a: 'a_user_freeze', id: A, days: 0 }); assert.equal((await call({ a: 'me', token: U.a1x })).name, 'a1x');
  assert.equal((await list()).find(u => u.id === A).given, '', 'o‘quvchi qo‘ygan parol ko‘rinmaydi');
  await adm({ a: 'a_user_pass', id: A, password: 'yangi-77' }); assert.equal((await list()).find(u => u.id === A).given, 'yangi-77');
  assert.ok((await call({ a: 'login', login: 'a1x', password: 'yangi-77' })).token);
  await err({ pass: 'test-parol-123', a: 'a_user_edit', id: A, name: 'a1x', surname: 'R', login: 'b2x' }, /band/);
  assert.equal((await adm({ a: 'a_user_edit', id: A, name: 'Yangi', surname: 'Ism', login: 'yangi1' })).users.find(u => u.id === A).login, 'yangi1');
  await adm({ a: 'a_user_reset', id: A }); assert.equal((await list()).find(u => u.id === A).total, 0);
  await err({ a: 'a_user_freeze', id: B, days: 1, pass: '' }, /Parol/);
  assert.ok(!JSON.stringify(await call({ a: 'board', token: U.b2x })).match(/yangi-77|"id"|login/), 'reytingda maxfiy maydon yo‘q');
  for (const id of [A, B, C]) await adm({ a: 'a_user_del', id });
  // bir vaqtda 25 ta ro'yxatdan o'tish
  await Promise.all(Array.from({ length: 25 }, (_, i) => call({ a: 'register', name: 'N' + i, surname: 'S', login: 'user' + i, password: 'parol123' })));
  assert.equal((await adm({ a: 'a_list' })).users.length, 25);
  assert.equal(await (await fetch(url.replace('api.php', 'answers.php'))).text(), '', 'answers.php hech narsa ko‘rsatmasin');
  console.log('API TESTLARI: HAMMASI O‘TDI');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => { php.kill(); setTimeout(() => fs.rmSync(dir, { recursive: true, force: true }), 300); });
