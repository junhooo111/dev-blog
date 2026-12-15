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




// 케이스별 다른 행동. mode 'walk' = 가로 캔버스를 왔다 갔다, 'stay' = 제자리에서 동작.
// 시퀀스 항목: [프레임, 좌우반전(0/1), 지속(ms), 효과 위상(0/1)]
const CUTS = [
  { file: 'chick-amnesia', accessory: 'none', effect: 'none', mode: 'stay',
    seq: [['idleA', 0, 600], ['alertA', 0, 600], ['idleA', 1, 600], ['alertB', 1, 600]] },          // 두리번두리번
  { file: 'chick-reader', accessory: 'glasses', effect: 'none', mode: 'stay',
    seq: [['sitA', 0, 700], ['sitB', 0, 700], ['sitA', 0, 700], ['sitB', 0, 700]] },                 // 앉아서 읽기
  { file: 'chick-researcher', accessory: 'monocle', effect: 'none', mode: 'stay',
    seq: [['idleA', 0, 400], ['eatA', 0, 250], ['eatB', 0, 250], ['eatA', 0, 250], ['eatB', 0, 250], ['idleA', 1, 400], ['eatA', 1, 250], ['eatB', 1, 250]] }, // 바닥을 쪼며 조사
  { file: 'chick-knight', accessory: 'knight', effect: 'none', mode: 'walk', W: 300, STEP: 12, MS: 60,
    frames: ['run1', 'run2', 'run3', 'run4'] },                                                       // 돌진
  { file: 'chick-scholar', accessory: 'graduation', effect: 'none', mode: 'stay',
    seq: [['idleA', 0, 500], ['jumpCrouch', 0, 130], ['jumpUp', 0, 110], ['jumpPeak', 0, 160], ['jumpDown', 0, 110], ['jumpCrouch', 0, 130]] }, // 폴짝
  { file: 'chick-tests-pass', accessory: 'none', effect: 'sparkles', mode: 'stay',
    seq: [['happyA', 0, 260, 0], ['happyB', 0, 260, 1], ['happyA', 0, 260, 0], ['happyB', 0, 260, 1]] }, // 신나서 파닥
];
const H0 = 44;
for (const c of CUTS) {
  const sets = [0, 1].map((ph) => spriteSet('chick', 'adult', { variant: 'default', accessory: c.accessory, neck: 'none', effect: c.effect, effectPhase: ph }));
  const used = c.mode === 'walk' ? c.frames.map((n) => [n, 0, c.MS, 0]) : c.seq;
  let x0 = 99, y0 = 99, x1 = -1, y1 = -1;
  for (const [n, , , ph = 0] of used) for (const set of sets) {
    if (!set.frames[n]) throw new Error('no frame ' + n);
    set.frames[n].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } }));
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const W = c.mode === 'walk' ? c.W : w + 12, H = c.mode === 'walk' ? H0 : h + 6;
  const render = (n, ph, left, mirror, ms) => {
    const set = sets[ph % 2];
    const { width, height, data } = frameToRgba(set.frames[n], set.palette, 1);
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
    return { canvas: { px }, ms };
  };
  const frames = [];
  if (c.mode === 'walk') {
    const maxLeft = W - w; let i = 0;
    for (let left = 0; left <= maxLeft; left += c.STEP) frames.push(render(c.frames[i++ % c.frames.length], 0, left, 0, c.MS));
    for (let left = maxLeft; left >= 0; left -= c.STEP) frames.push(render(c.frames[i++ % c.frames.length], 0, left, 1, c.MS));
  } else {
    const left = Math.floor((W - w) / 2);
    for (const [n, mir, ms, ph = 0] of c.seq) frames.push(render(n, ph, left, mir, ms));
  }
  fs.writeFileSync(path.join(out, c.file + '.gif'), encodeGif(W, H, frames));
  console.log(c.file.padEnd(18), `${W}x${H}`, frames.length, 'frames', fs.statSync(path.join(out, c.file + '.gif')).size, 'bytes');
}
