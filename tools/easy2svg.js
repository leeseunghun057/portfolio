// EasyEDA 표준판(Std) 문서 JSON → 포트폴리오 뷰어용 SVG. 외부 라이브러리 없이 모양 문자열(~ 구분)을 직접 읽는다.
//   node tools/easy2svg.js pcb <PCB.json> <출력.svg>   층 클래스는 pcb2svg.js와 같다(.L-edge .L-fab .L-B .L-F .L-th, 기능 .fn-*)
//   node tools/easy2svg.js sch <회로도.json> <출력.svg> KiCad 회로도 내보내기와 비슷한 색(선 청록, 부품 적갈색)
// 입력은 EasyEDA 문서의 dataStr({head, canvas, shape}). EasyEDA 클라이언트 캐시(result.dataStr / result.schematics[0].dataStr)도 받는다.
// 실크(층 3·4)는 그리지 않는다. 단위: PCB 1 = 10 mil = 0.254 mm, 회로도는 EasyEDA 픽셀 그대로.
const fs = require('fs');
const [, , kind, src, out] = process.argv;
let doc = JSON.parse(fs.readFileSync(src, 'utf8'));
if (doc.result) doc = doc.result;
if (doc.schematics) doc = doc.schematics[0].dataStr;
if (doc.dataStr) doc = doc.dataStr;
const f2 = (v) => (Math.round(v * 1000) / 1000).toString();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 모양 목록 펼치기: LIB(부품) 안의 모양은 #@$로 이어져 있고 좌표는 이미 절대값
const flat = [];
for (const s of doc.shape) {
  if (s.startsWith('LIB~')) { const [, ...subs] = s.split('#@$'); flat.push(['LIB', s]); for (const x of subs) flat.push(['SUB', x]); } else flat.push(['TOP', s]);
}

if (kind === 'pcb') {
  const U = 0.254;
  const fn = (net) => {
    if (!net) return 'fn-other';
    if (/^(GND|VBUS|VCC|\+?\d+V\d*|3V3|5V|VDD\w*|VIN|1V1)$/i.test(net) || /VBUS|VREG|IOVDD|DVDD/i.test(net)) return 'fn-power';
    if (/USB|^D[+-]$|^DP\d?$|^DN\d?$|^D[PN]$|CC\d/i.test(net)) return 'fn-usb';
    if (/LED|RGB|DIN|DOUT/i.test(net)) return 'fn-led';
    if (/RUN|BOOT|SWD|SWCLK|QSPI|XIN|XOUT|XTAL|RESET|CS$/i.test(net)) return 'fn-ctrl';
    if (/ROW|COL|KEY/i.test(net)) return 'fn-keys';
    return 'fn-other';
  };
  const G = { edge: [], fab: [], B: [], F: [], th: [], pourB: [], pourF: [] };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const grow = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
  const pts = (str) => { const a = str.trim().split(/[\s,]+/).map(Number); const r = []; for (let i = 0; i + 1 < a.length; i += 2) r.push([a[i] * U, a[i + 1] * U]); return r; };
  // SVG 경로(M L A Q Z) 좌표를 mm로
  const scalePath = (d) => d.replace(/([MLAQCZHV])|(-?\d*\.?\d+(?:e-?\d+)?)/gi, (m, cmd, n) => (cmd ? cmd : f2(Number(n) * U))).replace(/A\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/gi, (m, rx, ry, rot, la, sw) => `A ${rx} ${ry} ${Number(rot) / U} ${Math.round(Number(la) / U)} ${Math.round(Number(sw) / U)}`);
  let tracks = 0, vias = 0, parts = 0;
  for (const [where, s] of flat) {
    const f = s.split('~'), t = f[0];
    if (t === 'LIB') { parts++; continue; }
    if (t === 'TRACK') {
      const w = Number(f[1]) * U, layer = f[2], net = f[3], p = pts(f[4]);
      const d = 'M' + p.map(([x, y]) => `${f2(x)} ${f2(y)}`).join(' L');
      if (layer === '10') { p.forEach(([x, y]) => grow(x, y)); G.edge.push(`<path d="${d}"/>`); }
      else if (layer === '1' || layer === '2') { if (where === 'TOP') tracks++; G[layer === '1' ? 'F' : 'B'].push(`<path class="trk ${fn(net)}" stroke-width="${f2(w)}" d="${d}"/>`); }
      else if (layer === '12' && where === 'SUB') G.fab.push(`<path class="s-B" d="${d}"/>`);
    } else if (t === 'ARC') {
      const layer = f[2];
      if (layer === '10') G.edge.push(`<path d="${scalePath(f[4])}"/>`);
      else if (layer === '1' || layer === '2') G[layer === '1' ? 'F' : 'B'].push(`<path class="trk ${fn(f[3])}" stroke-width="${f2(Number(f[1]) * U)}" d="${scalePath(f[4])}"/>`);
    } else if (t === 'CIRCLE') {
      if (f[5] === '12') G.fab.push(`<circle class="s-B" cx="${f2(f[1] * U)}" cy="${f2(f[2] * U)}" r="${f2(f[3] * U)}"/>`);
    } else if (t === 'VIA') {
      vias++;
      const [x, y, dia, net, hr] = [f[1] * U, f[2] * U, f[3] * U, f[4], f[5] * U];
      G.th.push(`<circle class="via ${fn(net)}" cx="${f2(x)}" cy="${f2(y)}" r="${f2(dia / 2)}"/><circle class="hole" cx="${f2(x)}" cy="${f2(y)}" r="${f2(hr)}"/>`);
    } else if (t === 'HOLE') {
      G.th.push(`<circle class="hole" cx="${f2(f[1] * U)}" cy="${f2(f[2] * U)}" r="${f2(f[3] * U)}"/>`);
    } else if (t === 'PAD') {
      const [shape, x, y, w, h, layer, net, , hr, poly, rot] = [f[1], f[2] * U, f[3] * U, f[4] * U, f[5] * U, f[6], f[7], f[8], f[9] * U, f[10], Number(f[11] || 0)];
      const cls = `pad ${fn(net)}`;
      let el;
      if (shape === 'ELLIPSE') el = `<circle class="${cls}" cx="${f2(x)}" cy="${f2(y)}" r="${f2(w / 2)}"/>`;
      else if ((shape === 'RECT' || shape === 'POLYGON') && poly && poly.trim()) el = `<path class="${cls}" d="M${pts(poly).map(([a, b]) => `${f2(a)} ${f2(b)}`).join(' L')} Z"/>`;
      else el = `<rect class="${cls}" x="${f2(x - w / 2)}" y="${f2(y - h / 2)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(shape === 'OVAL' ? Math.min(w, h) / 2 : 0)}" transform="rotate(${f2(rot)} ${f2(x)} ${f2(y)})"/>`;
      const hole = hr > 0 ? `<circle class="hole" cx="${f2(x)}" cy="${f2(y)}" r="${f2(hr)}"/>` : '';
      (layer === '11' ? G.th : layer === '1' ? G.F : G.B).push(el + hole);
    } else if (t === 'SOLIDREGION') {
      const layer = f[1];
      if (layer === '1' || layer === '2') G[layer === '1' ? 'F' : 'B'].push(`<path class="pad ${fn(f[2])}" d="${scalePath(f[3])}"/>`);
    } else if (t === 'COPPERAREA') {
      // 채운 결과(열 10번째 칸, JSON 경로 목록). 다른 보드 그림처럼 채움은 그리지 않아 출력에서 뺀다(G.pour*)
      let fill = []; try { fill = JSON.parse(f[10] || '[]'); } catch { fill = []; }
      const d = fill.flat(Infinity).filter((x) => typeof x === 'string').map(scalePath).join(' ');
      if (d) G[f[2] === '1' ? 'pourF' : 'pourB'].push(`<path class="pour ${fn(f[3])}" fill-rule="evenodd" d="${d}"/>`);
    }
  }
  const pad = 3, W = maxX - minX, H = maxY - minY;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="pv-svg" viewBox="${f2(minX - pad)} ${f2(minY - pad)} ${f2(W + 2 * pad)} ${f2(H + 2 * pad)}" data-w="${f2(W)}" data-h="${f2(H)}" data-tracks="${tracks}" data-vias="${vias}" data-parts="${parts}">
<g class="L-fab">${G.fab.join('')}</g>
<g class="L-B">${G.B.join('')}</g>
<g class="L-F">${G.F.join('')}</g>
<g class="L-th">${G.th.join('')}</g>
<g class="L-edge">${G.edge.join('')}</g>
</svg>`;
  fs.writeFileSync(out, svg);
  console.log(`${out}: 보드 ${f2(W)} × ${f2(H)} mm, 배선 ${tracks}, 비아 ${vias}, 부품 ${parts}, ${(svg.length / 1024).toFixed(0)} KB`);
} else {
  // 회로도: 선 청록, 부품 몸체 적갈색, 핀 붉은색, 글자는 종류별 (KiCad 회로도 내보내기 색에 맞춤)
  const C = { wire: '#006464', body: '#840000', pin: '#A90000', label: '#840000', text: '#0000C2', pinName: '#006464', pinNum: '#A90000' };
  const o = [];
  const ptsStr = (s) => s.trim().split(/[\s,]+/).map(Number);
  const poly = (s, col, w = 1, fill = 'none') => { const a = ptsStr(s); const d = []; for (let i = 0; i + 1 < a.length; i += 2) d.push(`${a[i]} ${a[i + 1]}`); return `<polyline points="${d.join(' ')}" fill="${fill}" stroke="${col}" stroke-width="${w}"/>`; };
  const fs2 = (v) => { const n = parseFloat(v); return Number.isNaN(n) ? 7 : n * 1.15; };
  const anchor = (a) => (a === 'end' ? 'end' : a === 'middle' ? 'middle' : 'start');
  const text = (x, y, rot, str, a, size, col) => `<text x="${x}" y="${y}" fill="${col}" font-size="${f2(size)}" text-anchor="${anchor(a)}"${Number(rot) ? ` transform="rotate(${-Number(rot)} ${x} ${y})"` : ''}>${esc(str)}</text>`;
  for (const [where, s] of flat) {
    if (s.startsWith('LIB~')) continue;
    if (s.startsWith('F~')) { // 넷 표시: 이름 + 모양
      const [head, at, lab, ...shapes] = s.split('^^');
      const L = lab.split('~');
      if (L[6] !== '0') o.push(text(L[2], L[3], L[4], L[0], L[5], fs2(L[8]), C.label));
      for (const sh of shapes) { const g = sh.split('~'); if (g[0] === 'PL' || g[0] === 'PG') o.push(poly(g[1], C.label, 1)); else if (g[0] === 'E') o.push(`<ellipse cx="${g[1]}" cy="${g[2]}" rx="${g[3]}" ry="${g[4]}" fill="none" stroke="${C.label}"/>`); }
      continue;
    }
    if (s.startsWith('P~')) { // 핀: 선 · 이름 · 번호
      const seg = s.split('^^');
      const [d, ] = seg[2].split('~');
      o.push(`<path d="${d}" stroke="${C.pin}" stroke-width="1" fill="none"/>`);
      const nm = seg[3].split('~'), nb = seg[4].split('~');
      if (nm[0] === '1') o.push(text(nm[1], nm[2], nm[3], nm[4], nm[5], fs2(nm[7]), C.pinName));
      if (nb[0] === '1') o.push(text(nb[1], nb[2], nb[3], nb[4], nb[5], fs2(nb[7]), C.pinNum));
      const dot = seg[5]?.split('~'); if (dot && dot[0] === '1') o.push(`<circle cx="${dot[1]}" cy="${dot[2]}" r="2" fill="none" stroke="${C.pin}"/>`);
      continue;
    }
    const f = s.split('~'), t = f[0], col = where === 'SUB' ? C.body : C.wire;
    if (t === 'W') o.push(poly(f[1], C.wire, 1));
    else if (t === 'PL') o.push(poly(f[1], col, 1));
    else if (t === 'PG') o.push(poly(f[1], col, 1, f[5] && f[5] !== 'none' ? col : 'none'));
    else if (t === 'R') o.push(`<rect x="${f[1]}" y="${f[2]}" rx="${f[3] || 0}" ry="${f[4] || 0}" width="${f[5]}" height="${f[6]}" fill="${where === 'SUB' ? '#FFFFC2' : 'none'}" fill-opacity="0.5" stroke="${col}"/>`);
    else if (t === 'E') o.push(`<ellipse cx="${f[1]}" cy="${f[2]}" rx="${f[3]}" ry="${f[4]}" fill="none" stroke="${col}"/>`);
    else if (t === 'A') o.push(`<path d="${f[1]}" fill="none" stroke="${col}"/>`);
    else if (t === 'J') o.push(`<circle cx="${f[1]}" cy="${f[2]}" r="${f[3]}" fill="${C.wire}"/>`);
    else if (t === 'O') o.push(`<path d="${f[4]}" stroke="${C.text}" fill="none"/>`);
    else if (t === 'T') { if (f[13] !== '0') o.push(text(f[2], f[3], f[4], f[12], f[14], fs2(f[7]), where === 'SUB' ? (f[1] === 'P' ? C.body : C.pinName) : C.text)); }
  }
  const b = doc.BBox, pad = 20;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x - pad} ${b.y - pad} ${b.width + 2 * pad} ${b.height + 2 * pad}" width="${b.width + 2 * pad}" height="${b.height + 2 * pad}" font-family="Arial, sans-serif" stroke-linecap="round" stroke-linejoin="round">
${o.join('\n')}
</svg>`;
  fs.writeFileSync(out, svg);
  console.log(`${out}: 모양 ${o.length}개, ${(svg.length / 1024).toFixed(0)} KB`);
}
