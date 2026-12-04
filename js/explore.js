/**
 * explore.js — Main UI Controller for HarshGuruJi Explore & Discover
 */
document.addEventListener('DOMContentLoaded', () => {
  const rs = window.resourceService;
  const ss = window.searchService;
  const ol = window.openLibraryService;
  const cr = window.crossrefService;
  if (!rs || !ss) return;

  const LS_FAV = 'hg_explore_favorites';
  const LS_RECENT = 'hg_explore_recent';
  const LS_SEARCHES = 'hg_explore_searches';
  const LS_THEME = 'hg_explore_theme';

  const state = {
    query: '',
    category: 'All',
    filters: { free: false, openSource: false, verified: false, docs: false },
    sort: 'relevant',
    bookQuery: 'computer science',
    bookPage: 1,
    researchQuery: 'artificial intelligence',
    researchPage: 1,
    researchYear: '',
    researchSort: 'relevance',
    activeSugIndex: -1
  };

  // DOM refs
  const searchInput = document.getElementById('ex-search-input');
  const clearBtn = document.getElementById('ex-clear-btn');
  const sugBox = document.getElementById('ex-suggestions');
  const recentSearchStrip = document.getElementById('ex-recent-searches');
  const catsBar = document.getElementById('ex-cats-bar');
  const resultsCount = document.getElementById('ex-results-count');
  const resourcesGrid = document.getElementById('ex-resources-grid');
  const spotlightGrid = document.getElementById('ex-spotlight-grid');
  const personalSection = document.getElementById('ex-personal-section');
  const personalGrid = document.getElementById('ex-personal-grid');
  const statsContainer = document.getElementById('ex-real-stats');
  const sortSelect = document.getElementById('ex-sort-select');
  const themeBtn = document.getElementById('ex-theme-toggle');

  // Books DOM
  const bookInput = document.getElementById('ex-book-input');
  const bookBtn = document.getElementById('ex-book-btn');
  const bookGrid = document.getElementById('ex-books-grid');
  const bookStatus = document.getElementById('ex-books-status');
  const bookPager = document.getElementById('ex-books-pager');

  // Research DOM
  const resInput = document.getElementById('ex-research-input');
  const resYear = document.getElementById('ex-research-year');
  const resSort = document.getElementById('ex-research-sort');
  const resBtn = document.getElementById('ex-research-btn');
  const resGrid = document.getElementById('ex-research-grid');
  const resStatus = document.getElementById('ex-research-status');
  const resPager = document.getElementById('ex-research-pager');

  // Modal & Toast
  const modalBackdrop = document.getElementById('ex-modal-backdrop');
  const modalBody = document.getElementById('ex-modal-body');
  const modalClose = document.getElementById('ex-modal-close');
  const toastEl = document.getElementById('ex-toast');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function readJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; }
  }
  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ── THEME ──────────────────────────────────────────────────────────────────
  function applyTheme(t) {
    document.documentElement.setAttribute('data-explore-theme', t);
    if (themeBtn) themeBtn.textContent = t === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
  }
  const savedTheme = localStorage.getItem(LS_THEME)
    || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(savedTheme);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-explore-theme') === 'light' ? 'dark' : 'light';
      localStorage.setItem(LS_THEME, next);
      applyTheme(next);
    });
  }

  // ── URL SYNC ───────────────────────────────────────────────────────────────
  function readUrlState() {
    const p = new URLSearchParams(window.location.search);
    state.query = p.get('q') || '';
    const cat = p.get('cat');
    if (cat && rs.getCategories().includes(cat)) state.category = cat;
    else state.category = 'All';
    if (searchInput) searchInput.value = state.query;
    toggleClear();
  }

  function pushUrlState() {
    const p = new URLSearchParams();
    if (state.query.trim()) p.set('q', state.query.trim());
    if (state.category && state.category !== 'All') p.set('cat', state.category);
    const qs = p.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.pushState({ query: state.query, category: state.category }, '', nextUrl);
  }

  window.addEventListener('popstate', () => {
    readUrlState();
    renderCategories();
    renderResources();
  });

  // ── STATS ──────────────────────────────────────────────────────────────────
  function renderStats() {
    if (!statsContainer) return;
    const st = rs.getStats();
    statsContainer.innerHTML = `
      <div class="explore-stat-item"><strong>${st.totalResources}</strong><span>Curated Platforms</span></div>
      <div class="explore-stat-item"><strong>${st.totalCategories}</strong><span>Knowledge Domains</span></div>
      <div class="explore-stat-item"><strong>${st.freeCount}</strong><span>100% Free Resources</span></div>
      <div class="explore-stat-item"><strong>2 Live APIs</strong><span>Open Library &amp; Crossref</span></div>
    `;
  }

  // ── SPOTLIGHT ──────────────────────────────────────────────────────────────
  function renderSpotlight() {
    if (!spotlightGrid) return;
    const featured = rs.getFeatured().slice(0, 3);
    spotlightGrid.innerHTML = featured.map((r) => `
      <article class="ex-spot-card">
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="ex-icon">${esc(r.icon)}</span>
          <div>
            <strong style="font-size:1.05rem;">${esc(r.name)}</strong>
            <div class="ex-cat-badge">${esc(r.category)} &bull; Featured</div>
          </div>
        </div>
        <p style="margin:0;font-size:0.88rem;color:var(--ex-muted);">${esc(r.featuredReason || r.shortDesc)}</p>
        <div style="display:flex;gap:8px;margin-top:auto;">
          <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary">Visit ↗</a>
          <button type="button" class="ex-btn" data-detail-id="${esc(r.id)}">Details</button>
        </div>
      </article>
    `).join('');
  }

  // ── CATEGORIES ─────────────────────────────────────────────────────────────
  function renderCategories() {
    if (!catsBar) return;
    catsBar.innerHTML = rs.getCategories().map((cat) => `
      <button type="button" class="ex-cat-chip ${state.category === cat ? 'active' : ''}" data-cat="${esc(cat)}">${esc(cat)}</button>
    `).join('');
  }

  // ── RESOURCE CARDS ─────────────────────────────────────────────────────────
  function renderCard(r, favs, query) {
    const isFav = favs.includes(r.id);
    const titleHtml = ss.highlight(r.name, query);
    const descHtml = ss.highlight(r.shortDesc, query);
    return `
      <article class="ex-card">
        <div>
          <div class="ex-card-top">
            <div class="ex-card-id">
              <div class="ex-icon">${esc(r.icon)}</div>
              <div>
                <h3>${titleHtml}</h3>
                <span class="ex-cat-badge">${esc(r.category)} &bull; ${esc(r.subcategory)}</span>
              </div>
            </div>
            <button type="button" class="ex-icon-btn ${isFav ? 'saved' : ''}" data-fav-id="${esc(r.id)}" title="Save favorite" aria-label="Save ${esc(r.name)}">${isFav ? '★' : '☆'}</button>
          </div>
          <p style="margin-top:12px;">${descHtml}</p>
          <div class="ex-tags" style="margin-top:12px;">
            ${r.verified ? '<span class="ex-tag verified">✓ Verified</span>' : ''}
            ${r.availability ? `<span class="ex-tag">${esc(r.availability)}</span>` : ''}
            ${r.openSource ? '<span class="ex-tag">Open Source</span>' : ''}
            ${(r.tags || []).slice(0, 2).map((t) => `<span class="ex-tag">${esc(t)}</span>`).join('')}
          </div>
        </div>
        <div class="ex-card-actions">
          <div style="display:flex;gap:8px;">
            <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary" data-visit-id="${esc(r.id)}">Visit ↗</a>
            <button type="button" class="ex-btn" data-detail-id="${esc(r.id)}">View Details</button>
          </div>
          <button type="button" class="ex-icon-btn" data-copy-url="${esc(r.url)}" title="Copy link" aria-label="Copy link for ${esc(r.name)}">🔗</button>
        </div>
      </article>
    `;
  }

  function renderResources() {
    if (!resourcesGrid) return;

    // Handle special Books / Research category shortcuts
    if (state.category === 'Books') {
      document.getElementById('ex-books-section')?.scrollIntoView({ behavior: 'smooth' });
    } else if (state.category === 'Research') {
      document.getElementById('ex-research-section')?.scrollIntoView({ behavior: 'smooth' });
    }

    const matches = ss.search(rs.getAll(), state.query, {
      category: state.category,
      filters: state.filters,
      sort: state.sort
    });

    if (resultsCount) {
      resultsCount.textContent = `${matches.length} resource${matches.length === 1 ? '' : 's'} found`;
    }

    const favs = readJson(LS_FAV, []);
    if (!matches.length) {
      resourcesGrid.innerHTML = `
        <div class="ex-empty" style="grid-column:1/-1;">
          <p style="font-size:1.05rem;margin-bottom:12px;">No matching resources found for <strong>"${esc(state.query)}"</strong>.</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            <button type="button" class="ex-btn primary" id="ex-reset-empty">Clear Search &amp; Filters</button>
            <button type="button" class="ex-btn" data-quick-q="AI">Try "AI"</button>
            <button type="button" class="ex-btn" data-quick-q="Space">Try "Space"</button>
            <button type="button" class="ex-btn" data-quick-q="Website Development">Try "Website Development"</button>
          </div>
        </div>
      `;
      return;
    }

    resourcesGrid.innerHTML = matches.map((r) => renderCard(r, favs, state.query)).join('');
  }

  // ── PERSONAL DISCOVERY (FAVORITES & RECENTLY VIEWED) ───────────────────────
  function renderPersonal() {
    if (!personalSection || !personalGrid) return;
    const favIds = readJson(LS_FAV, []);
    const recentIds = readJson(LS_RECENT, []);
    const combinedIds = Array.from(new Set([...favIds, ...recentIds])).slice(0, 6);
    const items = combinedIds.map((id) => rs.getById(id)).filter(Boolean);
    if (!items.length) {
      personalSection.style.display = 'none';
      return;
    }
    personalSection.style.display = 'block';
    personalGrid.innerHTML = items.map((r) => renderCard(r, favIds, '')).join('');
  }

  function recordRecent(id) {
    const list = readJson(LS_RECENT, []).filter((x) => x !== id);
    list.unshift(id);
    writeJson(LS_RECENT, list.slice(0, 6));
    renderPersonal();
  }

  function recordSearch(q) {
    const clean = (q || '').trim();
    if (clean.length < 2) return;
    const list = readJson(LS_SEARCHES, []).filter((x) => x.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    writeJson(LS_SEARCHES, list.slice(0, 6));
    renderRecentSearches();
  }

  function renderRecentSearches() {
    if (!recentSearchStrip) return;
    const rec = readJson(LS_SEARCHES, []);
    if (!rec.length) { recentSearchStrip.innerHTML = ''; return; }
    recentSearchStrip.innerHTML = `<span style="color:var(--ex-soft);">Recent:</span>` +
      rec.map((q) => `<button type="button" class="ex-mini-chip" data-quick-q="${esc(q)}">${esc(q)}</button>`).join('');
  }

  // ── LIVE SUGGESTIONS ───────────────────────────────────────────────────────
  function renderSuggestions() {
    if (!sugBox) return;
    const q = (state.query || '').trim();
    if (!q) { sugBox.classList.remove('open'); return; }
    const hits = ss.search(rs.getAll(), q, { category: 'All' }).slice(0, 6);
    if (!hits.length) { sugBox.classList.remove('open'); return; }
    state.activeSugIndex = -1;
    sugBox.innerHTML = hits.map((r, i) => `
      <button type="button" class="ex-sug-item" data-sug-idx="${i}" data-sug-name="${esc(r.name)}">
        <span>${esc(r.icon)} <strong>${ss.highlight(r.name, q)}</strong></span>
        <span style="font-size:0.78rem;color:var(--ex-muted);">${esc(r.category)}</span>
      </button>
    `).join('');
    sugBox.classList.add('open');
  }

  function toggleClear() {
    if (!clearBtn) return;
    clearBtn.classList.toggle('visible', Boolean((searchInput?.value || '').trim()));
  }

  // ── DETAIL MODAL ───────────────────────────────────────────────────────────
  function openResourceModal(id) {
    const r = rs.getById(id);
    if (!r || !modalBackdrop || !modalBody) return;
    recordRecent(id);
    const related = rs.getRelated(r, 3);
    modalBody.innerHTML = `
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <div class="ex-icon" style="width:52px;height:52px;font-size:1.7rem;">${esc(r.icon)}</div>
        <div>
          <h2 style="margin:0;">${esc(r.name)}</h2>
          <div style="color:var(--ex-accent);font-size:0.86rem;font-weight:600;">${esc(r.category)} &bull; ${esc(r.subcategory)} &bull; ${esc(r.organization)}</div>
        </div>
      </div>
      <p style="color:var(--ex-muted);">${esc(r.fullDesc)}</p>
      <div class="ex-tags" style="margin:12px 0;">
        ${r.verified ? `<span class="ex-tag verified">✓ Verified (${esc(r.lastVerified)})</span>` : ''}
        <span class="ex-tag">${esc(r.availability)}</span>
        ${r.openSource ? '<span class="ex-tag">Open Source</span>' : ''}
      </div>
      <h4 style="margin:16px 0 6px;">Key Highlights</h4>
      <ul style="margin:0 0 14px;padding-left:18px;color:var(--ex-muted);">
        ${(r.keyFeatures || []).map((f) => `<li>${esc(f)}</li>`).join('')}
      </ul>
      <p style="font-size:0.88rem;color:var(--ex-muted);"><strong>Intended Audience:</strong> ${esc(r.intendedAudience)}</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin:16px 0;">
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary">Open Official Website ↗</a>
        <button type="button" class="ex-btn" data-copy-url="${esc(r.url)}">Copy URL</button>
      </div>
      ${related.length ? `
        <div style="border-top:1px solid var(--ex-border);padding-top:14px;margin-top:14px;">
          <strong style="font-size:0.88rem;">Related Resources:</strong>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">
            ${related.map((rel) => `<button type="button" class="ex-btn" data-detail-id="${esc(rel.id)}">${esc(rel.icon)} ${esc(rel.name)}</button>`).join('')}
          </div>
        </div>
      ` : ''}
    `;
    modalBackdrop.classList.add('open');
  }

  function closeModal() {
    modalBackdrop?.classList.remove('open');
  }
  modalClose?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // ── OPEN LIBRARY BOOKS ─────────────────────────────────────────────────────
  async function loadBooks() {
    if (!ol || !bookGrid || !bookStatus) return;
    bookStatus.textContent = 'Searching Open Library catalog...';
    bookGrid.innerHTML = '';
    try {
      const data = await ol.search(state.bookQuery, { page: state.bookPage, limit: 6 });
      if (!data.items.length) {
        bookStatus.textContent = `No books found for "${state.bookQuery}".`;
        bookPager.innerHTML = '';
        return;
      }
      bookStatus.textContent = `Showing ${data.items.length} results (Total catalog matches: ${data.total.toLocaleString()})`;
      bookGrid.innerHTML = data.items.map((b, idx) => `
        <article class="ex-book-card">
          ${b.coverUrl ? `<img src="${esc(b.coverUrl)}" alt="${esc(b.title)}" class="ex-book-cover" loading="lazy" />` : '<div class="ex-book-cover">📘</div>'}
          <div style="min-width:0;flex:1;">
            <h4 style="margin:0 0 4px;font-size:0.96rem;">${esc(b.title)}</h4>
            <div style="font-size:0.82rem;color:var(--ex-muted);margin-bottom:6px;">${esc(b.authors)} ${b.firstPublishYear ? `(${b.firstPublishYear})` : ''}</div>
            <div class="ex-tags" style="margin-bottom:8px;">
              ${b.editionCount ? `<span class="ex-tag">${b.editionCount} editions</span>` : ''}
              ${b.isbn ? `<span class="ex-tag">ISBN ${esc(b.isbn)}</span>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="${esc(b.openLibraryUrl)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary" style="padding:5px 10px;font-size:0.78rem;">Open Library ↗</a>
              <button type="button" class="ex-btn" data-book-idx="${idx}" style="padding:5px 10px;font-size:0.78rem;">Metadata</button>
            </div>
          </div>
        </article>
      `).join('');

      bookGrid._lastItems = data.items;
      const totalPages = Math.max(1, Math.ceil(data.total / 6));
      bookPager.innerHTML = `
        <button type="button" class="ex-btn" id="ex-book-prev" ${state.bookPage <= 1 ? 'disabled' : ''}>← Prev</button>
        <span style="font-size:0.84rem;color:var(--ex-muted);">Page ${state.bookPage}</span>
        <button type="button" class="ex-btn" id="ex-book-next" ${state.bookPage >= totalPages ? 'disabled' : ''}>Next →</button>
      `;
    } catch (err) {
      if (err.name === 'AbortError') return;
      bookStatus.innerHTML = `Open Library request failed. <button type="button" class="ex-btn" id="ex-book-retry">Retry</button>`;
    }
  }

  // ── CROSSREF RESEARCH ──────────────────────────────────────────────────────
  async function loadResearch() {
    if (!cr || !resGrid || !resStatus) return;
    resStatus.textContent = 'Querying Crossref scholarly metadata...';
    resGrid.innerHTML = '';
    try {
      const data = await cr.search(state.researchQuery, {
        page: state.researchPage,
        rows: 6,
        year: state.researchYear,
        sort: state.researchSort
      });
      if (!data.items.length) {
        resStatus.textContent = `No papers found for "${state.researchQuery}".`;
        resPager.innerHTML = '';
        return;
      }
      resStatus.textContent = `Showing ${data.items.length} papers (Indexed matches: ${data.total.toLocaleString()})`;
      resGrid.innerHTML = data.items.map((w, idx) => `
        <article class="ex-card">
          <div>
            <div class="ex-cat-badge">${esc(w.journal)} ${w.publishedDate ? `&bull; ${esc(w.publishedDate)}` : ''}</div>
            <h3 style="margin:6px 0 8px;font-size:0.98rem;">${esc(w.title)}</h3>
            <p style="font-size:0.82rem;">${esc(w.authors)}</p>
            <div class="ex-tags" style="margin-top:10px;">
              <span class="ex-tag">${esc(w.type)}</span>
              ${w.citationCount !== null ? `<span class="ex-tag">Citations: ${w.citationCount}</span>` : ''}
            </div>
          </div>
          <div class="ex-card-actions">
            <a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary">DOI / Source ↗</a>
            <button type="button" class="ex-btn" data-res-idx="${idx}">Abstract &amp; DOI</button>
          </div>
        </article>
      `).join('');

      resGrid._lastItems = data.items;
      resPager.innerHTML = `
        <button type="button" class="ex-btn" id="ex-res-prev" ${state.researchPage <= 1 ? 'disabled' : ''}>← Prev</button>
        <span style="font-size:0.84rem;color:var(--ex-muted);">Page ${state.researchPage}</span>
        <button type="button" class="ex-btn" id="ex-res-next">Next →</button>
      `;
    } catch (err) {
      if (err.name === 'AbortError') return;
      resStatus.innerHTML = `Crossref request failed. <button type="button" class="ex-btn" id="ex-res-retry">Retry</button>`;
    }
  }

  // ── GLOBAL EVENTS ──────────────────────────────────────────────────────────
  let searchTimer = null;
  searchInput?.addEventListener('input', (e) => {
    state.query = e.target.value;
    toggleClear();
    renderSuggestions();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      renderResources();
      pushUrlState();
    }, 150);
  });

  searchInput?.addEventListener('keydown', (e) => {
    const items = sugBox ? Array.from(sugBox.querySelectorAll('.ex-sug-item')) : [];
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      state.activeSugIndex = (state.activeSugIndex + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle('active', i === state.activeSugIndex));
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      state.activeSugIndex = (state.activeSugIndex - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle('active', i === state.activeSugIndex));
    } else if (e.key === 'Enter') {
      if (state.activeSugIndex >= 0 && items[state.activeSugIndex]) {
        state.query = items[state.activeSugIndex].dataset.sugName || state.query;
        searchInput.value = state.query;
      }
      sugBox?.classList.remove('open');
      recordSearch(state.query);
      renderResources();
      pushUrlState();
    } else if (e.key === 'Escape') {
      sugBox?.classList.remove('open');
    }
  });

  clearBtn?.addEventListener('click', () => {
    state.query = '';
    if (searchInput) searchInput.value = '';
    toggleClear();
    sugBox?.classList.remove('open');
    renderResources();
    pushUrlState();
  });

  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
      e.preventDefault();
      searchInput?.focus();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === 'Escape') {
      sugBox?.classList.remove('open');
      closeModal();
    }
  });

  document.addEventListener('click', (e) => {
    if (sugBox && !e.target.closest('.ex-search-wrap')) sugBox.classList.remove('open');

    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.dataset.cat;
      renderCategories();
      renderResources();
      pushUrlState();
      return;
    }

    const sugBtn = e.target.closest('[data-sug-name]');
    if (sugBtn) {
      state.query = sugBtn.dataset.sugName;
      if (searchInput) searchInput.value = state.query;
      toggleClear();
      sugBox?.classList.remove('open');
      recordSearch(state.query);
      renderResources();
      pushUrlState();
      return;
    }

    const quickQ = e.target.closest('[data-quick-q]');
    if (quickQ) {
      state.query = quickQ.dataset.quickQ;
      if (searchInput) searchInput.value = state.query;
      toggleClear();
      recordSearch(state.query);
      renderResources();
      pushUrlState();
      return;
    }

    if (e.target.closest('#ex-reset-empty')) {
      state.query = '';
      state.category = 'All';
      state.filters = { free: false, openSource: false, verified: false, docs: false };
      document.querySelectorAll('.ex-filter-btn').forEach((b) => b.classList.remove('active'));
      if (searchInput) searchInput.value = '';
      toggleClear();
      renderCategories();
      renderResources();
      pushUrlState();
      return;
    }

    const filterBtn = e.target.closest('.ex-filter-btn');
    if (filterBtn) {
      const k = filterBtn.dataset.filter;
      state.filters[k] = !state.filters[k];
      filterBtn.classList.toggle('active', state.filters[k]);
      renderResources();
      return;
    }

    const favBtn = e.target.closest('[data-fav-id]');
    if (favBtn) {
      const id = favBtn.dataset.favId;
      let favs = readJson(LS_FAV, []);
      if (favs.includes(id)) {
        favs = favs.filter((x) => x !== id);
        showToast('Removed from favorites');
      } else {
        favs.unshift(id);
        showToast('Saved to favorites ★');
      }
      writeJson(LS_FAV, favs);
      renderResources();
      renderPersonal();
      return;
    }

    const copyBtn = e.target.closest('[data-copy-url]');
    if (copyBtn) {
      navigator.clipboard?.writeText(copyBtn.dataset.copyUrl).then(() => showToast('Link copied!')).catch(() => showToast('Copy failed'));
      return;
    }

    const detailBtn = e.target.closest('[data-detail-id]');
    if (detailBtn) {
      openResourceModal(detailBtn.dataset.detailId);
      return;
    }

    const visitLink = e.target.closest('[data-visit-id]');
    if (visitLink) {
      recordRecent(visitLink.dataset.visitId);
    }

    // Book topic chips & pagination
    const bookTopic = e.target.closest('[data-book-topic]');
    if (bookTopic) {
      state.bookQuery = bookTopic.dataset.bookTopic;
      state.bookPage = 1;
      if (bookInput) bookInput.value = state.bookQuery;
      loadBooks();
      return;
    }
    if (e.target.closest('#ex-book-prev') && state.bookPage > 1) { state.bookPage--; loadBooks(); return; }
    if (e.target.closest('#ex-book-next')) { state.bookPage++; loadBooks(); return; }
    if (e.target.closest('#ex-book-retry')) { loadBooks(); return; }

    const bookMetaBtn = e.target.closest('[data-book-idx]');
    if (bookMetaBtn && bookGrid?._lastItems) {
      const b = bookGrid._lastItems[Number(bookMetaBtn.dataset.bookIdx)];
      if (b && modalBackdrop && modalBody) {
        modalBody.innerHTML = `
          <h2 style="margin:0 0 8px;">${esc(b.title)}</h2>
          <p style="color:var(--ex-muted);"><strong>Authors:</strong> ${esc(b.authors)}</p>
          <p style="color:var(--ex-muted);"><strong>First Published:</strong> ${b.firstPublishYear || 'N/A'} &bull; <strong>Editions:</strong> ${b.editionCount || 'N/A'}</p>
          ${b.isbn ? `<p style="color:var(--ex-muted);"><strong>ISBN:</strong> ${esc(b.isbn)}</p>` : ''}
          ${b.subjects.length ? `<div class="ex-tags" style="margin:10px 0;">${b.subjects.map((s) => `<span class="ex-tag">${esc(s)}</span>`).join('')}</div>` : ''}
          <p style="font-size:0.85rem;color:var(--ex-soft);margin-top:12px;">Catalog metadata provided by Open Library. Availability of full-text borrowing depends on Open Library's archive status.</p>
          <a href="${esc(b.openLibraryUrl)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary" style="margin-top:10px;">View on Open Library ↗</a>
        `;
        modalBackdrop.classList.add('open');
      }
      return;
    }

    // Research topic chips & pagination
    const resTopic = e.target.closest('[data-research-topic]');
    if (resTopic) {
      state.researchQuery = resTopic.dataset.researchTopic;
      state.researchPage = 1;
      if (resInput) resInput.value = state.researchQuery;
      loadResearch();
      return;
    }
    if (e.target.closest('#ex-res-prev') && state.researchPage > 1) { state.researchPage--; loadResearch(); return; }
    if (e.target.closest('#ex-res-next')) { state.researchPage++; loadResearch(); return; }
    if (e.target.closest('#ex-res-retry')) { loadResearch(); return; }

    const resMetaBtn = e.target.closest('[data-res-idx]');
    if (resMetaBtn && resGrid?._lastItems) {
      const w = resGrid._lastItems[Number(resMetaBtn.dataset.resIdx)];
      if (w && modalBackdrop && modalBody) {
        modalBody.innerHTML = `
          <h2 style="margin:0 0 8px;">${esc(w.title)}</h2>
          <p style="color:var(--ex-muted);"><strong>Authors:</strong> ${esc(w.authors)}</p>
          <p style="color:var(--ex-muted);"><strong>Journal / Publisher:</strong> ${esc(w.journal)} ${w.publishedDate ? `(${esc(w.publishedDate)})` : ''}</p>
          <p style="color:var(--ex-muted);"><strong>DOI:</strong> <code>${esc(w.doi)}</code></p>
          ${w.abstract ? `<h4 style="margin:14px 0 6px;">Abstract</h4><p style="color:var(--ex-muted);font-size:0.92rem;">${esc(w.abstract)}</p>` : '<p style="color:var(--ex-soft);font-size:0.86rem;">Abstract not supplied by Crossref for this record.</p>'}
          <p style="font-size:0.84rem;color:var(--ex-soft);">Open-access PDF availability depends on the publisher.</p>
          <a href="${esc(w.url)}" target="_blank" rel="noopener noreferrer" class="ex-btn primary" style="margin-top:10px;">Open Official DOI / Publisher ↗</a>
        `;
        modalBackdrop.classList.add('open');
      }
    }
  });

  sortSelect?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderResources();
  });

  bookBtn?.addEventListener('click', () => {
    state.bookQuery = (bookInput?.value || '').trim() || 'computer science';
    state.bookPage = 1;
    loadBooks();
  });
  bookInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { bookBtn?.click(); }
  });

  resBtn?.addEventListener('click', () => {
    state.researchQuery = (resInput?.value || '').trim() || 'artificial intelligence';
    state.researchYear = resYear?.value || '';
    state.researchSort = resSort?.value || 'relevance';
    state.researchPage = 1;
    loadResearch();
  });
  resInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { resBtn?.click(); }
  });

  // Initial render
  readUrlState();
  renderStats();
  renderRecentSearches();
  renderSpotlight();
  renderCategories();
  renderResources();
  renderPersonal();
  loadBooks();
  loadResearch();
});
