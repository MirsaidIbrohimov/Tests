(()=>{
const TK='pm_token', PD='pm_pending';
let token=localStorage.getItem(TK), me=null, board=[], tab='total';
const api=async d=>{const r=await fetch('api.php',{method:'POST',body:JSON.stringify({token,...d})});const x=await r.text();let j;try{j=JSON.parse(x)}catch(e){throw new Error('Server javobi noto‘g‘ri (kod '+r.status+')')}if(j.error){const e=new Error(j.error);e.code=j.code;if(j.code==='frozen'&&!document.querySelector('.gate'))frozen(j.error);throw e}return j};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const cache=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}};
function setMe(j){me=j;state.xp=j.total;state.streak=j.streak;state.name=j.name;state.solved=j.solved;cache();updateChrome()}

// Ballar navbati: internet uzilsa ham javoblar yo'qolmaydi
let busy=false;
const pending=()=>read(PD,[]);
async function flush(){
  if(busy||!token)return;busy=true;
  try{let p;while((p=pending()).length){
    let j=null;
    try{j=await api(p[0])}catch(e){if(e.message!=='id')throw e} // 'id': savol o'chirilgan, navbatdan olib tashlaymiz
    localStorage.setItem(PD,JSON.stringify(pending().slice(1)));
    if(j){setMe(j);if(j.delta)spawnXPPopup(j.delta)}
  }}catch(e){if(e.message==='auth')expired();else if(!e.code)toast('Aloqa yo‘q, ball keyinroq yuboriladi')}
  busy=false;
}
function send(d){localStorage.setItem(PD,JSON.stringify([...pending(),{a:'answer',...d}]));flush()}

// Darslar va eng yaxshi natijalar serverda ham saqlanadi (boshqa qurilmadan kirganda tiklanadi)
// DK belgisi: shu qurilmadagi o'zgarish hali serverga yetib bormagan
const DK='pm_dirty';let synced=null,syncT;
const snap=()=>JSON.stringify([[...state.done].sort((a,b)=>a-b),Object.entries(state.bestQuiz).sort()]);
async function sync(){if(!token||synced===null||snap()===synced)return;const s=snap();try{setMe(await api({a:'progress',done:state.done,best:state.bestQuiz}));synced=s;if(snap()===s)localStorage.removeItem(DK)}catch(e){if(e.message==='auth')expired()}}
let last=snap();
const _save=save; window.save=()=>{_save();if(snap()!==last){last=snap();localStorage.setItem(DK,'1')}clearTimeout(syncT);syncT=setTimeout(sync,600)};
addEventListener('online',()=>{flush();sync()});

const _pick=pickAns; window.pickAns=i=>{if(!qSession||qSession.sel!==null)return;const q=qSession.qs[qSession.i];_pick(i);send({k:'q',id:q.id,pick:i})};
const _check=checkTask; window.checkTask=async()=>{full(false);const r=await _check();if(r)send({k:'t',id:r.id,ok:r.ok});return r};
const _sol=showSol; window.showSol=()=>{if(!state.solved.includes(curTask)){if(!confirm('Javobni ko‘rsangiz, bu masala uchun ball berilmaydi. Ko‘rasizmi?'))return;send({k:'view',id:curTask})}_sol()};

function forget(){token=null;me=null;synced=null;localStorage.removeItem(TK);localStorage.removeItem(PD);localStorage.removeItem(KEY);localStorage.removeItem(DK);state=defState();last=snap();qSession=null}
function frozen(msg){
  const g=document.createElement('div');g.className='gate';
  g.innerHTML=`<div class="box text-center"><div class="text-5xl">❄️</div><p class="text-sm text-slate-200 mt-4" role="alert">${esc(msg)}</p><button class="big">Qayta tekshirish</button><button class="big" style="background:#1b2440">Boshqa akkauntga kirish</button></div>`;
  const[a,b]=g.querySelectorAll('button');a.onclick=()=>location.reload();b.onclick=()=>{forget();gate('login')};document.body.append(g);
}
function expired(){token=null;localStorage.removeItem(TK);if(!document.querySelector('.gate'))gate('login','Seans tugagan, qayta kiring')}
async function enter(merge){
  const j=await api({a:'me'});
  const other=state.name&&state.name!==j.name; // shu brauzerda boshqa o'quvchi ishlagan
  if(other){if(merge)localStorage.removeItem(PD);const f=state.font;state=defState();state.font=f}
  if(merge&&!other){ // endigina kirdi: brauzerdagi va serverdagi natijalar birlashadi
    state.done=[...new Set([...state.done,...j.done])];
    for(const[k,v]of Object.entries(j.best))state.bestQuiz[k]=Math.max(v,state.bestQuiz[k]||0);
  }else if(other||!localStorage.getItem(DK)){state.done=j.done;state.bestQuiz=j.best}
  last=snap();
  setMe(j);synced=JSON.stringify([[...j.done].sort((a,b)=>a-b),Object.entries(j.best).sort()]);sync();flush();
}
function gate(mode,msg=''){
  document.querySelector('.gate')?.remove();
  const edit=mode==='edit',login=mode==='login';
  const g=document.createElement('div');g.className='gate';
  const inp=(n,ph,ac,x='')=>`<input name="${n}" placeholder="${ph}" aria-label="${ph}" autocomplete="${ac}" ${x} required>`;
  const names=inp('n','Ism','given-name','maxlength="30"')+inp('s','Familiya','family-name','maxlength="30"');
  const user=inp('l','Login','username',`autocapitalize="none" spellcheck="false" ${login?'maxlength="61"':'minlength="3" maxlength="20" pattern="[A-Za-z0-9_.]{3,20}" title="3–20 belgi: lotin harflari, raqam, nuqta yoki _"'}`);
  const pass=inp('p',login?'Parol':'Parol (kamida 6 belgi)',login?'current-password':'new-password','type="password" minlength="6" maxlength="72"');
  g.innerHTML=`<form class="box"><h2 class="text-xl font-extrabold text-white">${edit?'Ismni tahrirlash':login?'Kirish':'Ro‘yxatdan o‘tish'}</h2>
  <p class="text-sm text-slate-400 mt-1">${login?'Login va parolingizni kiriting.':'Ism va familiyangiz reytingda ko‘rinadi.'}</p>
  ${edit?names:login?user+pass:names+user+pass}
  <p class="err text-sm text-rose-300 mt-2" role="alert">${esc(msg)}</p><button class="big">${edit?'Saqlash':login?'Kirish':'Ro‘yxatdan o‘tish'}</button>
  ${edit?'<button type="button" class="big cancel" style="background:#1b2440">Bekor qilish</button>':`<p class="text-sm text-slate-400 mt-4 text-center">${login?'Hali akkauntingiz yo‘qmi?':'Akkauntingiz bormi?'} <button type="button" class="text-cyan-300 font-bold p-2" data-m="${login?'register':'login'}">${login?'Ro‘yxatdan o‘tish':'Kirish'}</button></p>`}
  ${login?'<p class="text-xs text-slate-500 mt-1 text-center">Parolni unutdingizmi? O‘qituvchingizdan yangisini so‘rang.</p>':''}</form>`;
  document.body.append(g);const f=g.firstChild;
  g.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>gate(b.dataset.m));
  if(edit){f.n.value=me.name;f.s.value=me.surname;g.querySelector('.cancel').onclick=()=>g.remove()}
  f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button.big');b.disabled=true;try{const d=login?{}:{name:f.n.value,surname:f.s.value};
    if(edit){setMe(await api({a:'rename',...d}));await load()}
    else{
      token=(await api({a:login?'login':'register',...d,login:f.l.value,password:f.p.value})).token;
      localStorage.setItem(TK,token);await enter(true);
    }
    g.remove();render()}catch(x){f.querySelector('.err').textContent=x instanceof TypeError?'Internet aloqasini tekshiring':x.message}b.disabled=false};
}
async function load(){try{board=(await api({a:'board'})).list}catch(e){if(e.message==='auth')expired();else if(!e.code)toast('Reytingni yuklab bo‘lmadi')}if(view==='rating')render()}
window.ratingTab=t=>{tab=t;render()}; window.editName=()=>{if(me)gate('edit')};
window.logout=async()=>{if(pending().length&&!confirm('Yuborilmagan ballar bor, chiqsangiz yo‘qoladi. Chiqasizmi?'))return;try{await sync();await api({a:'logout'})}catch(e){}forget();go('dashboard');gate('login')};
function rating(){
  const l=[...board].sort((a,b)=>b[tab]-a[tab]);
  return `<div class="space-y-3"><div class="row"><div class="flex-1 min-w-0"><b class="text-white">${me?esc(me.name+' '+me.surname):''}</b><div class="text-xs text-slate-400">Test ${me?.test??0}, masala ${me?.task??0}${me?.bonus?`, qo‘shimcha ${me.bonus}`:''}</div></div><button class="px-3 py-3 text-sm text-cyan-300 font-bold" onclick="editName()">Tahrirlash</button><button class="px-3 py-3 text-sm text-rose-300 font-bold" onclick="logout()">Chiqish</button></div>
  <div class="tabs">${[['total','Umumiy'],['test','Test'],['task','Masala']].map(([k,n])=>`<button class="${tab===k?'on':''}" onclick="ratingTab('${k}')">${n}</button>`).join('')}</div>
  ${l.map((u,i)=>`<div class="row ${u.me?'me':''}"><b class="w-8 text-center">${['🥇','🥈','🥉'][i]||i+1}</b><span class="flex-1 min-w-0 truncate">${esc(u.name+' '+u.surname)}</span><b class="text-emerald-300">${u[tab]}</b></div>`).join('')||'<p class="text-slate-400 text-sm">Hali natija yo‘q.</p>'}
  <p class="text-xs text-slate-400">To‘g‘ri test +10, xato −5. Masala +25, xato urinish −5 (bir marta). Qayta ishlashga ball yo‘q.</p></div>`;
}
VIEW_ORDER.push('rating');
const _render=render; window.render=()=>{if(view!=='rating'){_render();if(view==='practice'){editor();warmPy()}return}document.getElementById('app').innerHTML=rating()};
const _go=go; window.go=(v,el)=>{_go(v,el);if(v==='rating'){document.getElementById('hdr-title').textContent='Reyting';document.getElementById('hdr-sub').textContent='Barcha o‘quvchilar';load()}};

// kod muharriri
function full(on){document.getElementById('ed-wrap')?.classList.toggle('full',on);document.body.style.overflow=on?'hidden':''}
function type(s){const ed=document.getElementById('code-editor');ed.focus();if(!document.execCommand('insertText',false,s))ed.setRangeText(s,ed.selectionStart,ed.selectionEnd,'end');ed.dispatchEvent(new Event('input'))}
window.ins=s=>type(s==='Tab'?'    ':s);
function editor(){
  const ed=document.getElementById('code-editor'),shell=ed.closest('.editor-shell'),wrap=shell.parentElement;
  wrap.id='ed-wrap';ed.wrap='off';ed.setAttribute('autocorrect','off');
  const keys=shell.previousElementSibling;keys.classList.add('keys');
  [['←',-1],['→',1],['"'],["'"],['↶']].forEach(([s,d])=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.className='shrink-0 rounded-lg bg-slate-800 border border-slate-700 font-mono';
    b.onclick=()=>{ed.focus();if(d){const p=Math.max(0,ed.selectionStart+d);ed.setSelectionRange(p,p)}else if(s==='↶')document.execCommand('undo');else type(s)};keys.prepend(b)});
  keys.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};keys.onmousedown=e=>e.preventDefault();
  const bar=document.createElement('div');bar.className='tabs p-2';bar.innerHTML='<button type="button">⛶ To‘liq ekran</button><button type="button">⚙ Ishga tushirish</button><button type="button" class="on">✔ Tekshirish</button>';
  bar.firstChild.onclick=()=>{const on=!wrap.classList.contains('full');full(on);bar.firstChild.textContent=on?'✕ Yopish':'⛶ To‘liq ekran'};
  bar.children[1].onclick=()=>{full(false);bar.firstChild.textContent='⛶ To‘liq ekran';runCode()};bar.lastChild.onclick=()=>{bar.firstChild.textContent='⛶ To‘liq ekran';checkTask()};wrap.append(bar);
  ed.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const line=ed.value.slice(0,ed.selectionStart).split('\n').pop();type('\n'+line.match(/^ */)[0]+(line.trim().endsWith(':')?'    ':''))});
}
const vv=window.visualViewport;vv?.addEventListener('resize',()=>document.documentElement.style.setProperty('--vh',vv.height+'px'));
const _goFull=window.go;window.go=(v,el)=>{full(false);_goFull(v,el)};

(async()=>{
  try{(await api({a:'questions'})).questions.forEach(q=>QUIZZES.push(q))}catch(e){}
  render();
  if(!token)return gate('login');
  try{await enter();render()}catch(e){if(e.message==='auth')expired();else if(!e.code)toast('Serverga ulanib bo‘lmadi')}
})();
})();
