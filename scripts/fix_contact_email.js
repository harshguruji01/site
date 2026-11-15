const fs = require('fs');

['contact.html', 'contact/index.html'].forEach(f => {
  if (fs.existsSync(f)) {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/info@webguruji\.online/g, 'contact@webguruji.online');
    fs.writeFileSync(f, content, 'utf8');
    console.log(`Replaced info@webguruji.online in ${f}`);
  }
});
