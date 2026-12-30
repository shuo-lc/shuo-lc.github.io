(() => {
  const S=Study, {$,esc}=S, view=$('#view');
  function draw() {
    const words=GermanVocabulary.map(seed=>S.data.terms.find(t=>t.id===seed.id));
    view.innerHTML=[...new Set(words.map(t=>t.group))].map(group=>
      `<h3>${esc(group)}</h3>`+words.filter(t=>t.group===group).map(t=>`
        <div class="note-term" id="term-${t.id}">
          <span lang="de">${esc(S.name(t))}</span>
          <span>${esc(t.zh)}</span>
          <button class="text-link" data-id="${t.id}" ${t.active?'disabled':''}>${t.active?'已加入':'加入复习'}</button>
        </div>`).join('')).join('');
  }
  view.onclick=async e=>{
    const button=e.target.closest('button');
    if (!button||S.busy) return;
    if (await S.save(d=>S.toggleTerm(d,button.dataset.id))) {
      button.disabled=true;
      button.textContent='已加入';
    }
  };
  S.init(()=>{
    draw();
    if (location.hash.startsWith('#term-')) document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
  });
})();
