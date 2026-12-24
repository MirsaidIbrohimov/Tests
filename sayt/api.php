<?php
// DIQQAT: admin parolini o‘zgartiring! O‘zgartirilmaguncha admin panel ochilmaydi.
const ADMIN_PASSWORD = 'PAROLNI_OZGARTIRING';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('display_errors','0');
register_shutdown_function(function(){ $x=error_get_last(); if($x && in_array($x['type'],[E_ERROR,E_PARSE,E_COMPILE_ERROR])) { if(!headers_sent()) http_response_code(200); echo json_encode(['error'=>'PHP xatosi: '.$x['message']]); } });
function out($d){ echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail($m){ out(['error'=>$m]); }
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$a = $in['a'] ?? '';
if (!is_dir(__DIR__.'/data')) mkdir(__DIR__.'/data', 0755);
$lock = fopen(__DIR__.'/data/lock', 'c'); if (!$lock) fail('data papkasiga yozib bo‘lmadi');
flock($lock, LOCK_EX);
$file = __DIR__.'/data/db.php'; $guard = "<?php exit; ?>\n";
$db = ['users'=>[], 'questions'=>[]];
if (file_exists($file)) { $db = json_decode(substr(file_get_contents($file), strlen($guard)), true); if (!is_array($db)) fail('Baza buzilgan'); }
function save(){ global $db,$file,$guard; if (file_put_contents($file.'.tmp.php', $guard.json_encode($db, JSON_UNESCAPED_UNICODE)) === false || !rename($file.'.tmp.php', $file)) fail('Saqlab bo‘lmadi'); }
function low($s){ return function_exists('mb_strtolower') ? mb_strtolower($s,'UTF-8') : strtolower($s); }
function str($k,$max){ global $in; $s = trim(preg_replace('/\s+/u',' ', (string)($in[$k] ?? ''))); preg_match('/^.{0,'.$max.'}/us',$s,$m); return $m[0] ?? ''; }
function stats($u){ $t=0;$m=0; foreach($u['a'] as $k=>$p){ if($k[0]=='q') $t+=$p; else $m+=$p; } return ['name'=>$u['name'],'surname'=>$u['surname'],'test'=>$t,'task'=>$m,'total'=>$t+$m]; }
function uid(){ global $db,$in; $h = hash('sha256', (string)($in['token'] ?? '')); if (!isset($db['users'][$h])) fail('auth'); return $h; }
function names($skip){ global $db; $n=str('name',30); $s=str('surname',30); if($n===''||$s==='') fail('Ism va familiyani kiriting');
  foreach($db['users'] as $h=>$u) if($h!==$skip && low($u['name'].' '.$u['surname'])===low("$n $s")) fail('Bu ism-familiya band'); return [$n,$s]; }

if ($a=='questions') out(['questions'=>array_values($db['questions'])]);
if ($a=='register') { list($n,$s)=names(''); $tk=bin2hex(random_bytes(24)); $db['users'][hash('sha256',$tk)]=['name'=>$n,'surname'=>$s,'a'=>[]]; save(); out(['token'=>$tk]); }
if ($a=='me') out(stats($db['users'][uid()]));
if ($a=='rename') { $h=uid(); list($n,$s)=names($h); $db['users'][$h]['name']=$n; $db['users'][$h]['surname']=$s; save(); out(stats($db['users'][$h])); }
if ($a=='answer') {
  $h=uid(); $id=(string)($in['id']??''); $k=$in['k']??''; $ok=!empty($in['ok']);
  if (!preg_match('/^[a-z0-9]{1,20}$/i',$id)) fail('id');
  $r = &$db['users'][$h]['a']; $delta=0; $key=null;
  if ($k=='q' && !isset($r["q$id"])) { $key="q$id"; $delta=$ok?10:-5; }
  if ($k=='t' && !isset($r["t$id"])) { if($ok){$key="t$id";$delta=25;} elseif(!isset($r["x$id"])){$key="x$id";$delta=-5;} }
  if ($k=='view' && !isset($r["t$id"])) { $key="t$id"; }
  if ($key) { $r[$key]=$delta; save(); }
  out(stats($db['users'][$h]) + ['delta'=>$delta]);
}
if ($a=='board') { $me=uid(); $l=[]; foreach($db['users'] as $h=>$u) $l[]=stats($u)+['me'=>$h===$me]; out(['list'=>$l]); }

// ---- admin ----
if (ADMIN_PASSWORD==='PAROLNI_OZGARTIRING') fail('api.php ichida admin parolini o‘zgartiring');
if (!hash_equals(ADMIN_PASSWORD, (string)($in['pass']??''))) { flock($lock, LOCK_UN); sleep(2); fail('Parol noto‘g‘ri'); }
if ($a=='a_save') {
  $o = array_map('trim', array_map('strval', (array)($in['o']??[]))); $q=str('q',500);
  if ($q==='' || count($o)!=4 || in_array('',$o,true)) fail('Savol va 4 ta variantni to‘ldiring');
  $id = !empty($in['id']) ? (string)$in['id'] : 'adm'.bin2hex(random_bytes(5));
  $db['questions'][$id] = ['id'=>$id,'t'=>(int)$in['t'],'q'=>$q,'o'=>array_values($o),'a'=>max(0,min(3,(int)$in['ans'])),'e'=>str('e',500)]; save();
}
if ($a=='a_del') { unset($db['questions'][(string)$in['id']]); save(); }
if ($a=='a_user_del') { unset($db['users'][(string)$in['id']]); save(); }
if ($a=='a_user_reset' && isset($db['users'][$in['id']])) { $db['users'][$in['id']]['a']=[]; save(); }
$l=[]; foreach($db['users'] as $h=>$u) $l[]=stats($u)+['id'=>$h,'n'=>count($u['a'])];
out(['users'=>$l,'questions'=>array_values($db['questions'])]);
