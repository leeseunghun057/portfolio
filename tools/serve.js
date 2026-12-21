// 변환 작업용 로컬 서버 (공개 페이지에는 쓰지 않는다).
//   node tools/serve.js [포트]           portfolio 폴더를 정적으로 보여 준다 (기본 8781)
//   GET  /step?f=<절대 경로>             변환할 STEP 파일을 읽어 준다 (.stp/.step만)
//   POST /save?name=<파일 이름>          변환 결과를 assets/model/에 저장한다
// 127.0.0.1에서만 연다.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'model');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/step') {
    const f = u.searchParams.get('f') || '';
    if (!/\.(stp|step)$/i.test(f) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
    return fs.createReadStream(f).pipe(res);
  }
  if (u.pathname === '/save' && req.method === 'POST') {
    // 모델(.bin/.json)은 assets/model/, 선화 그림(.png, tools/snap.html)은 assets/line/
    const name = path.basename(u.searchParams.get('name') || '');
    if (!/^[\w.-]+\.(bin|json|png)$/.test(name)) { res.writeHead(400); return res.end(); }
    const dir = name.endsWith('.png') ? path.join(ROOT, 'assets', 'line') : OUT;
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), Buffer.concat(chunks)); res.writeHead(200); res.end('ok'); console.log('saved', name, Buffer.concat(chunks).length); });
    return;
  }
  const file = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(Number(process.argv[2]) || 8781, '127.0.0.1', () => console.log('portfolio tools on', Number(process.argv[2]) || 8781));
