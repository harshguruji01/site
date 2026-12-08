const fs = require('fs');

// 1. Update navbar-premium.js
let js = fs.readFileSync('navbar-premium.js', 'utf8');
const hamburgerRegex = /\r?\n?\s*<!--\s*Mobile Hamburger Drawer Trigger\s*-->\s*\r?\n\s*<button[^>]*id="hg-hamburger"[\s\S]*?<\/button>/i;
if (hamburgerRegex.test(js)) {
  js = js.replace(hamburgerRegex, '');
  fs.writeFileSync('navbar-premium.js', js, 'utf8');
  console.log('Removed #hg-hamburger from navbar-premium.js');
} else {
  console.log('Warning: #hg-hamburger block not matched in navbar-premium.js');
}

// 2. Update navbar-premium.css
let css = fs.readFileSync('navbar-premium.css', 'utf8');

// Add gap to .hg-nav-container
css = css.replace(
  /(\.hg-nav-container\s*\{[\s\S]*?justify-content:\s*space-between;)/,
  '$1\n  gap: 1rem;'
);

// Update .hg-nav-actions for cleaner alignment
css = css.replace(
  /\.hg-nav-actions\s*\{\s*display:\s*flex;\s*align-items:\s*center;\s*gap:\s*1rem;\s*\}/,
  `.hg-nav-actions {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: flex-end;\r\n  gap: 0.75rem;\r\n  flex-shrink: 0;\r\n}`
);

// Hide .hg-hamburger permanently
css = css.replace(
  /\.hg-hamburger\s*\{\s*display:\s*none;/,
  '.hg-hamburger {\r\n  display: none !important;'
);
css = css.replace(
  /\.hg-hamburger\s*\{\s*display:\s*flex\s*!important;\s*\}/g,
  '.hg-hamburger { display: none !important; }'
);

fs.writeFileSync('navbar-premium.css', css, 'utf8');
console.log('Updated navbar-premium.css');
