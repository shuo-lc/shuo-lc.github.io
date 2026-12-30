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

  const search = document.querySelector('dialog');
  const query = (new URLSearchParams(location.search).get('q') || '').trim();
  document.querySelector('.open-search').addEventListener('click', () => {
    const field = search.querySelector('input');
    field.value = query;
    search.showModal();
    field.select();
  });
  search.querySelector('.close').addEventListener('click', () => search.close());
  search.addEventListener('click', event => {
    if (event.target === search) search.close();
  });

  const archive = document.querySelector('#posts');
  if (archive) {
    const rows = [...archive.querySelectorAll('.entry')];
    const filters = [...archive.querySelectorAll('.filters button')];
    const empty = document.querySelector('#empty');
    const banner = document.querySelector('#query');
    const random = document.querySelector('#random');
    const published = () => rows.filter(row => !row.hidden && !row.hasAttribute('data-draft'));

    function filter(active) {
      for (const button of filters) button.setAttribute('aria-pressed', String(active === button));
      for (const row of rows) {
        const match = active === filters[0] || active.textContent === row.querySelector('.tag').textContent;
        row.hidden = !match || !row.textContent.toLowerCase().includes(query.toLowerCase());
      }
      empty.hidden = rows.some(row => !row.hidden);
      random.disabled = published().length === 0;
    }

    if (filters.length) {
      if (query) {
        banner.hidden = false;
        banner.querySelector('span').textContent = '搜索「' + query + '」';
      }
      for (const button of filters) button.addEventListener('click', () => filter(button));
      const essay = new URLSearchParams(location.search).get('category') === 'essay';
      filter(essay ? filters[filters.length - 1] : filters[0]);
    }
    random.addEventListener('click', () => {
      const articles = published();
      if (articles.length) location.assign(articles[Math.floor(Math.random() * articles.length)].href);
    });
  }
})();
