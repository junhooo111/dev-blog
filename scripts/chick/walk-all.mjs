// 병아리 그림 생성: dotchi-pet 의 스프라이트 엔진(dist/shared/species.js)을 읽어 그린다. 사용법은 scripts/chick/README.md
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.env.DOTCHI_PET_DIR ?? path.resolve(import.meta.dirname, '../../../desktop-tamagotchi');
const out = path.resolve(process.argv[2] ?? 'chick-out');
fs.mkdirSync(out, { recursive: true });

const { spriteSet, frameToRgba } = await import(pathToFileURL(path.join(root, 'dist/shared/species.js')).href);
function quantize(frames) {
  const counts = new Map();
  for (const f of frames) {
    for (let i = 0; i < f.length; i += 3) {
      const k = (f[i] << 16) | (f[i + 1] << 8) | f[i + 2];
      counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  let palette = [...counts.keys()];
  const map = new Map();
  if (palette.length > 256) {
    // 색이 너무 많으면 자주 쓴 255색만 남기고 나머지는 가장 가까운 색으로 바꾼다
    palette = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 255).map(([k]) => k);
    const nearest = (k) => {
      const r = k >> 16, g = (k >> 8) & 255, b = k & 255;
      let best = 0, bd = Infinity;
      palette.forEach((p, i) => {
        const d = (r - (p >> 16)) ** 2 + (g - ((p >> 8) & 255)) ** 2 + (b - (p & 255)) ** 2;
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    for (const k of counts.keys()) map.set(k, nearest(k));
  } else {
    palette.forEach((k, i) => map.set(k, i));
  }
  return { palette, indexOf: (k) => map.get(k) };
}

function lzw(minCode, indices) {
  const clear = 1 << minCode;
  const eoi = clear + 1;
  let next = eoi + 1;
  let size = minCode + 1;
  let table = new Map();
  const bytes = [];
  let cur = 0, shift = 0;
  const emit = (code) => {
    cur |= code << shift;
    shift += size;
    while (shift >= 8) { bytes.push(cur & 255); cur >>>= 8; shift -= 8; }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const hit = table.get(key);
    if (hit === undefined) {
      emit(prefix);
      if (next === 4096) {
        emit(clear);
        next = eoi + 1;
        size = minCode + 1;
        table = new Map();
      } else {
        if (next >= 1 << size) size++;
        table.set(key, next++);
      }
      prefix = k;
    } else prefix = hit;
  }
  emit(prefix);
  emit(eoi);
  if (shift > 0) bytes.push(cur & 255);
  return bytes;
}

const KEY = (255 << 16) | (0 << 8) | 254; // 투명 자리표시 색
/** frames: [{ canvas, ms }] */
function encodeGif(w, h, frames) {
  const { palette, indexOf } = quantize(frames.map((f) => f.canvas.px));
  const bits = Math.max(2, Math.ceil(Math.log2(Math.max(2, palette.length))));
  const trans = indexOf(KEY);
  const buf = [];
  const u16 = (n) => buf.push(n & 255, (n >> 8) & 255);
  buf.push(...Buffer.from('GIF89a'));
  u16(w); u16(h);
  buf.push(0x80 | ((bits - 1) << 4) | (bits - 1), 0, 0);
  for (let i = 0; i < 1 << bits; i++) {
    const p = palette[i] ?? 0;
    buf.push(p >> 16, (p >> 8) & 255, p & 255);
  }
  buf.push(0x21, 0xff, 0x0b, ...Buffer.from('NETSCAPE2.0'), 0x03, 0x01, 0, 0, 0); // 무한 반복
  for (const f of frames) {
    buf.push(0x21, 0xf9, 0x04, 0x09);
    u16(Math.max(2, Math.round(f.ms / 10)));
    buf.push(trans, 0);
    buf.push(0x2c);
    u16(0); u16(0); u16(w); u16(h);
    buf.push(0);
    const idx = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const k = (f.canvas.px[i * 3] << 16) | (f.canvas.px[i * 3 + 1] << 8) | f.canvas.px[i * 3 + 2];
      idx[i] = indexOf(k);
    }
    const minCode = Math.max(2, bits);
    buf.push(minCode);
    const data = lzw(minCode, idx);
    for (let i = 0; i < data.length; i += 255) {
      const chunk = data.slice(i, i + 255);
      buf.push(chunk.length, ...chunk);
    }
    buf.push(0);
  }
  buf.push(0x3b);
  return Buffer.from(buf);
}



// 소제목 아래 그림: 실제 앱 크기, 꾸미기를 쓴 병아리가 좁은 캔버스에서 좌우로 왔다 갔다 한다.
const CUTS = [
  ['chick-amnesia', 'none', 'none'],
  ['chick-reader', 'glasses', 'none'],
  ['chick-researcher', 'monocle', 'none'],
  ['chick-knight', 'knight', 'none'],
  ['chick-night-shift', 'nightcap', 'none'],
  ['chick-scholar', 'graduation', 'none'],
  ['chick-tests-pass', 'none', 'sparkles'],
];
const W = Number(process.env.W || 300), H = 44, STEP = 6, MS = 90;
const names = ['walk1', 'walk2', 'walk3', 'walk4'];
for (const [file, accessory, effect] of CUTS) {
  const sets = [0, 1].map((ph) => spriteSet('chick', 'adult', { variant: 'default', accessory, neck: 'none', effect, effectPhase: ph }));
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (const set of sets) for (const n of names) set.frames[n].forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const rgba = sets.map((set) => names.map((n) => frameToRgba(set.frames[n], set.palette, 1)));
  const frames = [];
  const draw = (i, left, mirror) => {
    const { width, height, data } = rgba[i % 2][i % 4];
    const px = new Uint8Array(W * H * 3);
    for (let k = 0; k < W * H; k++) { px[k * 3] = 255; px[k * 3 + 1] = 0; px[k * 3 + 2] = 254; }
    const oy = H - 2 - h - y0;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const sx = mirror ? (x0 + x1 - x) : x;
      if (sx < 0 || sx >= width) continue;
      const s = (y * width + sx) * 4;
      if (data[s + 3] < 128) continue;
      const dx = x - x0 + left, dy = y + oy;
      if (dx < 0 || dy < 0 || dx >= W || dy >= H) continue;
      const d = (dy * W + dx) * 3;
      px[d] = data[s]; px[d + 1] = data[s + 1]; px[d + 2] = data[s + 2];
    }
    frames.push({ canvas: { px }, ms: MS });
  };
  const maxLeft = W - w;
  let i = 0;
  for (let left = 0; left <= maxLeft; left += STEP) draw(i++, left, false);
  for (let left = maxLeft; left >= 0; left -= STEP) draw(i++, left, true);
  fs.writeFileSync(path.join(out, file + '.gif'), encodeGif(W, H, frames));
  console.log(file, `${w}x${h}`, frames.length, 'frames', fs.statSync(path.join(out, file + '.gif')).size, 'bytes', h > H - 6 ? 'TALL' : '');
}
