const fs = require('fs');

const files = ['store-detail.html', 'store/store-detail.html', 'store-detail/index.html'];

files.forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    if (!content.includes('overscroll-behavior-x: none')) {
      content = content.replace(
        'body {',
        'html { overflow-x: hidden !important; max-width: 100%; overscroll-behavior-x: none; }\n    body { overscroll-behavior-x: none; max-width: 100%;'
      );
      fs.writeFileSync(f, content, 'utf8');
      console.log(`Updated ${f} with outward corner scroll protection.`);
    }
  }
});
