// 카테고리 칸에 세우는 우주먼지입니다. 배경을 지운 그림이 src/assets/stand에 사진과 같은 이름으로 있습니다.
// categories.json의 pic에는 "blue-034" 같은 사진 이름이나, 내 사진을 줄인 data:image 글자를 적습니다.
import { dress } from './looks.js';
const files = import.meta.glob('../assets/stand/*.webp', { eager: true, query: '?url', import: 'default' });
const byId = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]));
export const own = (pic) => /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(pic ?? '');
export const fileOf = (c) => `${c.id}.${{ png: 'png', jpeg: 'jpg' }[c.pic.slice(11, 15).replace(';', '')] ?? 'webp'}`;
export const stand = (pic) => (own(pic) ? pic : Object.hasOwn(byId, pic ?? '') ? byId[pic] : '');
export const STANDS = Object.keys(byId);
// fill이 있으면 배경이 있는 내 사진이라 칸을 가득 채웁니다.
export const wear = (c) => dress({ ...c, img: stand(c.pic), fill: own(c.pic) && !!c.fill });
