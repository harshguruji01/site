const fs = require('fs');
const path = require('path');

const botpressSnippet = `
  <!-- Botpress Webchat Floating Widget (Bottom-Right) -->
  <script src="https://cdn.botpress.cloud/webchat/v5.0/inject.js"></script>
  <script src="https://files.bpcontent.cloud/2026/11/14/13/20261114133455-OVF8F1K0.js" defer></script>
</body>`;

function getHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    if (['node_modules', '.git', '.vscode', '.agents'].includes(file)) return;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) results = results.concat(getHtmlFiles(full));
    else if (file.endsWith('.html')) results.push(full);
  });
  return results;
}

const files = getHtmlFiles('.');
console.log(`Found ${files.length} HTML files in site.`);

let injectedCount = 0;
let skippedCount = 0;

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('cdn.botpress.cloud/webchat')) {
    skippedCount++;
    return;
  }

  if (content.includes('</body>')) {
    content = content.replace('</body>', botpressSnippet);
    fs.writeFileSync(filePath, content, 'utf8');
    injectedCount++;
  } else if (content.includes('</html>')) {
    content = content.replace('</html>', `${botpressSnippet}\n</html>`);
    fs.writeFileSync(filePath, content, 'utf8');
    injectedCount++;
  } else {
    content += `\n${botpressSnippet}\n`;
    fs.writeFileSync(filePath, content, 'utf8');
    injectedCount++;
  }
});

console.log(`Botpress injected into ${injectedCount} files (already present in ${skippedCount}).`);

// Also embed in GuruStudy/index.html
const guruStudyPath = 'c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/GuruStudy/index.html';
if (fs.existsSync(guruStudyPath)) {
  let gsContent = fs.readFileSync(guruStudyPath, 'utf8');
  if (!gsContent.includes('cdn.botpress.cloud/webchat')) {
    gsContent = gsContent.replace('</body>', botpressSnippet);
    fs.writeFileSync(guruStudyPath, gsContent, 'utf8');
    console.log('Botpress injected into GuruStudy/index.html.');
  } else {
    console.log('Botpress already present in GuruStudy/index.html.');
  }
}
