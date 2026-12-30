(() => {
  const S=Study, {$,esc}=S, view=$('#view');
  function draw() {
    const words=GermanVocabulary.map(seed=>S.data.terms.find(t=>t.id===seed.id));
    view.innerHTML=[...new Set(words.map(t=>t.group))].map(group=>
      `<h3>${esc(group)}</h3>`+words.filter(t=>t.group===group).map(t=>`
        <div class="note-term" id="term-${t.id}">
          <span lang="de">${esc(S.name(t))}</span>
          <span>${esc(t.zh)}</span>
        </div>`).join('')).join('');
  }
  function showLinkedTerm() {
    view.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (!location.hash.startsWith('#term-')) return;
    const term=document.getElementById(location.hash.slice(1));
    term?.setAttribute('aria-current','location');
    term?.scrollIntoView({block:'center'});
  }
  window.addEventListener('hashchange',showLinkedTerm);
  S.init(()=>{
    draw();
    showLinkedTerm();
  });
})();
