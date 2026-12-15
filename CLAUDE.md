# dev-blog: 개발 블로그 글 저장소

velog(그리고 이후 dev.to)에 올리는 글의 원문·이미지·말투 규칙·조사를 모아 두는 곳이다. 여러 프로젝트의 글이 모두 여기로 온다. 새 세션은 이 문서부터 읽는다.

## 새 글을 쓰기 전에
1. [STYLE.md](STYLE.md) 를 읽는다(말투, 구성, 삐약 사전, 올리기 전 점검).
2. [LESSONS.md](LESSONS.md) 를 읽는다(사용자가 어색하다고 지적한 문장·이미지·플랫폼 사례와 점검 목록). 초안을 낸 뒤에도 그 점검 목록을 한 번 돌린다.
3. [index.md](index.md) 에서 이미 쓴 글과 겹치는 주제가 없는지 본다.
4. [ideas.md](ideas.md) 에서 후보를 고른다.
5. 말투 근거가 필요하면 [research/](research/) 를 본다.

## 글을 쓸 때
- 병아리 GIF·썸네일은 [scripts/chick/](scripts/chick/README.md) 로 만든다(Dotchi Pet 레포를 옆에 받아 빌드해 둬야 한다).
- 글 하나는 `posts/YYYY-MM-<slug>/` 폴더에 둔다. 본문은 `post.md`, 이미지는 `img/`.
- 이미지는 GitHub raw 주소로 건다: `https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/<폴더>/img/<파일>`. 푸시해야 velog에서 뜬다.
- 초안은 `drafts/` 에 둔다. 올릴 준비가 되면 `posts/` 로 옮긴다.
- 글을 올리면 [index.md](index.md) 표에 한 줄(제목, 프로젝트, 게시일, URL, 메모)을 추가한다.
- 사용자가 다듬어 달라거나 어색하다고 한 것은 글이 끝나기 전에 [LESSONS.md](LESSONS.md) 에 (지적, 고친 방법, 교훈)으로 적는다. 일반화되는 것은 STYLE.md 에도 올린다.
- 글을 쓰다가 알게 된 말투·구성 교훈은 STYLE.md 에 올리고, 조사한 것은 `research/YYYY-MM-DD-*.md` 로 남긴다(질문, 신뢰도, 확인하지 못한 것 절 필수).

## dev.to 영어본·초안 발행
- 한국어 글을 영어로 옮길 때는 `.claude/skills/translate-post` 스킬을 쓴다. 결과는 같은 폴더의 `post.en.md`.
- 초안 올리기: `node scripts/devto.mjs posts/<폴더>` (`--dry-run` 으로 먼저 점검). 설정·흐름은 [setup/devto-setup.md](setup/devto-setup.md).
- API 키는 `.env.local`(gitignore)에만 둔다. 채팅·문서·커밋에 붙이지 않는다.

## 지켜야 할 것
- **이 레포는 개인 계정(junhooo111)만 쓴다.** 로컬 git 설정과 `.git/hooks`(pre-commit, pre-push)가 막고 있다. 훅을 우회(`--no-verify`)하거나 지우지 않는다. 훅은 레포에 커밋하지 않는다(새 PC에서는 다시 만든다).
- **글은 공개된다.** 회사 프로젝트 내용, 회사 이름, 비공개 레포의 기획 내용·식별자는 쓰지 않는다. 비공개 프로젝트는 구조만 쓴다.
- 글 게시(velog, dev.to), 커뮤니티 홍보 게시는 사람이 직접 한다. AI가 대신 올리지 않는다. dev.to 는 `scripts/devto.mjs` 가 **초안만** 만들고(`published: false` 고정), 발행 버튼은 사람이 누른다.
- 다른 사람의 글 문장을 옮기지 않는다. 패턴만 요약한다.
- 숫자와 사실은 올리기 직전에 해당 프로젝트 저장소에서 다시 확인한다.
- 커밋·푸시는 사용자가 요청할 때만 한다.

## 다른 PC·휴대폰에서 쓰기
이 레포 하나만 받으면 어디서든 이어서 쓸 수 있게 만들어 두었다. 규칙의 원본은 이 레포 안에 있다.

| 환경 | 방법 |
|---|---|
| 다른 PC(집 등) | 1) `gh auth login` 으로 개인 계정 로그인 2) `gh repo clone junhooo111/dev-blog` 3) 레포 안에서 로컬 설정: `git config --local user.name junhooo111`, `user.email 26132746+junhooo111@users.noreply.github.com`, `credential.helper "!gh auth git-credential"` 4) 계정 보호 훅을 Claude 에게 다시 만들어 달라고 한다(훅은 레포에 없다) 5) 다른 레포에서도 블로그 얘기를 하려면 [setup/global-claude-snippet.md](setup/global-claude-snippet.md) 를 `~/.claude/CLAUDE.md` 에 붙인다 |
| 휴대폰·웹(클라우드 세션) | GitHub 레포를 연결한 Claude Code 세션을 쓴다. 이 PC의 `~/.claude` 는 따라오지 않으므로 **레포 안의 CLAUDE.md 만 읽힌다.** 글 작업은 이 레포에서 세션을 열어서 하는 게 가장 확실하다. 다른 프로젝트 레포에서 글 얘기를 하려면 그 레포 CLAUDE.md 에 snippet 을 넣어 둔다 |

- 글은 `git pull` 로 최신을 받은 뒤 쓰고, 끝나면 커밋·푸시해야 다른 환경에 보인다(푸시는 사용자가 요청할 때).
- 휴대폰에서는 이미지 파일을 만들거나 스크립트를 돌리기 어렵다. 글 본문과 index.md 갱신 위주로 한다.

## 프로젝트 링크
- Dotchi Pet: https://github.com/junhooo111/dotchi-pet
