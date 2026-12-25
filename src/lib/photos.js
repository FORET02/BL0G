// 글에 넣은 사진과 파일을 올리기 전까지 들고 있습니다.
export const store = new Map(); // 화면에 보이는 주소 → { blob, ext, name, path }
export const keep = (o) => { const url = URL.createObjectURL(o.blob); store.set(url, o); return url; };
const sized = async (o) => { const p = await createImageBitmap(o.blob); return keep({ ...o, w: p.width, h: p.height }); };
export { sized as keepPhoto };
const shrink = async (c, type = 'image/webp') => { const blob = await new Promise((ok) => c.toBlob(ok, type, 0.86)); if (!blob) throw new Error('그림을 만들지 못했습니다.'); return { blob, ext: blob.type === 'image/webp' ? 'webp' : 'png' }; };
const draw = async (blob, more) => {
  const pic = await createImageBitmap(blob), scale = Math.min(1, 1600 / pic.width, 16000 / pic.height, Math.sqrt(16_000_000 / (pic.width * pic.height)));
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(pic.width * scale)), height: Math.max(1, Math.round(pic.height * scale)) }), g = c.getContext('2d');
  g.drawImage(pic, 0, 0, c.width, c.height); more?.(g, c); return shrink(c);
};
// 크기를 줄여 새로 그립니다. 이때 찍은 위치 같은 숨은 정보는 빠집니다. 움직이는 GIF는 그대로 둡니다.
// GIF에 적힌 메모(만든 사람, 파일 위치 같은 것)만 빼고 그림은 그대로 둡니다.
const bareGif = (b) => {
  const text = (at, n) => String.fromCharCode(...b.slice(at, at + n)), table = (f, n) => (f & 128 ? 3 << ((f & 7) + 1) : 0) + n, end = (j) => { while (b[j]) j += b[j] + 1; return j + 1; };
  let i = table(b[10], 13); const out = [b.slice(0, i)];
  while (i < b.length && b[i] !== 0x3b) {
    let j; if (b[i] === 0x21) { j = end(i + 2); if (b[i + 1] === 0xf9 || (b[i + 1] === 0xff && text(i + 3, 8) === 'NETSCAPE')) out.push(b.slice(i, j)); } else if (b[i] === 0x2c) { j = end(table(b[i + 9], i + 11)); out.push(b.slice(i, j)); } else break;
    i = j;
  }
  return new Blob([...out, new Uint8Array([0x3b])], { type: 'image/gif' });
};
// 두 사진이 한 점도 다르지 않은 같은 사진인지 봅니다
export const alike = async (a, b) => { if (a.size !== b.size) return false; const [x, y] = await Promise.all([a, b].map(async (v) => new Uint8Array(await v.arrayBuffer()))); return x.every((v, i) => v === y[i]); };
export async function addPhoto(file) {
  if (file.size < 10_000_000) { const b = new Uint8Array(await file.arrayBuffer()); if (String.fromCharCode(...b.slice(0, 4)) === 'GIF8') try { return await sized({ blob: bareGif(b), ext: 'gif' }); } catch { /* 아래에서 멈춘 그림으로 넣습니다 */ } }
  return sized(await draw(file));
}
// 고른 네모를 검은색으로 덮어 새 사진을 만듭니다. 덮인 부분은 새 사진에 남지 않습니다.
export const cover = async (url, [x, y, w, h]) => sized(await draw(store.get(url).blob, (g, c) => { g.fillStyle = '#1d1d1f'; g.fillRect(Math.floor(x * c.width), Math.floor(y * c.height), Math.ceil(w * c.width), Math.ceil(h * c.height)); }));

// 카테고리 칸에 쓸 내 사진을 작게 줄여 글자로 바꿉니다. 바탕이 투명한 그림은 빈 둘레를 잘라 내고 칸 아래에 세웁니다.
export async function tiny(file) {
  const pic = await createImageBitmap(file); let k = Math.min(1, 640 / Math.max(pic.width, pic.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(pic.width * k)), height: Math.max(1, Math.round(pic.height * k)) }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0, c.width, c.height);
  const { data } = g.getImageData(0, 0, c.width, c.height), clear = (x, y) => data[(y * c.width + x) * 4 + 3] < 16, cut = clear(0, 0) && clear(c.width - 1, 0); let [x0, y0, x1, y1] = [c.width, c.height, 0, 0];
  if (cut) for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (!clear(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  if (!cut || x1 <= x0) [x0, y0, x1, y1] = [0, 0, c.width, c.height];
  const w = x1 - x0, h = y1 - y0; k = 1;
  for (let q = 0.84; ; q = Math.max(0.5, q - 0.08), k *= 0.86) {
    const out = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) }); out.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height);
    let url = out.toDataURL('image/webp', q); if (!url.startsWith('data:image/webp')) url = out.toDataURL(cut ? 'image/png' : 'image/jpeg', q);
    if (url.length < 56_000 || k < 0.2) return { pic: url, fill: !cut };
  }
}

const SPOTS = ['src', 'before', 'after'];
export const used = (blocks) => [...new Set(blocks.flatMap((b) => [...SPOTS.map((k) => b[k]), ...(b.pics ?? []), b.type === 'file' ? b.url : '']).filter((u) => u && u !== '#'))];
export const swap = (blocks, map) => blocks.map((b) => { const n = { ...b }; for (const k of SPOTS) if (n[k]) n[k] = map(n[k]); if (n.pics) n.pics = n.pics.map(map); if (n.type === 'file' && n.url) n.url = map(n.url); return n; });
// 파일 이름은 컴퓨터마다 길이 제한이 있어서(255바이트) 글자 수가 아니라 바이트로 자릅니다. 한글은 한 글자가 3바이트입니다.
export const cut = (t, n) => { let x = t; while (new TextEncoder().encode(x).length > n) x = x.slice(0, -1); return x; };
// 올릴 때 쓸 파일 이름을 정합니다. 이 글에 이미 올라가 있는 사진만 이름을 그대로 둡니다.
export function names(blocks, slug, taken = []) {
  const map = new Map(), busy = new Set([...taken, ...used(blocks).filter((u) => u.startsWith('./')).map((u) => u.slice(2))]); let n = 0;
  for (const url of used(blocks)) {
    const p = store.get(url), up = p?.path && taken.includes(p.path); if (!p || up) { map.set(url, up ? './' + p.path : url); continue; }
    if (!p.name) { let path; do path = `images/${slug}-${++n}.${p.ext}`; while (busy.has(path)); busy.add(path); map.set(url, './' + path); }
    else {
      // 화면에서 바꾼 이름으로 올립니다. 원래 이름은 남기지 않습니다.
      const end = p.ext ? '.' + p.ext : '', label = String(blocks.find((b) => b.type === 'file' && b.url === url)?.title || p.name), stem = label.toLowerCase().endsWith(end.toLowerCase()) ? label.slice(0, label.length - end.length) : label;
      const safe = (cut(stem.normalize('NFC').replace(/[^\w.가-힣-]+/g, '-').replace(/^[-.]+/, ''), 90) || 'file') + end.replace(/[^\w.]/g, ''); let path = `files/${slug}--${safe}`, k = 1; while (busy.has(path)) path = `files/${slug}--${++k}-${safe}`; busy.add(path); map.set(url, './' + path);
    }
  }
  return map;
}
