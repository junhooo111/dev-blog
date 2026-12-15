---
name: translate-post
description: dev-blog 의 한국어 글(posts/*/post.md)을 dev.to 용 영어본(post.en.md)으로 번역해 저장한다. "영어로 번역", "dev.to 에 올릴 영어본", "post.en.md 만들어줘" 같은 요청에서 쓴다. 번역만 하고 발행은 하지 않는다.
---

# translate-post: 한국어 블로그 글 → dev.to 영어본

## 하는 일
`posts/<폴더>/post.md`(한다체 독백, velog 용)를 읽고 같은 폴더에 `post.en.md` 를 만든다. 발행은 `scripts/devto.mjs` 가 초안으로만 올리고, 최종 발행은 사람이 dev.to 화면에서 한다.

## 절차
1. [STYLE.md](../../../STYLE.md) 와 아래 "번역 규칙"을 읽는다.
2. `post.md` 전체를 읽는다. 상단 HTML 주석(올리기 전 메모)은 번역하지 않고 버린다.
3. 영어로 **다시 쓰듯** 번역한다(직역 금지). 한국어 독백 말투의 유머와 자기비하는 살리되, 영어 개발 블로그의 자연스러운 1인칭("I")으로 옮긴다.
4. 아래 front matter 를 맨 위에 붙여 `post.en.md` 로 저장한다.
5. `node scripts/devto.mjs <폴더> --dry-run` 으로 형식을 점검한다(한글 잔여, 태그, 제목). 오류가 나면 고친다.
6. 사용자에게 번역 검토를 요청한다. 숫자·고유명사를 `post.md` 와 대조한 결과를 한 줄로 보고한다.

## front matter
```
---
title: "영어 제목(한글 금지)"
description: "한두 문장, 150자 안팎"
tags: ai, claudecode, documentation, productivity   # 최대 4개, 영문 소문자·숫자만
canonical_url: https://velog.io/@junhooo111/<slug>    # 원문 velog 주소(index.md 에 있다)
cover_image: https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/<폴더>/img/thumbnail.png
---
```
- `canonical_url` 은 원문이 velog 임을 알려 검색 중복 평가를 막는다. velog 에 올라가 있을 때만 넣는다.
- `series` 를 쓰면 dev.to 시리즈로 묶인다(선택).

## 번역 규칙
- **그대로 둔다**: 코드 블록, 파일 경로, 명령어, 고유명사(Dotchi Pet, Claude Code, ADR, KB), 숫자, 이미지·링크 주소.
- **바꾼다**: 한국어 맥락에만 통하는 표현(국어 설명, 한국 직장 문화 비유)은 영어 독자에게 통하는 비유로 바꾸거나 뺀다. 빼면 사용자에게 알린다.
- **삐약 사전**: 형식(인용 블록 + 병아리 `<img>`)은 그대로 두고, 제목은 `Chirp Glossary: KB`, 말투는 짧고 귀여운 "~ Chirp." 로 옮긴다.
- 문장은 짧게, 능동태 위주. 한 문장에 비유를 하나만 쓴다.
- 한국어 조사·존댓말 설명은 번역하지 않고 의미만 옮긴다.
- **회사·비공개 프로젝트 이야기는 원문에도 없지만, 번역 중 새로 만들어 넣지 않는다.**
- 원문에 없는 사실, 숫자, 링크를 지어내지 않는다.
- 마지막 줄 근처에 "이 글은 한국어 원문(velog)을 번역·가필한 것이다"라는 뜻의 한 줄(원문 링크 포함)을 영어로 넣는다.

## 점검 목록
- [ ] 제목·본문에 한글이 남지 않았다(코드·인라인 코드 제외)
- [ ] 숫자(ADR 15개, 동물 80종 등)가 원문과 같다
- [ ] 이미지 주소가 모두 raw.githubusercontent.com 절대 주소다
- [ ] 삐약 사전 5개가 모두 있다
- [ ] 태그 4개 이하, 영문 소문자·숫자
