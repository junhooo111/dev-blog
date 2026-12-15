#!/usr/bin/env node
// dev.to 에 "초안"을 만들거나 갱신한다. 발행은 하지 않는다(사람이 dev.to 화면에서 직접).
//
// 사용법
//   node scripts/devto.mjs <글 폴더> [--dry-run]
//   예) node scripts/devto.mjs posts/2026-12-repo-as-memory --dry-run
//
// API 키: 환경변수 DEVTO_API_KEY 또는 레포 루트의 .env.local (gitignore 됨).
// 첫 실행은 초안을 새로 만들고, 응답의 id 를 <글 폴더>/devto.json 에 저장한다.
// 이후 실행은 그 id 로 같은 초안을 갱신한다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildPayload, parseFrontMatter, koreanLeftover } from './devto-lib.mjs';

const API = 'https://dev.to/api/articles';

function loadKey() {
  if (process.env.DEVTO_API_KEY) return process.env.DEVTO_API_KEY.trim();
  const f = resolve('.env.local');
  if (existsSync(f)) {
    const m = readFileSync(f, 'utf8').match(/^DEVTO_API_KEY=(.+)$/m);
    if (m) return m[1].trim();
  }
  return '';
}

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry-run');
  const dir = args.find((a) => !a.startsWith('--'));
  if (!dir) {
    console.error('사용법: node scripts/devto.mjs <글 폴더> [--dry-run]');
    process.exit(2);
  }
  const enPath = join(dir, 'post.en.md');
  if (!existsSync(enPath)) {
    console.error(`${enPath} 가 없다. 먼저 translate-post 스킬로 영어본을 만든다.`);
    process.exit(2);
  }
  const text = readFileSync(enPath, 'utf8');
  const payload = buildPayload(text);
  const left = koreanLeftover(parseFrontMatter(text).body);
  if (left.length) {
    console.error(`본문에 한글이 ${left.length}군데 남아 있다(예: ${left.slice(0, 3).join(', ')}). 번역을 마무리한다.`);
    process.exit(1);
  }

  const statePath = join(dir, 'devto.json');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : null;
  const method = state?.id ? 'PUT' : 'POST';
  const url = state?.id ? `${API}/${state.id}` : API;

  if (dry) {
    console.log(`[dry-run] ${method} ${url}`);
    console.log(JSON.stringify({ ...payload.article, body_markdown: `(${payload.article.body_markdown.length}자)` }, null, 2));
    return;
  }

  const key = loadKey();
  if (!key) {
    console.error('DEVTO_API_KEY 가 없다. 환경변수나 .env.local 에 둔다.');
    process.exit(2);
  }
  const res = await fetch(url, {
    method,
    headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/vnd.forem.api-v1+json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`dev.to 응답 오류 ${res.status}: ${JSON.stringify(data)}`);
    process.exit(1);
  }
  writeFileSync(statePath, JSON.stringify({ id: data.id, url: data.url }, null, 2) + '\n');
  console.log(`${method === 'POST' ? '초안 생성' : '초안 갱신'} 완료 (공개 여부는 dev.to 대시보드에서 확인)`);
  console.log(`확인: ${data.url}`);
  console.log('dev.to 화면에서 미리보기를 확인한 뒤, 발행은 직접 한다.');
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
