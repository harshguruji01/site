/**
 * openLibraryService.js — Official Open Library Search API Client
 * Docs: https://openlibrary.org/dev/docs/api/search
 */
(function (global) {
  'use strict';

  const ENDPOINT = 'https://openlibrary.org/search.json';
  const cache = new Map();
  const CACHE_TTL_MS = 5 * 60 * 1000;
  let activeController = null;

  function normalizeDoc(doc) {
    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null;
    const isbn = Array.isArray(doc.isbn) && doc.isbn.length ? doc.isbn[0] : null;
    const subjects = Array.isArray(doc.subject) ? doc.subject.slice(0, 4) : [];
    const authors = Array.isArray(doc.author_name) && doc.author_name.length
      ? doc.author_name.slice(0, 3).join(', ')
      : 'Unknown Author';
    const key = doc.key || '';
    return {
      key,
      id: key.replace('/works/', ''),
      title: doc.title || 'Untitled Book',
      authors,
      firstPublishYear: doc.first_publish_year || null,
      editionCount: doc.edition_count || null,
      isbn,
      subjects,
      coverUrl,
      openLibraryUrl: key ? `https://openlibrary.org${key}` : 'https://openlibrary.org/',
      hasFulltextHint: Boolean(doc.has_fulltext && doc.public_scan_b)
    };
  }

  const openLibraryService = {
    async search(query, options = {}) {
      const q = (query || '').trim();
      if (!q) return { items: [], total: 0, page: 1 };

      const page = Math.max(1, Number(options.page) || 1);
      const limit = Math.min(20, Math.max(1, Number(options.limit) || 12));
      const cacheKey = `${q.toLowerCase()}|${page}|${limit}`;

      const cached = cache.get(cacheKey);
      if (cached && (Date.now() - cached.ts) < CACHE_TTL_MS) {
        return cached.data;
      }

      if (activeController) {
        activeController.abort();
      }
      activeController = new AbortController();

      const params = new URLSearchParams({
        q,
        page: String(page),
        limit: String(limit),
        fields: 'key,title,author_name,first_publish_year,edition_count,isbn,subject,cover_i,has_fulltext,public_scan_b'
      });

      const res = await fetch(`${ENDPOINT}?${params.toString()}`, {
        signal: activeController.signal
      });
      if (!res.ok) {
        throw new Error(`Open Library returned HTTP ${res.status}`);
      }
      const json = await res.json();
      const data = {
        items: (json.docs || []).map(normalizeDoc),
        total: json.numFound || 0,
        page
      };
      cache.set(cacheKey, { ts: Date.now(), data });
      return data;
    }
  };

  global.openLibraryService = openLibraryService;
})(window);
