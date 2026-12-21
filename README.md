# portfolio

키보드 설계 포트폴리오. 하우징(CASE)·PCB·펌웨어·설정 앱(소프트웨어)을 프로젝트 단위로 보여 주는 정적 웹페이지입니다. 오프화이트 종이 위에 먹선 도면을 그린 스타일이고, 빌드 과정이 없습니다.

## 구성
- **INDEX**: 첫 화면. H70 STEP 모델을 선화로 그리고, 스크롤하면 분해됩니다(three.js).
- **01 WORKS**: 프로젝트 5개(H70, H22, H70 Palmrest, HesperusFRL, Hassium). 프로젝트마다 CASE·PCB·FIRMWARE·SOFTWARE 자세히 창.
- **02 ABOUT**: 제작 과정(IDEA → HARDWARE → FIRMWARE → SOFTWARE).
- **03 CONTACT**.

## 열어 보기
Node.js가 필요합니다.

```
node tools/serve.js 8780
```

http://localhost:8780 을 엽니다. Windows에서는 `start.bat` 더블클릭도 됩니다. 글꼴(Pretendard, JetBrains Mono)과 three.js는 CDN에서 불러오므로 인터넷이 필요합니다.

## 파일
| 경로 | 내용 |
|---|---|
| `index.html`, `main.js`, `style.css` | 페이지. 작품 데이터는 `main.js`의 `PROJECTS` |
| `model-view.js` | STEP에서 변환한 모델을 선화로 그리는 three.js 뷰어 |
| `assets/` | 모델(`model/`), 선화·렌더·단면·PCB 배선도·회로도 SVG, 사진 |
| `tools/` | STEP 변환, 단면, PCB·회로도 SVG 변환 도구(작품 갱신용, 페이지에는 쓰이지 않음) |

관련 저장소: [masterpiece-h70](https://github.com/leeseunghun057/masterpiece-h70) (H70의 PCB·펌웨어).

## 라이선스
- 코드(`index.html`, `main.js`, `model-view.js`, `style.css`, `tools/`, `start.bat`): [MIT](LICENSE)
- 작품(`assets/`의 사진·렌더·도면·모델): [CC BY-NC 4.0](LICENSE-ASSETS.md), 저작자 표시를 하면 비영리 목적으로 쓸 수 있습니다.
- 글꼴(Pretendard, JetBrains Mono)과 three.js는 저장소에 포함하지 않고 CDN에서 불러오며, 각각의 라이선스를 따릅니다.
