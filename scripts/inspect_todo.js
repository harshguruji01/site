const fs = require('fs');
const content = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/@!do', 'utf8');
const lines = content.split('\n');

console.log('Total lines:', lines.length);
let inCode = false;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.trim().startsWith('```')) {
    inCode = !inCode;
    console.log(`Line ${i + 1}: [CODE BLOCK TOGGLE] ${line.trim()}`);
    continue;
  }
  if (!inCode && line.trim()) {
    console.log(`Line ${i + 1}: ${line.trim()}`);
  }
}
