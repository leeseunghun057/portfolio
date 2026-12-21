// 포트폴리오 (정적 페이지). 오프화이트 종이 위 먹선 도면 (CAD 청사진 + 건축 스케치).
// 구조: 도면 틀(.bp-sheet) 안에 머리 칸, INDEX(표제 + 투상도, 스크롤하면 분해), 01 작품(한 화면에 하나), 02 할 수 있는 일, 03 연락.
// 작품은 PROJECTS 배열만 고친다. 프로젝트마다 개요 글(4단계)과 분야별 절(하우징·PCB·펌웨어·소프트웨어), 실물 사진을 둔다.
// 번호: INDEX(첫 화면)는 번호 없이 메인, 나머지 절은 01 WORKS · 02 ABOUT · 03 CONTACT. 작품은 한 화면에 하나씩 01~.
// 목록 그림은 STEP 선화(assets/line, tools/snap.html), 실물 사진은 프로젝트를 열었을 때 '실물 사진' 탭에 모은다.
// 그림 경로: 'assets/…'는 그대로, 나머지는 Project 폴더 경로(/ → __로 바꿔 assets/에 복사해 둔 것).

import { mountModel } from './model-view.js';

// ─────────────────────────────── 사이트 ───────────────────────────────
const SITE = {
  mark: 'MASTERPIECE',
  sub: 'KEYBOARD DESIGN ARCHIVE',
  author: 'leeseunghun057',
  discipline: '하우징 · PCB · 펌웨어 · 설정 앱',
  location: 'KR',
  github: 'https://github.com/leeseunghun057',
  emails: ['leeseunghun057@gmail.com', 'leeseunghunworks@gmail.com'], // 누르면 복사된다
};

// 분야: Project 폴더와 같은 체계 (01_hardware/case·pcb, 02_firmware, 03_software). 글(04_docs)은 따로 보여 주지 않는다.
const PARTS = [
  ['CASE', 'HARDWARE', '하우징'],
  ['PCB', 'HARDWARE', 'PCB'],
  ['FIRMWARE', 'FIRMWARE', '펌웨어'],
  ['SOFTWARE', 'SOFTWARE', '소프트웨어'],
];
const FILTERS = [['ALL', '전체'], ['HARDWARE', '하드웨어'], ['FIRMWARE', '펌웨어'], ['SOFTWARE', '소프트웨어']];

// ─────────────────────────────── 프로젝트 ───────────────────────────────
// 수치는 원본 그대로(mm, g): H70 글 draft-v5, H22 draft-v3·decisions.md, masterpiece-h70 펌웨어 docs(performance.md, rgb-bus-protocol.md),
// KiCad 파일(tools/pcb2svg.js로 센 값), 팜레스트 나사 지도. 기록이 없는 것은 '기록 없음'으로 적고 지어내지 않는다.
// drawing: 목록·상세 머리 그림. STEP에서 tools/snap.html로 찍은 선화(첫 화면 H70과 같은 방식).
// story: 1 문제 정의·제약 / 2 핵심 설계·대안 비교 [결정, 고른 안, 버린 안, 근거] / 3 트러블슈팅 [문제, 조치, 결과] / 4 검증·남은 것
// CASE.memo: 구조 그림 [그림, Fusion 컴포넌트 이름]. CASE.plates: 보강판 [이름, 그림, 설명]
const PROJECTS = [
  {
    id: 'H70', title: 'MasterPiece H70', kind: 'FRL Layout', year: '2026',
    drawing: 'assets/line/H70.png',
    spec: '357.66 × 122.87 × 38.97 · 8° · STM32H723', dimW: '357.66', luW: 357.66,
    renders: [['assets/render3/h70-hero.webp', 'ISO · 앞 오른쪽 위'], ['assets/render3/h70-rear.webp', 'REAR ISO'], ['assets/render3/h70-m-bottom.webp', 'BOTTOM']],
    line: '직선으로 공간감을 만들고, 검정 바탕에 흰색을 두 번째 색으로, 빛을 포인트로 쓴 현대 건축에서 영감을 받은 키보드.',
    story: {
      problem: {
        lead: '가장 핵심적인 디자인 개념은 상판과 바닥 사이에 있는 캔틸레버 구조이다. 상판이 바닥면 위에 떠 있는 느낌을 주는 것이 디자인의 목적이다. 상판과 외부 무게추를 검은색으로, 그 사이에 있는 하판을 흰색으로 디자인하여 공간감을 강조했다. 하판 안쪽에 새겨진 기하학적 다면체 무늬를 통해 곡선을 자제하고 직선미를 강조했다. 상판에 있는 배지 3개는 현대 건축물의 돌출 구조에서 영감을 받아, 상판에 딱 맞추지 않고 외부로 돌출되게 설계했다. 이는 자칫 단조로울 수 있는 상판에 요소를 더한다. 하판이 상단은 검은색, 하단은 흰색으로 단조롭게 나뉘는 것을 피하기 위해, 중간에 스테인리스 무게추를 넣고 하단에는 검은색 백플레이트를 넣어 시선이 로고가 새겨진 가운데로 향하도록 유도했다. 백플레이트의 슬릿과 하판의 LED 슬릿은 광원을 효과적으로 사용한 빛의 교회에서 영감을 얻었다. 키보드의 본질에 충실하기 위해 내부에는 6T(5T + 1T) 황동 무게추를 넣어 타건 시 여러 파츠로 인한 울림을 최소화했다.',
        facts: [['Size', '357.66 × 122.87 × 38.97 (mm)'], ['Front Height', '22.5 (mm)'], ['Typing Angle', '8°'], ['Weight', 'TEMP (g)'], ['MCU', 'STM32H723 550 MHz + STM32F072(REV3+)'], ['Pollingrate', 'USB 2.0 HighSpeed, 8000Hz'], ['Scanrate', 'Diodeless 5.2MHz'], ['Manufacture', 'JLC CNC · Laser Cutting']],
      },
      design: [
        ['각도', '케이스 자체를 8° 쐐기로 깎음', '-', '다리를 달면 옆선이 두 번 끊긴다. 8°는 시판 키보드의 7° 단보다 조금 선 정도. 뒤가 높아진 만큼 무게추와 도터보드 자리가 생겼다'],
        ['옆선', '옆벽을 앞 21.5까지만 바닥에 대고 25°로 올림', '-', '사선 아래로 은색 하판과 무게추가 드러나 무게가 앞으로 쏠린 가벼운 형태로 읽힌다'],
        ['플레이트 고정', '상판·하판 턱이 앞뒤 5 mm 띠를 양쪽에서 문다', '-', '맞닿는 면적 위아래 각 약 3,600 mm². 위에서 보이는 나사가 없다'],
        ['무게 배분', '무게추를 바닥 뒤쪽 절반에, PCB 아래 황동 코어 두 장(5T 약 900 g + 1T 약 211 g)', '-', '앞이 가볍고 뒤가 무거워 치는 동안 밀리지 않는다. 코어가 PCB 아래 빈 공간을 채워 울림을 줄인다'],
        ['무게추 1번 재질', 'SUS304, 인레이를 합친 한 덩어리 약 657 g (CNC 파일 부피 × 8.0 g/cm³)', '-', '사용자 확인 2026-12-08: 무게추 1은 SS304'],
        ['USB 자리', '은색 하판 띠에만 9 × 3 구멍 + 12 × 4.5 리세스', '-', '층 경계가 끊기지 않는다. 케이블 자리까지 층 안에 숨긴다'],
        ['USB 속도', '외장 HS PHY (USB3300)', '-', 'REV1부터 세 리비전 모두 480 Mbit/s 연결'],
        ['RGB 구동 (REV3)', '보조 MCU STM32F072가 WS2812B 20개를 켠다', '-', '메인 루프에서 LED 처리를 뺐다. H723 → F072 9선 레벨 버스, 키 입력부터 LED까지 1 ms 이내'],
      ],
      fix: [
        ['필렛을 건 뒤 형상을 바꿀 때마다 면을 지우고 다시 만들어야 했다', '2 mm 필렛 59곳, 1 mm 24곳을 위치별로 정리', '면 삭제 210번. 피처 747개 중 28%가 고치는 작업이었다'],
        ['플레이트가 케이스 안쪽과 맞지 않았다', '플레이트 도면을 22번 고침', '폭 346.66, 케이스 안쪽보다 사방 0.5 mm 작게. 키 사이 플렉스 컷'],
        ['상판과 하판이 모델에서 겹쳤다', '상판 형상으로 하판을 한 번 잘라 냄', '두 부품 사이 간극 0.1 mm, 어디서도 겹치지 않음'],
        ['키 스캔 루프가 1회 166 사이클 (REV2 펌웨어)', 'ITCM 무한 루프로 펼치기 → 느린 경로 분리 → 빠른 경로 인라인 어셈블리 → 비교할 핀 줄이기 → 조건부 실행 비교', '104.51 사이클. 초당 3.31 M → 5.26 M 회, 약 59% 빠름'],
        ['LED 전류를 데이터시트(채널당 12 mA)로 추정하니 실제보다 훨씬 컸다', '보드 전체 전류를 상태별로 실측', '흰색 최대 350 mA (그중 LED 120 mA). USB 한도 500 mA에 150 mA 여유'],
      ],
      verify: {
        done: ['REV3 실물에서 키맵 읽기·쓰기, SAVE, DFU 동작 확인 (2026-12-03)', '스캔 루프: ST-Link로 루프 카운터와 DWT 사이클 카운터를 1초 간격으로 읽어 3회 측정 (5,262,783 / 5,262,788 / 5,262,786 회)', 'LED 전류 실측: 꺼짐 230 mA, 흰색 106/255 310 mA, 흰색 최대 350 mA', '설정 앱 자동 시험 34개 통과'],
        next: ['무게는 모델 계산값이다. 황동 코어는 5T와 1T 두 부품이 함께 이루며(1T 약 211 g), 모델에서 두 바디가 겹치는 부분을 정리한 뒤 저울로 잰다', '스캔을 더 줄이려면 PCB를 바꿔야 한다. 스위치가 쓰는 GPIO 포트를 5개로 줄이면 약 80 사이클 (지금 읽기만 해도 약 100)'],
      },
    },
    parts: {
      CASE: {
        note: '상판은 아래가 뚫린 프레임이고 하판은 그 안에 들어가는 트레이다. 하판 안쪽 면은 모두 8° 타이핑 각을 따르고 바깥은 책상에 맞췄다. 외형에 쓰인 각도는 상면 8°, 앞면 15°, 옆벽 사선 25°, 무게추 모서리 45°, 로고 65° 다섯 개.',
        specs: [['외곽', '357.66 × 122.87 × 38.97'], ['재질', '상·하판·플레이트 AL6061, 백플레이트 AL5052, 무게추 SUS304, 배지 SUS316L (BJ), 코어 황동'], ['하우징 부품 합', '약 3.44 kg (모델 계산, PCB·스위치 제외)'], ['체결', 'M2 나사 8개, 머리는 지름 4.4 카운터보어 안'], ['도구', 'Fusion 360 (v179)']],
        // 구조 메모: 글 대신 그림 (사용자 지시 2026-12-08). STEP 선화에 해당 부품만 붉게 (tools/snap.html hi=)
        memo: [
          ['assets/render3/h70-m-light.webp', 'LeftDiff · RightDiff'],
          ['assets/render3/h70-m-back.webp', 'Top · Bottom · ExternalWeight1'],
          ['assets/render3/h70-m-bottom.webp', 'BackPlate · ExternalWeight2 · ExternalWeight1'],
          ['assets/render3/h70-m-inner.webp', 'ExternalWeight3'],
          ['assets/render3/h70-m-badge.webp', 'Badge1 · Badge2 · Badge3'],
        ],
        // 단면·분해 스케치: STEP v182에서 tools/section.js(평면 X = 200으로 자름)와 tools/snap.html(평행 투상 분해)로 그린 것.
        // 번호는 부품 표와 같다. 질량은 Fusion 재질 기준(Project/H70/README.md 'STEP 안내'), 무게추 1만 CNC 파일 부피 × 8.0 g/cm³.
        section: ['assets/section/H70-x200.svg', '단면 A-A · X = 200 · 오른쪽이 앞', '빗금: 촘촘한 사선 알루미늄 · 성긴 사선 흰 하판 · 겹선 스테인리스 · 격자 황동'],
        explode: { src: 'assets/line/H70-explode-axo.png', w: 1401, h: 1914, cap: '분해 등각도 · 평행 투상 · 위에서부터 조립 순서',
          tags: { 1: [52.3, 22.0], 2: [80.4, 12.9], 3: [4.6, 3.2], 4: [51.6, 25.7], 5: [86.7, 43.3], 6: [58.0, 38.5], 7: [59.0, 53.0], 8: [52.4, 56.3], 9: [55.7, 64.7], 10: [58.2, 72.4], 11: [52.2, 80.0], 12: [23.5, 83.1]} },
        bom: {
          rows: [[1, '상판 Top', 'AL6061', '검정 아노다이징', '420.3'], [2, '배지 Badge 1 · 2', 'SUS316L (BJ)', 'TEMP', '57.4 + 6.9'], [3, '옆 배지 Badge 3', 'SUS316L (BJ)', 'TEMP', '5.2'], [4, '플레이트 Plate', 'AL6061', '검정 (렌더)', '70.0'], [5, '디퓨저 L · R', 'PC/ABS', '반투명', '0.3 × 2'], [6, '황동 코어 1T', '황동 C2600', '무도장', '210.6'], [7, '황동 코어 5T', '황동 C2600', '무도장', '899.9'], [8, '하판 Bottom', 'AL6061', '흰색', '567.6'], [9, '무게추 고정판', 'SUS304 2T', '— (안쪽)', '165.9'], [10, '무게추 1 (인레이 합침)', 'SUS304', '검정', '656.7'], [11, '무게추 2', 'SUS304', '새틴 실버', '329.0'], [12, '백플레이트', 'AL5052 1T', '검정', '45.6']],
          total: '3,435.7',
          note: '질량 g, 모델 계산. PCB · 스위치 · 키캡 · 나사 제외. 무게추 1은 CNC 파일(인레이 합침) 부피 82.09 cm³ × 8.0 g/cm³, 배지 1 · 2 · 3은 BJ(바인더 젯) SUS316L 부피 × 8.0 g/cm³.',
        },
        angles: [['assets/render3/h70-hero.webp', 'FRONT ISO'], ['assets/render3/h70-front.webp', 'FRONT · LOW'], ['assets/render3/h70-side.webp', 'SIDE'], ['assets/render3/h70-top.webp', 'TOP'], ['assets/render3/h70-rear.webp', 'REAR ISO'], ['assets/render3/h70-bottom.webp', 'BOTTOM ISO']], // STEP 모델을 tools/render.html로 (원근 · 조명 · 바닥 그림자, 바탕 투명)
        // 보강판 세 가지 (Claude-CNC/plate3_project/out, 작업 중): 위 선택창으로 바꿔 본다
        plates: [
          ['플렉스컷', 'assets/plate/h70-flex.svg', 'MX · 키 줄 사이 가로 플렉스컷 (Plate3 flex v32) · 폭 346.66'],
          ['플렉스컷 없음', 'assets/plate/h70-noflex.svg', 'MX · 플렉스컷 없는 단단한 판 (Plate3 no-flex v27)'],
          ['Alps 겸용', 'assets/plate/h70-alps.svg', 'MX · Alps 겸용 구멍, 플렉스컷 없음 (Plate3 no-flex-alps v6)'],
        ],
      },
      PCB: {
        note: '같은 외곽에서 세 번 고쳐 그린 2층 보드.',
        // 리비전 비교: REV3 사양 줄을 기준으로 세 리비전을 나란히. 마지막 줄은 쓸 수 있는 스위치 규격 (KiCad 풋프린트 기준)
        table: [
          ['보드', '345.66 × 93.25', '347.16 × 94.75', '347.16 × 94.75'],
          ['MCU', 'STM32H723', 'STM32H723', 'STM32H723 + STM32F072'],
          ['USB', 'USB3300 HS PHY', 'USB3300 + TS3USB30', 'USB3300 + TS3USB30'],
          ['부품', '169', '179', '194'],
          ['배선 · 비아', '1495 · 196', '1639 · 230', '2053 · 295'],
          ['조명', '단색 LED 20 (AO3400A)', '단색 LED 22', 'WS2812B-2020 RGB 20'],
          ['커패시터', '34', '36', '62'],
          ['커넥터 JST SH', '2', '5', '6'],
          ['스태빌라이저', 'PCB 2u × 4 · 7u', 'PCB 2u × 4 · 7u', 'PCB 2u × 4 · 7u · 6.25u'],
          ['스위치 규격', 'MX Hotswap × 70 (Kailh 소켓)', 'MX Solder × 70', 'MX Solder · Alps Solder × 79 (겸용)'],
        ],
        revs: [
          { name: 'REV1', note: 'H723 + USB3300 HS PHY 첫 보드.',
            specs: [['보드', '345.66 × 93.25, 2층'], ['부품', '169'], ['배선 · 비아', '1495 · 196'], ['스위치', 'MX 핫스왑 70'], ['조명', '단색 LED 20 (AO3400A)'], ['커패시터', '34']],
            pcb: 'assets/pcb/H70-rev1-pcb.svg', sch: 'assets/pcb/H70-rev1-sch.svg', regions: 'assets/pcb/H70-rev1-sch.json' },
          { name: 'REV2', note: 'USB 스위치 TS3USB30 추가.',
            specs: [['보드', '347.16 × 94.75, 2층'], ['부품', '179'], ['배선 · 비아', '1639 · 230'], ['추가', 'TS3USB30 USB 스위치'], ['조명', '단색 LED 22'], ['커넥터', 'JST SH 5']],
            pcb: 'assets/pcb/H70-rev2-pcb.svg', sch: 'assets/pcb/H70-rev2-sch.svg', regions: 'assets/pcb/H70-rev2-sch.json' },
          { name: 'REV3', note: 'MX·Alps 겸용, RGB는 보조 MCU F072가 켠다.',
            specs: [['보드', '347.16 × 94.75, 2층'], ['부품', '194'], ['배선 · 비아', '2053 · 295'], ['MCU', 'STM32H723 + STM32F072'], ['조명', 'WS2812B-2020 RGB 20'], ['커패시터', '62']],
            pcb: 'assets/pcb/H70-rev3-pcb.svg', sch: 'assets/pcb/H70-rev3-sch.svg', regions: 'assets/pcb/H70-rev3-sch.json' },
        ],
      },
      FIRMWARE: {
        note: '메인 루프는 키를 읽고 바뀌었는지 보는 일만 한다. 바뀐 경우에만 느린 경로로 내려가 처리하고, LED는 보조 MCU가, USB 전송은 인터럽트가 맡는다. 그래서 키 79자리를 한 번 읽고 비교하는 데 104.51 사이클, 초당 5.26 M 회.',
        specs: [['MCU', 'STM32H723 550 MHz (+ F072, REV3)'], ['USB', 'HS 480 Mbit/s, 8000 Hz 폴링'], ['스캔', '5.26 MHz · 104.51 사이클 / 회'], ['프로토콜', 'GET_INFO, 키맵 · RGB · 타이밍, SAVE, DFU, GET_SWITCHES'], ['도구', 'STM32CubeIDE, C, 인라인 어셈블리']],
        // 성능을 올린 논리 구조: 빠른 경로(읽기 + 비교)만 무한 루프에 두고 나머지는 밖으로 (rev3/firmware/docs/performance.md)
        logic: true,
        steps: [
          ['ITCM 무한 루프', '스캔을 ITCM의 돌아오지 않는 루프 ScanLoop()에 펼쳐 넣음. 함수 호출·베니어 없음', '166 → 130'],
          ['느린 경로 분리', '키 변화 처리는 MatrixScanSlow()(ITCM, noinline)로. 고쳐도 빠른 경로 레지스터 배치가 안 흔들림', '130 → 122'],
          ['빠른 경로 어셈블리', '기대값 4개 · 마스크 · 기준 주소를 레지스터에 상주. 비교는 (IDR & 마스크) ^ 기대값', '122 → 116'],
          ['비교할 핀 줄이기', '스위치 없는 포트 D · F · G는 마스크 없이 원값 비교. 홀드탭 신호는 빈 핀 PG0을 SysTick이 올려 같은 비교에 걸리게', '116 → 108.01'],
          ['조건부 실행 사슬', 'cmp 뒤 IT eq 블록의 cmpeq로 묶음을 이어 비교. 하나라도 다르면 뒤 비교를 건너뜀 (계산 명령 12 → 9)', '108.01 → 104.51'],
        ],
        floor: '바닥값: GPIO 읽기만 하는 루프가 약 100 사이클(읽기 1번 약 14 사이클). 남은 차이는 4~5 사이클이라, 더 줄이려면 스위치가 쓰는 포트 수를 줄이는 PCB 변경이 필요하다.',
        // 다른 게이밍 키보드의 스캔레이트 (제조사·판매처 표기, 2026-12 조사). 정의가 회사마다 달라(단일 키 / 전체) 참고용
        scan: {
          title: '스캔레이트 비교 · kHz · 로그 축',
          rows: [
            ['MasterPiece H70 (REV3)', 5263, '실측 · 79자리 전체를 읽고 비교하는 루프 횟수', true],
            ['Keychron Q6 HE 8K', 256, '제조사 표기 · 단일 키'],
            ['Geonworks Venom MX PCB', 78, '판매처 표기 (Divinikey)'],
            ['MonsGeek M3 V5 HE', 32, '제조사 표기'],
            ['Geonworks Venom 60 HE', 14, '제조사 표기 · RTINGS는 검증 못 함'],
            ['Wooting 80HE', 8, '제조사 표기 · Tachyon 모드(스캔 = 폴링 8 kHz)'],
          ],
          foot: '다른 키보드 값은 제조사·판매처가 밝힌 숫자이고 직접 잰 값이 아니다. "스캔"의 정의도 회사마다 달라(단일 키 · 전체 키) 그대로 비교하면 H70 쪽에 유리하다. H70 값은 ST-Link로 루프 카운터와 DWT 사이클 카운터를 1초 간격으로 읽어 3회 잰 것(5,262,783 / 788 / 786 회).',
        },
      },
      SOFTWARE: {
        note: '설치 없이 브라우저에서 키보드를 설정하는 웹앱. 연결한 보드의 이름(GET_INFO)을 읽어 H70 REV3와 H22 화면을 바꾼다.',
        specs: [['연결', 'WebHID (Chrome, Edge)'], ['보드', 'H70 REV3 71키, H22 22키'], ['시험', 'node --test 34개 통과'], ['형식', '정적 파일, 설치 없음']],
        arch: true,
        features: [['키맵', '레이어 두 장, 홀드탭(누르고 있으면 레이어 1 키)'], ['RGB', '색 · 밝기와 최대 밝기 상한'], ['타이밍', '홀드 시간 · 디바운스'], ['키 입력 시험', '누른 스위치를 배열 위에 바로 (GET_SWITCHES)'], ['DFU', '버튼 하나로 펌웨어 갱신 모드']],
        shot: ['assets/sw/keymap-layout.png', 'H70 REV3 키 배열 화면 (가짜 장치 모드)'],
      },
    },
    photos: [['assets/photo/h70-side_low.jpg', '옆에서 낮게. 맨 아래 오른쪽 검정 판이 무게추 1번'], ['assets/photo/h70-desk_24.jpg', '스탠드에 세워 둔 H70'], ['assets/photo/h70-front_right.jpg', '앞 오른쪽: 앞 하단 C5 챔퍼와 배지'], ['assets/photo/h70-side_desk.jpg', '책상 위 옆모습'], ['assets/photo/h70-top.jpg', '위'], ['assets/photo/h70-bottom.jpg', '바닥 세 띠와 로고'], ['assets/photo/h70-hand_side_badge.jpg', '왼쪽 옆면 세로 배지'], ['assets/photo/h70-led_side.jpg', '옆벽 사선 아래로 새는 디퓨저 빛'], ['assets/photo/h70-led_hand.jpg', '하판 포켓 안에 길게 들어앉은 디퓨저'], ['assets/photo/h70-pcbs.jpg', 'H70 PCB(왼쪽, 가운데)와 H22 PCB(오른쪽)']],
  },
  {
    id: 'H22', title: 'MasterPiece H22', kind: 'Numpad Layout', year: '2026',
    drawing: 'assets/line/H22.png',
    spec: '110.01 × 122.87 × 38.97 · 8° · STM32F072', dimW: '110.01', luW: 110.01,
    leadMax: true, // 작은 넘버패드: 렌더 세 장을 한 줄에 작게 (세 장 모두 같은 카메라 거리, 같은 캔버스로 잘라 크기가 같다)
    together: [['assets/render3/tw-h22-hero.webp', 'H70 왼쪽에 놓은 H22']],
    renders: [['assets/render3/h22-hero.webp', 'ISO · 앞 오른쪽 위'], ['assets/render3/h22-rear.webp', 'REAR ISO'], ['assets/render3/h22-bottom.webp', 'BOTTOM ISO']],
    line: 'H70의 단면을 그대로 이어받아, H70 옆에 놓으면 두 윗면이 한 평면으로 이어지는 넘버패드. 검은 상판과 흰 하판의 층을 그대로 가져오고, 바닥에는 액자 구조에서 카드를 밖으로 뺀 DP 구조를 더했다.',
    story: {
      problem: {
        lead: '가장 핵심적인 디자인 개념은 H70과의 연속성이다. 깊이·높이·각도(122.87 · 38.97 · 8°)와 옆벽 25° 사선을 그대로 가져와, 나란히 놓으면 크기가 다른 두 물건이 한 짝으로 읽히게 했다. 위에서는 숫자 배열 창과 추가 열 창을 폭 3.8 다리로 나눠 추가 열이 본체 옆에 붙은 도구처럼 보이게 했고, 바닥에는 액자 구조에서 카드를 밖으로 뺀 DP 구조를 두었다. 무게의 42%는 PCB 아래 스테인리스 판 한 장에 숨겼다.',
        facts: [['Size', '110.01 × 122.87 × 38.97 (mm)'], ['Front Height', '22.5 (mm)'], ['Typing Angle', '8°'], ['Weight', '497 (g, 모델 계산 · ABS 기준)'], ['MCU', 'STM32F072CBT6'], ['Pollingrate', 'USB 2.0 Full-Speed, TEMP Hz'], ['Scanrate', 'Direct pin (22), TEMP'], ['Manufacture', 'JLC Resin 3D Print']],
      },
      design: [
        ['단면', 'H70 각도·높이·앞뒤 길이를 그대로', '-', '폭만 키 배열에서 110.01로 계산. 두 윗면이 한 평면으로 이어진다'],
        ['상면 창', '숫자 배열 창(78.8)과 추가 열 창(20.2)을 폭 3.8 다리로 나눔', '-', '추가 열이 본체 옆에 따로 붙은 도구처럼 읽힌다'],
        ['무게', '5 mm SUS304 내부 무게추(폭 82.4) 한 장을 PCB 아래에', '-', '무게의 42%가 이 판 한 장. 상·하판 합(128 g)보다 무겁고 밖에서 보이지 않는다'],
        ['바닥 카드', '액자 구조에서 카드를 밖으로 뺀 DP 구조. 알루미늄 PCB 카드(63 × 88.2)를 네 귀퉁이 자석 막대가 X자로 고정한다', '-', '고정 부품이 그대로 바닥 장식이 된다. 막대는 바닥면보다 0.5 나오지만 고무발이 2 띄워 책상에 닿지 않는다'],
        ['ESD 보호', 'SRV05-4 (C7420376, Preferred)', '-', '조립 추가비 없음. 두 부품은 SOT-23-6 핀 배치가 같다'],
        ['과전류 퓨즈', '없앰, VBUS를 +5V에 직결', '-', 'JLC에 추가비 없는 PTC가 없었다 (Extended만 5,502종)'],
        ['MCU 방향', 'B면 90° 직교', '-', 'USB 핀이 커넥터 바로 아래로 와서 USB 쌍이 직선 10.2 mm, 스큐 0.01 mm'],
      ],
      fix: [
        ['첫 배선(6개 그룹 동시)을 규칙 없이 시작했다', '규칙을 먼저 정하고 처음부터 다시 배선: 비아 최소화, 데이터선 비아 금지, 꺾임 45°', '스위치 22줄 비아 0'],
        ['뒷면 배선 방향 규칙(G6)을 지키면 비아가 늘었다', '이 보드에서만 G6를 경고로 낮춤', 'B.Cu 가로 708 / 세로 588 (비율 0.55)을 허용하고 비아 0을 지킴'],
        ['퓨즈를 지운 뒤 회로도를 맞춰야 했다', 'F1 자리를 직선 와이어로 잇고 넷 이름을 +5V 하나로', 'ERC 위반 0'],
      ],
      verify: {
        done: ['ERC 위반 0 (kicad-cli sch erc)', '케이스 실물을 받아 열어 보고 사진 11장으로 기록', '설정 앱이 H22를 알아보고 세로 2u 키와 RGB 없는 메뉴로 바뀜'],
        next: ['펌웨어는 빌드까지 끝났고 실물 시험은 아직', '무게(약 497 g)는 설계 값이다. 저울 실측 기록은 아직 없다'],
      },
    },
    parts: {
      CASE: {
        note: 'H70과 같은 8° 쐐기에 앞면을 15° 눕혔다. 옆벽 아랫선은 앞에서 26까지 닿고 25°로 올라간다. 플레이트와 안쪽 무게추가 상면과 나란히 8°라 둘 사이 간격이 앞에서 뒤까지 일정하다.',
        specs: [['외곽', '110.01 × 122.87 × 38.97'], ['각도', '8°, 앞면 15°, 옆벽 사선 25°, 무게추 끝 45°'], ['무게', '약 497 g (금속 337 g)'], ['플레이트', 'SUS 1.5 t, 63.9 g, 두 묶음 사이 1 × 89.3 슬롯'], ['도구', 'Fusion 360 (v17, 피처 218)']],
        memo: [
          ['assets/render3/h22-m-bottom.webp', 'BackPlate1 · BackPlate2 · BackPlate3 · Fixerx4'],
          ['assets/render3/h22-m-back.webp', 'Top · Bottom · ExternalWeight1'],
          ['assets/render3/h22-m-plate.webp', 'Plate'],
          ['assets/render3/h22-m-badge.webp', 'Badge3'],
        ],
        section: ['assets/section/H22-x-55.svg', '단면 A-A · 가운데 · 오른쪽이 앞 · 플레이트와 내부 무게추가 모두 8°'],
        explode: { src: 'assets/line/H22-explode-axo.png', w: 964, h: 1797, cap: '분해 등각도 · 평행 투상 · 카드(9)는 모델에 없음',
          tags: { 1: [46.9, 20.1], 2: [49.9, 27.4], 3: [55.5, 37.3], 4: [47.8, 60.4], 5: [68.3, 75.7], 6: [43.3, 74.1], 7: [58.0, 93.9], 8: [23.3, 97.4] } },
        bom: {
          rows: [[1, '상판 Top', 'ABS 레진', '검정 메탈릭', '66.7'], [2, '플레이트 Plate', 'SUS 1.5T', '새틴', '63.9'], [3, '내부 무게추', 'SUS304 5T', '— (안쪽)', '209.2'], [4, '하판 Bottom', 'ABS 레진', '흰색', '60.9'], [5, '뒤 무게추', 'ABS 레진', '검정', '19.6'], [6, '앞 무게추', 'ABS 레진', '흰색', '8.0'], [7, '백플레이트 × 3', 'PC/ABS 2.5T', '검정', '4.4'], [8, '고정 막대 × 4', '레진 · 자석', '흰색', '3.4'], [9, '바닥 카드', '알루미늄 PCB', '흰색 · 검정 선화', 'TEMP']],
          total: '약 497',
          note: '질량 g, 모델 부피 × 밀도(ABS 1.06, SUS 8.0). 상·하판 합 127.6 g, 내부 무게추가 총무게의 42%. 합계는 글 기준(카드 · 배지 · 발 포함)에 플레이트를 SUS로 바꾼 차이 +42.3 g을 더한 값.',
        },
        angles: [['assets/render3/h22-hero.webp', 'FRONT ISO'], ['assets/render3/h22-front.webp', 'FRONT · LOW'], ['assets/render3/h22-rear.webp', 'REAR ISO'], ['assets/render3/h22-bottom.webp', 'BOTTOM ISO'], ['assets/render3/h22-badge.webp', 'BADGE']],
        together: [['assets/render3/tw-h22-hero.webp', 'H70과 H22 · FRONT ISO'], ['assets/render3/tw-h22-front.webp', 'FRONT · LOW'], ['assets/render3/tw-h22-rear.webp', 'REAR ISO'], ['assets/render3/tw-h22-top.webp', 'TOP']],
      },
      PCB: {
        note: 'REV1은 직접 그린 보드, REV2는 같은 회로를 Claude가 세 장으로 나눠 다시 그리고 배선한 보드.',
        revs: [
          { name: 'REV1', note: '직접 그린 원본 (KiCad, 회로도 한 장).',
            specs: [['보드', '99.01 × 94.25, 2층'], ['MCU', 'STM32F072CBT6'], ['부품', '43 (스위치 22, IC 3, 커패시터 8)'], ['배선 · 비아', '338 · 50'], ['ESD', 'SRV05-4'], ['스태빌라이저', 'PCB 2u × 3'], ['스위치 규격', 'MX Solder × 22']],
            pcb: 'assets/pcb/H22-r1-pcb.svg', sheets: [['전체', 'assets/pcb/H22-r1-sch.svg']] },
          { name: 'REV2', note: 'Claude가 다시 그린 보드. 키 22개를 MCU 핀에 바로 연결.',
            specs: [['보드', '99.01 × 94.25, 2층'], ['MCU', 'STM32F072CBT6'], ['부품', '45 (스위치 22, IC 3, 커패시터 11)'], ['배선 · 비아', '260 · 147'], ['ESD', 'SRV05-4'], ['스태빌라이저', 'PCB 2u × 3'], ['스위치 규격', 'MX Solder × 22']],
            pcb: 'assets/pcb/H22-pcb.svg', sheets: [['MCU', 'assets/pcb/H22-sch-mcu.svg'], ['전원 · USB', 'assets/pcb/H22-sch-power.svg'], ['키', 'assets/pcb/H22-sch-keys.svg']] },
        ],
      },
      FIRMWARE: {
        note: 'H70 REV3과 같은 설정 프로토콜을 쓰는 F072 펌웨어. 빌드는 끝났고 실물 시험 전이다.',
        specs: [['MCU', 'STM32F072CBT6'], ['USB', 'VID 0x0507, PID 0x0022'], ['보드 이름', 'H22 (GET_INFO)'], ['상태', '빌드 완료 · 실물 시험 전']],
      },
      SOFTWARE: {
        note: 'H70과 같은 설정 앱이 H22를 알아보고 세로 2u 키와 RGB 없는 메뉴로 바뀐다.',
        specs: [['연결', 'WebHID (Chrome, Edge)'], ['보드', 'H22 22키'], ['화면', '세로 2u 키 배열, RGB 메뉴 숨김'], ['형식', '정적 파일, 설치 없음']],
        arch: true,
        features: [['키맵', '레이어 두 장, 홀드탭'], ['타이밍', '홀드 시간 · 디바운스'], ['키 입력 시험', '누른 스위치를 배열 위에 바로 (GET_SWITCHES)'], ['상태 · 도구', '펌웨어 버전 · USB 속도']],
        shot: ['assets/sw/h22-layout.png', 'H22 키 배열 화면 (실물 연결)', 420], // 원본 캡처가 작아 키우면 흐려진다
      },
    },
    photos: [['H22/04_docs/case-real/images/01-desk.jpg', '책상 위'], ['H22/04_docs/case-real/images/02-beside-h70.jpg', 'H70 옆: 두 윗면이 한 평면으로'], ['assets/photo/h22-03-side-hand.jpg', '옆면'], ['assets/photo/h22-04-back-hand.jpg', '뒤'], ['assets/photo/h22-05-back-hand2.jpg', '뒤, 다른 각도'], ['assets/photo/h22-06-bottom.jpg', '바닥: 카드와 X자 막대 (DP 구조)'], ['assets/photo/h22-07-bottom-rods-off.jpg', '막대를 뗀 바닥'], ['H22/04_docs/case-real/images/08-case-open.jpg', '케이스를 연 모습'], ['H22/04_docs/case-real/images/09-plate.jpg', '플레이트'], ['assets/photo/h22-10-plate-keys.jpg', '플레이트와 스위치'], ['H22/04_docs/case-real/images/11-pcb-back.jpg', 'PCB 뒷면']],
  },
  {
    id: 'H70-Palmrest', title: 'H70 Palmrest', kind: 'Wrist Rest', year: '2026',
    drawing: 'assets/line/Palmrest.png',
    spec: '357.66 × 113.80 × 21.60 · SUS 상판 · 레진 하판', dimW: '357.66', luW: 357.66,
    // 케이스형 STEP 8개(Music/Case/MasterPiece/H70-Palmrest)를 tools/render.html로. 판 4장 임시안은 사용자 지시(2026-12-08)로 뺐다
    renders: [['assets/render3/palm-hero.webp', 'ISO']], // 뒤 · 바닥 렌더는 개요에서 뺐다(사용자 지시 2026-12-08, CASE 탭 각도별 렌더에 있음)
    together: [['assets/render3/tw-palm-hero.webp', 'H70 앞에 놓은 팜레스트']],
    line: 'H70과 같은 폭으로 앞에 이어지는 손목 받침. H70처럼 바깥 판과 안쪽 무게추를 나눈 케이스형이다.',
    story: {
      problem: {
        lead: '가장 핵심적인 개념은 H70과 같은 폭이다. 폭을 H70 외곽(357.66)과 같게 맞추고, 상면 가운데에는 긴 선과 로고 홈을 넣었다. H70처럼 바깥(SUS 상판 · 레진 하판 · 좌우 옆판)과 안쪽 무게추를 나눈 케이스형으로, H70 쪽이 21.6으로 높고 앞으로 갈수록 7.7까지 낮아진다.',
        facts: [['Size', '357.66 × 113.80 × 21.60 (mm, 모델 외곽 상자)'], ['Front Height', '7.7 (mm, 상판 앞 끝)'], ['Typing Angle', '-'], ['Weight', '약 2,299 (g, 모델 계산 · 옆판 제외)'], ['MCU', '-'], ['Pollingrate', '-'], ['Scanrate', '-'], ['Manufacture', 'SUS · AL 판금, Resin 3D Print (하판)']],
      },
      design: [
        ['구조', '케이스형: 상판 · 하판 · 좌우 옆판 · 무게추 셋 · 로고', '-', 'H70처럼 바깥 판과 안쪽 무게추를 나눈다'],
        ['체결', '하판 앞쪽 아래에 무게추 셋을 M2 16개로, 머리는 레진 카운터보어 안', '-', 'SUS 상판은 하판 경사면 위에 얹힌다'],
        ['하판 출력', '긴 축을 수평으로 두고 긴 축 둘레로 30~45° 기울여 출력', '-', '눕혀 출력하면 휨이 다섯 배까지 커진다 (레진 변형 검토 2026-11-28)'],
      ],
      fix: [
        ['레진 하판이 길어(측판 사이 347.66) 출력 휨이 걱정됐다', '출력 방향 · 체결 뒤 휨을 미리 계산', '체결 뒤 남는 휨 0.01 mm 미만. 측판 간극 0과 구멍 피치 오차가 더 큰 문제로 남음'],
      ],
      verify: { done: ['케이스형 STEP 8개 (2026-11-26~12-02)', '레진 하판 변형 검토 (2026-11-28)'], next: ['옆판 재질 정하기', '무게 실측 없음'] },
    },
    parts: {
      CASE: {
        note: 'SUS 상판이 레진 하판의 경사면 위에 얹히고 좌우 옆판이 양 끝을 막는다. 하판 앞쪽 아래에는 무게추 셋(SUS 하나, 알루미늄 둘)을 M2 나사로 조인다. H70 무게추 1에서 가져온 맨 뒤 판(무게추 1)은 검정 아노다이징 알루미늄이다. 상면의 긴 선과 로고 홈에는 로고 부품이 아래에서 들어온다.',
        specs: [['외곽', '357.66 × 113.80 × 21.60'], ['재질', '상판 · 무게추 4 SUS, 무게추 1 AL 검정 아노다이징, 무게추 2 AL (로고 인필 검정), 하판 레진, 로고 검정 ABS'], ['무게', '약 2,299 g (모델 계산, 옆판 제외)'], ['체결', 'M2 16개 (무게추), 머리는 레진 카운터보어 안'], ['도구', 'Fusion 360']],
        // 분해: tools/snap.html (dir -1,1.25,0.62, 22 → 30 mm 단위). 번호는 부품 표와 같다
        explode: { src: 'assets/line/Palm-explode-axo.png', w: 1330, h: 1025, cap: '분해 등각도 · 위에서부터 조립 순서',
          tags: { 1: [47.4, 17.6], 2: [47.4, 27.5], 3: [9.4, 25.5], 4: [88.9, 53.5], 5: [46.8, 45.5], 6: [51.3, 56.0], 7: [51.5, 68.3], 8: [47.1, 81.0] } },
        bom: {
          rows: [[1, '상판 Top', 'SUS', 'TEMP', '1,648.2'], [2, '로고 Logo', 'ABS', '검정', '2.7'], [3, '옆판 LeftSide', 'TEMP', 'TEMP', 'TEMP'], [4, '옆판 RightSide', 'TEMP', 'TEMP', 'TEMP'], [5, '하판 Bottom', '레진', 'TEMP', '172.6'], [6, '무게추 ExternalWeight4', 'SUS', 'TEMP', '265.3'], [7, '무게추 ExternalWeight1', 'AL', '검정 아노다이징', '124.6'], [8, '무게추 Weight2', 'AL', 'TEMP', '86.0']],
          total: '약 2,299',
          note: '질량 g, 모델 부피 × 밀도(SUS 8.0, AL 2.70, 레진 1.12, ABS 1.06). 재질은 Claude-CNC 레진 변형 검토(2026-11-28) 기준, 무게추 1(H70 무게추 1에서 가져온 판)은 검정 아노다이징 알루미늄, 가운데 로고는 검정 ABS(사용자 확인 2026-12-08). 옆판은 재질 기록이 없어 합계에서 뺐다.',
        },
        angles: [['assets/render3/palm-hero.webp', 'FRONT ISO'], ['assets/render3/palm-front.webp', 'FRONT · LOW'], ['assets/render3/palm-side.webp', 'SIDE'], ['assets/render3/palm-top.webp', 'TOP'], ['assets/render3/palm-rear.webp', 'REAR ISO'], ['assets/render3/palm-bottom.webp', 'BOTTOM ISO']],
        together: [['assets/render3/tw-palm-hero.webp', 'H70과 팜레스트 · FRONT ISO'], ['assets/render3/tw-palm-front.webp', 'FRONT · LOW'], ['assets/render3/tw-palm-side.webp', 'SIDE'], ['assets/render3/tw-palm-top.webp', 'TOP']],
      },
    },
    photos: [],
  },
  {
    id: 'HesperusFRL', title: 'HesperusFRL', kind: 'FRL Layout + Numpad Column', year: '2024',
    drawing: 'assets/line/HesperusFRL.png',
    spec: 'RP2040 · QMK / nRF52840 · ZMK · 유선 PCB', luW: 395, // 근사: 87키 + 숫자 열 (라인업 그림 비율용)
    renders: [['assets/render3/hes-hero.webp', 'ISO'], ['assets/render3/hes-rear.webp', 'REAR ISO'], ['assets/render3/hes-bottom.webp', 'BOTTOM']], // STEP(Assembly v263)을 tools/render.html로. S45C 무전해 니켈 도금(은색), 범폰 네 귀퉁이
    line: '왼쪽에 숫자 열을 붙인 87키 배열을 하나의 긴 하우징에 담은 첫 키보드. 하우징은 Fusion, PCB는 EasyEDA로 그렸고 유선(RP2040, QMK)과 무선(nRF52840, ZMK) 펌웨어를 만들었다.',
    story: {
      problem: {
        lead: '가장 핵심적인 개념은 넘버패드 열(-, *, /, NUM)을 본체 왼쪽에 붙여 하나의 긴 덩어리로 묶은 배열이다. 상판·하판·플레이트·무게추 둘로 나눈 하우징을 263번 저장하며 다듬었고, 같은 배열에 유선과 무선 두 갈래 펌웨어를 붙였다. 남아 있는 모델·PCB·펌웨어 파일에서 확인되는 범위만 적는다.',
        facts: [['Size', 'TEMP (mm)'], ['Front Height', 'TEMP (mm)'], ['Typing Angle', 'TEMP'], ['Weight', 'TEMP (g)'], ['MCU', 'RP2040 (유선) / nRF52840 (무선)'], ['Pollingrate', 'USB 1000Hz (유선 QMK)'], ['Scanrate', 'Matrix 5 rows, TEMP'], ['Manufacture', 'TEMP']],
      },
      design: [
        ['디바운스', 'asym_eager_defer_pk, 5 ms', '-', '누를 때는 바로 보내고 뗄 때만 기다린다. 입력 지연 없이 떼는 쪽 채터만 거른다'],
        ['동시 입력', 'NKRO 강제 (FORCE_NKRO)', '-', '동시에 누르는 키 수에 제한이 없다'],
        ['탭 댄스', 'TAPPING_TERM 250 ms, 키별 조정', '-', 'TAPPING_TERM_PER_KEY로 키마다 다르게'],
        ['연결', '유선 QMK와 무선 ZMK 두 갈래', '-', 'ZMK 보드 정의(nRF52840, 깊은 잠자기)를 따로 만들었다'],
      ],
      fix: [
        ['상판 형상을 여러 번 바꿈', 'Top v48 → v84, 제작용 Top_E', '제작용 조립 v263 (2024-08-20)'],
        ['PCB를 다시 그림', 'REV3까지 수정', 'REV3 회로도·보드 (2024-08-18)'],
        ['수정 이유가 기록으로 남지 않았다', '다음 프로젝트부터 결정 기록을 따로 남김', 'H22 PCB의 decisions.md 표로 이어짐'],
      ],
      verify: {
        done: ['가공된 하우징 실물 사진 2장', 'QMK 빌드 설정과 ZMK 보드 정의가 남아 있음 (ZMK 컴파일 기록 2024-03-03)'],
        next: ['대안 비교와 수정 이유를 다시 정리해야 한다. 지금 남은 것은 파일 버전 번호뿐', '모서리 처리 수치는 기록이 없다. 모델에서 다시 재야 한다', '프로젝트 이름이 나중에 바뀌었다. 이 페이지의 이름은 임시'],
      },
    },
    parts: {
      CASE: {
        note: '상판, 하판, 플레이트, 무게추 둘, 도터보드, 범폰으로 나눈 하우징. 조립 모델은 263번 저장했다. 렌더는 제작용 조립(v263)에서 나사를 빼고, 범폰은 네 귀퉁이에 두었다.',
        specs: [['모델', 'Fusion HavenFRL_v2'], ['조립', 'Assembly v263 (제작용 STEP 2024-08-20)'], ['재질', '탄소강 S45C, 무전해 니켈 도금'], ['부품', 'Top_E, Bottom_E, Plate, Weight_E, Weight2, BackPlate'], ['기타', 'Daughterboard v7, 범폰(Feet v4) 4, M2 나사 18']],
        // 분해: tools/snap.html (dir -0.9,1.3,0.75, 30 mm 단위), 나사 빼고. 플레이트 · 도터보드는 제작용 STEP에 없다
        explode: { src: 'assets/line/Hesperus-explode-axo.png', w: 1177, h: 971, cap: '분해 등각도 · 위에서부터 조립 순서 · 나사 · 플레이트 빼고',
          tags: { 1: [50.6, 16.7], 2: [51.8, 33.1], 3: [47.2, 42.6], 4: [46.0, 58.1], 5: [48.4, 69.1], 6: [77.1, 95.2] } },
        bom: {
          rows: [[1, '상판 Top_E', 'S45C', '무전해 니켈', '1,390.9'], [2, '무게추 Weight2', 'TEMP', 'TEMP', 'TEMP'], [3, '하판 Bottom_E', 'S45C', '무전해 니켈', '2,855.4'], [4, '바닥 무게추 Weight_E', 'TEMP', 'TEMP', 'TEMP'], [5, '백플레이트 BackPlate', 'TEMP', 'TEMP', 'TEMP'], [6, '범폰 Feet × 4', '고무', '투명', '-']],
          total: 'TBD',
          note: '질량 g, 모델 부피 × 밀도(S45C 7.85). 상 · 하판 합 4,246.3 g. 무게추와 백플레이트는 재질 기록이 없다(S45C라면 1,338.6 g 더).',
        },
        angles: [['assets/render3/hes-hero.webp', 'FRONT ISO'], ['assets/render3/hes-top.webp', 'TOP'], ['assets/render3/hes-rear.webp', 'REAR ISO'], ['assets/render3/hes-bottom.webp', 'BOTTOM']], // Assembly v263에서 나사 빼고
      },
      PCB: {
        note: 'EasyEDA로 그린 유선 보드(HavenFRL_Wired). EasyEDA 원본 문서를 읽어 배선도와 회로도로 다시 그렸고, 실크는 뺐다.',
        revs: [
          { name: 'Wired', note: 'RP2040 유선 보드. 스위치는 핫스왑, 다이오드 매트릭스 5 × 21.',
            specs: [['도구', 'EasyEDA'], ['보드', '426.62 × 93.25, 2층'], ['MCU', 'RP2040 + W25Q128 플래시, 12 MHz'], ['전원', 'XC6206 LDO'], ['배선 · 비아', '493 · 186'], ['부품', '239'], ['스태빌라이저', 'PCB 2u × 7 · 6.25u · 7u'], ['스위치 규격', 'MX Hotswap × 106 (다이오드 매트릭스)']],
            pcb: 'assets/pcb/HesperusFRL-pcb.svg', sheets: [['전체', 'assets/pcb/HesperusFRL-sch.svg']] },
        ],
      },
      FIRMWARE: {
        note: '유선은 QMK(RP2040), 무선은 ZMK(nRF52840). 둘 다 직접 보드 정의를 썼다.',
        specs: [['QMK', 'RP2040, 87키, NKRO 강제, 콘솔'], ['폴링 · 디바운스', '1 ms · 5 ms asym_eager_defer_pk'], ['ZMK', 'nRF52840, 깊은 잠자기'], ['탭 댄스', 'TAPPING_TERM 250 ms, 키별']],
      },
    },
    photos: [['assets/photo/hesperusfrl-real1.jpg', '가공된 하우징'], ['assets/photo/hesperusfrl-real2.jpg', '가공된 하우징, 책상 위']],
  },
  {
    id: 'Hassium', title: 'Hassium', kind: 'FRL Layout', year: '2024',
    drawing: 'assets/line/HassiumFRL.png',
    spec: '보드 495.3 × 95.25 · STM32F072 · 104 스위치', luW: 505, // 근사: 보드 495.3 + 벽 (라인업 그림 비율용)
    renders: [['assets/render3/has-hero.webp', 'ISO'], ['assets/render3/has-rear.webp', 'REAR ISO'], ['assets/render3/has-bottom.webp', 'BOTTOM']], // STEP(CNC2 Top·Bottom, 무게추, 레이저 3차 배지)을 tools/render.html로. 상하판 검정, 무게추 안팎 SUS, 배지 은색 · 밑판 검정
    line: 'H70 바로 앞 모델. 스위치 104개짜리 긴 키보드를 싼 시제품으로 먼저 맞춰 보고 금속으로 옮긴, 만드는 순서를 처음부터 끝까지 밟은 키보드.',
    story: {
      problem: {
        lead: '가장 핵심적인 개념은 만드는 순서다. 금속을 깎기 전에 3D 프린트 시제품으로 맞춤을 먼저 보고, 상·하판은 CNC, 무게추·플레이트·배지 같은 평판은 레이저로 나눠 주문했다. 상판·하판·무게추의 나사 자리는 구멍 위치 도면 한 장으로 같은 좌표에 맞췄다. 이 순서가 H70으로 이어졌다.',
        facts: [['Size', 'TEMP (mm, PCB 495.3 × 95.25)'], ['Front Height', 'TEMP (mm)'], ['Typing Angle', 'TEMP'], ['Weight', 'TEMP (g)'], ['MCU', 'STM32F072CBT6'], ['Pollingrate', 'USB 2.0 Full-Speed, TEMP Hz'], ['Scanrate', 'Diode matrix (104), TEMP'], ['Manufacture', '3D Print → CNC · Laser Cutting']],
      },
      design: [
        ['시제품', '상·하판을 먼저 3D 프린트 (2024-11-03)', '-', '금속 상·하판(CNC 2차)은 한 달 뒤 2024-12-13. 파일 날짜 기준'],
        ['키 연결', '다이오드 매트릭스', '-', '스위치 104개는 F072(LQFP-48)의 핀 수로 하나씩 받을 수 없다'],
        ['가공 분담', '상·하판은 CNC, 무게추·플레이트·배지 같은 평판은 레이저', '-', '레이저 1~3차: 안쪽 무게추, 플레이트, 배지 2종'],
      ],
      fix: [
        ['상판 CNC 도면을 넘긴 다음 날 고칠 곳이 나왔다', 'Top → Top_Edited (2024-12-14)', '수정본으로 가공'],
        ['상판, 하판, 무게추의 나사 자리를 한 번에 맞춰야 했다', '구멍 위치 도면 한 장(HolePosition, 2024-12-13)', '세 부품의 구멍을 같은 좌표로'],
        ['배지를 하우징과 따로 만들어야 했다', '레이저 3차로 배지 2종만 가공 (2024-12-20)', '—'],
      ],
      verify: {
        done: ['KiCad 원본에서 보드를 바로 그려 이 페이지에 실음 (부품 254, 배선 1205)', '회로도: 스위치 104, 다이오드 104, 안정기 11'],
        next: ['렌더만 있고 실물 사진 기록이 없다', 'ERC · DRC 결과를 아직 싣지 못했다', '모서리 처리 수치는 기록이 없다. 모델에서 다시 재야 한다'],
      },
    },
    parts: {
      CASE: {
        note: '3D 프린트 시제품(상·하판) → CNC 1차(배지, 무게추) → 레이저 1·2차(안쪽 무게추, 플레이트) → CNC 2차(상·하판) → 레이저 3차(배지). 목록 그림은 CNC 2차 상판(Top_Edited)·하판과 무게추.',
        specs: [['모델', 'Fusion Hassium'], ['시제품', '3D 프린트 상·하판 (2024-11-03)'], ['CNC', '1차 배지·무게추, 2차 상·하판'], ['레이저', '1차 무게추·플레이트, 2차 무게추, 3차 배지 2종'], ['모서리', '수치 기록 없음 (모서리 렌더만)']],
        // 분해: tools/snap.html (dir 0.9,-1.3,0.75, 30 mm 단위). 배지는 바닥 홈에 옮겨 넣은 자리에서 아래로. 위에서 보므로 배지 글자는 뒤집혀 보인다
        explode: { src: 'assets/line/Hassium-explode-axo.png', w: 1215, h: 822, cap: '분해 등각도 · 위에서부터 조립 순서 · 플레이트 빼고 · 배지는 안쪽 면',
          tags: { 1: [47.5, 19.1], 2: [47.9, 38.6], 3: [44.4, 46.1], 4: [35.1, 65.6], 5: [35.2, 72.5], 6: [48.6, 85.2] } },
        bom: {
          rows: [[1, '상판 Top', 'TEMP', '검정', 'TEMP'], [2, '내부 무게추 Internal-Weight', 'SUS', '—', '1,592.3'], [3, '하판 Bottom', 'TEMP', '검정', 'TEMP'], [4, '외부 무게추 Weight', 'SUS', '새틴', '888.5'], [5, '배지 밑판 Badge2', 'TEMP', '검정', 'TEMP'], [6, '배지 Badge1', 'TEMP', '은색', 'TEMP']],
          total: 'TBD',
          note: '질량 g, 모델 부피 × 밀도(SUS 8.0). 무게추 안팎 합 2,480.8 g. 상 · 하판과 배지는 재질 기록이 없다.',
        },
        angles: [['assets/render3/has-hero.webp', 'FRONT ISO'], ['assets/render3/has-side.webp', 'SIDE'], ['assets/render3/has-rear.webp', 'REAR ISO'], ['assets/render3/has-bottom.webp', 'BOTTOM']], // 플레이트는 STEP 위치가 조립과 달라 뺌. 배지는 바닥 홈(210 × 29, 깊이 3)에 옮겨 넣음
      },
      PCB: {
        note: '스위치 104개를 다이오드 매트릭스로 묶어 STM32F072 하나로 읽는 2층 보드.',
        revs: [
          { name: 'KiCad', note: '기판 길이 495.3. 키 배선(행·열)이 배선의 대부분이다.',
            specs: [['보드', '495.3 × 95.25, 2층'], ['MCU', 'STM32F072CBT6'], ['전원', 'XC6206 LDO'], ['배선 · 비아', '1205 · 204'], ['부품', '254'], ['스태빌라이저', '11'], ['스위치 규격', 'MX Solder × 104 (다이오드 매트릭스)']],
            pcb: 'assets/pcb/HassiumFRL-pcb.svg', sch: 'assets/pcb/HassiumFRL-sch.svg', regions: 'assets/pcb/HassiumFRL-sch.json' },
        ],
      },
    },
    photos: [],
  },
  {
    id: 'Herald', title: 'Herald', kind: '60-XT Layout', year: '2026',
    drawing: 'assets/line/Herald.png',
    spec: '343.40 × 115.20 × 34.30 · STM32F072 · 설계 중', dimW: '343.40', luW: 343.4,
    // STEP 10종(Claude-CNC/Herald, 2026-12-08)을 tools/render.html로. 색은 MasterPiece 규칙(검은 상판 · 흰 하판)으로 가정
    renders: [['assets/render3/her-hero.webp', 'ISO'], ['assets/render3/her-rear.webp', 'REAR ISO'], ['assets/render3/her-bottom.webp', 'BOTTOM ISO']],
    line: '60% Tsangan 배열 양옆에 1u 세로 열 다섯 키를 붙인 60-XT 키보드. MX · Alps · 홀 센서(HE) 스위치를 한 PCB에 받는 겸용 보드를 설계하고 있다.',
    story: {
      problem: {
        lead: '가장 핵심적인 개념은 60% 배열 양옆의 세로 열이다. 60% ANSI Tsangan(7u 스페이스바) 양옆에 1u 키 다섯 개짜리 열을 1/4u 띄워 붙여 70키로 만들었다. 케이스 외곽과 보강판을 먼저 정하고, PCB는 MX · Alps · 홀 센서 스위치를 모두 받는 겸용 판으로 그리고 있다. 설계 중이라 아래 값은 지금 모델 기준이다.',
        facts: [['Size', '343.40 × 115.20 × 34.30 (mm, 모델 외곽 상자)'], ['Front Height', 'TEMP (mm)'], ['Typing Angle', '8° (보강판)'], ['Weight', 'TEMP (g)'], ['MCU', 'STM32F072CBT6'], ['Pollingrate', 'TEMP'], ['Scanrate', 'TEMP'], ['Manufacture', 'Resin 3D Print (상 · 하판, 공차 반영)']],
      },
      design: [
        ['배열', '60-XT: 60% Tsangan 7u + 양옆 1u 세로 열 다섯 키, 70키', '-', '보강판 스위치 구멍과 상판 창(19.05 × 95.25)에서 잰 값'],
        ['체결', '위에서 조이는 숨은 M2 나사 8개 (하판 기둥 Ø5)', '-', 'PCB 가장자리에 노치를 내 나사를 피한다'],
        ['스위치', 'MX · Alps · 홀 센서 겸용 PCB', '-', 'Alps는 1.2 t 별도 판, MX · HE는 1.5 t 판'],
        ['조명', '하판 LED 슬롯 60 × 1.5 아래 RGB LED 20개', '-', '양옆 세로 열 아래로 빛이 샌다'],
      ],
      fix: [],
      verify: { done: ['케이스 STEP 10종 (Fusion, 2026-12-08)', '회로도 1차 ERC 0 (겸용 판)'], next: ['PCB 배치 · 배선', '재질 · 무게 정하기'] },
    },
    parts: {
      CASE: {
        note: '레진 상판과 하판 사이에 8° 보강판이 들어가고, 하판 안에 무게추 둘, 바닥에 로고와 화살표 인레이를 둔다. 양옆 세로 열 아래 하판에 LED 슬롯과 디퓨저가 있다. 설계 중.',
        specs: [['외곽', '343.40 × 115.20 × 34.30'], ['PCB 외곽', '332.375 × 94.25'], ['보강판', 'MX · HE 1.5 t, Alps 1.2 t (별도 판)'], ['체결', '숨은 M2 8개, 위에서 조임'], ['도구', 'Fusion 360 (문서 Herald)']],
        // 분해: tools/snap.html (dir -1.3,-0.9,0.75, 30 mm 단위). 위 화살표 · 바닥 인레이는 STEP에 하나씩이라 네 귀퉁이로 복제(뒤 귀퉁이는 상판 아랫면 기울기 8.1°를 따라)
        explode: { src: 'assets/line/Herald-explode-axo.png', w: 1021, h: 902, cap: '분해 등각도 · 위에서부터 조립 순서 · ×4 부품은 네 귀퉁이',
          tags: { 1: [45.3, 12.2], 2: [13.7, 23.9], 3: [47.5, 35.1], 4: [50.6, 41.9], 5: [48.5, 48.8], 6: [85.2, 59.2], 7: [46.9, 62.6], 8: [46.4, 85.8], 9: [14.6, 67.8], 10: [85.6, 84.3] } },
        bom: {
          rows: [[1, '상판 Top', '레진', '검정 (가정)', '70.2'], [2, '위 화살표 TopArrow × 4', 'TEMP', 'TEMP', 'TEMP'], [3, '보강판 Plate', 'TEMP (1.5 t)', 'TEMP', 'TEMP'], [4, '내부 무게추 InternalWeight1', 'TEMP', 'TEMP', 'TEMP'], [5, '내부 무게추 InternalWeight2', 'TEMP', 'TEMP', 'TEMP'], [6, '디퓨저 Diffuser × 2', 'TEMP', 'TEMP', 'TEMP'], [7, '하판 Bottom', '레진', '흰색 (가정)', '275.4'], [8, '로고 Logo', 'TEMP', 'TEMP', 'TEMP'], [9, '화살표 인레이 ArrowInlay × 4', 'TEMP', 'TEMP', 'TEMP'], [10, '범폰 Bumpon × 4', '고무', '투명', '-']],
          total: 'TBD',
          note: '질량 g, 모델 부피 × 밀도(레진 1.12). 설계 중이라 레진 상 · 하판(345.6 g) 말고는 재질이 정해지지 않았다.',
        },
        angles: [['assets/render3/her-hero.webp', 'FRONT ISO'], ['assets/render3/her-front.webp', 'FRONT · LOW'], ['assets/render3/her-side.webp', 'SIDE'], ['assets/render3/her-top.webp', 'TOP'], ['assets/render3/her-rear.webp', 'REAR ISO'], ['assets/render3/her-bottom.webp', 'BOTTOM ISO']], // 위 화살표 · 바닥 인레이는 STEP에 하나씩이라 네 귀퉁이로 복제
      },
    },
    photos: [],
  },
];
PROJECTS.forEach((p, i) => { p.no = String(i + 1).padStart(2, '0'); });
const hasPart = (p, key) => Boolean(p.parts[key]);
const inFilter = (p, f) => f === 'ALL' || PARTS.some(([k, d]) => d === f && hasPart(p, k));

// 첫 화면 H70 모델 (Project/H70/01_hardware/case/step, Fusion v182). 좌표 mm, +Z 위, 앞 −Y.
// 카메라: Fusion 문서를 열었을 때의 뷰포트 값 (눈·목표 cm → mm, 시야각 22.6°).
// 분해: Claude-CNC가 정한 순서·방향 (Project/H70/README.md 'STEP 안내'). v는 한 칸(22 mm) 단위.
const H70_MODEL = {
  model: 'assets/model/h70',
  camera: { eye: [788.4, -606.4, 243.4], target: [173.8, 58.5, 19.5], fov: 22.6 },
  unit: 22,
  pullBack: 0.75,
  zoom: 1.12,
  layout: (w, h) => (w / h > 1.15 ? { shift: 0.34, shift1: 0.1, fill: 0.62, fill1: 0.42 } : { shift: 0, shift1: 0, fill: 0.92, fill1: 0.92 }),
  // 간격: 위아래 이웃 부품 사이에 한 칸(22 mm) 이상 빈 곳이 보이게. 같은 높이에 맞물린 부품(코어 1·2, 무게추 1·2, 백플레이트)은 층을 나눠 따로 떨어진다.
  // 무게추 1은 인레이(예전 ExternalWeight4)를 합친 CNC 파일(Music/Case/MasterPiece/H70/CNC/ExternalWeight1.step), 코어는 5T(Core2)와 1T(CNC/Core.step) 두 부품이 함께 이룬다(사용자 확인 2026-12-08).
  explode: {
    Badge1: { v: [0, -0.9, 7.6], tag: 'BADGE — SUS316L' }, Badge2: { v: [0, -0.9, 7.6], tag: 'BADGE — SUS316L' },
    Top: { v: [0, 0, 5.9], tag: 'TOP CASE — AL 6061 · 420 g' },
    Badge3: { v: [-3.4, 0, 5.9], tag: 'SIDE BADGE — SUS316L', route: 'over' },
    Plate: { v: [0, -0.4, 4.45], tag: 'PLATE — AL 6061 · 8°' },
    LeftDiff: { v: [-0.9, 0, 3.3], tag: 'DIFFUSER' }, RightDiff: { v: [0.9, 0, 3.3], tag: 'DIFFUSER' },
    Core: { v: [0, 0, 2.25], tag: 'BRASS CORE 1T — 211 g' },
    Core2: { v: [0, 0, 1.05], tag: 'BRASS CORE 5T — 900 g' },
    Bottom: { v: [0, 0, 0], tag: 'BOTTOM CASE — AL 6061 · 568 g' },
    ExternalWeight3: { v: [0, 0, -1.4], tag: 'WEIGHT PLATE — SUS304 · 166 g' },
    // 바닥 세 판: 위에서 보면 뒤쪽이 화면 위로 가므로, 뒤 판일수록 덜 내려야 서로 겹쳐 보이지 않는다
    ExternalWeight1: { v: [0, 0.6, -2.6], tag: 'WEIGHT 1 — SUS304 · 657 g' },
    ExternalWeight2: { v: [0, 0, -3.9], tag: 'WEIGHT 2 — SUS304 · 329 g' },
    BackPlate: { v: [0, -0.6, -5.2], tag: 'BACK PLATE — AL 5052' },
  },
  // 둘러보기: 조립된 채로 뒤쪽 아래(책상 밑, USB가 보이는 쪽, 오른쪽 끝이 가까이)로 돌아가 하우징 안쪽 빈 공간 전체를 보여 준 뒤, 올라오며 분해
  // (사용자가 Fusion에서 보여 준 각도: 뒤 · 아래에서 올려다보기)
  // 다면체 선: 상·하판은 STEP 파일의 면(폴리곤) 테두리를 모두 얇은 선으로 (하우징 아래 다면체가 면마다 보이게)
  facets: { parts: ['Bottom', 'Top'] },
  tour: { dir: [1.55, 1, -0.26], dist: 0.8, target: [215, 62, 9], down: [0.04, 0.24], up: [0.38, 0.52], explode: 0.46 },
};

// 첫 화면 WORKS 목록을 누르면 그 키보드로 바꿔 분해한다 (사용자 지시 2026-12-08).
// 보는 방향 dir: H70처럼 오른쪽 앞 위에서. 모델마다 앞이 달라(H22 · 팜레스트 · Hesperus는 +Y, Herald는 −X) 방향을 돌려 둔다.
// 분해 v는 CASE 탭 분해 등각도(tools/snap.html)와 같은 순서 · 간격 (30 mm 단위)
const HERO_BASE = { unit: 30, pullBack: H70_MODEL.pullBack, zoom: 1.05, layout: H70_MODEL.layout };
const HERO_MODELS = {
  H70: H70_MODEL,
  H22: { ...HERO_BASE, model: 'assets/model/h22', camera: { dir: [-614, 665, 300], fov: 22.6 }, keyOf: (n) => n.replace(/^H22-/, ''),
    explode: {
      Badge3: { v: [0, 0, 5.2], tag: 'SIDE BADGE' }, Top: { v: [0, 0, 5.2], tag: 'TOP — ABS 레진' }, Plate: { v: [0, 0, 3.8], tag: 'PLATE — SUS 1.5T' },
      InternalWeight: { v: [0, 0, 2.2], tag: 'INNER WEIGHT — SUS304 · 209 g' }, Bottom: { v: [0, 0, 0], tag: 'BOTTOM — ABS 레진' },
      ExternalWeight1: { v: [0, 0, -1.4], tag: 'WEIGHTS — ABS 레진' }, ExternalWeight2: { v: [0, 0, -1.4], tag: 'WEIGHTS — ABS 레진' },
      BackPlate1: { v: [0, 0, -2.6], tag: 'BACK PLATE × 3 — PC/ABS' }, BackPlate2: { v: [0, 0, -2.6], tag: 'BACK PLATE × 3 — PC/ABS' }, BackPlate3: { v: [0, 0, -2.6], tag: 'BACK PLATE × 3 — PC/ABS' },
      Fixerx4: { v: [0, 0, -3.6], tag: 'FIXER × 4 — 레진 · 자석' },
    } },
  'H70-Palmrest': { ...HERO_BASE, model: 'assets/model/palm', camera: { dir: [-614, 665, 300], fov: 22.6 },
    explode: {
      Top: { v: [0, 0, 3.2], tag: 'TOP — SUS · 1,648 g' }, Logo: { v: [0, 0, 2.0], tag: 'LOGO — ABS 검정' },
      LeftSide: { v: [1.7, 0, 1.0], tag: 'SIDE L · R' }, RightSide: { v: [-1.7, 0, 1.0], tag: 'SIDE L · R' }, Bottom: { v: [0, 0, 0], tag: 'BOTTOM — 레진' },
      ExternalWeight4: { v: [0, 0, -1.4], tag: 'WEIGHT 4 — SUS · 265 g' }, ExternalWeight1: { v: [0, 0, -3.0], tag: 'WEIGHT 1 — AL 검정 아노다이징' }, Weight2: { v: [0, 0, -4.5], tag: 'WEIGHT 2 — AL · 로고 인필' },
    } },
  HesperusFRL: { ...HERO_BASE, model: 'assets/model/hesperus', camera: { dir: [-614, 665, 300], fov: 22.6 }, keyOf: (n) => n.replace(/ v\d+$/, ''),
    explode: {
      Top_E: { v: [0, 0, 3.4], tag: 'TOP — S45C · 1,391 g' }, Weight2: { v: [0, 0, 1.8], tag: 'WEIGHT 2' }, Bottom_E: { v: [0, 0, 0], tag: 'BOTTOM — S45C · 2,855 g' },
      Weight_E: { v: [0, 0, -1.2], tag: 'BOTTOM WEIGHT' }, BackPlate: { v: [0, 0, -2.2], tag: 'BACK PLATE' }, Feet: { v: [0, 0, -3.0], tag: 'FEET × 4' },
    } },
  Hassium: { ...HERO_BASE, model: 'assets/model/hassium', camera: { dir: [614, -665, 300], fov: 22.6 },
    // 배지 두 장은 STEP에서 원점에 놓여 있어 제자리(앞 · 뒤 판 안쪽)로 옮기고 뒤집는다 (CASE 탭과 같은 값)
    xf: { Badge1: [357.6, -52, 3, -1, 1, -1], Badge2: [357.6, -52, 3, -1, 1, -1] },
    explode: {
      Top: { v: [0, 0, 4.4], tag: 'TOP' }, 'Internal-Weight': { v: [0, 0, 3.2], tag: 'INNER WEIGHT — SUS · 1,592 g' }, Bottom: { v: [0, 0, 1.8], tag: 'BOTTOM' },
      Weight: { v: [0, 0, -1.0], tag: 'WEIGHT — SUS · 889 g' }, Badge2: { v: [0, 0, -2.0], tag: 'BADGE BASE' }, Badge1: { v: [0, 0, -2.6], tag: 'BADGE' },
    } },
  Herald: { ...HERO_BASE, model: 'assets/model/herald', camera: { dir: [-665, -614, 300], fov: 22.6 }, keyOf: (n) => n.replace(/^Herald_/, ''),
    // ×4 부품은 STEP에 하나만 있어 네 귀퉁이로 복제. 위 화살표는 상판 아랫면 기울기(8.1°)를 따라 뒤쪽을 올린다
    mir: { TopArrow_x4: [55.1, -171.7, 0.143], ArrowInlay_x4: [51.2, -171.7] },
    explode: {
      Top: { v: [0, 0, 5.4], tag: 'TOP — 레진 · 70 g' }, TopArrow_x4: { v: [0, 0, 4.2], tag: 'TOP ARROW × 4' }, Plate: { v: [0, 0, 3.2], tag: 'PLATE' },
      InternalWeight1: { v: [0, 0, 2.2], tag: 'INNER WEIGHT 1' }, InternalWeight2: { v: [0, 0, 1.4], tag: 'INNER WEIGHT 2' },
      Diffuser_x2_1: { v: [0, 0, 1.4], tag: 'DIFFUSER × 2' }, Diffuser_x2_2: { v: [0, 0, 1.4], tag: 'DIFFUSER × 2' }, Bottom: { v: [0, 0, 0], tag: 'BOTTOM — 레진 · 275 g' },
      ArrowInlay_x4: { v: [0, 0, -1.0], tag: 'ARROW INLAY × 4' },
      Bumpon_x4_1: { v: [0, 0, -1.6], tag: 'BUMPON × 4' }, Bumpon_x4_2: { v: [0, 0, -1.6], tag: 'BUMPON × 4' }, Bumpon_x4_3: { v: [0, 0, -1.6], tag: 'BUMPON × 4' }, Bumpon_x4_4: { v: [0, 0, -1.6], tag: 'BUMPON × 4' },
      Logo: { v: [0, 0, -2.8], tag: 'LOGO' },
    } },
};

// 라인업: 첫 화면과 WORKS 사이. 이름 짓는 규칙 두 갈래 (사용자 지시 2026-12-08)
const LINEUP = [
  { name: 'MasterPiece', tag: 'MAIN LINE · H00', rule: '주력 라인업. OG 디자인(검은 상판 · 흰 하판 · 빛으로 그은 선)을 쓰고, H와 두 자리 번호로 부른다.', ids: ['H70', 'H22', 'H70-Palmrest'] },
  { name: '기타', tag: 'OTHERS · H…', rule: 'H로 시작하는 이름을 쓰는 이전 · 실험 모델과 설계 중인 모델.', ids: ['HesperusFRL', 'Hassium', 'Herald'] },
];
// 칸은 모두 같은 크기. 그림 폭은 실제 폭 순서를 지키되 작은 키보드도 보이게 66% + 34% × (폭 / 505) (사용자 지시 2026-12-08: H22가 너무 작음), 바닥선에 맞춤
const lineupHtml = () => `<div class="lu">${LINEUP.map((g) => `<section class="lu-group" style="--n:${g.ids.length}">
  <header class="lu-head"><p class="m">${esc(g.tag)}</p><h3>${esc(g.name)}</h3><p class="lu-rule">${esc(g.rule)}</p></header>
  <ol class="lu-list">${g.ids.map((id) => { const p = byId(id); return `<li><button type="button" data-open="${esc(id)}"><span class="lu-fig"><img src="${p.drawing}" alt="" loading="lazy" style="width:${Math.round(100 * (0.66 + 0.34 * p.luW / 505))}%"></span><span class="lu-w m">${p.dimW ? `W ${p.dimW}` : '&nbsp;'}</span><span class="m">${p.no}</span><b>${esc(p.title)}</b><i class="m">${esc(p.kind)}</i></button></li>`; }).join('')}</ol>
</section>`).join('')}</div>`;

// 소개: 제품 하나를 만드는 순서. 아이디어 → 하드웨어 [케이스 → PCB] → 펌웨어 → 소프트웨어.
// 단계마다 하는 일, 근거가 된 수치(원본 그대로), 쓰는 도구, 그 단계의 대표 그림, 해당 프로젝트.
const ABOUT = {
  lead: '아이디어에서 소프트웨어까지, 한 제품의 모든 층을 직접 만듭니다. 앞 단계의 치수가 다음 단계의 조건이 됩니다.',
  // 그림은 실사 사진 대신 선화·도면·도식 (사용자 지시 2026-12-08)
  steps: [
    { key: 'IDEA', name: '아이디어', group: null,
      what: '제약을 문장으로 정하고, 모든 치수를 키 배열에서 계산합니다.',
      proof: ['외곽 357.66 = 키 영역 347.66 + 측벽 5 × 2', '결정 기록: 고른 안 · 버린 안 · 근거'],
      tools: ['스케치', '키 배열'], fig: ['assets/sketch/H70.webp', 'H70 스케치'], projects: ['H70', 'H22'] },
    { key: 'CASE', name: '케이스', group: 'HARDWARE',
      what: 'Fusion 360으로 형상을 잡고 가공법에 맞춰 부품을 나눕니다.',
      proof: ['H70 피처 747 · 하우징 부품 12', '3D 프린트 시제품 → CNC · 레이저'],
      tools: ['Fusion 360', 'JLC CNC · 레이저'], fig: ['assets/line/H70-explode-axo.png', 'H70 분해 등각도'], projects: ['H70', 'H22', 'Hassium', 'H70-Palmrest'] },
    { key: 'PCB', name: 'PCB', group: 'HARDWARE',
      what: '케이스 안쪽 치수로 보드 외곽을 정하고 KiCad로 회로와 배선을 합니다.',
      proof: ['H70 세 리비전 · USB HS 480 Mbit/s', 'H22 USB 쌍 스큐 0.01 mm'],
      tools: ['KiCad', 'JLCPCB'], fig: ['assets/pcb/H70-rev3-pcb-still.svg', 'H70 REV3 배선도'], projects: ['H70', 'H22', 'Hassium'] },
    { key: 'FIRMWARE', name: '펌웨어', group: null,
      what: '먼저 재고 나서 고칩니다. 키 스캔 루프를 사이클 단위로 줄였습니다.',
      proof: ['스캔 3.31 M → 5.26 M 회/초', 'LED 전류 실측 최대 350 mA'],
      tools: ['STM32 · C', 'QMK · ZMK'], fig: null, bars: true, projects: ['H70', 'HesperusFRL'] },
    { key: 'SOFTWARE', name: '소프트웨어', group: null,
      what: '설치 없이 브라우저에서 키보드를 설정하는 WebHID 앱을 만듭니다.',
      proof: ['자동 시험 34개', '보드 이름을 읽어 화면 전환'],
      tools: ['JavaScript', 'WebHID'], fig: null, arch: true, projects: ['H70', 'H22'] },
  ],
  tools: ['Fusion 360', 'KiCad', 'STM32CubeIDE · C', 'JavaScript · WebHID', 'QMK · ZMK', 'JLCPCB · JLC CNC'],
};

// 소개: 위에 흐름도(아이디어 → HARDWARE [케이스 → PCB] → 펌웨어 → 소프트웨어), 아래에 단계마다 한 줄씩
function aboutHtml() {
  const st = ABOUT.steps, no = (i) => String(i).padStart(2, '0');
  const node = (x, i) => `<a class="ab-node" href="#ab-${x.key}" data-jump="ab-${x.key}"><span class="m">${no(i)}</span><b>${esc(x.name)}</b><i class="m">${esc(x.key)}</i></a>`;
  const flow = [];
  for (let i = 0; i < st.length; i++) {
    if (st[i].group) {
      const grp = st.filter((x) => x.group === st[i].group);
      flow.push(`<div class="ab-group"><span class="ab-group-name m">${esc(st[i].group)} [${grp.map((x) => x.key).join(', ')}]</span><div class="ab-group-row">${grp.map((x, k) => (k ? '<span class="ab-arrow" aria-hidden="true"></span>' : '') + node(x, i + k)).join('')}</div></div>`);
      i += grp.length - 1;
    } else flow.push(node(st[i], i));
  }
  const mini = scanHtml(PROJECTS[0].parts.FIRMWARE.scan, true);
  return `<p class="ab-lead">${esc(ABOUT.lead)}</p>
    <nav class="ab-flow" aria-label="제작 과정">${flow.join('<span class="ab-arrow" aria-hidden="true"></span>')}</nav>
    <ol class="ab-steps">${st.map((x, i) => `<li class="ab-step" id="ab-${x.key}">
      <div class="ab-step-no"><span class="m">${no(i)}</span>${x.group ? `<small class="m">${esc(x.group)} [${esc(x.key)}]</small>` : `<small class="m">${esc(x.key)}</small>`}</div>
      <div class="ab-step-main"><h3>${esc(x.name)}</h3><p>${esc(x.what)}</p>
        <ul class="ab-proof m">${x.proof.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="ab-links m">${x.projects.map((id) => `<button type="button" data-open="${esc(id)}">${esc(byId(id).title)}</button>`).join('')}</div></div>
      <div class="ab-step-fig">${x.bars ? mini : x.arch ? `<figure>${archSvg()}</figure>` : `<figure><img src="${src(x.fig[0])}" alt="${esc(x.fig[1])}" loading="lazy"></figure>`}</div>
    </li>`).join('')}</ol>
    <p class="ab-tools m"><span>TOOLS</span>${ABOUT.tools.map((t) => `<span>${esc(t)}</span>`).join('')}</p>`;
}

// ─────────────────────────────── 도우미 ───────────────────────────────
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const src = (p) => (p.startsWith('assets/') ? p : `assets/${encodeURIComponent(p.replaceAll('/', '__'))}`);
const cross = '<i class="bp-x tl"></i><i class="bp-x tr"></i><i class="bp-x bl"></i><i class="bp-x br"></i>';
const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
const byId = (id) => PROJECTS.find((p) => p.id === id);
// 사양 한 줄: ' · '로 나눈 조각은 줄 안에서 끊기지 않게, 조각 사이에서만 줄을 바꾼다
const specLine = (t) => String(t).split(' · ').map((x, i) => `<span class="nw">${i ? '· ' : ''}${esc(x)}</span>`).join(' ');

// ─────────────────────────────── 투상도 (WebGL이 없을 때) ───────────────────────────────
// H70 실제 치수: 폭 357.66, 깊이 122.87, 뒤 높이 38.97, 윗면 8°. 등각 투상, 키 배열은 단순화한 근사.
function isoDrawing() {
  const W = 357.66, D = 122.87, HR = 38.97, HF = HR - D * Math.tan((8 * Math.PI) / 180), k = 1.32;
  const c = Math.cos(Math.PI / 6), s = 0.5, ox = 175, oy = 95;
  const P = (x, y, z) => [ox + (x - y) * c * k, oy + (x + y) * s * k - z * k];
  const top = (y) => HF + (HR - HF) * (1 - y / D);
  const pt = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const line = (a, bb, cls = '') => `<path class="${cls}" d="M${pt(a)} L${pt(bb)}"/>`;
  const poly = (ps, cls = '') => `<path class="${cls}" d="M${ps.map(pt).join(' L')} Z"/>`;
  const b = [[0, 0], [W, 0], [W, D], [0, D]].map(([x, y]) => P(x, y, 0));
  const t = [[0, 0], [W, 0], [W, D], [0, D]].map(([x, y]) => P(x, y, top(y)));
  return `<svg class="bp-iso" viewBox="0 0 720 520" role="img" aria-label="H70 등각 투상도: 폭 357.66, 깊이 122.87, 높이 38.97, 윗면 8도">
    <g class="bp-layer ink">${line(b[1], b[2])}${line(b[2], b[3])}${line(b[1], t[1])}${line(b[2], t[2])}${line(b[3], t[3])}${poly(t, 'face')}</g></svg>`;
}

// ─────────────────────────────── 목록 ───────────────────────────────
// 분야 표시: 프로젝트가 가진 분야는 채운 칸, 없는 분야는 빈 칸
// 표기: HARDWARE [CASE, PCB] · FIRMWARE · SOFTWARE (큰 분야 아래 세부 분야를 괄호로)
const DOMAINS = [...new Set(PARTS.map(([, d]) => d))];
const subsOf = (d) => PARTS.filter(([, x]) => x === d);
const fieldLabel = (d) => (subsOf(d).length > 1 ? `${d} [${subsOf(d).map(([k]) => k).join(', ')}]` : d);
const partMarks = (p) => `<span class="pj-parts m" aria-label="분야">${DOMAINS.map((d) => {
  const subs = subsOf(d), on = subs.some(([k]) => hasPart(p, k));
  return subs.length > 1
    ? `<span class="${on ? 'on' : ''}">${d} [${subs.map(([k, , ko]) => `<i class="${hasPart(p, k) ? 'on' : ''}" title="${esc(ko)}">${k}</i>`).join(', ')}]</span>`
    : `<span class="${on ? 'on' : ''}" title="${esc(subs[0][2])}">${d}</span>`;
}).join('')}</span>`;
const shown = () => PROJECTS.filter((p) => inFilter(p, filter));

// 외곽 폭 주석: 원본에서 확인된 하우징 외곽 폭만 (mm). 그림이 원근이라 선 길이는 폭을 뜻하지 않는다
const widthOf = (p) => p.dimW || '';
// 작품: 프로젝트 하나 = 도면 한 장 (A 가로 비율 1.414 : 1). 테두리 안쪽 여백에 구역 번호(1~6, A~D),
// 아래에 표제란(프로젝트·도면 번호·배열·연도·축척·작성자), 왼쪽 글·오른쪽 STEP 선화. 누르면 자세히
const worksHtml = () => { const list = shown(); return `<ol class="wk-list">${list.map((p) => `<li class="wk">
  <button type="button" class="wk-sheet" data-open="${esc(p.id)}" aria-label="${esc(p.title)} 자세히">
    <span class="wk-zones top m" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(() => '<i></i>').join('')}</span>
    <span class="wk-zones left m" aria-hidden="true">${'ABCD'.split('').map(() => '<i></i>').join('')}</span>
    <span class="wk-text">
      <span class="wk-kind m">${esc(p.kind)} · ${esc(p.year)}</span>
      <span class="wk-title">${esc(p.title)}</span>
      <span class="wk-line">${esc(p.line)}</span>
      <span class="wk-spec m">${specLine(p.spec)}</span>
      ${partMarks(p)}
      <span class="wk-open m">OPEN SHEET ${esc(p.no)} →</span>
    </span>
    <span class="wk-fig"><img src="${p.drawing}" alt="${esc(p.title)} STEP 모델 선화" loading="lazy"></span>
  </button>
</li>`).join('')}</ol>`; };

// ─────────────────────────────── 자세히 (탭) ───────────────────────────────
const tabsOf = (p) => [['OVERVIEW', '개요'], ...PARTS.filter(([k]) => hasPart(p, k)).map(([k, , ko]) => [k, ko]), ...(p.photos.length ? [['PHOTOS', `실물 사진 ${p.photos.length}`]] : [])];
// 원본 값의 TEMP(아직 없는 값)는 도면 관례대로 TBD로 보이고 회색으로 낮춘다
const tbd = (v) => esc(v).replace(/TEMP/g, '<span class="tbd">TBD</span>');
const dl = (rows) => `<dl class="bp-dl">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${tbd(v)}</dd></div>`).join('')}</dl>`;
const figs = (list, alt, wide = false) => (list?.length ? `<div class="pj-figs ${wide ? 'wide' : `n${Math.min(list.length, 3)}`}">${list.map(([s, cap]) => `<figure>${cross}<img src="${src(s)}" alt="${esc(alt)} ${esc(cap)}" loading="lazy"></figure>`).join('')}</div>` : '');

// 개요: 한 단락 + 사양 표, 그 아래 렌더 (핵심 설계·트러블슈팅·검증 표는 2026-12-08 사용자 지시로 뺐다. 데이터는 story에 남김)
function overviewHtml(p) {
  const s = p.story, r = p.renders || [];
  return `<section class="pj-ov"><div class="pj-cols"><p class="pj-lead">${esc(s.problem.lead)}</p>${dl(s.problem.facts)}</div></section>
    ${r.length ? `<section class="pj-renders n${Math.min(r.length, 3)}${p.leadMax ? ' small' : ''}">${r.map(([f, cap], i) => `<figure class="${i === 0 ? 'lead' : ''}"><img src="${src(f)}" alt="${esc(p.title)} ${esc(cap)}" loading="lazy"></figure>`).join('')}</section>` : ''}
    ${p.together ? `<section class="pj-together">${p.together.map(([f, cap]) => `<figure><img src="${src(f)}" alt="${esc(cap)}" loading="lazy"></figure>`).join('')}</section>` : ''}`;
}

// 스캔레이트 비교: 값 차이가 세 자릿수라 로그 축(1 kHz ~ 10 MHz). mini는 소개 칸용(이름과 막대만)
function scanHtml(sc, mini = false) {
  const w = (v) => (Math.log10(v) / 4).toFixed(3); // 1 kHz = 0, 10,000 kHz = 1
  const ticks = [[10, '10'], [100, '100'], [1000, '1k'], [10000, '10k']];
  return `<figure class="pj-scan ${mini ? 'mini' : ''}">
    <figcaption class="m">${esc(mini ? '키 스캔 · kHz · 로그 축' : sc.title)}</figcaption>
    <div class="pj-scan-rows">${sc.rows.map(([k, v, note, self]) => `<div class="pj-scan-row ${self ? 'self' : ''}">
      <span class="k">${esc(k)}</span>
      <span class="bar"><i style="--w:${w(v)}"></i></span>
      <b class="m">${v.toLocaleString('en-US')}</b>
      ${mini ? '' : `<small>${esc(note)}</small>`}</div>`).join('')}
      <div class="pj-scan-axis m" aria-hidden="true"><span class="k"></span><span class="bar">${ticks.map(([v, t]) => `<i style="--x:${w(v)}">${t}</i>`).join('')}</span></div>
    </div>
    ${mini ? '' : `<p class="pj-foot">${esc(sc.foot)}</p>`}</figure>`;
}

// 스케치 도식 공통: 먹선 상자(제목 + 한 줄), 화살표
const sk = {
  box: (x, y, w, h, t, sub, cls = '') => `<g class="bx ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><text class="t" x="${x + 14}" y="${y + Math.round(h * 0.42)}">${esc(t)}</text>${sub ? `<text class="s" x="${x + 14}" y="${y + Math.round(h * 0.76)}">${esc(sub)}</text>` : ''}</g>`,
  ar: (d, cls = '') => `<path class="ar ${cls}" d="${d}" marker-end="url(#sk-ah)"/>`,
  lb: (x, y, t, a = 'start') => `<text class="lb" x="${x}" y="${y}" text-anchor="${a}">${esc(t)}</text>`,
  defs: '<defs><marker id="sk-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9" fill="none" stroke="#141414" stroke-width="1.4"/></marker></defs>',
};
// 펌웨어 논리 구조 (rev3/firmware/docs/performance.md): 빠른 경로만 무한 루프에, 나머지는 밖으로
function logicSvg() {
  // 글씨가 읽히게 상자를 키웠다(사용자 지시 2026-12-08): 상자 72 높이, 제목 18 · 설명 14
  const B = 196, H = 72;
  return `<svg class="pj-sketch" viewBox="0 0 980 372" role="img" aria-label="펌웨어 스캔 구조: 빠른 경로는 GPIO 7개 읽기, 4워드로 묶기, 조건부 비교 사슬을 무한 반복. 다르면 느린 경로로 내려가 보고서를 만들고 USB로 보낸 뒤 기대값을 다시 계산해 돌아온다">
    ${sk.defs}
    <rect class="zone" x="20" y="40" width="716" height="150"/>${sk.lb(20, 28, 'FAST PATH · ScanLoop() · ITCM · 돌아오지 않는 루프 · 104.51 cycles')}
    ${sk.box(44, 100, B, H, 'GPIO 7포트 읽기', 'IDR A B C D E F G')}
    ${sk.box(280, 100, B, H, '4워드로 묶기', 'A|B · C|E · D|F · G')}
    ${sk.box(516, 100, B, H, '기대값과 비교', 'cmp → IT eq → cmpeq', 'hot')}
    ${sk.ar('M240 136 H276')}${sk.ar('M476 136 H512')}
    ${sk.ar('M614 100 V70 H142 V96')}${sk.lb(378, 62, '모두 같음 → 다시 읽기', 'middle')}
    <rect class="zone dash" x="20" y="222" width="716" height="118"/>${sk.lb(20, 362, 'SLOW PATH · 키가 바뀔 때만 · 고쳐도 빠른 경로 레지스터 배치가 그대로')}
    ${sk.ar('M614 172 V240')}${sk.lb(626, 212, '하나라도 다름')}
    ${sk.box(516, 244, B, H, 'MatrixScanSlow()', 'ITCM · noinline')}
    ${sk.box(280, 244, B, H, 'QueueReport()', 'USB 8 kHz · 인터럽트')}
    ${sk.box(44, 244, B, H, '기대값 다시 계산', '바뀐 키를 반영')}
    ${sk.ar('M516 280 H480')}${sk.ar('M280 280 H244')}${sk.ar('M142 244 V176')}
    ${sk.box(766, 100, 200, H, 'SysTick 1 ms', '홀드탭 → PG0 (BSRR)', 'side')}
    ${sk.ar('M766 136 H740', 'thin')}${sk.lb(866, 204, '빈 핀을 같은 비교에 태움', 'middle')}
    ${sk.box(766, 244, 200, H, 'STM32F072 (REV3)', 'RGB LED 20 · 루프 밖', 'side')}
  </svg>`;
}
// 설정 앱 구조: 브라우저 웹앱 ⇄ WebHID ⇄ 키보드 펌웨어
function archSvg() {
  const H = 58;
  return `<svg class="pj-sketch arch" viewBox="0 0 980 200" role="img" aria-label="설정 앱 구조: 브라우저 웹앱이 WebHID로 키보드 펌웨어와 명령을 주고받는다">
    ${sk.defs}
    <rect class="zone" x="20" y="36" width="300" height="132"/>${sk.lb(20, 26, 'BROWSER · 설치 없음')}
    ${sk.box(44, 60, 252, H, '설정 웹앱', '키맵 · RGB · 타이밍 · 시험 · DFU')}
    ${sk.lb(44, 150, 'node --test 34 · 가짜 장치 모드')}
    ${sk.box(392, 60, 196, H, 'WebHID', 'Chrome · Edge')}
    ${sk.ar('M296 80 H388')}${sk.ar('M392 98 H300')}
    <rect class="zone" x="660" y="36" width="300" height="132"/>${sk.lb(660, 26, 'KEYBOARD · STM32')}
    ${sk.box(684, 60, 252, H, '설정 프로토콜', 'GET_INFO · 키맵 · SAVE · DFU')}
    ${sk.lb(684, 150, 'GET_INFO 이름으로 H70 / H22 구분')}
    ${sk.ar('M588 80 H680')}${sk.ar('M684 98 H592')}
  </svg>`;
}

// 모서리 상세: STEP 모델 옆면 평행 투상(tools/snap.html ortho, 오른쪽이 앞) 위에 기호를 달고, 표로 규칙
const memoHtml = (list) => (list?.length ? `<section class="pj-block"><h4 class="pj-sub m">구조 · 붉게 칠한 부분이 아래 이름의 부품 (Fusion 컴포넌트 이름)</h4><div class="pj-memo">${list.map(([f, t], i) => `<figure><div class="pj-memo-img"><img src="${f}" alt="${esc(t)}" loading="lazy"></div><figcaption class="m"><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</figcaption></figure>`).join('')}</div></section>` : '');
const platesHtml = (list) => (list?.length ? `<section class="pj-block"><h4 class="pj-sub m">보강판 · 세 가지</h4>
  <div class="bp-toggle pj-plate-sel m" role="group" aria-label="보강판 종류">${list.map(([n], i) => `<button type="button" data-plate="${i}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('')}</div>
  <figure class="pj-plate" data-plates='${esc(JSON.stringify(list))}'>${cross}<img src="${list[0][1]}" alt="보강판 ${esc(list[0][0])}"></figure></section>` : '');

// 케이스 구조 스케치: 왼쪽 분해 등각도(번호), 오른쪽 부품 표(번호 · 재질 · 색 · 질량). 아래 단면 A-A
const explodeHtml = (e) => `<figure class="pj-explode">${cross}<div class="pj-explode-img"><img src="${e.src}" width="${e.w}" height="${e.h}" alt="분해 등각도" loading="lazy">${Object.entries(e.tags).map(([n, [x, y]]) => `<span class="pj-tag m" style="left:${x}%;top:${y}%">${n}</span>`).join('')}</div></figure>`;
const bomHtml = (b) => `<div class="pj-bom"><table class="pj-table"><thead><tr><th class="m">NO</th><th>부품</th><th>재질</th><th>색</th><th class="num">g</th></tr></thead>
  <tbody>${b.rows.map(([n, name, mat, col, g]) => `<tr><td class="m no">${n}</td><th scope="row">${esc(name)}</th><td>${tbd(mat)}</td><td>${tbd(col)}</td><td class="m num">${tbd(g)}</td></tr>`).join('')}</tbody>
  <tfoot><tr><td></td><th scope="row">합계</th><td colspan="2"></td><td class="m num">${esc(b.total)}</td></tr></tfoot></table><p class="pj-foot">${esc(b.note)}</p></div>`;
const caseHtml = (part, p) => `
  ${part.explode ? `<section class="pj-block"><h4 class="pj-sub m">구조 · 분해 등각도와 부품표</h4><div class="pj-struct">${explodeHtml(part.explode)}${part.bom ? bomHtml(part.bom) : ''}</div></section>` : ''}
  ${part.section ? `<section class="pj-block"><h4 class="pj-sub m">단면 A-A</h4><figure class="pj-section">${cross}<img src="${part.section[0]}" alt="${esc(p.title)} 단면" loading="lazy">${part.section[2] ? `<figcaption class="m">${esc(part.section[2])}</figcaption>` : ''}</figure></section>` : ''}
  ${platesHtml(part.plates)}
  ${part.angles ? `<section class="pj-block"><h4 class="pj-sub m">각도별 렌더</h4><div class="pj-angles">${part.angles.map(([f, cap]) => `<figure><img src="${f}" alt="${esc(p.title)} ${esc(cap)}" loading="lazy"></figure>`).join('')}</div></section>` : ''}
  ${part.together ? `<section class="pj-block"><h4 class="pj-sub m">H70과 함께</h4><div class="pj-angles">${part.together.map(([f, cap]) => `<figure><img src="${f}" alt="${esc(p.title)} ${esc(cap)}" loading="lazy"></figure>`).join('')}</div></section>` : ''}`;
const fwHtml = (part) => `
  ${part.scan ? `<section class="pj-block">${scanHtml(part.scan)}</section>` : ''}
  ${part.logic ? `<section class="pj-block"><h4 class="pj-sub m">논리 구조 · 빠른 경로만 루프에</h4><figure class="pj-fig-sketch">${logicSvg()}</figure></section>` : ''}
  ${part.steps ? `<section class="pj-block"><h4 class="pj-sub m">줄인 순서 · 사이클 / 회</h4><table class="pj-table pj-steps"><tbody>${part.steps.map(([t, d, c], i) => `<tr><td class="m no">${i + 1}</td><th scope="row">${esc(t)}</th><td>${esc(d)}</td><td class="m num">${esc(c)}</td></tr>`).join('')}</tbody></table>${part.floor ? `<p class="pj-foot">${esc(part.floor)}</p>` : ''}</section>` : ''}`;
const swHtml = (part, p) => `
  ${part.arch ? `<section class="pj-block"><h4 class="pj-sub m">구조</h4><figure class="pj-fig-sketch">${archSvg()}</figure></section>` : ''}
  ${part.features ? `<section class="pj-block"><h4 class="pj-sub m">기능</h4><dl class="pj-feats">${part.features.map(([t, d], i) => `<div><dt><span class="m">${String(i + 1).padStart(2, '0')}</span>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>` : ''}
  ${part.shot ? `<section class="pj-block"><figure class="pj-shot"><img src="${part.shot[0]}" alt="${esc(p.title)} ${esc(part.shot[1])}" loading="lazy"${part.shot[2] ? ` style="max-width:${part.shot[2]}px;margin:0 auto"` : ''}></figure></section>` : ''}`;

function partHtml(p, key) {
  const part = p.parts[key];
  if (key === 'PCB') {
    const last = part.revs.length - 1;
    // 왼쪽: 고른 리비전의 배선도와 회로도(위아래로 나눠). 오른쪽: 리비전 비교표(또는 사양)와 고른 리비전 메모
    const side = part.table
      ? `<table class="pj-table pj-revtab"><thead><tr><th></th>${part.revs.map((r, i) => `<th class="m"><button type="button" data-rev="${i}" aria-pressed="${i === last}">${esc(r.name)}</button></th>`).join('')}</tr></thead>
        <tbody>${part.table.map((row, k) => `<tr class="${k === part.table.length - 1 ? 'sw' : ''}"><th scope="row">${esc(row[0])}</th>${row.slice(1).map((v, i) => `<td data-col="${i}">${tbd(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : `${part.revs.length > 1 ? `<div class="bp-toggle pj-revs m">${part.revs.map((r, i) => `<button type="button" data-rev="${i}" aria-pressed="${i === last}">${esc(r.name)}</button>`).join('')}</div>` : ''}<div data-rev-specs></div>`;
    return `<div class="pj-pcb">
      <div class="pj-pcb-main" data-rev-body></div>
      <aside class="pj-pcb-side"><p class="pj-note">${esc(part.note)}</p>${side}<p class="pj-note pj-revnote" data-rev-note></p></aside>
    </div>`;
  }
  const body = key === 'CASE' ? caseHtml(part, p) : key === 'FIRMWARE' ? fwHtml(part) : key === 'SOFTWARE' ? swHtml(part, p) : '';
  return `<div class="pj-cols"><p class="pj-note">${esc(part.note)}</p>${dl(part.specs)}</div>${body}${memoHtml(part.memo)}${figs(part.figs, p.title, key === 'SOFTWARE')}`;
}

// 왼쪽 칸: 배선도 위, 회로도 아래
function revHtml(p, r) {
  return `${r.pcb ? `<section class="pj-block"><h4 class="pj-sub m">배선도 · ${esc(r.name)}</h4>${viewerHtml('pcb', p, r)}</section>` : ''}
    ${r.sch || r.sheets ? `<section class="pj-block"><h4 class="pj-sub m">회로도 · ${esc(r.name)}</h4>${viewerHtml('sch', p, r)}</section>` : ''}
    ${figs(r.figs, p.title, true)}`;
}

const photosHtml = (p) => `<p class="pj-note">실물 사진은 여기에만 모았다. 다른 탭의 그림은 도면과 렌더.</p><div class="pj-photos">${p.photos.map(([s, cap]) => `<figure><img src="${src(s)}" alt="${esc(p.title)} ${esc(cap)}" loading="lazy"></figure>`).join('')}</div>`;

// 자세히 탭: 개요 | HARDWARE [CASE | PCB] | FIRMWARE | SOFTWARE | 실물 사진 — 세부 분야는 큰 분야 묶음 안에
const tabBtn = (k, label, on) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${on}">${esc(label)}</button>`;
const tabsHtml = (p) => {
  const keys = tabsOf(p).map(([k]) => k);
  const out = [tabBtn('OVERVIEW', '개요', true)];
  for (const d of DOMAINS) {
    const subs = subsOf(d).filter(([k]) => keys.includes(k));
    if (!subs.length) continue;
    out.push(subsOf(d).length > 1
      ? `<div class="pj-tabgrp"><span class="pj-tabgrp-name" aria-hidden="true">${d}</span>${subs.map(([k]) => tabBtn(k, k, false)).join('')}</div>`
      : tabBtn(subs[0][0], d, false));
  }
  if (keys.includes('PHOTOS')) out.push(tabBtn('PHOTOS', `PHOTOS · 실물 사진 ${p.photos.length}`, false));
  return out.join('');
};
// 자세히: 도면 한 장을 화면 위에 네 귀퉁이 테이프로 붙인 모습 (테이프 4장은 장식)
const detailHtml = (p) => `
  <i class="tape tl" aria-hidden="true"></i><i class="tape tr" aria-hidden="true"></i><i class="tape bl" aria-hidden="true"></i><i class="tape br" aria-hidden="true"></i>
  <header class="bp-modal-head">
    <span class="m">SHEET ${esc(p.no)} / ${esc(p.title)} / ${esc(p.year)}</span>
    <button type="button" class="bp-close" data-close aria-label="닫기">닫기 ESC</button>
  </header>
  <div class="bp-modal-body pj-layout">
    <aside class="pj-aside">
      <figure class="pj-head-fig"><img src="${p.drawing}" alt=""></figure>
      <div class="pj-head"><h2>${esc(p.title)}</h2><p class="m pj-kind"><span class="nw">${esc(p.kind)}</span><br>${specLine(p.spec)}</p></div>
      <div class="pj-tabs m" role="tablist" aria-label="분야" aria-orientation="vertical">${tabsHtml(p)}</div>
    </aside>
    <div class="pj-panel" data-panel role="tabpanel"></div>
  </div>`;

// ─────────────────────────────── 도면 보기 (배선도·회로도) ───────────────────────────────
// 건축 도면처럼: 바깥 틀 + 가장자리 구역 번호(1~8, A~F) + 오른쪽 아래 표제란 + 축척 막대.
// 안의 그림은 끌어서 옮기고 휠·핀치·버튼으로 확대한다. 도면 좌표는 mm, BASE px = 1 mm.
const BASE = 4;
const FN = [['all', '전체'], ['power', '전원'], ['usb', 'USB'], ['ctrl', '제어 · 클럭'], ['keys', '키'], ['led', 'LED'], ['other', '기타']];
const LAYERS = [['F', '앞면 동판'], ['B', '뒷면 동판'], ['th', '관통 패드 · 비아'], ['fab', '부품 외곽'], ['edge', '보드 외곽']];

function viewerHtml(kind, p, r) {
  const bar = kind === 'pcb'
    ? `<div class="dv-group" role="group" aria-label="층"><span class="m">층</span>${LAYERS.map(([k, ko]) => `<button type="button" data-layer="${k}" aria-pressed="true">${esc(ko)}</button>`).join('')}</div>
       <div class="dv-group" role="radiogroup" aria-label="기능"><span class="m">기능</span>${FN.map(([k, ko]) => `<button type="button" role="radio" data-fn="${k}" aria-checked="${k === 'all'}">${esc(ko)}<i class="m"></i></button>`).join('')}</div>`
    : `<div class="dv-group" role="radiogroup" aria-label="${r.sheets ? '시트' : '구역'}"><span class="m">${r.sheets ? '시트' : '구역'}</span><span data-zones></span></div>`;
  return `<div class="dv" data-dv="${kind}" data-src="${kind === 'pcb' ? r.pcb : (r.sch || r.sheets[0][1])}" data-regions="${r.regions || ''}" data-sheets='${r.sheets ? esc(JSON.stringify(r.sheets)) : ''}'>
    <div class="dv-bar">${bar}
      <div class="dv-group dv-zoom" role="group" aria-label="확대"><button type="button" data-z="in" aria-label="확대">+</button><button type="button" data-z="out" aria-label="축소">−</button><button type="button" data-z="fit">맞춤</button><button type="button" data-z="full" aria-label="전체 화면으로 보기">전체 화면</button></div>
    </div>
    <div class="dv-frame">
      <div class="dv-view" tabindex="0" aria-label="${kind === 'pcb' ? '배선도' : '회로도'}: 끌어서 옮기고 휠로 확대"><div class="dv-stage"><p class="dv-wait m">도면을 불러오는 중</p></div></div>
      <div class="dv-scale m" aria-hidden="true"><i></i><span></span></div>
    </div>
  </div>`;
}

async function mountViewer(el) {
  const kind = el.dataset.dv;
  const view = el.querySelector('.dv-view'), stage = el.querySelector('.dv-stage');
  const scaleEl = el.querySelector('.dv-scale');
  let vb = [0, 0, 100, 100], s = 1, tx = 0, ty = 0, home = null, svg = null;

  const apply = (anim) => {
    stage.classList.toggle('anim', Boolean(anim));
    stage.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    // 축척 막대: 화면에서 60~150 px가 되는 둥근 mm 값
    const pxPerMm = BASE * s;
    const nice = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find((m) => m * pxPerMm >= 60) || 500;
    scaleEl.querySelector('i').style.width = `${nice * pxPerMm}px`;
    scaleEl.querySelector('span').textContent = `${nice} mm`;
  };
  const fitTo = ([bx, by, bw, bh], anim = true) => {
    const W = view.clientWidth, H = view.clientHeight;
    s = Math.min(W / (bw * BASE), H / (bh * BASE)) * 0.9;
    tx = W / 2 - (bx + bw / 2 - vb[0]) * BASE * s;
    ty = H / 2 - (by + bh / 2 - vb[1]) * BASE * s;
    apply(anim);
  };
  const zoomAt = (k, cx, cy, anim) => {
    const ns = Math.min(Math.max(s * k, 0.05), 40);
    tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply(anim);
  };

  async function load(url) {
    stage.innerHTML = '<p class="dv-wait m">도면을 불러오는 중</p>';
    if (kind === 'pcb') {
      const text = await fetch(url, { cache: 'no-cache' }).then((x) => x.text());
      stage.innerHTML = text;
      svg = stage.querySelector('svg');
      vb = svg.getAttribute('viewBox').split(/\s+/).map(Number);
      // 치수선: 보드 위쪽(폭)과 왼쪽(높이), 건축 도면처럼 끝에 사선 표시
      const w = Number(svg.dataset.w), h = Number(svg.dataset.h), x0 = vb[0] + 3, y0 = vb[1] + 3, o = 2.2;
      vb = [vb[0] - 12, vb[1] - 12, vb[2] + 14, vb[3] + 14];
      svg.setAttribute('viewBox', vb.join(' '));
      svg.insertAdjacentHTML('beforeend', `<g class="L-dim">
        <path d="M${x0} ${y0 - o - 5} H${x0 + w} M${x0} ${y0 - 2} V${y0 - o - 7} M${x0 + w} ${y0 - 2} V${y0 - o - 7}"/>
        <path class="tk" d="M${x0 - 1} ${y0 - o - 4} l2 -2 M${x0 + w - 1} ${y0 - o - 4} l2 -2"/>
        <text x="${x0 + w / 2}" y="${y0 - o - 6.4}" text-anchor="middle">${w.toFixed(2)}</text>
        <path d="M${x0 - o - 5} ${y0} V${y0 + h} M${x0 - 2} ${y0} H${x0 - o - 7} M${x0 - 2} ${y0 + h} H${x0 - o - 7}"/>
        <path class="tk" d="M${x0 - o - 6} ${y0 + 1} l2 -2 M${x0 - o - 6} ${y0 + h + 1} l2 -2"/>
        <text transform="translate(${x0 - o - 6.4} ${y0 + h / 2}) rotate(-90)" text-anchor="middle">${h.toFixed(2)}</text></g>`);
      // 기능별 개수 (배선 수). 없는 기능 버튼은 숨긴다.
      el.querySelectorAll('[data-fn]').forEach((b) => {
        const k = b.dataset.fn, n = k === 'all' ? svg.querySelectorAll('.trk').length : svg.querySelectorAll(`.trk.fn-${k}`).length;
        b.querySelector('i').textContent = ` ${n}`;
        b.hidden = n === 0;
      });
    } else {
      const text = await fetch(url, { cache: 'no-cache' }).then((x) => x.text());
      vb = (text.match(/viewBox="([^"]+)"/)?.[1] || '0 0 100 100').split(/\s+/).map(Number);
      stage.innerHTML = `<img class="dv-img" src="${url}" alt="회로도" draggable="false">`;
    }
    stage.style.width = `${vb[2] * BASE}px`;
    stage.style.height = `${vb[3] * BASE}px`;
    const img = stage.querySelector('.dv-img');
    if (img) { img.style.width = `${vb[2] * BASE}px`; img.style.height = `${vb[3] * BASE}px`; }
  }

  // 회로도: 기능 구역(JSON) 또는 시트(H22)
  let regions = [];
  const zones = el.querySelector('[data-zones]');
  const sheets = el.dataset.sheets ? JSON.parse(el.dataset.sheets) : null;
  try {
    if (kind === 'pcb') {
      await load(el.dataset.src);
      home = [vb[0], vb[1], vb[2], vb[3]];
    } else if (sheets) {
      zones.innerHTML = sheets.map(([n], i) => `<button type="button" role="radio" data-sheet="${i}" aria-checked="${i === 0}">${esc(n)}</button>`).join('');
      await load(sheets[0][1]);
      home = [vb[0], vb[1], vb[2], vb[3]];
    } else {
      await load(el.dataset.src);
      regions = el.dataset.regions ? await fetch(el.dataset.regions, { cache: 'no-cache' }).then((x) => x.json()) : [];
      // 전체 = 구역들을 모두 감싸는 사각형 (A0 종이의 빈 곳은 빼고)
      if (regions.length) {
        const x0 = Math.min(...regions.map((g) => g.box[0])), y0 = Math.min(...regions.map((g) => g.box[1]));
        const x1 = Math.max(...regions.map((g) => g.box[0] + g.box[2])), y1 = Math.max(...regions.map((g) => g.box[1] + g.box[3]));
        home = [x0, y0, x1 - x0, y1 - y0];
      } else home = [vb[0], vb[1], vb[2], vb[3]];
      zones.innerHTML = `<button type="button" role="radio" data-zone="-1" aria-checked="true">전체</button>${regions.map((g, i) => `<button type="button" role="radio" data-zone="${i}" aria-checked="false">${esc(g.label)}<i class="m"> ${g.parts}</i></button>`).join('')}`;
      // 구역 경계: 도면 위에 점선 사각형과 실 이름표 (건축 평면도의 실 이름처럼)
      // 한 기능이 떨어진 곳 여러 군데에 있으면 사각형을 여럿 그리고 이름표는 첫 사각형에만 (boxes 없는 옛 파일은 box 하나)
      stage.insertAdjacentHTML('beforeend', regions.map((g, i) => (g.boxes || [g.box]).map((b, k) => `<span class="dv-zone" data-zone-box="${i}" style="left:${(b[0] - vb[0]) * BASE}px;top:${(b[1] - vb[1]) * BASE}px;width:${b[2] * BASE}px;height:${b[3] * BASE}px">${k ? '' : `<b class="m">${String.fromCharCode(65 + i)} · ${esc(g.label)}</b>`}</span>`).join('')).join(''));
    }
  } catch {
    stage.innerHTML = '<p class="dv-wait m">도면을 읽지 못했다</p>';
    return;
  }
  // 보기 높이: 그림 비율을 따라 (가로로 긴 보드에 빈 칸이 크게 남지 않게), 화면 높이의 70%까지
  const sizeView = () => {
    const want = view.clientWidth * (home[3] / home[2]) * 1.25 + 40;
    view.style.height = `${Math.round(Math.min(Math.max(want, 260), innerHeight * 0.8))}px`;
  };
  sizeView();
  fitTo(home, false);
  let lastW = view.clientWidth;
  new ResizeObserver(() => { if (view.clientWidth !== lastW) { lastW = view.clientWidth; sizeView(); } fitTo(home, false); }).observe(view);

  el.addEventListener('click', async (e) => {
    const lay = e.target.closest('[data-layer]');
    if (lay && svg) {
      const on = lay.getAttribute('aria-pressed') !== 'true';
      lay.setAttribute('aria-pressed', String(on));
      svg.classList.toggle(`hide-${lay.dataset.layer}`, !on);
      return;
    }
    const f = e.target.closest('[data-fn]');
    if (f && svg) {
      el.querySelectorAll('[data-fn]').forEach((b) => b.setAttribute('aria-checked', String(b === f)));
      if (f.dataset.fn === 'all') delete svg.dataset.fn; else svg.dataset.fn = f.dataset.fn;
      return;
    }
    const z = e.target.closest('[data-zone]');
    if (z) {
      const i = Number(z.dataset.zone);
      el.querySelectorAll('[data-zone]').forEach((b) => b.setAttribute('aria-checked', String(b === z)));
      el.querySelectorAll('[data-zone-box]').forEach((b) => b.classList.toggle('on', Number(b.dataset.zoneBox) === i));
      fitTo(i < 0 ? home : regions[i].box);
      return;
    }
    const sh = e.target.closest('[data-sheet]');
    if (sh) {
      el.querySelectorAll('[data-sheet]').forEach((b) => b.setAttribute('aria-checked', String(b === sh)));
      await load(sheets[Number(sh.dataset.sheet)][1]);
      home = [vb[0], vb[1], vb[2], vb[3]];
      fitTo(home, false);
      return;
    }
    const zb = e.target.closest('[data-z]');
    if (zb) {
      if (zb.dataset.z === 'fit') return fitTo(home);
      if (zb.dataset.z === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else if (el.classList.contains('full')) setFull(false); else if (el.requestFullscreen) el.requestFullscreen().catch(() => setFull(true)); else setFull(true); return; }
      zoomAt(zb.dataset.z === 'in' ? 1.5 : 1 / 1.5, view.clientWidth / 2, view.clientHeight / 2, true);
    }
  });

  // 끌기·휠·핀치
  view.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = view.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  const pts = new Map();
  let last = null;
  view.addEventListener('pointerdown', (e) => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = null; view.classList.add('grab'); });
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) { tx += e.clientX - prev[0]; ty += e.clientY - prev[1]; apply(); return; }
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const r = view.getBoundingClientRect();
    if (last) zoomAt(d / last, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
    last = d;
  });
  const up = (e) => { pts.delete(e.pointerId); last = null; if (!pts.size) view.classList.remove('grab'); };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('dblclick', () => fitTo(home));
  // 전체 화면: 도면 틀(구역 번호 · 표제란)은 그대로, 보기 칸만 화면 높이로
  // 전체 화면: 브라우저 전체 화면, 막히면 .full 클래스로 시트 안을 채운다
  const fullBtn = el.querySelector('[data-z="full"]');
  const onFull = (on) => { fullBtn.textContent = on ? '닫기' : '전체 화면'; requestAnimationFrame(() => { if (!on) sizeView(); fitTo(home, false); }); };
  function setFull(on) { el.classList.toggle('full', on); onFull(on); }
  el.addEventListener('fullscreenchange', () => onFull(document.fullscreenElement === el));
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('full')) { e.stopPropagation(); setFull(false); } });
  view.addEventListener('keydown', (e) => {
    const step = 60;
    if (e.key === '+' || e.key === '=') zoomAt(1.4, view.clientWidth / 2, view.clientHeight / 2, true);
    else if (e.key === '-') zoomAt(1 / 1.4, view.clientWidth / 2, view.clientHeight / 2, true);
    else if (e.key === '0') fitTo(home);
    else if (e.key.startsWith('Arrow')) { tx += e.key === 'ArrowLeft' ? step : e.key === 'ArrowRight' ? -step : 0; ty += e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0; apply(true); }
    else return;
    e.preventDefault();
  });
}

// ─────────────────────────────── 붙이기 ───────────────────────────────
let filter = 'ALL';

function mount(main) {
  main.innerHTML = `
  <div class="page portfolio bp" data-scroll>
    <div class="bp-sheet">
      ${cross}
      <header class="bp-head">
        <div class="bp-cell bp-brand"><b>${esc(SITE.mark)}</b> / ${esc(SITE.sub.split(' ')[0])} ${esc(SITE.sub.split(' ').slice(1).join(' '))}<br><span>PORTFOLIO ARCHIVE</span></div>
        <div class="bp-cell bp-coord m" aria-hidden="true">COORD [X: <span data-cx>000</span>, Y: <span data-cy>000</span>]</div>
        <nav class="bp-cell bp-nav" aria-label="포트폴리오 목차">
          <a href="#index" data-jump="index">INDEX</a><a href="#works" data-jump="works"><b>01.</b> WORKS</a><a href="#about" data-jump="about"><b>02.</b> ABOUT</a><a href="#contact" data-jump="contact"><b>03.</b> CONTACT</a>
        </nav>
      </header>

      <section class="bp-hero bp-stage" id="index">
        <div class="bp-pin">
        ${cross}
        <div class="bp-hero-text" data-hero-text>
          <h1><b>기구에서</b><b>회로까지.</b><span class="m">HOUSING · PCB · FIRMWARE · SOFTWARE</span></h1>
          <p class="bp-lede">하우징은 Fusion 360으로, PCB는 KiCad로, 펌웨어는 STM32로, 설정 앱은 웹으로. 한 제품을 이루는 모든 층을 처음부터 끝까지 직접 설계합니다.</p>
          <nav class="bp-hero-works" aria-label="작업물">
            <p class="m">WORKS · ${PROJECTS.length}</p>
            <ol>${PROJECTS.map((p, i) => `<li><button type="button" data-hero-pick="${esc(p.id)}" aria-pressed="${i === 0}"><span class="m">${p.no}</span><b>${esc(p.title)}</b><i>${esc(p.kind)} · ${esc(p.year)}</i></button></li>`).join('')}</ol>
          </nav>
          <p class="bp-cue m" aria-hidden="true"><i></i>SCROLL ON MODEL — EXPLODED VIEW</p>
        </div>
        <figure class="bp-hero-fig"><div class="bp-model" data-model></div>
          <div class="bp-ruler" aria-hidden="true"><span class="bp-ruler-track"><i class="bp-ruler-mark"></i></span></div></figure>
        <div class="bp-titleblock m" aria-label="표제란">
          <span class="bp-tb-label">TITLE BLOCK</span><span>AUTHOR: ${esc(SITE.author)}</span><span>DISCIPLINE: ${esc(SITE.discipline)}</span><span>LOCATION: ${esc(SITE.location)}</span><span>STATUS: ACTIVE / REV. ${today()}</span>
        </div>
        </div>
      </section>

      <section class="bp-section bp-lineup" aria-label="키보드 라인업">
        <header class="bp-sec-head"><h2>LINEUP</h2><span class="m bp-meta">현재 키보드 라인업 · 이름 짓는 규칙</span></header>
        ${lineupHtml()}
      </section>

      <section class="bp-section" id="works">
        <header class="bp-sec-head">
          <h2><span class="m">01.</span> WORKS</h2>
          <span class="m bp-meta">${PROJECTS.length} PROJECTS · 한 화면에 하나씩 · 프로젝트마다 하드웨어 / 펌웨어 / 소프트웨어</span>
          <div class="bp-toggle bp-filter m" role="group" aria-label="분야로 거르기">
            ${FILTERS.map(([k, ko]) => `<button type="button" data-filter="${k}" aria-pressed="${k === 'ALL'}" title="${esc(ko)}">${k === 'ALL' ? k : fieldLabel(k)}</button>`).join('')}
          </div>
        </header>
        <div class="bp-works" data-works>${worksHtml()}</div>
      </section>

      <section class="bp-section" id="about">
        <header class="bp-sec-head"><h2><span class="m">02.</span> ABOUT</h2><span class="m bp-meta">제품을 만드는 순서 · IDEA → HARDWARE [CASE → PCB] → FIRMWARE → SOFTWARE</span></header>
        <div class="ab">${aboutHtml()}</div>
      </section>

      <section class="bp-section" id="contact">
        <header class="bp-sec-head"><h2><span class="m">03.</span> CONTACT</h2><span class="m bp-meta">INDEX OF LINKS</span></header>
        <div class="bp-contact">
          ${SITE.emails.map((e, i) => `<button type="button" class="bp-link" data-copy="${esc(e)}"><span class="m">L-0${i + 1} / EMAIL — CLICK TO COPY</span><b>${esc(e)}</b></button>`).join('')}
          <a class="bp-link" href="${esc(SITE.github)}" target="_blank" rel="noopener"><span class="m">L-0${SITE.emails.length + 1} / GITHUB</span><b>${esc(SITE.github.replace('https://', ''))}</b></a>
        </div>
        <p class="bp-toast m" data-toast aria-live="polite"></p>
      </section>
    </div>
    <dialog class="bp-modal" data-modal aria-label="프로젝트 자세히"></dialog>
  </div>`;

  const root = main.querySelector('.bp');
  const modal = root.querySelector('[data-modal]');
  let current = null;

  const showRev = (i) => {
    const part = current.parts.PCB;
    const r = part.revs[i];
    modal.querySelectorAll('[data-rev]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.rev) === i)));
    modal.querySelectorAll('[data-col]').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === i));
    modal.querySelector('[data-rev-note]').innerHTML = `<b class="m">${esc(r.name)}</b> ${esc(r.note)}`;
    const specs = modal.querySelector('[data-rev-specs]');
    if (specs) specs.innerHTML = dl(r.specs);
    const body = modal.querySelector('[data-rev-body]');
    body.innerHTML = revHtml(current, r);
    body.querySelectorAll('[data-dv]').forEach(mountViewer);
  };
  const showTab = (key) => {
    modal.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === key)));
    const panel = modal.querySelector('[data-panel]');
    modal.scrollTop = 0; panel.scrollTop = 0;
    panel.innerHTML = key === 'OVERVIEW' ? overviewHtml(current) : key === 'PHOTOS' ? photosHtml(current) : partHtml(current, key);
    if (key === 'PCB') showRev(current.parts.PCB.revs.length - 1);
  };
  const open = (id, tab = 'OVERVIEW') => {
    current = byId(id);
    if (!current) return;
    modal.innerHTML = detailHtml(current);
    if (!modal.open) { modal.showModal(); document.documentElement.classList.add('modal-lock'); }
    showTab(tabsOf(current).some(([k]) => k === tab) ? tab : 'OVERVIEW');
    modal.scrollTop = 0;
  };
  // 거르기 중이면 그 분야 탭으로 연다
  const tabFor = (p) => (filter === 'ALL' ? 'OVERVIEW' : (PARTS.find(([k, d]) => d === filter && hasPart(p, k)) || ['OVERVIEW'])[0]);

  // 프로젝트를 보는 동안 바깥 페이지는 스크롤하지 않는다 (사용자 지시 2026-12-08)
  modal.addEventListener('close', () => { if (!modal.open) document.documentElement.classList.remove('modal-lock'); });
  modal.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (t) return showTab(t.dataset.tab);
    const r = e.target.closest('[data-rev]');
    if (r) return showRev(Number(r.dataset.rev));
    const pl = e.target.closest('[data-plate]');
    if (pl) {
      const fig = modal.querySelector('[data-plates]'), list = JSON.parse(fig.dataset.plates), [n, f] = list[Number(pl.dataset.plate)];
      modal.querySelectorAll('[data-plate]').forEach((b) => b.setAttribute('aria-pressed', String(b === pl)));
      fig.querySelector('img').src = f; fig.querySelector('img').alt = `보강판 ${n}`;
      return;
    }
    if (e.target.closest('[data-close]') || e.target === modal) modal.close();
  });
  modal.addEventListener('keydown', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (!t || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const list = [...t.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const n = list[(list.indexOf(t) + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + list.length) % list.length];
    n.focus(); n.click();
  });

  root.addEventListener('click', async (e) => {
    if (e.target.closest('[data-modal]')) return;
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); const p = byId(o.dataset.open); return open(o.dataset.open, o.closest('[data-works]') ? tabFor(p) : 'OVERVIEW'); }
    const jump = e.target.closest('[data-jump]');
    if (jump) { e.preventDefault(); root.querySelector(`#${jump.dataset.jump}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    const f = e.target.closest('[data-filter]');
    if (f) {
      filter = f.dataset.filter;
      root.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filter === filter)));
      root.querySelector('[data-works]').innerHTML = worksHtml();
      root.querySelector('[data-works]').dataset.filter = filter;
      return;
    }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      await navigator.clipboard.writeText(cp.dataset.copy).catch(() => {});
      const t = root.querySelector('[data-toast]');
      t.textContent = 'COPIED TO CLIPBOARD';
      setTimeout(() => { t.textContent = ''; }, 1800);
    }
  });

  // 첫 화면 모델: STEP 선화. 읽지 못하면(WebGL 없음, 파일 없음) 손으로 그린 등각 투상도로 대신한다.
  // 분해는 모델 위에서 휠을 굴릴 때만 (사용자 지시 2026-12-08). 끝까지 벌리거나 닫은 뒤 더 굴리면 페이지가 스크롤된다.
  // WORKS 목록을 누르면 그 키보드로 바꾸고 분해까지 움직여 보여 준다.
  const host = root.querySelector('[data-model]');
  const stage = root.querySelector('.bp-stage');
  const cx = root.querySelector('[data-cx]'), cy = root.querySelector('[data-cy]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let view3d = null, heroId = 'H70', prog = 0, anim = 0, loadNo = 0;
  const cfg = () => HERO_MODELS[heroId];
  const setProg = (v) => {
    prog = Math.min(1, Math.max(0, v));
    view3d?.setProgress(prog);
    stage.style.setProperty('--p', prog.toFixed(4));
  };
  const animateTo = (to, from = prog) => {
    cancelAnimationFrame(anim);
    if (still) return setProg(to);
    const t0 = performance.now(), dur = 1400 * Math.abs(to - from) + 200;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur); setProg(from + (to - from) * k); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  const load = (id, explode) => {
    const my = ++loadNo;
    cancelAnimationFrame(anim);
    heroId = id;
    root.querySelectorAll('[data-hero-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.heroPick === id)));
    return mountModel(host, cfg()).then((m) => {
      if (my !== loadNo) return m.destroy();
      view3d?.destroy();
      view3d = m;
      host.classList.remove('fallback');
      // H70은 낮은 시점 둘러보기가 앞에 있어, 눌렀을 때는 분해 구간만 움직인다
      const start = explode && cfg().tour ? cfg().tour.explode : 0;
      setProg(start);
      if (explode) animateTo(1, start);
    }, () => { if (my === loadNo && !view3d) { host.innerHTML = isoDrawing(); host.classList.add('fallback'); } });
  };
  load('H70', false);
  root.querySelector('.bp-hero-works').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hero-pick]');
    if (b) load(b.dataset.heroPick, true);
  });
  host.addEventListener('wheel', (e) => {
    if (!view3d) return;
    const r = host.getBoundingClientRect();
    if (!view3d.hit(e.clientX - r.left, e.clientY - r.top)) return;
    const d = (e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY) * 0.0009;
    const next = Math.min(1, Math.max(0, prog + d));
    if (next === prog) return; // 끝에 닿았으면 페이지 스크롤로 넘긴다
    e.preventDefault();
    cancelAnimationFrame(anim);
    setProg(next);
  }, { passive: false });
  // 터치 · 휠 없는 화면: 모델을 누르면 벌리고 다시 누르면 닫는다
  host.addEventListener('click', (e) => {
    if (!view3d) return;
    const r = host.getBoundingClientRect();
    if (view3d.hit(e.clientX - r.left, e.clientY - r.top)) animateTo(prog > 0.5 ? 0 : 1);
  });

  // 머리 칸 높이 (첫 장 · 시트가 붙는 자리)
  const head = root.querySelector('.bp-head');
  const onResize = () => root.style.setProperty('--head-h', head.getBoundingClientRect().height + 'px');
  addEventListener('resize', onResize);
  onResize();
  root.addEventListener('pointermove', (e) => {
    cx.textContent = String(Math.max(0, Math.round(e.clientX))).padStart(3, '0');
    cy.textContent = String(Math.max(0, Math.round(e.clientY))).padStart(3, '0');
    if (still || !view3d) return;
    view3d.nudge(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
    const r = host.getBoundingClientRect();
    host.classList.toggle('on-model', view3d.hit(e.clientX - r.left, e.clientY - r.top));
  });
}

mount(document.getElementById('app'));
