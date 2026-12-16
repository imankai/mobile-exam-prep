// Логика тренажёра: вкладки, проверка MSQ, карточки, ловушки, учебник.
// Данные берутся из data/data.js (window.DATA) и data/textbook.js (window.TEXTBOOK).
(function(){

"use strict";
const DATA=window.DATA, QS=DATA.qs, CARDS=DATA.cards, TRAPS=DATA.traps;
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const md=s=>esc(s).split('`').map((p,i)=>i%2?'<code>'+p+'</code>':p).join('');
const LET='ABCDEF';
const KW='fun|val|var|class|open|override|if|else|when|return|in|is|object|interface|suspend|try|catch|throw|import|private|internal|data|sealed|abstract|by|for|while|do|break|continue|null|true|false|this|it';
const HL=new RegExp('(//[^\\n]*)|("(?:\\\\.|[^"\\\\\\n])*")|(@\\w+)|\\b(\\d[\\d_]*(?:\\.\\d+)?)\\b|\\b('+KW+')\\b','g');
const hl=c=>esc(c).replace(HL,(m,cm,st,an,nu,kw)=>cm?'<span class="c">'+cm+'</span>':st?'<span class="s">'+st+'</span>':an?'<span class="a">'+an+'</span>':nu?'<span class="n">'+nu+'</span>':'<span class="k">'+kw+'</span>');

// ---- storage (per viewer only; the page works without it)
const KEY='androidprep.v1';
let st={q:{},cards:{},book:{lang:'ru',read:{}}};
try{const r=localStorage.getItem(KEY);if(r){const o=JSON.parse(r);if(o&&typeof o==='object')st={q:o.q||{},cards:o.cards||{},book:{lang:o.book&&o.book.lang==='en'?'en':'ru',read:o.book&&o.book.read||{}}}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const rec=(id,ok)=>{const o=st.q[id]||{c:0,w:0};ok?o.c++:o.w++;o.last=ok;st.q[id]=o;save()};

// ---- tabs
let tab='train';
function setTab(t){if(t==='book'&&tab==='book')bk.ch=null;tab=t;document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));setHash(t==='book'&&bk.ch?'book/'+bk.ch:t);render()}
function setHash(x){try{history.replaceState(null,'','#'+x)}catch(e){}}
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));

// ---- trainer state
const cfg={src:'all',topics:null,mode:'train',shuffle:true};
let run=null; // {list,i,sel,checked,answers,marks,mode,t0}
const SECS=[...new Set(QS.map(q=>q.sec))];
const isSingle=q=>q.type==='single'; // один верный ответ; без type — MSQ
// extra — темы нет в лекциях: такие вопросы видны только в «Вне лекций» и, если решены неверно, в «Мои ошибки»
const CORE=QS.filter(q=>!q.extra), EXTRA=QS.filter(q=>q.extra);
const MSQ=CORE.filter(q=>!isSingle(q)), SINGLES=CORE.filter(isSingle);
const EXAMS=[...new Set(MSQ.map(q=>q.exam))].sort((a,b)=>a-b);
const EXAM_NOTE={2:' (лабы)'};
const lastOk=q=>st.q[q.id]&&st.q[q.id].last===true;
const qName=q=>isSingle(q)?'Тест A–E, №'+q.n:'Экзамен '+q.exam+', №'+q.n;
// типы вопросов в источнике: single — только через свою кнопку, ошибки, нерешённые и «Вне лекций» — оба типа
const srcBase=()=>({single:SINGLES,extra:EXTRA,wrong:QS,new:CORE})[cfg.src]||MSQ;
const pool=()=>srcBase().filter(q=>{
  if(EXAMS.includes(+cfg.src)&&q.exam!==+cfg.src)return false;
  if(cfg.src==='wrong'&&!(st.q[q.id]&&st.q[q.id].last===false))return false;
  if(cfg.src==='new'&&st.q[q.id])return false;
  return !cfg.topics||cfg.topics.has(q.sec);
});
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

function viewSetup(){
  const done=CORE.filter(lastOk).length;
  const tried=CORE.filter(q=>st.q[q.id]).length,any=Object.keys(st.q).length;
  const wrong=QS.filter(q=>st.q[q.id]&&st.q[q.id].last===false).length;
  if(!cfg.topics)cfg.topics=new Set(SECS);
  const srcs=[['all','Все ('+MSQ.length+')'],...EXAMS.map(e=>[String(e),'Экзамен '+e+(EXAM_NOTE[e]||'')]),['single','Тесты A–E (один ответ)'],['wrong','Мои ошибки ('+wrong+')'],['new','Ещё не решал ('+(CORE.length-tried)+')'],['extra','Вне лекций ('+EXTRA.length+')']];
  const n=pool().length;
  app.innerHTML=
  '<div class="stats"><div class="stat"><b>'+done+'/'+CORE.length+'</b><span class="small">решено верно</span></div><div class="stat"><b>'+tried+'</b><span class="small">пробовал</span></div><div class="stat"><b>'+wrong+'</b><span class="small">в ошибках</span></div></div>'+
  '<div class="card"><p class="lbl">Какие вопросы</p><div class="chips">'+srcs.map(s=>'<button class="chip" data-src="'+s[0]+'" aria-pressed="'+(cfg.src===s[0])+'">'+s[1]+'</button>').join('')+'</div></div>'+
  '<div class="card"><p class="lbl">Темы</p>'+SECS.map(s=>{const all=srcBase().filter(q=>q.sec===s),ok=all.filter(lastOk).length;return !all.length?'':'<label class="topic"><input type="checkbox" data-sec="'+esc(s)+'"'+(cfg.topics.has(s)?' checked':'')+'><span class="nm">'+esc(s)+' <span class="small">('+all.length+')</span></span><span class="bar" title="верно: '+ok+' из '+all.length+'"><i style="width:'+(ok/all.length*100)+'%"></i></span></label>'}).join('')+'</div>'+
  '<div class="card"><p class="lbl">Режим</p><div class="chips"><button class="chip" data-mode="train" aria-pressed="'+(cfg.mode==='train')+'">Тренировка: разбор после каждого вопроса</button><button class="chip" data-mode="exam" aria-pressed="'+(cfg.mode==='exam')+'">Экзамен: разбор в конце</button></div>'+
  '<p class="lbl" style="margin-top:14px">Порядок</p><div class="chips"><button class="chip" data-shuf="1" aria-pressed="'+cfg.shuffle+'">Перемешать вопросы</button></div></div>'+
  '<div class="row" style="margin-top:16px"><button class="btn" id="go"'+(n?'':' disabled')+'>Начать · '+n+' '+plural(n)+'</button>'+(any?'<button class="btn ghost" id="reset">Сбросить прогресс</button>':'')+'</div>'+
  (n?'':'<p class="small">С такими настройками вопросов нет. Выберите другие темы или источник.</p>');
  app.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{cfg.src=b.dataset.src;viewSetup()});
  app.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{cfg.mode=b.dataset.mode;viewSetup()});
  app.querySelectorAll('[data-shuf]').forEach(b=>b.onclick=()=>{cfg.shuffle=!cfg.shuffle;viewSetup()});
  app.querySelectorAll('[data-sec]').forEach(c=>c.onchange=()=>{c.checked?cfg.topics.add(c.dataset.sec):cfg.topics.delete(c.dataset.sec);viewSetup()});
  const go=$('#go');if(go)go.onclick=start;
  const rs=$('#reset');if(rs)rs.onclick=()=>{if(rs.dataset.sure){st.q={};save();viewSetup()}else{rs.dataset.sure=1;rs.textContent='Нажмите ещё раз, чтобы стереть'}};
}
function plural(n){const m=n%10,h=n%100;return h>10&&h<15?'вопросов':m===1?'вопрос':m>1&&m<5?'вопроса':'вопросов'}

function start(list){
  let l=Array.isArray(list)?list:pool();
  if(cfg.shuffle&&!Array.isArray(list))l=shuf(l);
  run={list:l,i:0,sel:new Set(),checked:false,answers:[],marks:new Set(),mode:cfg.mode,t0:Date.now()};
  tab='train';render();
}
const isOk=(q,sel)=>{const a=new Set(q.ans.split(''));return a.size===sel.size&&[...a].every(x=>sel.has(x))};

// пояснение под вариантом: зелёное — верный, красное — выбран зря, серое — неверный и не выбран
const exHtml=(q,i,right,on)=>q.explain?'<p class="ex'+(right?' yes':on?' no':'')+'"><b>'+(right?'Почему верно.':'Почему неверно.')+'</b> '+md(q.explain[i])+'</p>':'';
// итог: главная идея и с новой строки подсказка «Как запомнить»
const whyHtml=q=>md(q.why).replace('Как запомнить:','</p><p><b>Как запомнить:</b>').replace(/^/,'<p>')+'</p>';
function optsHtml(q,sel,checked){
  const a=new Set(q.ans.split('')),one=isSingle(q);
  return q.opts.map((t,i)=>{
    const L=LET[i],on=sel.has(L);let cls='opt',tag='';
    if(checked){if(a.has(L)&&on){cls+=' ok';tag='верно'}else if(a.has(L)){cls+=one?' ok':' miss';tag=one?'верный ответ':'пропущено'}else if(on){cls+=' bad';tag=one?'неверно':'лишнее'}}
    return '<button class="'+cls+'" role="'+(one?'radio':'checkbox')+'" aria-checked="'+on+'" data-l="'+L+'"'+(checked?' disabled':'')+'><span class="ltr">'+L+'</span><span class="tx">'+md(t)+'</span>'+(tag?'<span class="tag">'+tag+'</span>':'')+'</button>'+(checked?exHtml(q,i,a.has(L),on):'');
  }).join('');
}
function qBody(q){return '<p class="qtext">'+md(q.q)+'</p>'+(q.code?'<pre class="code"><code>'+hl(q.code)+'</code></pre>':'')}

function viewQ(){
  const q=run.list[run.i],n=run.list.length;
  const ok=run.checked&&isOk(q,run.sel),marked=run.marks.has(q.id);
  const a=new Set(q.ans.split(''));
  const miss=[...a].filter(x=>!run.sel.has(x)).length,extra=[...run.sel].filter(x=>!a.has(x)).length;
  app.innerHTML='<div class="qhead"><span>Вопрос '+(run.i+1)+' из '+n+' · '+esc(q.sec)+' · '+qName(q)+'</span><span class="qbtns"><button class="chip" id="mark" aria-pressed="'+marked+'">'+(marked?'★ Отмечено':'☆ Отметить')+'</button><button class="btn ghost" id="quit" style="padding:6px 12px">Выйти</button></span></div>'+
  '<div class="prog"><i style="width:'+(run.i/n*100)+'%"></i></div><div class="card">'+qBody(q)+'<p class="hint">'+(isSingle(q)?'Выберите один вариант':'Отметьте все верные варианты')+'. Клавиши A–'+LET[q.opts.length-1]+(isSingle(q)?' выбирают':' отмечают')+', Enter — дальше.</p><div role="'+(isSingle(q)?'radiogroup':'group')+'" aria-label="Варианты ответа">'+optsHtml(q,run.sel,run.checked)+'</div>'+
  (run.checked?'<div class="verdict '+(ok?'good':'fail')+'">'+(ok?'Верно.':'Неверно. Правильный ответ: '+q.ans.split('').join(', ')+(isSingle(q)?'':(miss?' · пропущено: '+miss:'')+(extra?' · лишних: '+extra:'')))+'<div class="why">'+whyHtml(q)+'</div></div>':'')+
  '<div class="row" style="margin-top:12px"><button class="btn" id="next"'+(run.checked||run.sel.size?'':' disabled')+'>'+(run.checked?(run.i+1<n?'Дальше':'Результат'):(run.mode==='exam'?(run.i+1<n?'Ответить и дальше':'Завершить'):'Проверить'))+'</button></div></div>';
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>toggle(b.dataset.l));
  $('#next').onclick=advance;
  $('#mark').onclick=()=>{marked?run.marks.delete(q.id):run.marks.add(q.id);viewQ()};
  $('#quit').onclick=()=>{if(confirm0())run=null,render()};
}
const confirm0=()=>true;
function toggle(L){if(run.checked)return;if(isSingle(run.list[run.i]))run.sel=new Set([L]);else run.sel.has(L)?run.sel.delete(L):run.sel.add(L);viewQ()}
function commit(){const q=run.list[run.i];const ok=isOk(q,run.sel);run.answers[run.i]={sel:[...run.sel],ok};rec(q.id,ok)}
function advance(){
  const q=run.list[run.i];
  if(run.mode==='train'&&!run.checked){if(!run.sel.size)return;commit();run.checked=true;viewQ();return}
  if(run.mode==='exam'&&!run.checked){if(!run.sel.size)return;commit()}
  if(run.i+1<run.list.length){run.i++;run.sel=new Set();run.checked=false;viewQ();window.scrollTo(0,0)}
  else{viewResult()}
}
function topicsHtml(){
  const by=new Map();
  run.list.forEach((q,i)=>{const t=by.get(q.sec)||{ok:0,all:0};t.all++;if(run.answers[i]&&run.answers[i].ok)t.ok++;by.set(q.sec,t)});
  return SECS.filter(s=>by.has(s)).map(s=>{const t=by.get(s);return '<div class="topic res"><span class="nm">'+esc(s)+'</span><span class="small">'+t.ok+' из '+t.all+'</span><span class="bar" aria-hidden="true"><i style="width:'+(t.ok/t.all*100)+'%"></i></span></div>'}).join('');
}
function viewResult(){
  const n=run.list.length,good=run.answers.filter(a=>a&&a.ok).length,p=Math.round(good/n*100);
  const mins=Math.max(1,Math.round((Date.now()-run.t0)/60000));
  const markedQs=run.list.filter(q=>run.marks.has(q.id));
  const wrongQs=run.list.filter((q,i)=>!(run.answers[i]&&run.answers[i].ok));
  app.innerHTML='<div class="card" style="text-align:center"><div class="ring" style="--p:'+p+'"><span>'+p+'%</span></div><h2>'+good+' из '+n+' верно</h2><p class="small">'+(run.list.every(isSingle)?'В каждом вопросе один верный вариант.':'Засчитывается только ответ, где отмечены все верные варианты и ни одного лишнего.')+' Время: ~'+mins+' мин.</p><div class="row" style="justify-content:center;margin-top:12px">'+(wrongQs.length?'<button class="btn" id="redo">Повторить ошибки ('+wrongQs.length+')</button>':'')+(markedQs.length?'<button class="btn" id="redomark">Пройти отмеченные ('+markedQs.length+')</button>':'')+'<button class="btn ghost" id="home">В начало</button></div></div>'+
  '<div class="card"><h2>По темам</h2>'+topicsHtml()+'</div>'+
  '<div class="card"><h2>Разбор</h2>'+run.list.map((q,i)=>{const a=run.answers[i]||{sel:[],ok:false};const sel=new Set(a.sel);return '<details class="rv"'+(a.ok?'':' open')+'><summary><span class="st '+(a.ok?'good-t':'bad-t')+'">'+(a.ok?'✓':'✗')+'</span><span>'+(run.marks.has(q.id)?'<span title="Отмечено">★</span> ':'')+esc(q.sec)+' · '+(isSingle(q)?'Тест':'Э'+q.exam)+' №'+q.n+' — '+md(q.q)+'</span></summary><div style="margin-top:10px">'+(q.code?'<pre class="code"><code>'+hl(q.code)+'</code></pre>':'')+optsHtml(q,sel,true)+'<div class="sum"><b>Ответ: '+q.ans.split('').join(', ')+'.</b>'+whyHtml(q)+'</div></div></details>'}).join('')+'</div>';
  const redo=l=>{cfg.mode='train';start(shuf(l))};
  const r=$('#redo');if(r)r.onclick=()=>redo(wrongQs);
  const rm=$('#redomark');if(rm)rm.onclick=()=>redo(markedQs);
  $('#home').onclick=()=>{run=null;render()};
  run.done=true;window.scrollTo(0,0);
}

// ---- flashcards
const fc={grp:'all',idx:0,back:false,order:null,only:false};
function fcList(){let l=CARDS.filter(c=>fc.grp==='all'||c.grp===fc.grp);if(fc.only)l=l.filter(c=>!st.cards[c.n]);if(fc.order)l=fc.order.filter(n=>l.some(c=>c.n===n)).map(n=>l.find(c=>c.n===n));return l}
function viewCards(){
  const groups=['all',...new Set(CARDS.map(c=>c.grp))];
  const l=fcList();if(fc.idx>=l.length)fc.idx=Math.max(0,l.length-1);
  const c=l[fc.idx],known=Object.values(st.cards).filter(Boolean).length;
  app.innerHTML='<div class="card"><p class="lbl">Тема</p><div class="chips">'+groups.map(g=>'<button class="chip" data-g="'+esc(g)+'" aria-pressed="'+(fc.grp===g)+'">'+(g==='all'?'Все':esc(g))+'</button>').join('')+'</div><div class="row" style="margin-top:12px"><button class="chip" id="only" aria-pressed="'+fc.only+'">Только неотмеченные</button><button class="chip" id="shufc">Перемешать</button><span class="small">Знаю: '+known+' из '+CARDS.length+'</span></div></div>'+
  (c?'<div style="margin-top:14px"><div class="qhead"><span>Карточка '+(fc.idx+1)+' из '+l.length+'</span><span>'+esc(c.grp)+'</span></div><button class="fc'+(fc.back?' back':'')+'" id="flip" aria-label="Перевернуть карточку"><span><small>'+(fc.back?'Ответ':'Вопрос · нажмите, чтобы увидеть ответ')+'</small>'+md(fc.back?c.a:c.q)+'</span></button><div class="row" style="margin-top:12px"><button class="btn ghost" id="prev">Назад</button><button class="btn ghost" id="again">Повторить</button><button class="btn" id="know">Знаю</button><button class="btn ghost" id="nx">Дальше</button></div></div>':'<p class="small" style="margin-top:14px">В этой подборке карточек нет.</p>');
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{fc.grp=b.dataset.g;fc.idx=0;fc.back=false;viewCards()});
  $('#only').onclick=()=>{fc.only=!fc.only;fc.idx=0;fc.back=false;viewCards()};
  $('#shufc').onclick=()=>{fc.order=shuf(CARDS.map(c=>c.n));fc.idx=0;fc.back=false;viewCards()};
  if(!c)return;
  const go=d=>{fc.idx=(fc.idx+d+l.length)%l.length;fc.back=false;viewCards()};
  $('#flip').onclick=()=>{fc.back=!fc.back;viewCards()};
  $('#prev').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);
  $('#know').onclick=()=>{st.cards[c.n]=true;save();fc.only?(fc.back=false,viewCards()):go(1)};
  $('#again').onclick=()=>{st.cards[c.n]=false;save();go(1)};
}

// ---- traps
function viewTraps(){
  app.innerHTML='<p class="small">Нажмите на утверждение, чтобы увидеть, верно ли оно. Сначала ответьте сами. Это типичные формулировки для MSQ.</p><div id="tl">'+TRAPS.map((t,i)=>'<button class="trap" data-i="'+i+'" aria-expanded="false"><span class="v">?</span><span><span class="st">'+md(t[0])+'</span><span class="why" hidden>'+md(t[2])+'</span></span></button>').join('')+'</div>';
  app.querySelectorAll('.trap').forEach(b=>b.onclick=()=>{const t=TRAPS[b.dataset.i],v=b.querySelector('.v'),w=b.querySelector('.why'),open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',!open);w.hidden=open;v.className='v'+(open?'':(t[1]?' t':' f'));v.textContent=open?'?':(t[1]?'Верно':'Неверно')});
}

// ---- textbook
const BOOK=(window.TEXTBOOK||{chapters:[]}).chapters;
const bk={ch:null}; // id открытой главы или null — оглавление
const BT={
  ru:{read:'Прочитано',of:'из',mark:'Отметить как прочитанное',marked:'✓ Прочитано',all:'← Оглавление',inside:'В этой главе',quiz:'Проверить себя (MSQ)',test:'Тест A–E',next:'Следующая глава →',sure:'Текущая тренировка прервётся. Нажмите ещё раз',lang:'Язык учебника',n:n=>n+' '+plural(n)},
  en:{read:'Read',of:'of',mark:'Mark as read',marked:'✓ Read',all:'← Contents',inside:'In this chapter',quiz:'Test yourself (MSQ)',test:'A–E test',next:'Next chapter →',sure:'This will end your current session. Press again',lang:'Textbook language',n:n=>n+(n===1?' question':' questions')}
};
// `код`, **жирный** и *курсив*; внутри кода разметка не действует
const rich=s=>{const c=[];return esc(s).replace(/`([^`]+)`/g,(m,x)=>'\u0001'+(c.push(x)-1)+'\u0001').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>').replace(/\u0001(\d+)\u0001/g,(m,i)=>'<code>'+c[i]+'</code>')};
const SQL=/(--[^\n]*)|('[^'\n]*')|\b(\d+(?:\.\d+)?)\b|\b(SELECT|FROM|WHERE|ORDER|BY|ASC|DESC|COUNT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|LIMIT|AND|OR)\b/g;
const hlSql=c=>esc(c).replace(SQL,(m,cm,s,nu)=>'<span class="'+(cm?'c':s?'s':nu?'n':'k')+'">'+m+'</span>');
function blockHtml(b,i){
  const x=b[st.book.lang],at=' data-b="'+i+'"';
  if(b.t==='h')return '<h3'+at+' tabindex="-1">'+rich(x)+'</h3>';
  if(b.t==='code')return '<pre class="code"'+at+'><code>'+(b.lang==='sql'?hlSql:hl)(st.book.lang==='en'&&b.en||b.x)+'</code></pre>';
  if(b.t==='table')return '<div class="tbl"'+at+'><table><thead><tr>'+x[0].map(c=>'<th scope="col">'+rich(c)+'</th>').join('')+'</tr></thead><tbody>'+x.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+rich(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  if(b.t==='p')return '<p'+at+'>'+rich(x)+'</p>';
  return '<'+b.t+at+'>'+x.map(li=>'<li>'+rich(li)+'</li>').join('')+'</'+b.t+'>';
}
function openChapter(id){bk.ch=id;setHash(id?'book/'+id:'book');viewBook();window.scrollTo(0,0)}
function setLang(l){
  // после смены языка остаёмся на том же блоке
  const top=[...app.querySelectorAll('[data-b]')].find(e=>e.getBoundingClientRect().bottom>0),y=top&&top.getBoundingClientRect().top;
  st.book.lang=l;save();viewBook();
  if(top&&window.scrollY>0)window.scrollBy(0,app.querySelector('[data-b="'+top.dataset.b+'"]').getBoundingClientRect().top-y);
  app.querySelector('[data-lang="'+l+'"]').focus({preventScroll:true});
}
function viewBook(){
  const L=st.book.lang,t=BT[L],c=BOOK.find(c=>c.id===bk.ch),isRead=c=>!!st.book.read[c.id],done=BOOK.filter(isRead).length;
  const lang='<div class="chips" role="group" aria-label="'+t.lang+'">'+['ru','en'].map(l=>'<button class="chip" data-lang="'+l+'" aria-pressed="'+(l===L)+'">'+l.toUpperCase()+'</button>').join('')+'</div>';
  if(!c){
    app.innerHTML='<div lang="'+L+'"><div class="qhead"><span>'+t.read+' '+done+' '+t.of+' '+BOOK.length+'</span>'+lang+'</div><div class="prog"><i style="width:'+(BOOK.length?done/BOOK.length*100:0)+'%"></i></div>'+
    BOOK.map(c=>'<button class="chap" data-ch="'+c.id+'"><span>'+esc(c[L])+'</span>'+(isRead(c)?'<span class="good-t">'+t.marked+'</span>':'')+'</button>').join('')+'</div>';
  }else{
    const own=l=>l.filter(q=>c.qs.includes(q.id)),sets={quiz:own(MSQ),test:own(SINGLES)},next=BOOK[BOOK.indexOf(c)+1],read=isRead(c);
    app.innerHTML='<div lang="'+L+'"><div class="qhead"><button class="btn ghost" id="toc" style="padding:6px 12px">'+t.all+'</button>'+lang+'</div>'+
    '<article class="card book"><h2>'+esc(c[L])+'</h2><details class="inside"><summary>'+t.inside+'</summary>'+c.blocks.map((b,i)=>b.t==='h'?'<button data-go="'+i+'">'+rich(b[L])+'</button>':'').join('')+'</details>'+c.blocks.map(blockHtml).join('')+'</article>'+
    '<div class="row" style="margin-top:14px">'+Object.keys(sets).map(k=>sets[k].length?'<button class="btn" data-set="'+k+'">'+t[k]+' · '+t.n(sets[k].length)+'</button>':'').join('')+'<button class="chip" id="read" aria-pressed="'+read+'">'+(read?t.marked:t.mark)+'</button>'+(next?'<button class="btn ghost" id="nextch">'+t.next+'</button>':'')+'</div>'+
    '<p class="small">'+t.read+' '+done+' '+t.of+' '+BOOK.length+'</p></div>';
    $('#toc').onclick=()=>openChapter(null);
    $('#read').onclick=()=>{read?delete st.book.read[c.id]:st.book.read[c.id]=true;save();viewBook();$('#read').focus({preventScroll:true})};
    if(next)$('#nextch').onclick=()=>openChapter(next.id);
    app.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const e=app.querySelector('[data-b="'+b.dataset.go+'"]');e.scrollIntoView();e.focus({preventScroll:true})});
    app.querySelectorAll('[data-set]').forEach(z=>z.onclick=()=>{
      if(run&&!run.done&&!z.dataset.sure){z.dataset.sure=1;z.textContent=t.sure;return}
      cfg.mode='train';setHash('train');start(shuf(sets[z.dataset.set]));window.scrollTo(0,0);
    });
  }
  app.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  app.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>openChapter(b.dataset.ch));
}

function render(){
  app.setAttribute('aria-live',tab==='book'?'off':'polite');
  document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  if(tab==='cards')return viewCards();
  if(tab==='traps')return viewTraps();
  if(tab==='book')return viewBook();
  if(run&&!run.done)return viewQ();
  if(run&&run.done)return viewResult();
  viewSetup();
}
document.addEventListener('keydown',e=>{
  if(tab!=='train'||!run||run.done||e.target.closest('input')||e.ctrlKey||e.metaKey||e.altKey)return;
  const q=run.list[run.i],k=e.key.toUpperCase();
  if(k.length===1&&LET.indexOf(k)>-1&&LET.indexOf(k)<q.opts.length){toggle(k);e.preventDefault()}
  else if(e.key==='Enter'&&!e.target.closest('button')){advance();e.preventDefault()}
});
const h=(location.hash||'').slice(1);
if(h==='cards'||h==='traps')tab=h;
else if(h.split('/')[0]==='book'){tab='book';const c=BOOK.find(c=>c.id===h.split('/')[1]);bk.ch=c?c.id:null}
render();
})();
