// KiCad .kicad_pcb → 포트폴리오 PCB 뷰어용 SVG. 외부 라이브러리 없이 S-식을 직접 읽는다.
//   node tools/pcb2svg.js <파일.kicad_pcb> <출력.svg>
// 한 파일 안에 층과 기능을 클래스로 나눠 담는다. 화면(style.css의 .pv-*)이 켜고 끈다.
//   층:   .L-edge(외곽) .L-fab(부품 외곽) .L-B(뒷면 동판) .L-F(앞면 동판) .L-th(관통 패드·비아)
//   기능: .fn-power .fn-usb .fn-ctrl .fn-keys .fn-led .fn-other (배선·패드의 넷 이름으로 나눈다)
// 치수는 mm 그대로 viewBox에 쓴다. 보드 정보는 data-* 속성으로 남긴다.
const fs = require('fs');
const [, , src, out] = process.argv;
const text = fs.readFileSync(src, 'utf8');

function parse(s) {
  let i = 0;
  const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  function node() {
    ws();
    if (s[i] === '(') { i++; const list = []; for (;;) { ws(); if (s[i] === ')') { i++; return list; } list.push(node()); } }
    if (s[i] === '"') { i++; let v = ''; while (s[i] !== '"') { if (s[i] === '\\') i++; v += s[i++]; } i++; return v; }
    let v = ''; while (i < s.length && !/[\s()]/.test(s[i])) v += s[i++];
    return v;
  }
  return node();
}
const root = parse(text);
const kids = (n, name) => n.filter((c) => Array.isArray(c) && c[0] === name);
const kid = (n, name) => kids(n, name)[0];
const num = Number;
const f2 = (v) => (Math.round(v * 1000) / 1000).toString();

// 넷 번호 → 이름 (KiCad 6~8은 번호, 9~10은 이름을 직접 쓴다)
const netNames = {};
for (const n of kids(root, 'net')) netNames[n[1]] = n[2];
const netOf = (node) => { const n = kid(node, 'net'); if (!n) return ''; return n.length > 2 ? n[2] : (netNames[n[1]] ?? n[1]); };

// 넷 이름으로 기능 나누기
function fn(net) {
  if (!net) return 'fn-other';
  if (/^(GND|AGND|\+?\d+V\d*|\+5V|\+3V3|\+1V8|VBUS|VCC|VDD\w*|VIN)$|VBUS|VCAP|VDDA|VREF/i.test(net)) return 'fn-power';
  if (/(^D[NP](-\d+)?$|^FS_|^HS_|USB|^STP$|^DIR$|^NXT$|^DATA\d$|^CLK$|RBIAS|ULPI|D[+-])/i.test(net)) return 'fn-usb';
  if (/(DIN|DOUT|LED|RGB)/i.test(net)) return 'fn-led';
  if (/(NRST|BOOT|SWD|SWCLK|SWO|UART|_TX$|_RX$|SCL|SDA|XI\)|XO\)|PH0|PH1|OSC|RESET|CRYSTAL)/i.test(net)) return 'fn-ctrl';
  if (/^(SW\d+|ROW\d*|COL\d*|MOSI\d*|MISO\d*|R\d+|C\d+|K\d+)$|ROW|COL|KEY/i.test(net)) return 'fn-keys';
  return 'fn-other';
}

const groups = { edge: [], fab: [], B: [], F: [], th: [] };
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
const grow = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };

// 보드 외곽
for (const g of [...kids(root, 'gr_line'), ...kids(root, 'gr_arc'), ...kids(root, 'gr_rect')]) {
  if (kid(g, 'layer')?.[1] !== 'Edge.Cuts') continue;
  const st = kid(g, 'start'), en = kid(g, 'end'), md = kid(g, 'mid');
  const [x1, y1, x2, y2] = [num(st[1]), num(st[2]), num(en[1]), num(en[2])];
  grow(x1, y1); grow(x2, y2);
  if (g[0] === 'gr_rect') groups.edge.push(`<rect x="${f2(Math.min(x1, x2))}" y="${f2(Math.min(y1, y2))}" width="${f2(Math.abs(x2 - x1))}" height="${f2(Math.abs(y2 - y1))}"/>`);
  else if (md) {
    const [mx, my] = [num(md[1]), num(md[2])];
    const d = 2 * (x1 * (my - y2) + mx * (y2 - y1) + x2 * (y1 - my));
    const ux = ((x1 * x1 + y1 * y1) * (my - y2) + (mx * mx + my * my) * (y2 - y1) + (x2 * x2 + y2 * y2) * (y1 - my)) / d;
    const uy = ((x1 * x1 + y1 * y1) * (x2 - mx) + (mx * mx + my * my) * (x1 - x2) + (x2 * x2 + y2 * y2) * (mx - x1)) / d;
    const r = Math.hypot(x1 - ux, y1 - uy);
    const sweep = (mx - x1) * (y2 - y1) - (my - y1) * (x2 - x1) < 0 ? 1 : 0;
    groups.edge.push(`<path d="M${f2(x1)} ${f2(y1)} A${f2(r)} ${f2(r)} 0 0 ${sweep} ${f2(x2)} ${f2(y2)}"/>`);
  } else groups.edge.push(`<path d="M${f2(x1)} ${f2(y1)} L${f2(x2)} ${f2(y2)}"/>`);
}

// 배선
const segs = [...kids(root, 'segment'), ...kids(root, 'arc')];
for (const s of segs) {
  const a = kid(s, 'start'), b = kid(s, 'end'), m = kid(s, 'mid'), l = kid(s, 'layer')[1];
  const side = l.startsWith('B.') ? 'B' : 'F';
  const d = m ? `M${f2(num(a[1]))} ${f2(num(a[2]))} Q${f2(num(m[1]))} ${f2(num(m[2]))} ${f2(num(b[1]))} ${f2(num(b[2]))}` : `M${f2(num(a[1]))} ${f2(num(a[2]))} L${f2(num(b[1]))} ${f2(num(b[2]))}`;
  groups[side].push(`<path class="trk ${fn(netOf(s))}" stroke-width="${f2(num(kid(s, 'width')[1]))}" d="${d}"/>`);
}

// 부품: 외곽(Fab)·패드
const rot = (x, y, deg) => { const r = (deg * Math.PI) / 180; return [x * Math.cos(r) + y * Math.sin(r), -x * Math.sin(r) + y * Math.cos(r)]; };
let fpCount = 0;
for (const fp of kids(root, 'footprint')) {
  fpCount++;
  const at = kid(fp, 'at'); const fx = num(at[1]), fy = num(at[2]), fr = num(at[3] || 0);
  const side = kid(fp, 'layer')[1].startsWith('B.') ? 'B' : 'F';
  const P = (x, y) => { const [rx, ry] = rot(num(x), num(y), fr); return [fx + rx, fy + ry]; };
  for (const ln of kids(fp, 'fp_line')) {
    if (!/Fab$/.test(kid(ln, 'layer')?.[1] || '')) continue;
    const [p1, p2] = [P(kid(ln, 'start')[1], kid(ln, 'start')[2]), P(kid(ln, 'end')[1], kid(ln, 'end')[2])];
    groups.fab.push(`<path class="s-${side}" d="M${f2(p1[0])} ${f2(p1[1])} L${f2(p2[0])} ${f2(p2[1])}"/>`);
  }
  for (const rc of kids(fp, 'fp_rect')) {
    if (!/Fab$/.test(kid(rc, 'layer')?.[1] || '')) continue;
    const s = kid(rc, 'start'), e = kid(rc, 'end');
    const pts = [[s[1], s[2]], [e[1], s[2]], [e[1], e[2]], [s[1], e[2]]].map(([x, y]) => P(x, y));
    groups.fab.push(`<path class="s-${side}" d="M${pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join(' L')} Z"/>`);
  }
  for (const pad of kids(fp, 'pad')) {
    const thru = pad[2] === 'thru_hole' || pad[2] === 'np_thru_hole';
    const pa = kid(pad, 'at'), sz = kid(pad, 'size'), shape = pad[3];
    const [cx, cy] = P(pa[1], pa[2]); const pr = num(pa[3] || 0);
    const w = num(sz[1]), h = num(sz[2] || sz[1]);
    const cls = `pad ${fn(netOf(pad))}`;
    let el;
    if (shape === 'circle' || (shape === 'oval' && w === h)) el = `<circle class="${cls}" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(w / 2)}"/>`;
    else {
      const rr = shape === 'oval' ? Math.min(w, h) / 2 : shape === 'roundrect' ? Math.min(w, h) * num(kid(pad, 'roundrect_rratio')?.[1] || 0.25) : 0;
      el = `<rect class="${cls}" x="${f2(cx - w / 2)}" y="${f2(cy - h / 2)}" width="${f2(w)}" height="${f2(h)}" rx="${f2(rr)}" transform="rotate(${f2(-pr)} ${f2(cx)} ${f2(cy)})"/>`;
    }
    const drill = kid(pad, 'drill');
    const hole = drill && num(drill[1]) > 0 ? `<circle class="hole" cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(num(drill[1]) / 2)}"/>` : '';
    (thru ? groups.th : groups[side]).push(el + hole);
  }
}

// 비아
const vias = kids(root, 'via');
for (const v of vias) {
  const at = kid(v, 'at'), sz = num(kid(v, 'size')[1]), dr = num(kid(v, 'drill')?.[1] || sz / 2);
  groups.th.push(`<circle class="via ${fn(netOf(v))}" cx="${f2(num(at[1]))}" cy="${f2(num(at[2]))}" r="${f2(sz / 2)}"/><circle class="hole" cx="${f2(num(at[1]))}" cy="${f2(num(at[2]))}" r="${f2(dr / 2)}"/>`);
}

const pad = 3, W = maxX - minX, H = maxY - minY;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="pv-svg" viewBox="${f2(minX - pad)} ${f2(minY - pad)} ${f2(W + 2 * pad)} ${f2(H + 2 * pad)}" data-w="${f2(W)}" data-h="${f2(H)}" data-tracks="${segs.length}" data-vias="${vias.length}" data-parts="${fpCount}">
<g class="L-fab">${groups.fab.join('')}</g>
<g class="L-B">${groups.B.join('')}</g>
<g class="L-F">${groups.F.join('')}</g>
<g class="L-th">${groups.th.join('')}</g>
<g class="L-edge">${groups.edge.join('')}</g>
</svg>`;
fs.writeFileSync(out, svg);
const fns = {}; for (const m of svg.matchAll(/trk (fn-\w+)/g)) fns[m[1]] = (fns[m[1]] || 0) + 1;
console.log(`${out}: 보드 ${f2(W)} × ${f2(H)} mm, 배선 ${segs.length}, 비아 ${vias.length}, 부품 ${fpCount}, 기능별 배선 ${JSON.stringify(fns)}, ${(svg.length / 1024).toFixed(0)} KB`);
