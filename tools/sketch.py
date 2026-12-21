"""렌더·사진 → 건축 스케치 그림 (종이 위 연필 선 + 빗금 명암).

    python tools/sketch.py <입력 그림> <출력.png> [--width 1600]

1. 연필 선: 회색조를 반전·흐림한 것으로 나누는 '닷지' 합성 → 부드러운 연필 윤곽
2. 먹선: Canny 윤곽을 한 번 굵혀 겹친다 → 도면 같은 또렷한 외곽
3. 명암: 어두운 곳은 45° 빗금, 더 어두운 곳은 135° 빗금을 겹친다 (건축 스케치의 해칭)
4. 배경: 네 모서리 색과 비슷한 영역을 모서리에서부터 채워 찾아내고, 그 안에는 빗금을 넣지 않는다
결과는 종이색(#F7F7F5) 바탕의 PNG.
"""
import sys
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
width = int(sys.argv[sys.argv.index('--width') + 1]) if '--width' in sys.argv else 1600

img = cv2.imdecode(np.fromfile(src, dtype=np.uint8), cv2.IMREAD_UNCHANGED)
if img.ndim == 3 and img.shape[2] == 4:  # 투명 배경은 흰색으로
    a = img[:, :, 3:4] / 255.0
    img = (img[:, :, :3] * a + 255 * (1 - a)).astype(np.uint8)
if img.ndim == 2:
    img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
h, w = img.shape[:2]
if w > width:
    img = cv2.resize(img, (width, int(h * width / w)), interpolation=cv2.INTER_AREA)
h, w = img.shape[:2]
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

# 배경 찾기: 모서리 네 점에서 비슷한 색(±18)을 채운다
mask = np.zeros((h + 2, w + 2), np.uint8)
flood = img.copy()
for (x, y) in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
    if mask[y + 1, x + 1] == 0:
        cv2.floodFill(flood, mask, (x, y), (0, 0, 0), (26, 26, 26), (26, 26, 26), cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8) | 8)
bg = mask[1:-1, 1:-1] > 0
obj = ~bg
# 물체 영역 정리: 잡티 제거 후 가장 큰 덩어리들만, 그리고 그 둘레로 자른다
objm = cv2.morphologyEx(obj.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
obj = objm > 0
ys_, xs_ = np.where(obj)
if len(xs_) and '--nocrop' not in sys.argv:
    m_ = int(0.06 * max(np.ptp(xs_), np.ptp(ys_)))
    x0, x1 = max(0, xs_.min() - m_), min(w, xs_.max() + m_)
    y0, y1 = max(0, ys_.min() - m_), min(h, ys_.max() + m_)
    img, gray, obj = img[y0:y1, x0:x1], gray[y0:y1, x0:x1], obj[y0:y1, x0:x1]
    h, w = gray.shape
    if w < width:  # 잘라서 작아졌으면 다시 키운다
        k = width / w
        img = cv2.resize(img, (width, int(h * k)), interpolation=cv2.INTER_CUBIC)
        gray = cv2.resize(gray, (width, int(h * k)), interpolation=cv2.INTER_CUBIC)
        obj = cv2.resize(obj.astype(np.uint8), (width, int(h * k)), interpolation=cv2.INTER_NEAREST) > 0
        h, w = gray.shape

# 1) 연필 선
inv = 255 - gray
blur = cv2.GaussianBlur(inv, (0, 0), sigmaX=max(1.5, w / 600))
dodge = cv2.divide(gray, 255 - blur, scale=256)
pencil = np.clip(dodge, 0, 255).astype(np.float32) / 255.0
pencil = np.where(obj, pencil, 1.0)

# 2) 먹선
edges = cv2.Canny(cv2.GaussianBlur(gray, (3, 3), 0), 40, 120)
edges = cv2.dilate(edges, np.ones((2, 2), np.uint8))
ink = np.where((edges > 0) & cv2.dilate(obj.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool), 0.12, 1.0)
# 배경과 물체의 경계(외곽선)는 더 굵게
outline = cv2.morphologyEx(obj.astype(np.uint8) * 255, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
ink = np.minimum(ink, np.where(outline > 0, 0.05, 1.0))

# 3) 빗금 명암 (물체 안에서만)
tone = cv2.GaussianBlur(gray, (0, 0), sigmaX=max(2, w / 300)).astype(np.float32) / 255.0
yy, xx = np.mgrid[0:h, 0:w]
sp = max(6, w // 200)
hatch45 = ((xx + yy) % sp) < 1.2
hatch135 = ((xx - yy) % sp) < 1.2
shade = np.ones((h, w), np.float32)
# 바탕 톤: 어두운 면은 옅게 칠한다 (연필을 눕혀 문지른 느낌)
shade[(tone < 0.5) & obj] = 0.9
shade[(tone < 0.25) & obj] = 0.82
shade[(tone < 0.6) & hatch45 & obj] = 0.4
shade[(tone < 0.3) & hatch135 & obj] = 0.35
shade[(tone < 0.14) & obj & (((xx + yy) % (sp // 2 or 1)) < 1)] = 0.3

out = np.minimum(np.minimum(pencil, ink), shade)
# 아주 옅은 종이 질감
rng = np.random.default_rng(7)
out = np.clip(out - rng.normal(0, 0.012, out.shape).astype(np.float32), 0, 1)

paper = np.array([245, 247, 247], np.float32)  # BGR #F7F7F5
inkc = np.array([20, 20, 20], np.float32)
rgb = (inkc + (paper - inkc) * out[..., None]).astype(np.uint8)
ok, buf = cv2.imencode('.png', rgb, [cv2.IMWRITE_PNG_COMPRESSION, 9])
buf.tofile(dst)
print(dst, rgb.shape[1], 'x', rgb.shape[0])
