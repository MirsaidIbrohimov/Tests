<?php
// PyMaster LMS serveri. Sozlamalar muhit o'zgaruvchilaridan olinadi:
//   ADMIN_PASSWORD - admin panel paroli (kamida 8 belgi), kodga yozilmaydi
//   DATA_DIR       - baza papkasi (bo'lmasa ./data)
const SCORE = ['q_ok'=>10, 'q_bad'=>-5, 't_ok'=>25, 't_bad'=>-5];
const LESSONS = 23;
const TASK_RE = '/^(d([1-9]|10)|s([1-9]|1[0-4]))$/';
const MAX_USERS = 5000;
date_default_timezone_set('Asia/Tashkent');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors', '0');
register_shutdown_function(function () {
  $x = error_get_last();
  if ($x && in_array($x['type'], [E_ERROR, E_PARSE, E_COMPILE_ERROR])) {
    error_log('LMS: '.$x['message']);
    if (!headers_sent()) http_response_code(500);
    echo json_encode(['error'=>'Serverda ichki xato']);
  }
});

function out($d) { echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail($m, $code = null) { out(['error'=>$m] + ($code ? ['code'=>$code] : [])); }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Faqat POST so‘rov qabul qilinadi');
$raw = file_get_contents('php://input', false, null, 0, 65537);
if (strlen($raw) > 65536) fail('So‘rov juda katta');
$in = json_decode($raw, true);
if (!is_array($in)) $in = [];

function raw($k) { global $in; $v = $in[$k] ?? ''; return is_scalar($v) ? (string)$v : ''; }
function str($k, $max) { $s = trim(preg_replace('/\s+/u', ' ', raw($k)) ?? ''); preg_match('/^.{0,'.$max.'}/us', $s, $m); return $m[0] ?? ''; }
function low($s) { return function_exists('mb_strtolower') ? mb_strtolower($s, 'UTF-8') : strtolower($s); }
$a = raw('a');

$dir = getenv('DATA_DIR') ?: __DIR__.'/data';
if (!is_dir($dir)) @mkdir($dir, 0755, true);
$lock = @fopen("$dir/lock", 'c');
if (!$lock) fail('data papkasiga yozib bo‘lmadi');
flock($lock, LOCK_EX);

$file = "$dir/db.php"; $guard = "<?php exit; ?>\n";
$db = ['users'=>[], 'tokens'=>[], 'questions'=>[]];
function load() {
  global $db, $file, $guard;
  if (!file_exists($file)) return;
  $x = json_decode(substr(file_get_contents($file), strlen($guard)), true);
  if (!is_array($x)) fail('Baza buzilgan');
  $db = $x + $db;
}
function save() {
  global $db, $file, $guard;
  $j = json_encode($db, JSON_UNESCAPED_UNICODE);
  if ($j === false || file_put_contents("$file.tmp.php", $guard.$j) === false || !rename("$file.tmp.php", $file)) fail('Saqlab bo‘lmadi');
}
load();

function stats($u) {
  $t = 0; $m = 0;
  foreach ($u['a'] as $k => $p) { if ($k[0] === 'q') $t += $p; else $m += $p; }
  $j = ($u['adj'] ?? []) + ['test'=>0, 'task'=>0, 'bonus'=>0]; // admin tuzatishlari
  $t += $j['test']; $m += $j['task'];
  return ['name'=>$u['name'], 'surname'=>$u['surname'], 'test'=>$t, 'task'=>$m, 'bonus'=>$j['bonus'], 'total'=>$t + $m + $j['bonus']];
}
function ranking() { // reyting tartibi: umumiy ball, teng bo'lsa admin belgilagan tartib (tb)
  global $db; $l = [];
  foreach ($db['users'] as $id => $u) $l[] = [(string)$id, stats($u)['total'], $u['tb'] ?? 0];
  usort($l, function ($x, $y) { return [$y[1], $y[2]] <=> [$x[1], $x[2]]; });
  return $l;
}
const FOREVER = 4102444800; // muddatsiz muzlatish
function checkFrozen($u) {
  $f = $u['frozen'] ?? 0;
  if ($f > time()) fail('Akkauntingiz '.($f >= FOREVER ? 'vaqtincha' : date('d.m.Y H:i', $f).' gacha').' muzlatilgan. O‘qituvchingizga murojaat qiling', 'frozen');
}
function streak($u) { return ($u['day'] ?? '') >= date('Y-m-d', strtotime('yesterday')) ? ($u['streak'] ?? 0) : 0; }
function mine($id) {
  global $db; $u = $db['users'][$id];
  $solved = [];
  foreach ($u['a'] as $k => $p) if ($k[0] === 't') $solved[] = substr($k, 1);
  return stats($u) + ['streak'=>streak($u), 'done'=>$u['done'] ?? [], 'best'=>(object)($u['best'] ?? []), 'solved'=>$solved];
}
function touchDay($id) {
  global $db; $u = &$db['users'][$id]; $today = date('Y-m-d');
  if (($u['day'] ?? '') === $today) return;
  $u['streak'] = streak($u) + 1; $u['day'] = $today;
}
function uid() {
  global $db; $h = hash('sha256', raw('token'));
  $id = $db['tokens'][$h] ?? null;
  if ($id === null || !isset($db['users'][$id])) fail('auth');
  checkFrozen($db['users'][$id]);
  return (string)$id;
}
function dropTokens($id, $keep) { // foydalanuvchining eng yangi $keep ta seansini qoldiradi
  global $db; $l = array_keys($db['tokens'], $id, true);
  foreach (array_slice($l, 0, max(0, count($l) - $keep)) as $h) unset($db['tokens'][$h]);
}
function newToken($id) {
  global $db; $tk = bin2hex(random_bytes(24));
  $db['tokens'][hash('sha256', $tk)] = $id; dropTokens($id, 5);
  return $tk;
}
function findUser($n, $s) {
  global $db;
  foreach ($db['users'] as $id => $u) if (low($u['name'].' '.$u['surname']) === low("$n $s")) return (string)$id;
  return null;
}
function loginName() {
  $l = low(str('login', 61));
  if (!preg_match('/^[a-z0-9_.]{3,20}$/', $l)) fail('Login 3–20 belgi bo‘lsin: lotin harflari, raqam, nuqta yoki _');
  return $l;
}
function findLogin($l) { // login paydo bo'lishidan oldin ro'yxatdan o'tganlar «Ism Familiya» yozib kiradi
  global $db; $l = low($l);
  foreach ($db['users'] as $id => $u) if ($l !== '' && $l === ($u['login'] ?? low($u['name'].' '.$u['surname']))) return (string)$id;
  return null;
}
function names($skip) {
  $n = str('name', 30); $s = str('surname', 30);
  if ($n === '' || $s === '') fail('Ism va familiyani kiriting');
  $f = findUser($n, $s);
  if ($f !== null && $f !== $skip) fail('Bu ism-familiya band. Agar bu siz bo‘lsangiz, «Kirish»ni tanlang');
  return [$n, $s];
}
function password() {
  $p = raw('password');
  if (strlen($p) < 6 || strlen($p) > 72) fail('Parol kamida 6 belgidan iborat bo‘lsin');
  return $p;
}

if ($a === 'questions') out(['questions'=>array_values($db['questions'])]);
if ($a === 'register') {
  list($n, $s) = names(null); $lg = loginName(); $p = password();
  if (findLogin($lg) !== null) fail('Bu login band, boshqasini tanlang');
  if (count($db['users']) >= MAX_USERS) fail('Ro‘yxatdan o‘tish vaqtincha yopiq');
  $id = 'u'.bin2hex(random_bytes(8));
  $db['users'][$id] = ['login'=>$lg, 'name'=>$n, 'surname'=>$s, 'pw'=>password_hash($p, PASSWORD_DEFAULT), 'a'=>[], 'at'=>date('Y-m-d')];
  $tk = newToken($id); save(); out(['token'=>$tk]);
}
if ($a === 'login') {
  $id = findLogin(str('login', 61));
  if ($id === null) fail('Login yoki parol noto‘g‘ri');
  $u = &$db['users'][$id];
  if (($u['until'] ?? 0) > time()) fail('Ko‘p xato urinish. Bir daqiqadan keyin qayta urinib ko‘ring');
  if (!password_verify(raw('password'), $u['pw'] ?? '')) {
    $u['fails'] = ($u['fails'] ?? 0) + 1;
    if ($u['fails'] >= 5) { $u['fails'] = 0; $u['until'] = time() + 60; }
    save(); fail('Login yoki parol noto‘g‘ri');
  }
  checkFrozen($u);
  unset($u['fails'], $u['until']); $tk = newToken($id); save(); out(['token'=>$tk]);
}
if ($a === 'logout') { unset($db['tokens'][hash('sha256', raw('token'))]); save(); out(['ok'=>true]); }
if ($a === 'me') out(mine(uid()));
if ($a === 'rename') {
  $id = uid(); list($n, $s) = names($id);
  $db['users'][$id]['name'] = $n; $db['users'][$id]['surname'] = $s; save(); out(mine($id));
}
if ($a === 'answer') {
  $id = uid(); $q = raw('id'); $k = raw('k');
  if (!preg_match('/^[a-z0-9]{1,20}$/i', $q)) fail('id');
  $r = &$db['users'][$id]['a']; $delta = 0; $key = null; $right = null;
  if ($k === 'q') { // to'g'ri javobni server o'zi tekshiradi
    $bank = require __DIR__.'/answers.php';
    $right = $db['questions'][$q]['a'] ?? $bank[$q] ?? null;
    if ($right === null) fail('id');
    if (!isset($r["q$q"])) { $key = "q$q"; $delta = $right === (int)raw('pick') ? SCORE['q_ok'] : SCORE['q_bad']; }
  } elseif ($k === 't' || $k === 'view') {
    if (!preg_match(TASK_RE, $q)) fail('id');
    if (!isset($r["t$q"])) {
      if ($k === 'view') $key = "t$q";
      elseif (!empty($in['ok'])) { $key = "t$q"; $delta = SCORE['t_ok']; }
      elseif (!isset($r["x$q"])) { $key = "x$q"; $delta = SCORE['t_bad']; }
    }
  } else fail('id');
  if ($key !== null) $r[$key] = $delta;
  touchDay($id); save();
  out(mine($id) + ['delta'=>$delta]);
}
if ($a === 'progress') { // tugatilgan darslar va eng yaxshi test natijalari
  $id = uid(); $done = []; $best = [];
  foreach ((array)($in['done'] ?? []) as $d) if (is_int($d) && $d >= 1 && $d <= LESSONS) $done[$d] = $d;
  foreach ((array)($in['best'] ?? []) as $m => $p)
    if (count($best) < 60 && is_int($p) && $p >= 0 && $p <= 100 && preg_match('/^(marathon|quick|topic_\d{1,2}|cat_[A-Za-z]{1,20})$/', (string)$m)) $best[$m] = $p;
  $db['users'][$id]['done'] = array_values($done); $db['users'][$id]['best'] = $best;
  touchDay($id); save(); out(mine($id));
}
if ($a === 'board') {
  $me = uid(); $l = [];
  foreach (ranking() as $r) { $u = $db['users'][$r[0]]; $l[] = stats($u) + ['done'=>count($u['done'] ?? []), 'me'=>$r[0] === $me]; }
  out(['list'=>$l]);
}

// ---- admin ----
if (strncmp($a, 'a_', 2) !== 0) fail('Noma’lum amal');
$pass = (string)getenv('ADMIN_PASSWORD');
if (strlen($pass) < 8) fail('Admin paroli sozlanmagan: hostda ADMIN_PASSWORD o‘zgaruvchisini qo‘ying (kamida 8 belgi)');
if (!hash_equals($pass, raw('pass'))) { flock($lock, LOCK_UN); sleep(2); fail('Parol noto‘g‘ri'); }
$id = raw('id'); $extra = [];
if ($a === 'a_save') {
  $o = array_map(function ($v) { return is_scalar($v) ? trim((string)$v) : ''; }, array_values((array)($in['o'] ?? [])));
  $q = str('q', 500); $t = (int)raw('t'); $ans = (int)raw('ans');
  if ($q === '' || count($o) !== 4 || in_array('', $o, true)) fail('Savol va 4 ta variantni to‘ldiring');
  if (count(array_unique($o)) !== 4) fail('Variantlar bir-biridan farq qilsin');
  if ($t < 1 || $t > LESSONS) fail('Mavzuni tanlang');
  if ($ans < 0 || $ans > 3) fail('To‘g‘ri javobni tanlang');
  if ($id !== '' && !isset($db['questions'][$id])) fail('Savol topilmadi');
  if ($id === '') $id = 'adm'.bin2hex(random_bytes(5));
  $db['questions'][$id] = ['id'=>$id, 't'=>$t, 'q'=>$q, 'o'=>$o, 'a'=>$ans, 'e'=>str('e', 500)]; save();
}
if ($a === 'a_del') { unset($db['questions'][$id]); save(); }
if ($a === 'a_user_del' && isset($db['users'][$id])) { dropTokens($id, 0); unset($db['users'][$id]); save(); }
if ($a === 'a_user_reset' && isset($db['users'][$id])) { $db['users'][$id]['a'] = []; unset($db['users'][$id]['adj'], $db['users'][$id]['tb']); save(); }
if ($a === 'a_user_pass' && isset($db['users'][$id])) {
  $p = raw('password') === '' ? (string)random_int(10000000, 99999999) : password();
  // O'quvchining o'z paroli faqat xesh ko'rinishida saqlanadi; admin bergan parolni esa admin keyin ham ko'ra oladi
  $db['users'][$id]['given'] = $p;
  $db['users'][$id]['pw'] = password_hash($p, PASSWORD_DEFAULT);
  unset($db['users'][$id]['fails'], $db['users'][$id]['until']); dropTokens($id, 0); save();
  $extra = ['newPass'=>$p];
}
if ($a === 'a_user_edit' && isset($db['users'][$id])) {
  list($n, $s) = names($id); $lg = low(str('login', 61)); $u = &$db['users'][$id];
  if ($lg !== ($u['login'] ?? '')) {
    $lg = loginName(); $f = findLogin($lg);
    if ($f !== null && $f !== $id) fail('Bu login band');
    $u['login'] = $lg;
  }
  $u['name'] = $n; $u['surname'] = $s; unset($u); save();
}
if ($a === 'a_user_score' && isset($db['users'][$id])) {
  $u = $db['users'][$id]; unset($u['adj']); $own = stats($u); $adj = [];
  foreach (['test', 'task', 'bonus'] as $k) {
    if (!preg_match('/^-?\d{1,6}$/', raw($k))) fail('Ball butun son bo‘lsin (ko‘pi bilan 6 xonali)');
    $adj[$k] = (int)raw($k) - $own[$k];
  }
  $db['users'][$id]['adj'] = $adj; save();
}
if ($a === 'a_user_move' && isset($db['users'][$id])) { // reytingda kerakli o'ringa qo'yadi: farqni bonus ball bilan to'ldiradi
  $l = ranking(); $cur = 0;
  foreach ($l as $r) if ($r[0] === $id) $cur = $r[1];
  $l = array_values(array_filter($l, function ($r) use ($id) { return $r[0] !== $id; }));
  $i = max(1, min(count($l) + 1, (int)raw('place'))) - 1;
  $hi = $l[$i - 1][1] ?? null; $lo = $l[$i][1] ?? null; $new = $cur;
  if ($lo !== null && $cur <= $lo) $new = ($hi === null || $hi - $lo >= 2) ? $lo + 1 : $lo;
  if ($hi !== null && $cur >= $hi) $new = ($lo === null || $hi - $lo >= 2) ? $hi - 1 : $lo;
  $u = &$db['users'][$id];
  $u['adj'] = ($u['adj'] ?? []) + ['test'=>0, 'task'=>0, 'bonus'=>0]; $u['adj']['bonus'] += $new - $cur; unset($u);
  array_splice($l, $i, 0, [[$id, $new, 0]]);
  foreach ($l as $k => $r) $db['users'][$r[0]]['tb'] = count($l) - $k;
  save();
}
if ($a === 'a_user_freeze' && isset($db['users'][$id])) { // days: 0 - ochish, -1 - muddatsiz
  $d = (int)raw('days');
  if ($d < -1 || $d > 3650) fail('Muddat noto‘g‘ri');
  if ($d === 0) unset($db['users'][$id]['frozen']); else $db['users'][$id]['frozen'] = $d === -1 ? FOREVER : time() + $d * 86400;
  save();
}
$l = [];
foreach (ranking() as $r) { $uid = $r[0]; $u = $db['users'][$uid]; $f = $u['frozen'] ?? 0; $l[] = stats($u) + ['id'=>(string)$uid, 'login'=>$u['login'] ?? '', 'n'=>count($u['a']), 'done'=>count($u['done'] ?? []), 'streak'=>streak($u), 'day'=>$u['day'] ?? '', 'given'=>$u['given'] ?? '',
  'frozen'=>$f <= time() ? '' : ($f >= FOREVER ? 'muddatsiz' : date('d.m.Y H:i', $f).' gacha')]; }
out(['users'=>$l, 'questions'=>array_values($db['questions'])] + $extra);
