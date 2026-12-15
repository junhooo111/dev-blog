# 병아리 그림 만들기

블로그에 쓰는 병아리 GIF·썸네일을 Dotchi Pet 의 스프라이트 엔진으로 그린다. 첫 글의 그림은 이 스크립트로 다시 만들면 **바이트까지 똑같이** 나온다(검증함).

## 준비
1. Dotchi Pet 레포를 이 레포 옆에 받는다: `…/Documents/desktop-tamagotchi`(다른 위치면 환경변수 `DOTCHI_PET_DIR` 로 알려 준다).
2. 그 레포에서 한 번 빌드한다: `npm install` 후 `npm run build` → `dist/shared/species.js` 가 생긴다. 썸네일은 그 레포의 `scripts/lib/image.mjs` 도 쓴다.
3. Node 20.11 이상(`import.meta.dirname` 사용).

## 쓰는 법
출력 폴더를 첫 인자로 준다(없으면 `chick-out/`).
```
node scripts/chick/chirp.mjs posts/<폴더>/img
node scripts/chick/thumbnail.mjs posts/<폴더>/img/thumbnail.png
```

## 스크립트
| 파일 | 만드는 것 | 비고 |
|---|---|---|
| `walk.mjs` | `chick-walk.gif` 글 맨 위 배너(420×40, 좌우로 걷기) | 투명 배경, 실제 앱 크기 |
| `chirp.mjs` | `chick-chirp.gif` 삐약 사전 병아리(36×36, 부리 여닫기) | 프레임은 환경변수 `FR`(기본 `alertA,alertB`) |
| `behaviors.mjs` | 소제목 병아리 6종(amnesia, reader, researcher, knight, scholar, tests-pass) | **상황별 동작**: 두리번, 앉아서 읽기, 쪼기, 달리기, 점프, 날갯짓 |
| `walk-all.mjs` | 소제목 병아리의 "걷기" 버전 | 옛 방식. `chick-night-shift.gif`(다음 글용)만 이 방식 그대로 쓰는 중 |
| `gifs.mjs` | 배경색이 있는 큰 병아리 GIF(`chick-hello` 등) | 옛 방식(투명 아님). 새 글에는 쓰지 않는다 |
| `thumbnail.mjs` | 1200×630 가로 썸네일(병아리 3마리, 크림색 배경) | velog·dev.to 커버 |

같은 이름을 여러 스크립트가 만든다. 첫 글의 최종 이미지는 `gifs → walk → walk-all → chirp → behaviors` 순서로 실행해 뒤의 것이 앞의 것을 덮어쓰게 한 결과다.

## 새 병아리 그림을 만들 때
- `behaviors.mjs` 의 배열에 항목을 추가한다(`file`, `accessory`, `effect`, `mode`, 프레임 이름). 사용할 수 있는 프레임과 액세서리는 Dotchi Pet 의 `src/shared/species.ts` 에서 본다.
- 크기와 규칙은 [LESSONS.md](../../LESSONS.md) 1-3: 실제 앱 크기로 작게, 투명 배경, 가로가 넓은 GIF 는 최대 300px.
- 다음 글(게임 이야기)용 `chick-night-shift` 는 `behaviors.mjs` 방식으로 새로 만든다(지금 파일은 걷기 버전).
