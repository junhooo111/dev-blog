// dev.to 초안 발행 도구의 순수 함수 모음(네트워크 없음). 테스트: node --test scripts/
// 글 한 편의 영어본(post.en.md)을 읽어 dev.to API 가 받는 payload 로 바꾼다.

/** 간단한 front matter 파서. `key: value` 한 줄짜리만 지원한다(따옴표는 벗긴다). */
export function parseFrontMatter(text) {
  const src = text.replace(/\r\n/g, '\n');
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) throw new Error('front matter(---) 가 없다');
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(':');
    if (i < 0) throw new Error(`front matter 줄을 읽을 수 없다: ${line}`);
    let v = line.slice(i + 1).trim();
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    meta[line.slice(0, i).trim()] = v;
  }
  return { meta, body: src.slice(m[0].length).replace(/^\n+/, '') };
}

/** dev.to 태그 규칙: 최대 4개, 영문 소문자·숫자만. */
export function normalizeTags(raw) {
  const tags = String(raw ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  const uniq = [...new Set(tags)];
  if (uniq.length === 0) throw new Error('tags 가 비었다');
  if (uniq.length > 4) throw new Error(`tags 는 최대 4개다(현재 ${uniq.length}개): ${uniq.join(', ')}`);
  return uniq;
}

/**
 * payload 를 만든다. 초안 전용 도구라 published 는 항상 false 로 고정한다.
 * (발행은 dev.to 화면에서 사람이 직접 한다.)
 */
export function buildPayload(text) {
  const { meta, body } = parseFrontMatter(text);
  if (!meta.title) throw new Error('title 이 없다');
  if (!body.trim()) throw new Error('본문이 비었다');
  if (/[가-힣]/.test(meta.title)) throw new Error('title 에 한글이 남아 있다(영어본인지 확인)');
  const article = {
    title: meta.title,
    body_markdown: body,
    published: false,
    tags: normalizeTags(meta.tags),
  };
  if (meta.description) article.description = meta.description;
  if (meta.canonical_url) article.canonical_url = meta.canonical_url;
  if (meta.cover_image) article.main_image = meta.cover_image;
  if (meta.series) article.series = meta.series;
  return { article };
}

/** 본문에 한글이 얼마나 남았는지(번역 누락 점검용). 코드 블록·인라인 코드는 제외한다. */
export function koreanLeftover(body) {
  const stripped = body.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  return (stripped.match(/[가-힣]+/g) ?? []);
}
