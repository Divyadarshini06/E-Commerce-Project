const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');
content = content.replace(/(<button[^>]*?)\btext-black\b([^>]*?>)/g, '$1text-indigo-900$2');
fs.writeFileSync('src/App.tsx', content);
console.log('Replaced all text-black with text-indigo-900 in button tags.');
