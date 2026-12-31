(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  function changeTheme(dark) {
    root.classList.toggle('dark', dark);
    theme.title = dark ? '切换到浅色模式' : '切换到深色模式';
    theme.setAttribute('aria-label', theme.title);
  }
  try { changeTheme(localStorage.getItem('theme') === 'dark'); } catch { changeTheme(false); }
  theme.addEventListener('click', () => {
    const dark = !root.classList.contains('dark');
    changeTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
  });

  const params = new URLSearchParams(location.search);
  // Keep old search and archive bookmarks working.
  if (document.body.classList.contains('home') &&
      (location.hash === '#posts' || params.has('q') || params.has('category'))) {
    location.replace('directions/note.html' + location.search);
    return;
  }

  // Carry the list position for one navigation in this tab only. Article URLs
  // stay shareable and a direct visit always has a plain link back to Notes.
  const key = 'mixiaoshi:notes';
  function remember(url, query, y) {
    try {
      sessionStorage.setItem(key, JSON.stringify({path: new URL(url).pathname, query, y}));
    } catch {}
  }
  function consume() {
    try {
      const raw = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
      const saved = JSON.parse(raw);
      if (saved?.path === location.pathname) return saved;
    } catch {}
  }
  function plainClick(e) {
    return !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
  }

  const back = document.querySelector('article .back');
  if (back) {
    const fromList = consume();
    if (fromList) {
      try { history.replaceState({...history.state, fromList}, ''); } catch {}
    }
    const state = fromList || history.state?.fromList;
    if (state) {
      const url = new URL(back.href);
      if (state.query) url.searchParams.set('q', state.query);
      back.href = url.href;
      back.addEventListener('click', e => {
        if (plainClick(e)) remember(back.href, state.query, state.y);
      });
    }
    return;
  }

  const list = document.querySelector('#posts');
  if (!list) return;
  const query = (params.get('q') || '').trim();
  const form = document.querySelector('#search');
  const open = document.querySelector('.open-search');
  const random = document.querySelector('#random');
  const input = form.elements.q;
  input.value = query;
  open.hidden = random.hidden = false;

  function showSearch(visible) {
    form.hidden = !visible;
    open.setAttribute('aria-expanded', String(visible));
  }
  showSearch(!!query);
  open.addEventListener('click', () => {
    if (query) {
      input.select();
    } else {
      showSearch(form.hidden);
      if (!form.hidden) input.focus();
    }
  });
  form.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    if (query) location.assign('note.html');
    else { showSearch(false); open.focus(); }
  });

  const matches = [];
  for (const link of list.querySelectorAll('.entry')) {
    const text = [link.textContent, link.querySelector('time').dateTime, link.dataset.keywords].join(' ');
    link.hidden = !text.toLowerCase().includes(query.toLowerCase());
    if (!link.hidden) matches.push(link);
  }
  random.disabled = !matches.length;
  document.querySelector('#empty').hidden = !!matches.length;
  random.addEventListener('click', () => matches[Math.floor(Math.random() * matches.length)]?.click());
  list.addEventListener('click', e => {
    const link = e.target.closest('a.entry');
    if (link && plainClick(e)) remember(link.href, query, window.scrollY);
  });
  const saved = consume();
  if (saved?.query === query) window.scrollTo({top: saved.y, behavior: 'instant'});
})();
