// 블로그에 나오는 사진은 모두 src/assets/dust 폴더에서 이름으로 찾습니다. 사진이 없으면 그 자리는 비워 둡니다.
//   me 첫 페이지 소개, logo 블로그 이름 옆, foot 맨 아래, none 찾는 글이 없을 때
//   카테고리는 이름(issue, forensic 등)이나 색(blue, orange 등)으로 찾습니다.
const files = import.meta.glob('../assets/dust/*.{webp,png,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });
const pics = Object.fromEntries(Object.entries(files).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]));
export const dust = (name) => (Object.hasOwn(pics, name) ? pics[name] : '');
export const hasPics = Object.keys(pics).length > 0;
// 카테고리마다 바탕색을 하나씩 줍니다. 12개를 넘으면 처음부터 다시 씁니다.
const GROUND = { blue: '#8fc3ea', orange: '#f3a953', green: '#a3d3ae', yellow: '#eedb58', pink: '#f6b9b1', purple: '#d9b8ea', lime: '#cfe08a', mint: '#98dcd5', red: '#f4a193', indigo: '#b3b9ef', brown: '#dcc3a1', grey: '#cdd0d7' };
export const LOOKS = Object.keys(GROUND);
export const TINTS = [['blue', '파랑'], ['orange', '주황'], ['green', '초록'], ['yellow', '노랑'], ['pink', '분홍'], ['purple', '보라'], ['lime', '연두'], ['mint', '민트'], ['red', '빨강'], ['indigo', '남보라'], ['brown', '갈색'], ['grey', '회색']].map(([id, name]) => ({ id, name, ground: GROUND[id] }));
export const dress = (c) => { const look = GROUND[c.look] ? c.look : 'grey'; return { ...c, look, ground: GROUND[look], img: c.img || dust(c.id) || dust(look) }; };
export const nextLook = (cats) => LOOKS.find((k) => !cats.some((c) => c.look === k)) ?? LOOKS[cats.length % LOOKS.length];
