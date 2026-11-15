const fs = require('fs');
const css = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/GuruStudy/styles.css', 'utf8');

// Look for fixed widths, 100vw, negative margins, paddings, tables, etc.
const lines = css.split('\n');
console.log('Total CSS lines:', lines.length);

lines.forEach((l, i) => {
  if (l.includes('100vw') || l.includes('min-width') || l.includes('width:') && l.match(/[6-9]\d\dpx|1\d\d\dpx/)) {
    console.log(`Line ${i+1}: ${l.trim()}`);
  }
});
