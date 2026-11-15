const fs = require('fs');
const html = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/GuruStudy/index.html', 'utf8');

// Check modal, containers, toolbars, sidebar, tables, banners
console.log('Searching potential overflow in GuruStudy index.html...');
const tags = html.match(/class="[^"]*"/g) || [];
const uniqueClasses = Array.from(new Set(tags));
console.log('Unique class strings found:', uniqueClasses.length);
