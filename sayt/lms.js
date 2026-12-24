(()=>{
const TK='pm_token', PD='pm_pending';
let token=localStorage.getItem(TK), me=null, board=[], tab='total';
const api=async d=>{const r=await fetch('api.php',{method:'POST',body:JSON.stringify({token,...d})});const x=await r.text();let j;try{j=JSON.parse(x)}catch(e){throw new Error('Server javobi noto‘g‘ri (kod '+r.status+'). test.php ni ochib tekshiring')}if(j.error)throw new Error(j.error);return j};
const qid=q=>q.id||[...(q.q+q.o.join('|'))].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,7).toString(36);
function setMe(j){me=j;state.xp=j.total;updateChrome()}
window.addXP=()=>save(); window.spawnXPPopup=()=>{};

let busy=false;
const pending=()=>JSON.parse(localStorage.getItem(PD)||'[]');
async function flush(){if(busy||!token)return;busy=true;try{let p;while((p=pending()).length){const j=await api(p[0]);localStorage.setItem(PD,JSON.stringify(pending().slice(1)));setMe(j);if(j.delta)toast((j.delta>0?'+':'')+j.delta+' ball')}}catch(e){if(e.message==='auth')gate();else toast('Aloqa yo‘q, ball keyinroq yuboriladi')}busy=false}
function send(k,id,ok){localStorage.setItem(PD,JSON.stringify([...pending(),{a:'answer',k,id,ok}]));flush()}
addEventListener('online',flush);

const _pick=pickAns; window.pickAns=i=>{if(qSession.sel!==null)return;const q=qSession.qs[qSession.i];_pick(i);send('q',qid(q),i===q.a)};
const _check=checkTask; window.checkTask=()=>{const t=TASKS.find(x=>x.id===curTask),ok=t.ok(document.getElementById('code-editor').value);full(false);_check();send('t',t.id,!!ok);document.getElementById('out').scrollIntoView({block:'center'})};
const _sol=showSol; window.showSol=()=>{if(!confirm('Javobni ko‘rsangiz, bu masala uchun ball berilmaydi. Ko‘rasizmi?'))return;send('view',curTask,false);_sol()};

function gate(edit){
  document.querySelector('.gate')?.remove();
  const g=document.createElement('div');g.className='gate';
  g.innerHTML=`<form class="box"><h2 class="text-xl font-extrabold text-white">${edit?'Ismni tahrirlash':'Xush kelibsiz!'}</h2><p class="text-sm text-slate-400 mt-1">Ism va familiyangiz reytingda ko‘rinadi.</p><input name="n" placeholder="Ism" maxlength="30" required><input name="s" placeholder="Familiya" maxlength="30" required><p class="err text-sm text-rose-300 mt-2"></p><button class="big">${edit?'Saqlash':'Boshlash'}</button>${edit?'<button type="button" class="big" style="background:#1b2440">Bekor qilish</button>':''}</form>`;
  document.body.append(g);const f=g.firstChild;
  if(edit&&me){f.n.value=me.name;f.s.value=me.surname;f.lastChild.onclick=()=>g.remove()}
  f.onsubmit=async e=>{e.preventDefault();try{const d={name:f.n.value,surname:f.s.value};
    if(edit){setMe(await api({a:'rename',...d}));await load()}else{token=(await api({a:'register',...d})).token;localStorage.setItem(TK,token);localStorage.removeItem(PD);setMe(await api({a:'me'}))}
    g.remove();render()}catch(x){f.querySelector('.err').textContent=x.message==='Failed to fetch'?'Internet aloqasini tekshiring':x.message}};
}
async function load(){try{board=(await api({a:'board'})).list}catch(e){toast('Reytingni yuklab bo‘lmadi')}if(view==='rating')render()}
window.ratingTab=t=>{tab=t;render()}; window.editName=()=>gate(true);
function rating(){
  const l=[...board].sort((a,b)=>b[tab]-a[tab]);
  return `<div class="space-y-3"><div class="row"><div class="flex-1 min-w-0"><b class="text-white">${me?esc(me.name+' '+me.surname):''}</b><div class="text-xs text-slate-400">Test ${me?.test??0}, masala ${me?.task??0}</div></div><button class="px-3 py-3 text-sm text-cyan-300 font-bold" onclick="editName()">Tahrirlash</button></div>
  <div class="tabs">${[['total','Umumiy'],['test','Test'],['task','Masala']].map(([k,n])=>`<button class="${tab===k?'on':''}" onclick="ratingTab('${k}')">${n}</button>`).join('')}</div>
  ${l.map((u,i)=>`<div class="row ${u.me?'me':''}"><b class="w-8 text-center">${['🥇','🥈','🥉'][i]||i+1}</b><span class="flex-1 min-w-0 truncate">${esc(u.name+' '+u.surname)}</span><b class="text-emerald-300">${u[tab]}</b></div>`).join('')||'<p class="text-slate-400 text-sm">Hali natija yo‘q.</p>'}
  <p class="text-xs text-slate-400">To‘g‘ri test +10, xato −5. Masala +25, xato urinish −5 (bir marta). Qayta ishlashga ball yo‘q.</p></div>`;
}
VIEW_ORDER.push('rating');
const _render=render; window.render=()=>{if(view!=='rating'){_render();if(view==='practice')editor();return}document.getElementById('app').innerHTML=rating()};
const _go=go; window.go=(v,el)=>{_go(v,el);if(v==='rating'){document.getElementById('hdr-title').textContent='Reyting';document.getElementById('hdr-sub').textContent='Barcha o‘quvchilar';load()}};
document.querySelectorAll('[data-view="rating"]').forEach(b=>b.onclick=()=>go('rating',b));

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
  const bar=document.createElement('div');bar.className='tabs p-2';bar.innerHTML='<button type="button">⛶ To‘liq ekran</button><button type="button" class="on">▶ Tekshirish</button>';
  bar.firstChild.onclick=()=>{const on=!wrap.classList.contains('full');full(on);bar.firstChild.textContent=on?'✕ Yopish':'⛶ To‘liq ekran'};
  bar.lastChild.onclick=()=>checkTask();wrap.append(bar);
  ed.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const line=ed.value.slice(0,ed.selectionStart).split('\n').pop();type('\n'+line.match(/^ */)[0]+(line.trim().endsWith(':')?'    ':''))});
}
const vv=window.visualViewport;vv?.addEventListener('resize',()=>document.documentElement.style.setProperty('--vh',vv.height+'px'));
const _goFull=window.go;window.go=(v,el)=>{full(false);_goFull(v,el)};

(async()=>{
  try{(await api({a:'questions'})).questions.forEach(q=>QUIZZES.push(q))}catch(e){}
  if(!token)return gate();
  try{setMe(await api({a:'me'}));flush()}catch(e){if(e.message==='auth')gate();else toast('Serverga ulanib bo‘lmadi')}
})();
})();
