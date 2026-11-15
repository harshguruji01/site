const fs = require('fs');
const path = require('path');

const sitemaps = ['sitemap.xml', 'sitemap_ai.xml', 'sitemap_books.xml', 'sitemap_chat.xml', 'sitemap_store.xml'];

for (const sm of sitemaps) {
  if (!fs.existsSync(sm)) continue;
  const content = fs.readFileSync(sm, 'utf8');
  const urls = [...content.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map(m => m[1]);
  console.log('=== ' + sm + ' (' + urls.length + ' URLs) ===');
  for (const url of urls) {
    if (url.startsWith('https://webguruji.online/')) {
      let sub = url.replace('https://webguruji.online/', '').split('?')[0];
      if (!sub) continue;
      let dec = decodeURIComponent(sub);
      let possible = [
        dec,
        path.join(dec, 'index.html'),
        dec.endsWith('/') ? dec.slice(0, -1) + '.html' : dec + '.html',
        dec.endsWith('.html') ? dec : null
      ].filter(Boolean);
      let found = possible.some(p => fs.existsSync(p));
      if (!found) {
        console.log('  [404 on site]: ' + url);
      }
    }
  }
}
