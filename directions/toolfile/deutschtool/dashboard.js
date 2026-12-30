(() => {
  const S=Study, {$,esc,name,label,plan,key,shift,message,normalize}=S;
  const view=$('#view'), editor=$('#editor'), form=$('#term-form');
  let group='', filter='', searchText='', pendingImport=null;
  const rate=list=>list.length ? Math.round(100*list.filter(e=>e.ok&&!e.hint).length/list.length)+'%' : '—';
  const opts=(values,current)=>values.map(v=>`<option ${v===current?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('');
  const groups=()=>[...new Set(S.data.terms.map(t=>t.group))];
  const link=(mode,text,style='text-link')=>`<a class="${style}" href="deutschword.html?mode=${mode}">${text}</a>`;
  function todayPanel(p) {
    const {queue,done,errors,day}=p;
    const n=queue.filter(q=>q.isNew).length;
    const r=queue.filter(q=>q.mode==='retry').length;
    const due=queue.length-n-r, completed=done.length, total=completed+queue.length;
    const progress=total ? completed*100/total:0;
    const active=S.data.terms.filter(t=>t.active);
    const next=queue[0] && p.terms.get(queue[0].id);
    const tomorrow=plan(S.data,shift(day,1)).queue.filter(q=>!q.isNew).length;
    const date=new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'}).replace('星期',' 星期');
    return `<section class="dayblock">
      <div class="between"><span class="date">${date}</span>
        <label>每日新词上限 <select id="limit" aria-label="每日新词上限">${opts(Array.from({length:31},(_,i)=>i),S.data.limit)}</select></label>
      </div>
      <div class="dailygrid">
        <div>
          <h2>${queue.length ? `还有 <b>${queue.length}</b> 题` : completed?'今日任务已完成':'暂无到期任务'}</h2>
          <p>${queue.length?`到期复习 ${due} 题　·　新词 ${n} 个${r?'　·　重试 '+r+' 题':''}`:
          completed?`明天预计复习 ${tomorrow} 题，可在下方继续加练。`:
          '可以调整新词上限，或在词库中加入新的词条。'}</p>
        </div>
        ${queue.length?link('daily',`${completed||S.data.pending?.day===day?'继续学习':'开始学习'}　→`,'primary'):'<a class="primary" href="#library">查看词库</a>'}
      </div>
      <progress value="${progress}" max="100" aria-label="今日进度"></progress>
      <div class="between fine"><span>已完成 ${completed} / ${total} 题</span>
        <span>${next?'下一题 · '+esc(next.group)+' / '+label(queue[0].kind):'已学 '+p.learned.size+' 个词'}</span></div>
    </section>
    <h2 class="block-title">自主练习</h2>
    <div class="drills">
      ${link('gender','<strong>冠词专项</strong><span>选择 der、die 或 das</span>','drill')}
      ${link('errors',`<strong>错题重练</strong><span>${errors.length?errors.length+' 题待巩固':'暂时没有错题'}</span>`,'drill')}
      ${link('browse','<strong>三语浏览</strong><span>遮住中文、英文或德语</span>','drill')}
    </div>
    <p class="subtle">自主练习不改变每日复习日期。学习记录保存在当前浏览器，换设备前请<a class="text-link" href="#backup">导出备份</a>。</p>
    <div class="between block-title"><h2>我的词组</h2><a class="text-link" href="#library">${active.length} / ${S.data.terms.length} 个词已加入 →</a></div>
    ${groups().map(g=>{
      const list=S.data.terms.filter(t=>t.group===g);
      const count=list.filter(t=>p.learned.has(t.id)).length;
      return `<button class="group-row" data-action="group" data-group="${esc(g)}"><span>${esc(g)}</span><span>已学 ${count} / ${list.length}　→</span></button>`;
    }).join('')}`;
  }

  function library() {
    return `<div class="toolbar">
      <input type="search" id="term-search" aria-label="词库搜索" placeholder="搜索德语、中文、英文" value="${esc(searchText)}">
      <select id="group" aria-label="词组"><option value="">所有分组</option>${opts(groups(),group)}</select>
      <select id="filter" aria-label="状态"><option value="">全部状态</option>${opts(['计划内','未加入','已收藏','自建词','已学'],filter)}</select>
      <button class="primary" data-action="add">添加词条</button>
    </div>
    <div id="wordlist"></div>`;
  }
  function listWords() {
    const p=plan();
    const results=S.data.terms.filter(t=>(!group||t.group===group) &&
      (!filter||({'计划内':t.active,'未加入':!t.active,'已收藏':t.favorite,'自建词':!S.builtin.has(t.id),'已学':p.learned.has(t.id)})[filter]) &&
      [name(t),t.en,t.zh,t.plural].join(' ').toLowerCase().includes(normalize(searchText).toLowerCase()));
    $('#wordlist').innerHTML=`<div class="between fine"><span role="status">找到 ${results.length} 个词</span>
      <div class="inline-links">${group?`<button class="text-link" data-action="batch">${S.data.terms.some(t=>t.group===group&&!t.active)?'整组加入':'整组暂停'}</button>`:''}
      ${link('browse'+(group?'&amp;group='+encodeURIComponent(group):''),'三语浏览 →')}</div></div>`+
      results.map(t=>{
        const scores=['meaning',...(t.article?['gender']:[])].map(k=>{
          const c=p.cards.get(t.id+'/'+k);
          const inQueue=p.queue.some(q=>q.id===t.id && q.kind===k);
          return label(k)+' · '+(!c?'未学习':c.due>p.day?c.due:inQueue?'今天':'待安排');
        });
        return `<div class="word-row" data-id="${t.id}">
          <details>
            <summary><strong lang="de">${esc(name(t))}</strong>　${esc(t.zh)}</summary>
            <p>${esc(t.group)}${t.en?'　·　'+esc(t.en):''}${t.plural?'　·　复数 '+esc(t.plural):''}</p>
            <p lang="de">${esc(t.example)}</p>
            <p>${t.active?'下次复习　'+scores.join('　'):'未加入学习计划'}</p>
            <p>${esc(t.source)} ${S.builtin.has(t.id)?`<a class="text-link" href="../../notefile/note3_1.html#term-${t.id}">查看笔记</a>`:''}</p>
          </details>
          <div class="row-controls">
            <button data-action="favorite" aria-pressed="${t.favorite}">${t.favorite?'已收藏':'收藏'}</button>
            <button data-action="edit">编辑</button>
            <button data-action="toggle">${t.active?'暂停':'加入计划'}</button>
          </div>
        </div>`;
      }).join('')+(results.length?'':'<p class="empty">没有符合条件的词条。请更换分组或搜索内容。</p>');
  }
  function edit(t) {
    $('#edit-title').textContent=t?'编辑词条':'添加词条';
    $('#edit-error').textContent='';
    $('#groups').innerHTML=opts(groups());
    for (const f of S.fields) form.elements.namedItem(f).value=t?.[f]||'';
    if (!t) form.elements.group.value=group||'自建词组';
    editor.showModal();
  }
  function tidy(t) {
    const match=t.de.match(/^(der|die|das) (\S+)$/i);
    if (match) {
      if (t.article && t.article!==match[1].toLowerCase()) throw Error('输入的冠词与所选冠词不一致。');
      t.article=match[1].toLowerCase();
      t.de=match[2];
    }
    if (t.article && /\s/.test(t.de)) throw Error('冠词题只适用于单个名词。请清空冠词或更改词头。');
    S.validateTerm(t);
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if (S.busy) return;
    const t=Object.fromEntries([...new FormData(form)].map(([f,v])=>[f,normalize(v)]));
    const old=S.data.terms.find(w=>w.id===t.id);
    t.id=t.id||S.uid();
    t.active=old?.active??true;
    t.favorite=old?.favorite??false;
    t.source=t.source||'个人词库';
    try {
      tidy(t);
      if (S.data.terms.some(w=>w.id!==t.id&&S.identity(w)===S.identity(t))) throw Error('此词和释义已存在。');
    } catch (err) { $('#edit-error').textContent=err.message; return; }
    const ok=await S.save(d=>{
      if (old) d.terms[d.terms.findIndex(w=>w.id===t.id)]=t;
      else d.terms.unshift(t);
      if (d.pending?.id===t.id) d.pending=null;
    });
    if (!ok) { $('#edit-error').textContent=$('#notice').textContent; return; }
    editor.close();
    if (!old || !groups().includes(group)) { group=''; filter=''; searchText=''; }
    render();
    message(old?'词条已更新。':'已加入学习计划。当天新词名额用完后，将在下次安排。');
  };

  function errorsPanel(p) {
    return `<div class="between block-title"><h2>待巩固 ${p.errors.length} 题</h2>${p.errors.length?link('errors','开始重练 →','primary'):''}</div>
      <p class="subtle">答错或使用提示的题会在这里出现。下次独立答对后移出，当日自动重试不计入。</p>
      ${p.errors.map(e=>`<div class="record"><strong lang="de">${esc(name(p.terms.get(e.id)))}</strong>
        <span>${e.hint?'使用提示':e.kind==='gender'?'冠词误选 '+esc(e.choice):'未记住词义'}</span><time>${e.day}</time></div>`).join('')}
      ${p.errors.length?'':`<p class="empty">暂无错题。${link('gender','练习名词冠词 →')}</p>`}`;
  }
  function history(p) {
    const events=S.data.log.filter(e=>!e.undo);
    const regular=events.filter(e=>e.mode==='daily');
    const seen=new Set();
    const cross=regular.filter(e=>{
      const k=key(e), old=seen.has(k);
      seen.add(k);
      return old;
    });
    const dates=[...new Set(events.map(e=>e.day))].sort().reverse();
    return `<h2 class="block-title">学习记录</h2>
      <div class="numbers"><div><strong>${dates.length}</strong>学习天数</div><div><strong>${p.learned.size}</strong>已学词数</div>
      <div><strong>${rate(cross)}</strong>跨天首答率</div></div>
      <p class="subtle">跨天首答率只统计学过的题在另一天首次无提示答对的比例。新题、重试、专项练习和撤销记录不参与计算。</p>
      ${['meaning','gender'].map(k=>{
        const rows=cross.filter(e=>e.kind===k);
        return `<div class="between statline"><span>${label(k)}复习　${rows.length} 题</span><strong>${rate(rows)}</strong></div>`;
      }).join('')}
      <h2 class="block-title">按日查看</h2>
      ${dates.map(day=>{
        const list=events.filter(e=>e.day===day);
        const first=list.filter(e=>e.mode==='daily');
        return `<div class="record"><time>${day}</time><span>首答 ${first.length} 题 · 独立答对 ${first.filter(e=>e.ok&&!e.hint).length} 题</span>
          <span>提示 ${list.filter(e=>e.hint).length} 次 · 加练 ${list.filter(e=>e.mode==='practice').length} 题</span></div>`;
      }).join('')||'<p class="empty">首次作答后会在这里显示学习记录。</p>'}`;
  }
  function backup() {
    return `<section class="backup"><h2>完整备份</h2>
      <p>当前浏览器中有 ${S.data.terms.length} 个词条，${S.data.log.filter(e=>!e.undo).length} 条作答记录。换设备或清理浏览器前，先下载 JSON 文件。</p>
      <button class="primary" data-action="json">导出 JSON 备份</button>
      <h2>交换词表</h2>
      <p>TSV 只包含词条，不含进度或收藏。可先导出作模板，用 UTF-8 保存。保留表头，新增行的 id 可留空。相同 ID 可更新文本，遇到重复义项会跳过。</p>
      <button class="secondary" data-action="tsv">导出 TSV 词表</button>
      <h2>从文件导入</h2>
      <p>选择 .json 或 .tsv 查看变更。JSON 恢复会替换当前词库和进度，建议先备份。</p>
      <input id="upload" type="file" accept=".json,.tsv" aria-label="选择备份或词表">
      <div id="preview" role="status"></div></section>`;
  }
  const tsvCell=value=>/^[=+@'\-]/.test(value)?"'"+value:value;
  function download(kind) {
    const json=kind==='json';
    const content=json?JSON.stringify(S.data):'\uFEFF'+[S.fields.join('\t'),...S.data.terms.map(t=>S.fields.map(f=>tsvCell(t[f])).join('\t'))].join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type:json?'application/json':'text/tab-separated-values;charset=utf-8'}));
    a.download='deutsch-'+S.today()+'.'+kind;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  function parseTSV(text) {
    const lines=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/);
    const header=lines.shift().split('\t');
    if (!['de','zh'].every(f=>header.includes(f)) || header.some(f=>!S.fields.includes(f)) ||
        new Set(header).size!==header.length || !lines.length) throw Error('请使用导出词表的表头，至少提供 de 和 zh 两列。');
    const next=structuredClone(S.data);
    let added=0,updated=0,skipped=0;
    const ids=new Set();
    for (const [i,line] of lines.entries()) {
      if (!line.trim()) continue;
      const cells=line.split('\t');
      if (cells.length>header.length) throw Error('第 '+(i+2)+' 行列数过多。');
      const raw=Object.fromEntries(header.map((h,j)=>[h,normalize(cells[j]||'').replace(/^'(?=[=+@'\-])/,'')]));
      const old=next.terms.find(t=>t.id===raw.id);
      const t={en:'',article:'',plural:'',example:'',active:true,favorite:false,...old,...raw};
      t.id=t.id||S.uid();
      t.group=t.group||'导入词表';
      t.source=t.source||'本地导入';
      try { tidy(t); } catch(err) { throw Error('第 '+(i+2)+' 行 '+err.message); }
      if (ids.has(t.id)) throw Error('文件有重复 ID，已停止导入。');
      ids.add(t.id);
      if (next.terms.some(w=>w.id!==t.id&&S.identity(w)===S.identity(t))) { skipped++; continue; }
      if (old) {
        if (S.fields.every(f=>old[f]===t[f])) { skipped++; continue; }
        Object.assign(old,t); updated++;
        if (next.pending?.id===t.id) next.pending=null;
      } else { next.terms.push(t); added++; }
    }
    return {data:S.validate(next),summary:`新增 ${added} 条，更新 ${updated} 条，跳过 ${skipped} 条。更新仅修改词条内容，保留原进度。`};
  }
  async function preview(file) {
    pendingImport=null;
    const target=$('#preview');
    target.textContent='';
    if (!file) return;
    try {
      const text=await file.text();
      if ($('#upload')?.files[0]!==file) return;
      let result;
      if (/\.json$/i.test(file.name)) {
        const data=S.validate(JSON.parse(text.replace(/^\uFEFF/,'')));
        result={data,summary:`将用文件内的 ${data.terms.length} 个词、${data.log.filter(e=>!e.undo).length} 条记录整体替换当前数据。无法撤销。`};
      } else if (/\.tsv$/i.test(file.name)) result=parseTSV(text);
      else throw Error('仅支持 JSON 或 TSV 文件。');
      pendingImport=result.data;
      target.innerHTML=`<p>${esc(result.summary)}</p><button class="primary" data-action="import">确认${/\.json$/i.test(file.name)?'替换':'导入'}</button>　<button data-action="dismiss">取消</button>`;
    } catch (err) { target.textContent=err instanceof SyntaxError?'JSON 文件损坏，原数据未更改。':err.message; }
  }
  function render() {
    const panels={today:todayPanel,library,errors:errorsPanel,history,backup};
    const tab=Object.hasOwn(panels,location.hash.slice(1))?location.hash.slice(1):'today';
    document.querySelectorAll('.tabs a').forEach(a=>{
      if (a.hash==='#'+tab) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    pendingImport=null;
    view.innerHTML=panels[tab](plan());
    if (tab==='library') listWords();
  }
  view.oninput=e=>{ if (e.target.id==='term-search') {searchText=e.target.value;listWords();} };
  view.onchange=async e=>{
    const {id,value}=e.target;
    if (id==='limit') {
      await S.save(d=>{d.limit=Number(value);});
      render();
    }
    if (id==='filter') {filter=value;listWords();}
    if (id==='group') {group=value;listWords();}
    if (id==='upload') preview(e.target.files[0]);
  };
  $('.german').addEventListener('click',async event=>{
    const b=event.target.closest('[data-action]');
    if (!b||S.busy) return;
    const a=b.dataset.action;
    const id=b.closest('[data-id]')?.dataset.id;
    const t=S.data.terms.find(term=>term.id===id);
    if (a==='group') {group=b.dataset.group;filter='';searchText='';location.hash='library';}
    if (a==='add'||a==='edit') edit(t);
    if (a==='cancel') editor.close();
    if (a==='json'||a==='tsv') download(a);
    if (a==='dismiss') render();
    if (a==='import'&&pendingImport && await S.save(next=>Object.assign(next,pendingImport))) {
      group=filter=searchText='';
      render();
      message('数据已保存。');
    }
    if (a==='batch'||a==='toggle'||a==='favorite') {
      const ok=await S.save(d=>{
        if (a==='toggle') S.toggleTerm(d,id);
        if (a==='favorite') d.terms.find(w=>w.id===id).favorite=!t.favorite;
        if (a==='batch') {
          const words=d.terms.filter(w=>w.group===group);
          const active=words.some(w=>!w.active);
          for (const w of words) w.active=active;
          if (!active && words.some(w=>w.id===d.pending?.id)) d.pending=null;
        }
      });
      if (ok) listWords();
    }
  });
  window.addEventListener('hashchange',()=>{
    if (!S.data) return;
    if (S.writable) message();
    render();
    if (window.scrollY>$('.section-top').offsetTop) $('.section-top').scrollIntoView();
  });
  S.init(render);
})();
