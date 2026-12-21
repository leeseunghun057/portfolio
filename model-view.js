// 첫 화면 모델: STEP에서 뽑은 면·모서리(assets/model/<이름>.json + .bin, tools/convert.html로 만든다)를
// 종이 위 먹선 선화로 그린다. 종이색 면이 뒤쪽 선을 가리고(숨은 선 제거), 꺾인 모서리만 먹선으로 긋는다.
// setProgress(0~1)로 부품을 explode 표의 방향으로 벌린다(분해도). 좌표는 STEP 그대로 (mm, +Z 위).
// 명암: 면은 종이색에 빛 방향에 따른 옅은 음영(평면 셰이딩)을 준다. 선화가 덩어리로 읽히게.
// 둘러보기(tour): 스크롤 앞부분에서 카메라가 낮은 옆 시점으로 내려가 하우징 아래 빈 공간(옆벽 사선 아래)을 보여 주고, 다시 올라오며 분해한다.
import * as THREE from 'three';

const INK = 0x141414, PAPER = 0xf7f7f5;

// options
//   model    'assets/model/h70' (.json/.bin)
//   camera   { eye: [x,y,z], target: [x,y,z], fov }  mm, 도
//   explode  { 부품이름: { v: [x,y,z], tag: '이름표' } }   v는 unit(mm) 배수. 표에 없는 부품은 그리지 않는다.
//   unit     분해 한 칸 길이 (mm)
//   pullBack 다 벌렸을 때 카메라가 물러나는 비율
//   facets   { parts: ['Bottom'] }  이 부품들은 STEP 면 경계(fedges)를 얇은 회색 선으로 더 긋는다
//   tour     { dir: [x,y,z] 낮은 시점 방향, target: [x,y,z] 그때 볼 곳, zoom: 다가가는 배율(1 = 모델 전체), dist: 거리 배율, down: [시작, 끝], up: [시작, 끝], explode: 분해 시작, at: [x,y,z] 이름표 자리, tag }
//            스크롤 진행(0~1)에서 down 구간에 낮은 시점으로 내려가고 up 구간에 돌아오며, explode부터 1까지 분해한다.
//   keyOf    부품 이름 → explode 표의 키 (접두사 · 버전 꼬리 떼기)
//   mir      { 키: [cx, cy, s] }  한 개만 든 부품을 x · y · xy로 뒤집어 넷으로 (s: x로 뒤집은 복제를 z로 기울이는 기울기)
//   xf       { 키: [dx, dy, dz, sx, sy, sz] }  제자리에 있지 않은 부품을 옮기고 뒤집는다
//   explode의 route: 'over'  이름표 선을 부품 위로 올린 뒤 모델 위를 지나 가로로 (선이 본체를 가로지르지 않게)
export async function mountModel(host, { model, camera: cam, explode, tour = null, facets = null, unit = 22, pullBack = 0.42, zoom = 1, orbit = 16, mir = {}, xf = {}, keyOf = (n) => n.replace(/^H70_/, ''), layout = () => ({ shift: 0, tagShift: 0.2, fill: 0.86 }) }) {
  // layout(w, h): 칸 크기에 따라 { shift: 조립 때 그림을 오른쪽으로 미는 비율, tagShift: 분해 때 왼쪽으로 미는 비율, fill: 채울 비율 }
  const [head, bin] = await Promise.all([
    fetch(`${model}.json`).then((r) => { if (!r.ok) throw new Error('모델 없음'); return r.json(); }),
    fetch(`${model}.bin`).then((r) => { if (!r.ok) throw new Error('모델 없음'); return r.arrayBuffer(); }),
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(cam.fov, 1, 5, 50000);
  camera.up.set(0, 0, 1);

  // 명암: 종이색 면 + 위·왼쪽·앞에서 오는 빛. 정면으로 받는 면은 종이색, 등진 면은 한두 단 어둡게 (먹선은 그대로 진하게)
  const fill = new THREE.MeshLambertMaterial({ color: PAPER, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide });
  const amb = new THREE.AmbientLight(0xffffff, Math.PI * 0.7);
  scene.add(amb);
  const sun = new THREE.DirectionalLight(0xffffff, Math.PI * 0.42);
  sun.position.set(-0.35, -0.55, 1); // 왼쪽 앞 위
  scene.add(sun);

  const ink = new THREE.LineBasicMaterial({ color: INK });
  const thin = new THREE.LineBasicMaterial({ color: 0x8c8c88 }); // 면 경계: 먹선보다 옅게 (화면에서 얇아 보이게)


  // 부품 하나를 그림 하나로. mir(네 방향 복제)·xf(옮기고 뒤집기)는 정점에 바로 구워 넣는다 (분해 · 이름표 계산이 복제본까지 그대로 따라가게)
  const mirMats = ([cx, cy, s = 0]) => {
    const fx = new THREE.Matrix4().set(-1, 0, 0, 2 * cx, 0, 1, 0, 0, -2 * s, 0, 1, 2 * s * cx, 0, 0, 0, 1);
    const fy = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * cy, 0, 0, 1, 0, 0, 0, 0, 1);
    return [new THREE.Matrix4(), fx, fy, fy.clone().multiply(fx)];
  };
  const bake = (src, mats) => {
    if (!mats) return src;
    const out = new Float32Array(src.length * mats.length), q = new THREE.Vector3();
    mats.forEach((m, k) => { for (let i = 0; i < src.length; i += 3) { q.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(m); out.set([q.x, q.y, q.z], k * src.length + i); } });
    return out;
  };
  const parts = head.parts.map((p) => {
    const key = keyOf(p.name);
    const ex = explode[key];
    if (!ex) return null;
    let mats = mir[key] ? mirMats(mir[key]) : null;
    if (xf[key]) { const [dx, dy, dz, sx = 1, sy = 1, sz = 1] = xf[key]; const m = new THREE.Matrix4().makeTranslation(dx, dy, dz).multiply(new THREE.Matrix4().makeScale(sx, sy, sz)); mats = (mats || [new THREE.Matrix4()]).map((a) => m.clone().multiply(a)); }
    const pos0 = new Float32Array(bin, p.pos[0], p.pos[1]), idx0 = new Uint32Array(bin, p.idx[0], p.idx[1]);
    const arr = bake(pos0, mats);
    let idx = idx0;
    if (mats && mats.length > 1) { idx = new Uint32Array(idx0.length * mats.length); const n = pos0.length / 3; mats.forEach((_, k) => { for (let i = 0; i < idx0.length; i++) idx[k * idx0.length + i] = idx0[i] + k * n; }); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const eg = new THREE.BufferGeometry();
    eg.setAttribute('position', new THREE.BufferAttribute(bake(new Float32Array(bin, p.edges[0], p.edges[1]), mats), 3));
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(g, fill), new THREE.LineSegments(eg, ink));
    // 면 경계선: STEP 파일의 면(폴리곤) 하나하나의 테두리를 얇은 회색 선으로 (tools/convert.html이 뽑은 fedges).
    // 꺾임이 얕아 굵은 먹선이 안 생기는 다면체 면도 하나씩 보인다
    if (facets?.parts?.includes(key) && p.fedges) {
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.BufferAttribute(bake(new Float32Array(bin, p.fedges[0], p.fedges[1]), mats), 3));
      const tl = new THREE.LineSegments(fg, thin);
      tl.renderOrder = -1; // 먼저 그려, 겹치는 자리에서는 굵은 먹선이 위에 남게
      grp.add(tl);
    }
    scene.add(grp);
    g.computeBoundingBox();
    const pos = arr.length / 3, stepN = Math.max(1, Math.floor(pos / 600));
    const sample = [];
    for (let k = 0; k < pos; k += stepN) sample.push(new THREE.Vector3(arr[k * 3], arr[k * 3 + 1], arr[k * 3 + 2]));
    return { key, grp, eg, sample, min: g.boundingBox.min.clone(), max: g.boundingBox.max.clone(), v: new THREE.Vector3(...ex.v).multiplyScalar(unit), tag: ex.tag, route: ex.route };
  }).filter(Boolean);
  const box = new THREE.Box3();
  for (const p of parts) box.expandByPoint(p.min).expandByPoint(p.max);

  // 카메라: 목표점은 고정, 눈은 목표점에서 같은 방향으로. 분해할수록 조금 물러난다. 마우스로 아주 조금 돈다.
  // camera에 target이 없으면 모델 상자 가운데를 보고, eye 대신 dir(보는 방향)만 줘도 된다 (거리는 resize가 맞춘다)
  const target = cam.target ? new THREE.Vector3(...cam.target) : box.getCenter(new THREE.Vector3());
  const base = (cam.eye ? new THREE.Vector3(...cam.eye).sub(target) : new THREE.Vector3(...cam.dir).setLength(1000)).multiplyScalar(1 / zoom);
  let prog = 0, nx = 0, ny = 0, fit = 1, fitLow = 1, lowSX = 0, lowSY = 0; // fit: 칸이 fitAspect보다 좁으면 그만큼 물러나 모델이 잘리지 않게
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const span = (x, [a, b]) => ease(clamp01((x - a) / (b - a)));
  // 스크롤 진행 → 낮은 시점 비율 lo(0~1)와 분해 비율 t(0~1)
  const lowAim = tour?.target ? new THREE.Vector3(...tour.target) : null;
  const lowDir = tour ? new THREE.Vector3(...tour.dir).normalize().multiplyScalar(base.length() * (tour.dist ?? 1)) : null;
  const phase = (p) => (tour
    ? { lo: span(p, tour.down) * (1 - span(p, tour.up)), t: ease(clamp01((p - tour.explode) / (1 - tour.explode))) }
    : { lo: 0, t: ease(clamp01(p)) });
  function place(t, lo = 0) {
    // 기본 방향과 낮은 방향 사이를 구면으로 이어 카메라가 모델 둘레를 돌아 내려간다
    const dir = lowDir && lo > 0 ? base.clone().lerp(lowDir, lo).setLength(base.length() * (1 - lo) + lowDir.length() * lo) : base.clone();
    // 낮은 시점은 그 모습에 맞춘 거리(fitLow)로 따로 맞춘다: 분해 모습 크기에 묶여 작게 보이지 않게
    const off = dir.multiplyScalar((1 + pullBack * t) * (fit * (1 - lo) + fitLow * lo)).applyAxisAngle(new THREE.Vector3(0, 0, 1), ((nx * 3 - orbit * t) * Math.PI) / 180);
    off.z += ny * 12;
    // 낮은 시점에서는 모델 가운데가 아니라 보여 줄 곳(tour.target)을 본다
    const aim = lowAim && lo > 0 ? target.clone().lerp(lowAim, lo) : target;
    camera.position.copy(aim).add(off);
    camera.lookAt(aim);
  }

  // 이름표: 같은 tag끼리 하나. 그 무리에서 화면 오른쪽으로 가장 먼 모서리에서 끌어낸다.
  const groups = [];
  for (const p of parts) { let g = groups.find((x) => x.tag === p.tag); if (!g) groups.push(g = { tag: p.tag, ps: [] }); g.ps.push(p); }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'bp-model-tags');
  svg.setAttribute('aria-hidden', 'true');
  host.appendChild(svg);
  groups.forEach((g, i) => {
    g.el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.el.innerHTML = '<path/><circle r="2.6"/><circle class="ring" r="6"/><text class="l"></text>';
    svg.appendChild(g.el);
  });

  // 둘러보기 이름표: 낮은 시점일 때만, 빈 공간 가운데에서 왼쪽 아래로 끌어낸다
  const tourTag = tour?.tag ? document.createElementNS('http://www.w3.org/2000/svg', 'g') : null;
  const tourAt = tour?.at ? new THREE.Vector3(...tour.at) : null;
  if (tourTag && tourAt) { tourTag.setAttribute('class', 'hid'); tourTag.innerHTML = '<path/><circle class="ring" r="10"/><text class="l"></text>'; svg.appendChild(tourTag); }

  let w = 0, h = 0, bb = [0, 0, 0, 0];
  const v = new THREE.Vector3(), tmp = new THREE.Vector3();
  let lay = layout(1, 1);
  const toScreen = (p) => { v.copy(p).project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  function draw() {
    if (!w || !h) return; // 칸이 숨었거나 떼어졌을 때 (크기 0) 그리지 않는다
    const { lo, t } = phase(prog);
    place(t, lo);
    // 벌어질수록 그림을 왼쪽으로 밀어 오른쪽에 이름표 자리를 낸다
    // 낮은 시점(가까이 다가감)에서는 오른쪽으로 미는 양을 줄여 그림이 칸 오른쪽 끝에서 잘리지 않게
    // 낮은 시점에서는 그림의 가운데가 돌기 전(조립 모습)의 가운데와 같은 자리에 오도록 옮긴다 (lowSX·lowSY, 화면 좌표 -1~1)
    const sx = (lay.shift * (1 - t) + lay.shift1 * t) * (1 - lo) + lowSX * lo, sy = lowSY * lo;
    camera.setViewOffset(w, h, -w * sx / 2, h * sy / 2, w, h);
    for (const p of parts) p.grp.position.copy(p.v).multiplyScalar(t);
    renderer.render(scene, camera);
    // 화면 속 모델 범위: 휠을 모델 위에서 굴렸는지 가린다 (hit)
    camera.updateMatrixWorld();
    bb = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of parts) for (const x of [p.min.x, p.max.x]) for (const y of [p.min.y, p.max.y]) for (const z of [p.min.z, p.max.z]) {
      const [sx2, sy2] = toScreen(tmp.set(x, y, z).add(p.grp.position));
      bb = [Math.min(bb[0], sx2), Math.min(bb[1], sy2), Math.max(bb[2], sx2), Math.max(bb[3], sy2)];
    }
    if (tourTag && tourAt) {
      const on = clamp01((lo - 0.75) / 0.25);
      const [hx, hy] = toScreen(tourAt), lx = hx - 40, ly = Math.max(hy + 96, h * 0.76);
      tourTag.style.opacity = on;
      tourTag.querySelector('circle').setAttribute('cx', hx.toFixed(1)); tourTag.querySelector('circle').setAttribute('cy', hy.toFixed(1));
      tourTag.querySelector('path').setAttribute('d', `M${(hx - 5).toFixed(1)} ${(hy + 9).toFixed(1)} L${lx.toFixed(1)} ${ly.toFixed(1)} h-16`);
      const tt = tourTag.querySelector('text'); tt.textContent = tour.tag; tt.setAttribute('text-anchor', 'end'); tt.setAttribute('x', (lx - 20).toFixed(1)); tt.setAttribute('y', (ly + 4).toFixed(1));
    }
    const show = clamp01((t - 0.45) / 0.35);
    svg.querySelectorAll('g:not(.hid)').forEach((g) => { g.style.opacity = show; });
    if (!show) return;
    // 이름표 줄: 화면 오른쪽 끝에 세로로 나란히, 부품 쪽으로 꺾인 선
    const col = w - 236;
    // 꼬리표 끝: 그 무리의 실제 정점 중 화면 오른쪽으로 가장 먼 점 (부품 윤곽 위에 정확히 닿는다)
    // route 'over'인 무리는 화면에서 가장 위의 점에서 끌어낸다 (그 선은 위로 올라가 모델 위를 지난다)
    let modelTop = Infinity;
    const pts = groups.map((g) => {
      const over = g.ps[0].route === 'over';
      let best = null;
      for (const p of g.ps) for (const q of p.sample) {
        const s = toScreen(tmp.copy(q).add(p.grp.position));
        if (s[1] < modelTop) modelTop = s[1];
        if (!best || (over ? s[1] < best[1] : s[0] > best[0])) best = s;
      }
      return best;
    });
    for (const p of parts) for (const q of p.sample) { const s = toScreen(tmp.copy(q).add(p.grp.position)); if (s[1] < modelTop) modelTop = s[1]; }
    // 위로 지나가는 선은 맨 윗줄 이름표로. 나머지는 끝점 높이 순
    const order = groups.map((g, i) => i).sort((a, b) => (groups[b].ps[0].route === 'over') - (groups[a].ps[0].route === 'over') || pts[a][1] - pts[b][1]);
    const top = Math.max(28, Math.min(modelTop - 16, ...pts.map((p) => p[1] - 10))), gapY = Math.max(26, (h - 80 - top) / Math.max(1, groups.length));
    order.forEach((i, k) => {
      const g = groups[i], [ax, ay] = pts[i], ty = top + k * gapY;
      // 번호 풍선: 부품 위 점에서 오른쪽으로 18px 띄운 자리에 번호 원, 그 원에서 이름표까지 선
      // 점(부품 윤곽 위) → 수평 24px → 이름표 줄까지 꺾인 선. 점에 가는 원을 둘러 어디를 가리키는지 분명하게
      const n = String(k + 1).padStart(2, '0');
      g.el.querySelectorAll('circle').forEach((c) => { c.setAttribute('cx', ax.toFixed(1)); c.setAttribute('cy', ay.toFixed(1)); });
      g.el.querySelector('path').setAttribute('d', g.ps[0].route === 'over'
        ? `M${ax.toFixed(1)} ${(ay - 6).toFixed(1)} V${ty.toFixed(1)} H${col}`
        : `M${(ax + 6).toFixed(1)} ${ay.toFixed(1)} h24 L${(col - 20).toFixed(1)} ${ty.toFixed(1)} H${col}`);
      const tx = g.el.querySelector('text.l'); tx.textContent = `${n}  ${g.tag}`; tx.setAttribute('x', col + 8); tx.setAttribute('y', (ty + 4).toFixed(1));
    });
  }
  function resize() {
    w = host.clientWidth; h = host.clientHeight;
    // 해상도 상한: 화면 픽셀 비율은 1.5까지, 캔버스 전체는 약 400만 화소까지
    renderer.setPixelRatio(Math.max(1, Math.min(devicePixelRatio, 1.5, Math.sqrt(4e6 / Math.max(1, w * h)))));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = w / h; camera.updateProjectionMatrix();
    // 처음(조립) 모습의 외곽 상자 8점을 투영해, 칸의 가로 82%·세로 70% 안에 들도록 거리를 맞춘다
    lay = layout(w, h);
    const extent = (t, lo = 0) => {
      fit = 1; fitLow = 1; place(t, lo); camera.clearViewOffset(); camera.updateMatrixWorld();
      let ex = 0, ey = 0;
      // 낮은 시점은 가까운 옆에서 보므로 상자 모서리가 실제보다 크게 잡힌다: 실제 정점(표본)으로 잰다. 왼쪽·오른쪽 끝도 따로 남긴다
      if (lo) { let lo0 = 0, hi0 = 0; for (const p of parts) for (const q of p.sample) { v.copy(q).addScaledVector(p.v, t).project(camera); lo0 = Math.min(lo0, v.x); hi0 = Math.max(hi0, v.x); ey = Math.max(ey, Math.abs(v.y)); } ex = Math.max(-lo0, hi0); extent.lr = [lo0, hi0]; }
      else for (const p of parts) for (const x of [p.min.x, p.max.x]) for (const y of [p.min.y, p.max.y]) for (const z of [p.min.z, p.max.z]) {
        v.set(x, y, z).addScaledVector(p.v, t).project(camera); ex = Math.max(ex, Math.abs(v.x)); ey = Math.max(ey, Math.abs(v.y));
      }
      return [ex, ey];
    };
    // 조립: 오른쪽으로 민 만큼 좁아진 폭 안에 / 분해: 왼쪽으로 민 만큼, 위아래 여유를 두고
    const [e0x, e0y] = extent(0), [e1x, e1y] = extent(1), [elx, ely] = tour ? extent(0, 1) : [0, 0];
    fit = Math.max(e0x / lay.fill, e0y / 0.86, e1x / lay.fill1, e1y / 0.88, 0.3);
    // 낮은 시점 거리: 화면에서 오른쪽으로 sh만큼 민 뒤에도 오른쪽 끝이 칸 안(0.94), 왼쪽 끝은 제목 글 쪽으로 너무 들어가지 않게(-0.42), 위아래 0.8 안
    if (tour) {
      // 시각 중심 맞추기: 조립 모습과 낮은 시점을 실제 정점으로 재서, 낮은 시점 그림의 가운데를 조립 모습 그림의 가운데(C0)에 둔다.
      // 크기는 C0를 중심으로 오른쪽 끝 0.94, 왼쪽 끝 -0.36(제목 글), 위아래 ±0.8 안에 들게. (화면 좌표는 거리에 반비례해 줄어든다고 보고 계산)
      const box = (t, lo) => { fit = 1; fitLow = 1; place(t, lo); camera.clearViewOffset(); camera.updateMatrixWorld();
        const b = [Infinity, -Infinity, Infinity, -Infinity];
        for (const p of parts) for (const q of p.sample) { v.copy(q).addScaledVector(p.v, t).project(camera); b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.y); b[3] = Math.max(b[3], v.y); }
        return b; };
      const fitKeep = fit, d = box(0, 0), L = box(0, 1);
      fit = fitKeep;
      const c0x = (d[0] + d[1]) / 2 / fit + lay.shift, c0y = (d[2] + d[3]) / 2 / fit;
      const ax = Math.max(0.1, Math.min(0.94 - c0x, c0x + 0.36)), ay = Math.max(0.1, Math.min(0.8 - c0y, c0y + 0.8));
      // 크기도 맞춤: 낮은 시점 그림의 대각선 길이가 조립 모습과 같도록 (뒷면으로 돌아도 커지거나 작아지지 않게). 칸 밖으로 나갈 때만 그보다 줄인다
      const diag = (b) => Math.hypot(b[1] - b[0], b[3] - b[2]);
      const same = fit * diag(L) / diag(d);
      fitLow = Math.max(same, (L[1] - L[0]) / 2 / ax, (L[3] - L[2]) / 2 / ay, 0.05);
      lowSX = c0x - (L[0] + L[1]) / 2 / fitLow; lowSY = c0y - (L[2] + L[3]) / 2 / fitLow;
    } else fitLow = fit;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    draw();
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  return {
    tags: groups.map((g) => g.tag),
    setProgress(p) { if (p !== prog) { prog = p; ask(); } },
    nudge(x, y) { nx = x; ny = y; ask(); },
    hit(x, y) { return x >= bb[0] - 16 && x <= bb[2] + 16 && y >= bb[1] - 16 && y <= bb[3] + 16; },
    // 다른 키보드로 바꿀 때: 관찰 · GPU 자원을 풀고 그림을 뗀다
    destroy() {
      ro.disconnect();
      scene.traverse((o) => o.geometry?.dispose());
      renderer.dispose();
      renderer.domElement.remove(); svg.remove();
    },
  };
}
