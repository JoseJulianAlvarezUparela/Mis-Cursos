const initMenu = () => {
  const toggle = document.querySelector('.menu-toggle');
  const header = document.querySelector('.topbar');
  const nav = document.querySelector('.topnav');
  if (!toggle || !header || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = header.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
};

const initSearch = () => {
  const input = document.getElementById('searchInput');
  const resultsHost = document.getElementById('searchResults');
  const summary = document.getElementById('searchSummary');
  if (!input || !resultsHost || !summary) return;

  fetch('search-index.json')
    .then((res) => res.json())
    .then((items) => {
      const render = (query) => {
        const q = query.trim().toLowerCase();
        if (!q) {
          summary.textContent = 'Escribe algo para iniciar la busqueda.';
          resultsHost.innerHTML = '';
          return;
        }
        const filtered = items.filter((item) => {
          return (
            item.title.toLowerCase().includes(q) ||
            item.topic.toLowerCase().includes(q) ||
            item.courseName.toLowerCase().includes(q) ||
            item.block.toLowerCase().includes(q)
          );
        });
        summary.textContent = `${filtered.length} resultados para "${query}"`;
        resultsHost.innerHTML = '';
        filtered.forEach((item) => {
          const card = document.createElement('article');
          card.className = 'card';
          card.innerHTML = `
            <h4>${item.number}. ${item.title}</h4>
            <p>${item.topic}</p>
            <div class="card__meta">
              <span>${item.courseName}</span>
              <span>${item.block}</span>
            </div>
            <a class="navbtn" href="class/${item.courseId}/${item.classId}.html">Abrir clase</a>
          `;
          resultsHost.appendChild(card);
        });
      };

      input.addEventListener('input', (e) => render(e.target.value));
      render(input.value);
    })
    .catch(() => {
      summary.textContent = 'No se pudo cargar el indice de busqueda.';
    });
};

const initFilters = () => {
  const filterBar = document.querySelector('.filter-bar');
  const grid = document.querySelector('[data-filter-grid]');
  if (!filterBar || !grid) return;

  const buttons = Array.from(filterBar.querySelectorAll('.filter-btn'));
  const cards = Array.from(grid.querySelectorAll('[data-block]'));

  const applyFilter = (value) => {
    buttons.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.filter === value));
    cards.forEach((card) => {
      const block = card.dataset.block;
      const isVisible = value === 'all' || block === value;
      card.style.display = isVisible ? '' : 'none';
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });
};

const initSortJavascript = () => {
  const path = window.location.pathname.toLowerCase();
  const isJs = path.includes('/course/javascript.html');
  const isPy = path.includes('/course/python-programming.html');
  if (!isJs && !isPy) return;
  const grid = document.querySelector('[data-filter-grid]');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.card'));
  const getNumber = (card) => {
    const h4 = card.querySelector('h4');
    if (!h4) return 0;
    const text = h4.textContent.trim();
    const match = text.match(/^(\d+)(?:\.(\d+))?/);
    if (!match) return 0;
    const major = parseInt(match[1], 10);
    const minor = match[2] ? parseInt(match[2], 10) : 0;
    return major * 1000 + minor;
  };
  cards.sort((a, b) => getNumber(a) - getNumber(b));
  cards.forEach((card) => grid.appendChild(card));
};

document.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initSearch();
  initFilters();
  initSortJavascript();
});
