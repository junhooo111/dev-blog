# dev.to 초안 발행 설정

한국어 글(velog)을 영어로 번역해 dev.to 에 **초안**으로 올리는 도구의 설정과 사용법이다. 발행(공개)은 하지 않는다. 초안을 확인하고 발행 버튼을 누르는 일은 사람이 dev.to 화면에서 한다.

## 한 번만 하는 설정 (사용자)
1. https://dev.to 에서 계정을 만든다(가입, 비밀번호, 약관 동의는 직접 한다).
2. 로그인 후 https://dev.to/settings/extensions 의 **DEV Community API Keys** 에서 키를 만든다(이름 예: `dev-blog`).
3. 키를 레포 루트의 `.env.local` 에 한 줄로 저장한다. 이 파일은 gitignore 되어 커밋되지 않는다.
   ```
   DEVTO_API_KEY=발급받은키
   ```
   키는 채팅이나 문서에 붙이지 않는다. 노출됐다면 설정 화면에서 지우고 다시 만든다.

## 글 하나를 올리는 흐름
1. Claude 세션에서 "이 글 영어로 번역해 줘" → `translate-post` 스킬이 `posts/<폴더>/post.en.md` 를 만든다.
2. 번역을 검토한다(말투, 숫자, 비유).
3. 형식 점검: `node scripts/devto.mjs posts/<폴더> --dry-run`
4. 초안 올리기: `node scripts/devto.mjs posts/<폴더>`
   - 첫 실행은 초안을 만들고 `posts/<폴더>/devto.json` 에 id 를 저장한다.
   - 이후 실행은 같은 초안을 갱신한다.
5. 출력된 주소에서 미리보기를 확인하고, 이미지·표·코드가 멀쩡하면 dev.to 화면에서 **Publish** 를 직접 누른다.
6. 올렸다고 알리면 `index.md` 의 해당 글 행에 dev.to 주소를 적는다.

## 알아 둘 것
- 스크립트는 `published: false` 로 고정이라 실수로 공개할 수 없다. 발행 옵션을 추가하지 않는다.
- 태그는 최대 4개, 영문 소문자·숫자만이다(스크립트가 검사한다).
- `canonical_url` 에 velog 주소를 넣어 두면 원문이 velog 임이 표시된다.
- 이미지는 GitHub raw 절대 주소를 쓴다. 푸시한 뒤에 올려야 보인다.
- 테스트: `node --test scripts/devto-lib.test.mjs`
