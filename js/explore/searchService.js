/**
 * searchService.js — Intelligent Local Fuzzy, Synonym & Ranked Search Engine
 */
(function (global) {
  'use strict';

  const SYNONYMS = {
    'website development': ['web', 'html', 'css', 'javascript', 'mdn', 'github', 'w3schools', 'stack overflow'],
    'web development': ['web', 'html', 'css', 'javascript', 'mdn', 'github', 'w3schools'],
    'free learning': ['free', 'mit', 'khan', 'edx', 'quiz'],
    'coding': ['programming', 'github', 'stack overflow', 'mdn', 'w3schools', 'chatgpt', 'claude'],
    'programming': ['coding', 'github', 'stack overflow', 'mdn', 'w3schools', 'python', 'javascript'],
    'astronomy': ['space', 'nasa', 'esa', 'hubble', 'spacex'],
    'security': ['cybersecurity', 'owasp', 'nist', 'hack the box', 'cybrary'],
    'ml': ['ai', 'hugging face', 'machine learning']
  };

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + cost
        );
      }
    }
    return matrix[a.length][b.length];
  }

  function fuzzyWordMatch(token, haystackWords) {
    if (token.length < 3) return false;
    const maxDist = token.length >= 6 ? 2 : 1;
    for (let i = 0; i < haystackWords.length; i++) {
      const w = haystackWords[i];
      if (Math.abs(w.length - token.length) > maxDist) continue;
      if (levenshtein(token, w) <= maxDist) return true;
    }
    return false;
  }

  function expandQueryTokens(rawQuery) {
    const clean = rawQuery.trim().toLowerCase();
    const baseTokens = clean.split(/\s+/).filter(Boolean);
    const expanded = new Set(baseTokens);
    Object.keys(SYNONYMS).forEach((phrase) => {
      if (clean.includes(phrase)) {
        SYNONYMS[phrase].forEach((syn) => expanded.add(syn));
      }
    });
    return { clean, baseTokens, expanded: Array.from(expanded) };
  }

  const searchService = {
    search(resources, query, options = {}) {
      const { category = 'All', filters = {}, sort = 'relevant' } = options;
      let list = resources.slice();

      // Category filter
      if (category && category !== 'All') {
        if (category === 'Featured') {
          list = list.filter((r) => r.featured);
        } else {
          list = list.filter((r) => r.category.toLowerCase() === category.toLowerCase());
        }
      }

      // Attribute filters
      if (filters.free) list = list.filter((r) => r.availability === 'Free');
      if (filters.openSource) list = list.filter((r) => r.openSource === true);
      if (filters.verified) list = list.filter((r) => r.verified === true);
      if (filters.docs) list = list.filter((r) => r.isDocs === true);

      const q = (query || '').trim();
      let scored;

      if (!q) {
        scored = list.map((item) => ({ item, score: item.featured ? 10 : 1 }));
      } else {
        const { clean, baseTokens, expanded } = expandQueryTokens(q);
        scored = list
          .map((item) => {
            const nameL = item.name.toLowerCase();
            const catL = item.category.toLowerCase();
            const subL = (item.subcategory || '').toLowerCase();
            const descL = `${item.shortDesc} ${item.fullDesc}`.toLowerCase();
            const orgL = (item.organization || '').toLowerCase();
            const domainL = (item.domain || '').toLowerCase();
            const tagsL = (item.tags || []).join(' ').toLowerCase();
            const kwL = (item.keywords || []).join(' ').toLowerCase();
            const aliasL = (item.aliases || []).join(' ').toLowerCase();

            const allText = `${nameL} ${catL} ${subL} ${descL} ${orgL} ${domainL} ${tagsL} ${kwL} ${aliasL}`;
            const words = allText.split(/[^a-z0-9]+/).filter(Boolean);

            let score = 0;

            if (nameL === clean) score += 120;
            else if (nameL.startsWith(clean)) score += 85;
            else if (nameL.includes(clean)) score += 65;

            if (aliasL.includes(clean)) score += 55;
            if (catL === clean || catL.includes(clean)) score += 45;

            let matchedBaseTokens = 0;
            baseTokens.forEach((tok) => {
              let tokMatched = false;
              if (nameL.includes(tok)) { score += 30; tokMatched = true; }
              if (catL.includes(tok) || subL.includes(tok)) { score += 20; tokMatched = true; }
              if (kwL.includes(tok) || tagsL.includes(tok) || aliasL.includes(tok)) { score += 16; tokMatched = true; }
              if (orgL.includes(tok) || domainL.includes(tok)) { score += 14; tokMatched = true; }
              if (descL.includes(tok)) { score += 8; tokMatched = true; }
              if (!tokMatched && fuzzyWordMatch(tok, words)) {
                score += 10;
                tokMatched = true;
              }
              if (tokMatched) matchedBaseTokens++;
            });

            // Synonym bonus
            expanded.forEach((syn) => {
              if (!baseTokens.includes(syn) && allText.includes(syn)) {
                score += 10;
              }
            });

            // Require at least one base token (or fuzzy) or synonym match
            if (matchedBaseTokens === 0 && score === 0) return null;
            if (item.featured) score += 4;
            return { item, score };
          })
          .filter(Boolean);
      }

      // Sorting
      scored.sort((a, b) => {
        if (sort === 'alpha') return a.item.name.localeCompare(b.item.name);
        if (sort === 'featured') {
          if (a.item.featured !== b.item.featured) return a.item.featured ? -1 : 1;
          return b.score - a.score;
        }
        if (sort === 'verified') {
          return (b.item.lastVerified || '').localeCompare(a.item.lastVerified || '') || (b.score - a.score);
        }
        return b.score - a.score || a.item.name.localeCompare(b.item.name);
      });

      return scored.map((s) => s.item);
    },

    highlight(text, query) {
      const safe = String(text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const q = (query || '').trim();
      if (!q) return safe;
      const tokens = q.split(/\s+/).filter((t) => t.length >= 2).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (!tokens.length) return safe;
      const rx = new RegExp(`(${tokens.join('|')})`, 'gi');
      return safe.replace(rx, '<mark class="hg-hl">$1</mark>');
    }
  };

  global.searchService = searchService;
})(window);
