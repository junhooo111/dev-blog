import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontMatter, normalizeTags, buildPayload, koreanLeftover } from './devto-lib.mjs';

const doc = (extra = '', body = 'Hello world.\n') =>
  `---\ntitle: "My AI coworker starts day one every day"\ntags: AI, Claude Code, docs!, ADR\ncanonical_url: https://velog.io/@x/y\n${extra}---\n\n${body}`;

test('front matter 와 본문을 나눈다', () => {
  const { meta, body } = parseFrontMatter(doc());
  assert.equal(meta.title, 'My AI coworker starts day one every day');
  assert.equal(body, 'Hello world.\n');
});

test('front matter 가 없으면 오류', () => {
  assert.throws(() => parseFrontMatter('# no meta'), /front matter/);
});

test('태그는 소문자·영숫자만, 최대 4개', () => {
  assert.deepEqual(normalizeTags('AI, Claude Code, docs!, ADR'), ['ai', 'claudecode', 'docs', 'adr']);
  assert.throws(() => normalizeTags('a,b,c,d,e'), /최대 4개/);
  assert.throws(() => normalizeTags(''), /비었다/);
});

test('payload 는 항상 초안(published=false)이다', () => {
  const p = buildPayload(doc('published: true\n'));
  assert.equal(p.article.published, false);
  assert.equal(p.article.canonical_url, 'https://velog.io/@x/y');
  assert.deepEqual(p.article.tags, ['ai', 'claudecode', 'docs', 'adr']);
});

test('cover_image·description·series 를 넘긴다', () => {
  const p = buildPayload(doc('cover_image: https://e.com/a.png\ndescription: short\nseries: Notes\n'));
  assert.equal(p.article.main_image, 'https://e.com/a.png');
  assert.equal(p.article.description, 'short');
  assert.equal(p.article.series, 'Notes');
});

test('한글 제목·빈 본문은 거절한다', () => {
  assert.throws(() => buildPayload(doc().replace('My AI coworker starts day one every day', '내 AI 동료')), /한글/);
  assert.throws(() => buildPayload(doc('', '\n')), /본문이 비었다/);
});

test('한글 잔여 검사는 코드 블록·인라인 코드를 제외한다', () => {
  const body = '영어가 아님\n`한글코드`\n```\n한글블록\n```\n';
  assert.deepEqual(koreanLeftover(body), ['영어가', '아님']);
  assert.deepEqual(koreanLeftover('All English `코드`\n'), []);
});
