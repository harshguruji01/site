const fs = require('fs');
const path = require('path');

function getHtmlFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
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
const guruStudyPath = 'c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/GuruStudy/index.html';
if (fs.existsSync(guruStudyPath)) files.push(guruStudyPath);

let cleanedCount = 0;

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('botpress') && !content.includes('bpcontent')) return;

  const original = content;
  // Remove comment + both script tags (handles CRLF and LF)
  content = content.replace(/\r?\n?\s*<!--\s*Botpress Webchat Floating Widget \(Bottom-Right\)\s*-->\s*\r?\n?/gi, '\n');
  content = content.replace(/\r?\n?\s*<script[^>]*cdn\.botpress\.cloud[^>]*><\/script>\s*\r?\n?/gi, '\n');
  content = content.replace(/\r?\n?\s*<script[^>]*files\.bpcontent\.cloud[^>]*><\/script>\s*\r?\n?/gi, '\n');
  // Clean up any double blank lines before </body>
  content = content.replace(/\n{3,}<\/body>/g, '\n</body>');

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    cleanedCount++;
  }
});

console.log(`Removed Botpress from ${cleanedCount} HTML files.`);
