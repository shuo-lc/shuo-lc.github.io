const root = document.documentElement;
const theme = document.querySelector('.theme');
function changeTheme(dark) {
  root.classList.toggle('dark', dark);
  theme.textContent = dark ? '浅色' : '深色';
  theme.setAttribute('aria-label', '切换到' + theme.textContent + '模式');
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
  const filters = archive.querySelectorAll('.filters button');
  const empty = document.querySelector('#empty');
  const banner = document.querySelector('#query');
  const random = document.querySelector('#random');
  function filter(active) {
    for (const button of filters) button.setAttribute('aria-pressed', String(active === button));
    for (const row of rows) {
      const match = active === filters[0] || active.textContent === row.querySelector('.tag').textContent;
      row.hidden = !match || !row.textContent.toLowerCase().includes(query.toLowerCase());
    }
    empty.hidden = rows.some(row => !row.hidden);
  }
  if (query) {
    banner.hidden = false;
    banner.querySelector('span').textContent = '搜索「' + query + '」';
  }
  for (const button of filters) button.addEventListener('click', () => filter(button));
  filter(filters[0]);
  random.addEventListener('click', () => {
    const articles = rows.filter(row => !row.hasAttribute('data-draft'));
    location.assign(articles[Math.floor(Math.random() * articles.length)].href);
  });
}
