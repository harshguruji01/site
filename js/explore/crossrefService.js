/**
 * crossrefService.js — Official Crossref REST API Client
 * Docs: https://www.crossref.org/documentation/retrieve-metadata/rest-api/
 */
(function (global) {
  'use strict';

  const ENDPOINT = 'https://api.crossref.org/works';
  const cache = new Map();
  const CACHE_TTL_MS = 5 * 60 * 1000;
  let activeController = null;

  function stripJats(str) {
    if (!str) return null;
    return String(str).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function formatYear(item) {
    const parts = item?.published?.['date-parts']?.[0]
      || item?.['published-online']?.['date-parts']?.[0]
      || item?.['published-print']?.['date-parts']?.[0];
    if (!parts || !parts.length) return null;
    return parts.join('-');
  }

  function normalizeWork(item) {
    const title = Array.isArray(item.title) && item.title.length ? item.title[0] : 'Untitled Publication';
    const authors = Array.isArray(item.author) && item.author.length
      ? item.author.slice(0, 4).map((a) => [a.given, a.family].filter(Boolean).join(' ')).join(', ')
      : 'Authors not listed';
    const journal = Array.isArray(item['container-title']) && item['container-title'].length
      ? item['container-title'][0]
      : (item.publisher || 'Crossref Indexed');
    const doi = item.DOI || '';
    const url = item.URL || (doi ? `https://doi.org/${encodeURIComponent(doi)}` : 'https://www.crossref.org/');

    return {
      doi,
      title: stripJats(title),
      authors,
      journal,
      publishedDate: formatYear(item),
      type: item.type || 'journal-article',
      citationCount: typeof item['is-referenced-by-count'] === 'number' ? item['is-referenced-by-count'] : null,
      abstract: stripJats(item.abstract),
      url
    };
  }

  const crossrefService = {
    async search(query, options = {}) {
      const q = (query || '').trim();
      if (!q) return { items: [], total: 0, page: 1 };

      const page = Math.max(1, Number(options.page) || 1);
      const rows = Math.min(20, Math.max(1, Number(options.rows) || 9));
      const offset = (page - 1) * rows;
      const sort = options.sort === 'newest' ? 'published' : 'relevance';
      const order = 'desc';
      const year = (options.year || '').trim();

      const cacheKey = `${q.toLowerCase()}|${page}|${rows}|${sort}|${year}`;
      const cached = cache.get(cacheKey);
      if (cached && (Date.now() - cached.ts) < CACHE_TTL_MS) {
        return cached.data;
      }

      if (activeController) {
        activeController.abort();
      }
      activeController = new AbortController();

      const params = new URLSearchParams({
        query: q,
        rows: String(rows),
        offset: String(offset),
        sort,
        order,
        select: 'DOI,title,author,container-title,publisher,published,published-online,published-print,type,is-referenced-by-count,abstract,URL'
      });

      if (/^\d{4}$/.test(year)) {
        params.set('filter', `from-pub-date:${year}-01-01,until-pub-date:${year}-12-31`);
      }

      const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
        signal: activeController.signal
      });
      if (!res.ok) {
        throw new Error(`Crossref returned HTTP ${res.status}`);
      }
      const json = await res.json();
      const msg = json.message || {};
      const data = {
        items: (msg.items || []).map(normalizeWork),
        total: msg['total-results'] || 0,
        page
      };
      cache.set(cacheKey, { ts: Date.now(), data });
      return data;
    }
  };

  global.crossrefService = crossrefService;
})(window);
