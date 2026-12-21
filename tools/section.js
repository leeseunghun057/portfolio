// STEP 선화 모델(assets/model/<이름>.json/.bin)을 평면 X = 값으로 잘라 단면 SVG를 만들고, 부품마다 부피를 잰다.
// 쓰기: node tools/section.js <모델 이름> <X mm> <출력.svg> [라벨 JSON] [flip]
//   라벨 JSON: { "<부품 이름>": ["표시 이름", "fill 종류(metal|brass|plastic|al|al-w|none)", 번호] }
//   번호가 있으면 부품 안쪽 한 점에서 위(높은 부품) 또는 아래(낮은 부품) 여백으로 지시선 + 번호 원을 단다.
// 좌표: 모델 mm, +Z 위, 앞 −Y. 그림은 오른쪽이 앞 (자세히 창의 모서리 상세와 같은 방향).
const fs = require('fs');
const [, , name, xArg, out, labelArg, flipArg] = process.argv;
const FLIP = flipArg === 'flip'; // 모델의 앞이 +Y이면 flip: 그림은 늘 오른쪽이 앞
const X0 = Number(xArg);
const j = JSON.parse(fs.readFileSync(`assets/model/${name}.json`, 'utf8'));
const bin = fs.readFileSync(`assets/model/${name}.bin`);
const ab = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength);
const labels = labelArg ? JSON.parse(fs.readFileSync(labelArg, 'utf8')) : {};

const vols = {};
const cuts = [];
for (const p of j.parts) {
  const pos = new Float32Array(ab, p.pos[0], p.pos[1]);
  const idx = new Uint32Array(ab, p.idx[0], p.idx[1]);
  const V = (i) => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]];
  let vol = 0; const segs = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = V(idx[t]), b = V(idx[t + 1]), c = V(idx[t + 2]);
    vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
    // 삼각형과 평면 x = X0의 교선
    const pts = [];
    for (const [u, v] of [[a, b], [b, c], [c, a]]) {
      const du = u[0] - X0, dv = v[0] - X0;
      if ((du < 0) !== (dv < 0)) { const k = du / (du - dv); pts.push([u[1] + (v[1] - u[1]) * k, u[2] + (v[2] - u[2]) * k]); }
    }
    if (pts.length === 2) segs.push(pts);
  }
  vols[p.name] = Math.abs(vol) / 1000; // cm³
  if (segs.length) cuts.push({ name: p.name, segs });
}

// 선분을 이어 닫힌 고리로
const key = (q) => `${q[0].toFixed(3)},${q[1].toFixed(3)}`;
function loops(segs) {
  const adj = new Map();
  const add = (k, i) => { if (!adj.has(k)) adj.set(k, []); adj.get(k).push(i); };
  segs.forEach(([a, b], i) => { add(key(a), i); add(key(b), i); });
  const used = new Uint8Array(segs.length), res = [];
  for (let s = 0; s < segs.length; s++) {
    if (used[s]) continue;
    used[s] = 1; const ring = [segs[s][0], segs[s][1]]; let cur = segs[s][1];
    for (;;) {
      const nx = (adj.get(key(cur)) || []).find((i) => !used[i]);
      if (nx === undefined) break;
      used[nx] = 1; const [a, b] = segs[nx]; cur = key(a) === key(cur) ? b : a; ring.push(cur);
    }
    res.push(ring);
  }
  return res;
}

const S = 6.2, pad = 96, padV = 64, padB = 112;
let y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
for (const c of cuts) for (const [a, b] of c.segs) for (const q of [a, b]) { y0 = Math.min(y0, q[0]); y1 = Math.max(y1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
const W = (y1 - y0) * S + pad * 2, H = (z1 - z0) * S + padV + padB;
const X = (q) => pad + (FLIP ? q[0] - y0 : y1 - q[0]) * S, Y = (q) => padV + (z1 - q[1]) * S;
const px = (q) => `${X(q).toFixed(1)} ${Y(q).toFixed(1)}`;
// 부품 안쪽 한 점: 가로선 여러 높이에서 교차 구간 중 가장 넓은 구간의 가운데
function inside(segs) {
  let best = null;
  let za = Infinity, zb = -Infinity;
  for (const [a, b] of segs) { za = Math.min(za, a[1], b[1]); zb = Math.max(zb, a[1], b[1]); }
  for (let k = 1; k < 8; k++) {
    const z = za + (zb - za) * k / 8, xs = [];
    for (const [a, b] of segs) if ((a[1] < z) !== (b[1] < z)) xs.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]));
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) { const w = xs[i + 1] - xs[i]; if (!best || w > best.w) best = { w, q: [(xs[i] + xs[i + 1]) / 2, z] }; }
  }
  return best && best.q;
}
const paths = cuts.map((c) => {
  const [label, fill] = labels[c.name] || [c.name, 'none'];
  const d = loops(c.segs).map((r) => `M${r.map(px).join(' L')} Z`).join(' ');
  return `<path class="sec ${fill}" data-part="${c.name}" d="${d}"><title>${label}</title></path>`;
}).join('\n  ');
// 번호 원: 높은 부품은 위, 낮은 부품은 아래 여백에. 같은 줄에서 겹치지 않게 x를 민다
const tags = cuts.map((c) => ({ c, no: (labels[c.name] || [])[2], q: inside(c.segs) })).filter((t) => t.no && t.q);
const rows = { up: [], dn: [] };
for (const t of tags) (t.q[1] > (z0 + z1) / 2 - 4 ? rows.up : rows.dn).push(t);
let callouts = '';
for (const [dir, list] of Object.entries(rows)) {
  list.sort((a, b) => X(a.q) - X(b.q));
  let last = -Infinity;
  for (const t of list) {
    const ax = X(t.q), ay = Y(t.q);
    const cx = Math.max(ax, last + 30); last = cx;
    const cy = dir === 'up' ? padV - 34 : Y([0, z0]) + 34;
    callouts += `<g class="tag" data-no="${t.no}"><circle class="dot" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2.2"/><path class="ld" d="M${ax.toFixed(1)} ${ay.toFixed(1)} L${cx.toFixed(1)} ${(cy + (dir === 'up' ? 11 : -11)).toFixed(1)}"/><circle class="bb" cx="${cx.toFixed(1)}" cy="${cy}" r="11"/><text x="${cx.toFixed(1)}" y="${cy + 4}" text-anchor="middle">${t.no}</text></g>`;
  }
}
// 치수: 왼쪽 높이, 아래 깊이 (모델 외곽)
const dimH = (() => { const x = pad - 46, ya = Y([0, z0]), yb = Y([0, z1]); return `<g class="dim"><path d="M${x} ${ya} V${yb} M${x - 6} ${ya} h12 M${x - 6} ${yb} h12 M${x - 5} ${ya + 5} l10 -10 M${x - 5} ${yb + 5} l10 -10"/><text x="${x - 10}" y="${(ya + yb) / 2}" text-anchor="middle" transform="rotate(-90 ${x - 10} ${(ya + yb) / 2})">${(z1 - z0).toFixed(2)}</text></g>`; })();
const dimD = (() => { const y = H - 24, xa = Math.min(X([y1, 0]), X([y0, 0])), xb = Math.max(X([y1, 0]), X([y0, 0])); return `<g class="dim"><path d="M${xa} ${y} H${xb} M${xa} ${y - 6} v12 M${xb} ${y - 6} v12 M${xa - 5} ${y + 5} l10 -10 M${xb - 5} ${y + 5} l10 -10"/><text x="${(xa + xb) / 2}" y="${y - 8}" text-anchor="middle">${(y1 - y0).toFixed(2)}</text><text class="end" x="${xb + 10}" y="${y + 4}">FRONT →</text></g>`; })();
const style = `<style>
  .sec{stroke:#141414;stroke-width:1.4;stroke-linejoin:round;fill-rule:evenodd;fill:#F7F7F5}
  .sec.al{fill:url(#h-al)} .sec.al-w{fill:url(#h-alw)} .sec.metal{fill:url(#h-st)} .sec.brass{fill:url(#h-br)} .sec.plastic{fill:#e7e7e3}
  .ld,.dim path{stroke:#141414;stroke-width:1;fill:none} .dot{fill:#141414} .bb{fill:#F7F7F5;stroke:#141414;stroke-width:1.2}
  text{font:500 13px 'JetBrains Mono',ui-monospace,monospace;fill:#141414} .dim text{font-size:12px;fill:#666} .dim .end{font-size:11px}
</style>
<defs>
  <pattern id="h-al" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F7F7F5"/><path d="M0 0 V8" stroke="#141414" stroke-width="0.9"/></pattern>
  <pattern id="h-alw" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#F7F7F5"/><path d="M0 0 V14" stroke="#141414" stroke-width="0.6"/></pattern>
  <pattern id="h-st" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#F7F7F5"/><path d="M0 0 V6 M3 0 V6" stroke="#141414" stroke-width="0.7"/></pattern>
  <pattern id="h-br" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#F7F7F5"/><path d="M0 0 V8 M0 4 H8" stroke="#141414" stroke-width="0.7"/></pattern>
</defs>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" data-x="${X0}" data-scale="${S}" data-origin="${y1.toFixed(2)},${z1.toFixed(2)}">
  ${style}
  ${paths}
  ${dimH}${dimD}
  ${callouts}
</svg>
`;
fs.writeFileSync(out, svg);
console.log(JSON.stringify({ x: X0, box: [y0, y1, z0, z1].map((v) => +v.toFixed(2)), vols: Object.fromEntries(Object.entries(vols).map(([k, v]) => [k, +v.toFixed(2)])) }, null, 1));
