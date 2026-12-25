// 우주먼지 사진 모음입니다. 사진은 src/assets/photos에, 이름은 src/data/photos.json에 있습니다.
// 글 파일에는 image: "dust:green-057"처럼 적습니다. 사진이 없는 글에는 카테고리 색에 맞는 사진을 하나 골라 줍니다.
import names from '../data/photos.json';
const files = import.meta.glob('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' });
const no = (id) => Number(id.split('-').pop());
export const PHOTOS = Object.entries(files).map(([path, src]) => { const id = path.split('/').pop().replace('.webp', ''); return { id, look: id.split('-')[0], name: names[id] ?? id, src }; }).sort((a, b) => no(a.id) - no(b.id));
const byId = new Map(PHOTOS.map((p) => [p.id, p]));
export const photo = (id) => byId.get(id)?.src ?? '';
export const photoName = (id) => byId.get(id)?.name ?? '';
export const HUES = [['blue', '파랑'], ['orange', '주황'], ['green', '초록'], ['yellow', '노랑'], ['pink', '분홍'], ['purple', '보라'], ['lime', '연두'], ['red', '빨강']].filter(([k]) => PHOTOS.some((p) => p.look === k));
export const hueOf = (look) => ({ mint: 'green', indigo: 'blue', brown: 'orange', grey: 'purple' }[look] ?? look);
// 같은 글에는 늘 같은 사진을 고릅니다. 다른 글이 쓰고 있는 사진(busy)은 되도록 피합니다.
export function autoPhoto(look, key, busy = []) {
  const hue = hueOf(look), some = PHOTOS.filter((p) => p.look === hue || (hue === 'red' && p.look === 'pink')), all = some.length ? some : PHOTOS; if (!all.length) return '';
  // 142번부터는 바탕이 흰색이라 흰 화면에서 테두리가 보이지 않습니다. 다른 사진을 먼저 쓰고, 직접 고를 때만 씁니다.
  const list = [...all].sort((a, b) => (no(a.id) >= 142) - (no(b.id) >= 142)), first = list.filter((p) => no(p.id) < 142).length || list.length;
  let n = 0; for (const c of String(key)) n = (n * 31 + c.codePointAt(0)) >>> 0;
  const order = [...list.slice(0, first).map((_, i) => list[(n + i) % first]), ...list.slice(first)];
  return (order.find((p) => !busy.includes(p.id)) ?? order[0]).id;
}
