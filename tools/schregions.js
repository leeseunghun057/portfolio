// KiCad 회로도(.kicad_sch, 한 장)에서 기능 구역(전원·MCU·USB·키·LED·커넥터)의 사각형을 계산한다.
//   node tools/schregions.js <파일.kicad_sch> <출력.json>
// 부품 종류로 씨앗을 정하고(STM32 = MCU, USB3300 = USB …), 가까운 부품끼리(25 mm 안) 묶은 뒤
// 각 묶음을 씨앗이 가장 많은 기능으로 이름 붙인다. 회로도 SVG의 viewBox가 mm라 그대로 쓴다.
const fs = require('fs');
const [, , src, out] = process.argv;
const s = fs.readFileSync(src, 'utf8');

// 라이브러리 심볼 크기: 핀 끝점과 사각형 모서리의 범위 (라이브러리 좌표는 y가 위로)
const libBox = {};
// lib_symbols 구역 = 첫 '(lib_symbols'부터 첫 배치 심볼 '(symbol (lib_id'까지. 하위 단위("이름_0_1")의 점은 위 심볼("라이브러리:이름")에 모은다.
const libSec = s.slice(s.indexOf('(lib_symbols'), s.search(/\(symbol\s*\(lib_id/));
let cur = null;
const libPts = {};
for (const part of libSec.split('(symbol "').slice(1)) {
  const name = part.slice(0, part.indexOf('"'));
  if (name.includes(':')) cur = name;
  if (!cur) continue;
  const pts = (libPts[cur] ??= []);
  for (const m of part.matchAll(/\(pin [a-z_]+ [a-z_]+\s*\(at ([-\d.]+) ([-\d.]+)/g)) pts.push([+m[1], +m[2]]);
  for (const m of part.matchAll(/\((?:start|end) ([-\d.]+) ([-\d.]+)\)/g)) pts.push([+m[1], +m[2]]);
}
for (const [name, pts] of Object.entries(libPts)) {
  if (pts.length) libBox[name] = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];
}
const syms = [];
const re = /\(symbol\s*\(lib_id "([^"]+)"\)\s*\(at ([-\d.]+) ([-\d.]+) ?([-\d.]*)\)[\s\S]*?\(property "Reference" "([^"]+)"/g;
let m;
while ((m = re.exec(s))) {
  const id = m[1], lib = id.split(':').pop(), ref = m[5];
  if (ref.startsWith('#')) continue; // 전원 기호(GND, +5V)는 위치만 흩어져 있어 뺀다
  const x = Number(m[2]), y = Number(m[3]), rot = ((Number(m[4]) || 0) * Math.PI) / 180;
  const lb = libBox[id] || [-2.54, -2.54, 2.54, 2.54];
  // 회로도 좌표(y 아래로)로: (lx, -ly)를 회전해 기준점에 더한다
  const cs = [[lb[0], lb[1]], [lb[2], lb[1]], [lb[2], lb[3]], [lb[0], lb[3]]].map(([lx, ly]) => {
    const X = lx * Math.cos(rot) + ly * Math.sin(rot), Y = -(-lx * Math.sin(rot) + ly * Math.cos(rot));
    return [x + X, y + Y];
  });
  syms.push({ lib, ref, x, y, b: [Math.min(...cs.map((q) => q[0])), Math.min(...cs.map((q) => q[1])), Math.max(...cs.map((q) => q[0])), Math.max(...cs.map((q) => q[1]))] });
}
const CATS = [
  ['MCU', '마이크로컨트롤러', /STM32|RP20|ATMEGA|nRF|Crystal|XTAL/i],
  ['USB', 'USB · PHY', /USB|TS3USB|ESD|TPD|USBLC|Type-?C|HRO/i],
  ['POWER', '전원', /AMS1117|LDO|XC62|ME62|AP2112|Regulator|TLV|MIC5|LM1117|Fuse|Polyfuse/i],
  ['LED', 'RGB LED', /WS2812|SK6812|LED/i],
  ['KEYS', '키 스위치', /MX_|SW_|Switch|stab|Diode|1N4148/i],
  ['IO', '커넥터', /Conn_|Header|JST/i],
];
const catOf = (sym) => (CATS.find(([, , rx]) => rx.test(sym.lib)) || [null])[0];
syms.forEach((x) => { x.cat = catOf(x); });

// 가까운 부품끼리 묶기 (심볼 사각형 사이 10 mm 안이면 한 묶음)
const TH = 10, parent = syms.map((_, i) => i);
const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
for (let i = 0; i < syms.length; i++) for (let j = i + 1; j < syms.length; j++) {
  if (gap(syms[i].b, syms[j].b) < TH) parent[find(i)] = find(j);
}
const clusters = {};
function gap(a, b) { const dx = Math.max(0, a[0] - b[2], b[0] - a[2]), dy = Math.max(0, a[1] - b[3], b[1] - a[3]); return Math.hypot(dx, dy); }
syms.forEach((x, i) => { (clusters[find(i)] ??= []).push(x); });

// 묶음 이름: 씨앗이 많은 기능. 씨앗 없는 묶음(커패시터만 등)은 가장 가까운 이름 있는 묶음에 붙인다.
const named = [], loose = [];
for (const c of Object.values(clusters)) {
  const votes = {}; c.forEach((x) => { if (x.cat) votes[x.cat] = (votes[x.cat] || 0) + (x.cat === 'MCU' || x.cat === 'POWER' ? 5 : 1); });
  const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
  (best ? named : loose).push({ cat: best?.[0], syms: c });
}
const bbox = (ss) => [Math.min(...ss.map((q) => q.b[0])), Math.min(...ss.map((q) => q.b[1])), Math.max(...ss.map((q) => q.b[2])), Math.max(...ss.map((q) => q.b[3]))];
// 씨앗 없는 묶음은 사각형 거리로 가장 가까운 이름 있는 묶음에 붙인다 (40 mm보다 멀면 버린다)
for (const c of loose) {
  const b = bbox(c.syms);
  const near = named.map((n) => [n, gap(bbox(n.syms), b)]).sort((x, y) => x[1] - y[1])[0];
  if (near && near[1] < 40) near[0].syms.push(...c.syms);
}
// 같은 기능의 묶음은 30 mm 안이거나, 같은 줄(세로 범위가 반 이상 겹침)에 200 mm 안이면 합친다.
// 그보다 떨어진 묶음(예: 보조 MCU)은 따로 구역이 된다.
const near2 = (a, b) => {
  const g = gap(a, b), ov = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), hmin = Math.min(a[3] - a[1], b[3] - b[1]);
  return g < 30 || (ov > hmin * 0.5 && g < 200);
};
let merged = true;
while (merged) {
  merged = false;
  outer: for (let i = 0; i < named.length; i++) for (let j = i + 1; j < named.length; j++) {
    if (named[i].cat === named[j].cat && near2(bbox(named[i].syms), bbox(named[j].syms))) {
      named[i].syms.push(...named[j].syms); named.splice(j, 1); merged = true; break outer;
    }
  }
}

// 부품 4개 미만인 작은 묶음(전원·USB는 2개 미만)은 40 mm 안의 가장 가까운 큰 묶음(기능 상관없이)에 붙이고, 없으면 뺀다.
const keep = (n) => n.syms.length >= 4 || ((n.cat === 'POWER' || n.cat === 'USB') && n.syms.length >= 2);
const big = named.filter(keep);
for (const n of named.filter((x) => !keep(x))) {
  const b = bbox(n.syms);
  const near = big.map((m) => [m, gap(bbox(m.syms), b)]).sort((x, y) => x[1] - y[1])[0];
  if (near && near[1] < 40) near[0].syms.push(...n.syms);
}
named.splice(0, named.length, ...big);
// 커넥터는 어느 MCU 묶음에 끼어 있어도(예: 보조 MCU F072의 SWD·버스 헤더) 커넥터 구역으로 옮긴다.
const isConn = (x) => x.cat === 'IO';
const connExtra = [];
for (const n of named) if (n.cat === 'MCU') { const c = n.syms.filter(isConn); if (c.length) { connExtra.push(c); n.syms = n.syms.filter((x) => !isConn(x)); } }

// 구역 (여백 5 mm). 한 기능은 한 구역: 떨어진 묶음이 여럿이면 사각형(boxes)을 여럿 가진 한 구역이 된다(예: USB·PHY).
// 예외: MCU는 칩마다 따로, 이름은 칩 이름(STM32H723 등). 커넥터 구역 사각형은 커넥터만 감싼다(옆의 디커플링 커패시터는 넣지 않는다).
const M = 5, r1 = (v) => Math.round(v * 10) / 10;
const rect = (ss) => { const [x0, y0, x1, y1] = bbox(ss); return [x0 - M, y0 - M, x1 - x0 + 2 * M, y1 - y0 + 2 * M].map(r1); };
const union = (bs) => { const x0 = Math.min(...bs.map((b) => b[0])), y0 = Math.min(...bs.map((b) => b[1])); return [x0, y0, Math.max(...bs.map((b) => b[0] + b[2])) - x0, Math.max(...bs.map((b) => b[1] + b[3])) - y0].map(r1); };
const regions = [];
for (const [key, label] of CATS) {
  const cs = named.filter((n) => n.cat === key && n.syms.length >= 2).sort((x, y) => y.syms.length - x.syms.length);
  if (key === 'MCU') {
    cs.forEach((c, k) => {
      const chip = c.syms.map((x) => x.lib.match(/STM32[A-Z]\d{3}|RP2040|nRF52\d+|ATMEGA\w+/i)?.[0]).find(Boolean);
      regions.push({ key: cs.length > 1 ? `MCU${k + 1}` : 'MCU', label: chip ? `MCU · ${chip.toUpperCase()}` : label, box: rect(c.syms), boxes: [rect(c.syms)], parts: c.syms.length });
    });
    continue;
  }
  const groups = key === 'IO' ? [...cs.map((c) => c.syms.filter(isConn)), ...connExtra].filter((g) => g.length) : cs.map((c) => c.syms);
  if (!groups.length) continue;
  const boxes = groups.map(rect);
  regions.push({ key, label, box: union(boxes), boxes, parts: groups.reduce((a, g) => a + g.length, 0) });
}
fs.writeFileSync(out, JSON.stringify(regions, null, 1));
console.log(out, regions.map((r) => `${r.key}(${r.parts}) ${r.box.join(',')}`).join(' | '));
