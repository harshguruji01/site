const fs = require('fs');
const cheerio = require('cheerio');

const html = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/GuruStudy/index.html', 'utf8');
const $ = cheerio.load(html);

console.log('Checking GuruStudy DOM structure for potential overflow...');

// Check elements with inline styles containing width, min-width, margin
$('*').each((i, el) => {
  const style = $(el).attr('style');
  if (style) {
    if (style.includes('min-width') || style.includes('width:') && (style.includes('px') || style.includes('vw'))) {
      console.log(`Element <${el.tagName} class="${$(el).attr('class')}"> style: ${style}`);
    }
  }
});
