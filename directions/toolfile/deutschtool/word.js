(() => {
  const S=Study, {$,esc,name,key,label}=S;
  const params=new URLSearchParams(location.search);
  const modes={daily:'今日学习',gender:'冠词专项',errors:'错题重练',browse:'三语浏览'};
  const mode=Object.hasOwn(modes,params.get('mode'))?params.get('mode'):'daily';
  const daily=mode==='daily', view=$('#view');
  const back=mode==='errors'?'errors':'today';
  $('#mode-name').textContent=modes[mode];
  $('#return').href='deutsch.html#'+back;
  let practice=null, position=0, started, day, item, result, hint=false, flipped=false;
  let browseIndex=0, hiddenLanguage='2', browseGroup=params.get('group')||'';
  const sessionLog=[];
  function browse() {
    const groups=[...new Set(S.data.terms.map(t=>t.group))];
    if (!groups.includes(browseGroup)) browseGroup='';
    const words=S.data.terms.filter(t=>!browseGroup||t.group===browseGroup);
    const term=words[browseIndex];
    const languages=['中文','English','Deutsch'];
    const values=[term.zh,term.en||'—',name(term)];
    view.innerHTML=`<h1>三语浏览</h1><div class="browse-options">
      <select aria-label="选择分组" id="browse-group"><option value="">全部分组</option>${groups.map(g=>`<option ${g===browseGroup?'selected':''}>${esc(g)}</option>`).join('')}</select>
      <label>遮住 <select id="language-select">
      <option value="all">全部显示</option>${languages.map((lang,i)=>`<option value="${i}">${lang}</option>`).join('')}</select></label>
      <span id="progress">${browseIndex+1} / ${words.length}</span></div>
      <div class="words">${values.map((v,i)=>`<div>${languages[i]}<strong lang="${['zh','en','de'][i]}">${!flipped&&hiddenLanguage===String(i)?'•••':esc(v)}</strong></div>`).join('')}</div>
      <div class="buttons"><button id="prev" class="secondary">上一个</button>
      <button id="check" class="secondary" ${hiddenLanguage==='all'?'hidden':''}>${flipped?'遮住答案':'显示答案'}</button>
      <button id="next" class="primary">下一个</button></div>
      <p class="subtle">浏览词条不会计入学习记录。</p>`;
    $('#language-select').value=hiddenLanguage;
    $('#language-select').onchange=e=>{hiddenLanguage=e.target.value;flipped=false;browse();};
    $('#browse-group').onchange=e=>{browseGroup=e.target.value;browseIndex=0;flipped=false;browse();};
    $('#check').onclick=()=>{flipped=!flipped;browse();};
    const move=n=>{browseIndex=(browseIndex+n+words.length)%words.length;flipped=false;browse();};
    $('#prev').onclick=()=>move(-1);
    $('#next').onclick=()=>move(1);
  }
  function exercises(p) {
    const items=mode==='errors'?p.errors.map(({id,kind})=>({id,kind})):
      S.data.terms.filter(t=>t.active&&t.article).map(t=>({id:t.id,kind:'gender'}));
    for(let i=items.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items.map(q=>({...q,mode:'practice'}));
  }
  function load() {
    if (mode==='browse') return browse();
    const p=S.plan();
    if (day && day!==p.day) {location.reload();return;}
    day=p.day;
    if (!daily && !practice) practice=exercises(p);
    item=daily?p.queue[0]:practice[position];
    result=null;
    started=Date.now();
    const pending=daily&&S.data.pending;
    const same=item && pending?.day===day && key(pending)===key(item) && pending.mode===item.mode;
    hint=!!(same&&pending.hint);
    flipped=!!(same&&pending.flipped);
    if (!item) return finish(p);
    draw();
  }
  function finish(p) {
    const events=daily?p.done:sessionLog;
    const first=events.filter(e=>e.mode!=='retry');
    const right=first.filter(e=>e.ok&&!e.hint).length;
    const hints=first.filter(e=>e.hint).length;
    const missed=first.filter(e=>!e.ok||e.hint);
    const empty=mode==='gender'?'暂无可练习的单数名词':mode==='errors'?'暂无待巩固的错题':'今日暂无任务';
    view.innerHTML=`<div class="finished"><h1>${events.length?(daily?'今日学习完成':'本轮练习完成'):empty}</h1>
      ${events.length?`<div class="numbers"><div><strong>${right} / ${first.length}</strong>独立答对</div><div><strong>${hints}</strong>用过提示</div><div><strong>${missed.length}</strong>需要巩固</div></div>
      <p>词义待巩固 ${missed.filter(e=>e.kind==='meaning').length} 题　·　冠词待巩固 ${missed.filter(e=>e.kind==='gender').length} 题</p>
      <p class="subtle">${daily?'按首次作答统计，重试不改变首次结果。':'加练不会改变每日复习日期。'}</p>`:''}
      <div class="buttons"><a class="primary" href="deutsch.html">返回学习首页</a>
        ${p.errors.length?'<a class="secondary" href="deutschword.html?mode=errors">错题重练</a>':'<a class="secondary" href="deutsch.html#library">查看词库</a>'}</div></div>`;
  }
  function answer(t) {
    const note=S.builtin.has(t.id)?`<a class="text-link" href="../../notefile/note3_1.html#term-${t.id}">查看笔记 →</a>`:'';
    return `<div class="answer">
      <strong>${esc(t.zh)}</strong><p>${esc(t.en)}${t.plural?'　·　复数 '+esc(t.plural):''}</p>
      <p lang="de">${esc(t.example)}</p>
      <div class="between fine"><span>${esc(t.source)}</span>${note}</div>
    </div>`;
  }
  function draw() {
    const p=S.plan(), t=p.terms.get(item.id);
    const gender=item.kind==='gender';
    const total=daily?p.done.length+p.queue.length:practice.length;
    const count=daily?p.done.length:position;
    const number=count+(result?0:1);
    const tag=item.mode==='retry'?'重试':daily?(item.isNew?'新词':'复习'):'加练';
    const show=flipped||result;
    let buttons='';
    if (result) {
      const event=result;
      const correct=event.ok&&!event.hint;
      const title=event.hint?'已用提示，需再巩固':correct?'回答正确':gender?
        `你选了 ${event.choice}，正确冠词是 ${t.article}`:'已记入错题本';
      const schedule=daily?`下次复习 ${p.cards.get(key(item)).due}`:'加练不改变复习日期';
      buttons=`<p class="${correct?'good':'bad'}" role="status">${title}</p>
        <p class="fine">${schedule}</p><div class="buttons">
        <button id="undo" class="secondary">撤销作答</button>
        <button id="advance" class="primary">${count===total?'查看结果':'下一题 →'}</button></div>`;
    } else if (gender) {
      buttons=`<div class="buttons choices">${S.articles.map(a=>`<button class="secondary" data-choice="${a}" lang="de">${a}</button>`).join('')}</div>`;
    } else if (!flipped) {
      buttons=`${hint?`<p class="hint" lang="en">${esc(t.en)}</p>`:''}
        <div class="buttons">${t.en&&!hint?'<button class="secondary" id="hint">英文提示</button>':''}
        <button class="primary" id="reveal">显示答案</button></div>
        ${t.en?'<p class="fine">使用提示后会安排复习，不计为独立答对。</p>':''}`;
    } else {
      buttons=`<div class="buttons"><button id="again" class="secondary">没记住</button>
        <button id="good" class="primary">${hint?'看提示后记起':'记得'}</button></div>`;
    }
    const canSkip=!show&&!hint&&(daily?p.queue.length>1:position+1<total);
    view.innerHTML=`<div class="between fine"><span>${tag} · ${label(item.kind)}　/　${esc(t.group)}</span><span>${number} / ${total}</span></div>
      <progress max="${total}" value="${count}" aria-label="本轮进度"></progress>
      <div class="question">
        <p class="subtle">${gender?'选择单数主格的定冠词':'先回想这个词的中文含义'}</p>
        <h1 lang="de">${esc(gender&&!show?'___ '+t.de:name(t))}</h1>
        ${show?answer(t):''}
        ${buttons}
      </div>
      <div class="between fine"><span>${daily?'进度自动保存在本机':'自主练习'}</span>
        ${canSkip?'<button class="text-link" id="skip">稍后再答 →</button>':''}</div>`;
  }
  async function remember(useHint,turn) {
    if (daily&&!await S.save(d=>{
      d.pending={id:item.id,kind:item.kind,mode:item.mode,day,hint:useHint,flipped:turn};
    })) return;
    hint=useHint;flipped=turn;
    draw();
  }
  async function grade(ok,choice='') {
    const event={eventId:S.uid(),id:item.id,kind:item.kind,day,mode:item.mode,ok,hint,choice,
      at:Date.now(),ms:Math.max(0,Date.now()-started),undo:false};
    if (!await S.save(d=>{
      if (daily) {
        const head=S.plan(d).queue[0];
        if (!head||key(head)!==key(item)||head.mode!==item.mode) throw Error('本题已变化，请刷新。');
        d.pending=null;
        d.deferred=d.deferred.filter(id=>id!==item.id);
      }
      d.log.push(event);
    })) return;
    if (!daily) {sessionLog.push(event);position++;}
    result=event;
    draw();
  }
  async function undo() {
    if (!await S.save(d=>{
      const target=d.log.find(e=>e.eventId===result.eventId);
      target.undo=true;
      if (daily) d.pending={id:item.id,kind:item.kind,day,mode:item.mode,hint,flipped};
    })) return;
    if (!daily) {sessionLog.pop();position--;}
    result=null;
    draw();
  }
  view.addEventListener('click',async e=>{
    const b=e.target.closest('button');
    if (!b||mode==='browse'||!item||S.busy||!S.usable(day)||e.detail>1) return;
    if (result) {
      if (b.id==='advance') {load(); window.scrollTo(0,0);}
      if (b.id==='undo') await undo();
      return;
    }
    if (b.id==='skip') {
      if (daily) {
        if (!await S.save(d=>{
          if (d.deferDay!==day) d.deferred=[];
          d.deferDay=day;
          d.deferred=d.deferred.filter(id=>id!==item.id).concat(item.id);
          d.pending=null;
        })) return;
      } else practice.push(...practice.splice(position,1));
      load();
    }
    if (b.id==='hint') await remember(true,false);
    if (b.id==='reveal') await remember(hint,true);
    if (b.id==='again'||b.id==='good') await grade(b.id==='good');
    if (b.dataset.choice) await grade(b.dataset.choice===S.plan().terms.get(item.id).article,b.dataset.choice);
  });
  document.addEventListener('keydown',e=>{
    if (e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]')||e.target.closest('input,select,button,a')||mode==='browse') return;
    const button=e.code==='Space'?$('#reveal, #advance'):view.querySelectorAll('.buttons button')[Number(e.key)-1];
    if (button) {e.preventDefault();button.click();}
  });
  S.init(load);
})();
