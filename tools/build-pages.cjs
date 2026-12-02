// GitHub Pages needs a full HTML document at the published directory root.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
execFileSync(process.execPath, [path.join(root, 'build.js')], { cwd: root, env: { ...process.env, MIN: '0' }, stdio: 'inherit' });
const dist = path.join(root, 'pages-dist');
fs.mkdirSync(dist, { recursive: true });
fs.cpSync(path.join(root, 'dist', 'assets'), path.join(dist, 'assets'), { recursive: true });
const fragment = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
if (!fragment.includes('<div id="app">')) throw new Error('Game root missing');
fs.writeFileSync(path.join(dist, 'index.html'), '<!doctype html>\n<html lang="zh-CN"><head>' + fragment.replace('<div id="app">', '</head><body><div id="app">') + '</body></html>');
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(dist, 'LICENSE'));
console.log('GitHub Pages artifact ready in pages-dist/');
