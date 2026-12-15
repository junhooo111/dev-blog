# dev-blog: 개발 블로그 글 저장소

velog(그리고 이후 dev.to)에 올리는 글의 원문·이미지·말투 규칙·조사를 모아 두는 곳이다. 여러 프로젝트의 글이 모두 여기로 온다. 새 세션은 이 문서부터 읽는다.

## 새 글을 쓰기 전에
1. [STYLE.md](STYLE.md) 를 읽는다(말투, 구성, 병아리 노트, 올리기 전 점검).
2. [index.md](index.md) 에서 이미 쓴 글과 겹치는 주제가 없는지 본다.
3. [ideas.md](ideas.md) 에서 후보를 고른다.
4. 말투 근거가 필요하면 [research/](research/) 를 본다.

## 글을 쓸 때
- 글 하나는 `posts/YYYY-MM-<slug>/` 폴더에 둔다. 본문은 `post.md`, 이미지는 `img/`.
- 이미지는 GitHub raw 주소로 건다: `https://raw.githubusercontent.com/junhooo111/dev-blog/main/posts/<폴더>/img/<파일>`. 푸시해야 velog에서 뜬다.
- 초안은 `drafts/` 에 둔다. 올릴 준비가 되면 `posts/` 로 옮긴다.
- 글을 올리면 [index.md](index.md) 표에 한 줄(제목, 프로젝트, 게시일, URL, 메모)을 추가한다.
- 글을 쓰다가 알게 된 말투·구성 교훈은 STYLE.md 에 올리고, 조사한 것은 `research/YYYY-MM-DD-*.md` 로 남긴다(질문, 신뢰도, 확인하지 못한 것 절 필수).

## 지켜야 할 것
- **이 레포는 개인 계정(junhooo111)만 쓴다.** 로컬 git 설정과 `.git/hooks`(pre-commit, pre-push)가 막고 있다. 훅을 우회(`--no-verify`)하거나 지우지 않는다. 훅은 레포에 커밋하지 않는다(새 PC에서는 다시 만든다).
- **글은 공개된다.** 회사 프로젝트 내용, 회사 이름, 비공개 레포의 기획 내용·식별자는 쓰지 않는다. 비공개 프로젝트는 구조만 쓴다.
- 글 게시(velog, dev.to), 커뮤니티 홍보 게시는 사람이 직접 한다. AI가 대신 올리지 않는다.
- 다른 사람의 글 문장을 옮기지 않는다. 패턴만 요약한다.
- 숫자와 사실은 올리기 직전에 해당 프로젝트 저장소에서 다시 확인한다.
- 커밋·푸시는 사용자가 요청할 때만 한다.

## 프로젝트 링크
- Dotchi Pet: https://github.com/junhooo111/dotchi-pet
