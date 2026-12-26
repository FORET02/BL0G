// 블로그를 만들 때 글 파일을 읽어서 화면에 넘길 모양으로 바꿉니다.
import { fromMd, splitHead, bare, veil, words } from './format.js';
import { sum } from './sum.js';
import { SITE, CATEGORIES } from '../site.mjs';
import { dress } from './looks.js';
import { wear, own, fileOf } from './stand.js';
import { photo, autoPhoto } from './pool.js';

const texts = import.meta.glob('../content/posts/*.md', { eager: true, query: '?raw', import: 'default' });
const pics = import.meta.glob('../content/posts/images/*.{webp,png,jpg,jpeg,gif}', { eager: true, import: 'default' });
const files = import.meta.glob('../content/posts/files/*', { eager: true, query: '?url', import: 'default' });
const picture = (p) => pics['../content/posts/' + String(p).replace(/^\.\//, '')];
const LOST = '이 사진을 찾지 못했습니다.';

// 내 사진은 글자로 적혀 있어서 길기 때문에, 화면에는 따로 만든 그림 파일(pages/cat)의 주소만 넘깁니다.
export const cats = CATEGORIES.map((c) => { const { pic, ...d } = wear(c); return own(pic) ? { ...d, img: `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}cat/${encodeURIComponent(fileOf(c))}?v=${sum(pic)}` } : d; });
const other = (id) => ({ ...dress({ id, label: id, look: 'grey' }), lost: true });

const spot = (t) => bare(t).trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || '소제목';

function ready(blocks) {
  // 화면이 쓰는 이름은 소제목 주소로 쓰지 않습니다. '## data'라는 소제목이 페이지의 단추를 모두 멈추게 하기 때문입니다.
  const used = new Set(['top', 'app', 'data', 'talk', 'comments', 'toc-list']), toc = []; let notes = 0;
  const out = blocks.map((b) => {
    if (b.type === 'h2' || b.type === 'h3') { let dom = spot(b.v), n = 2; while (used.has(dom)) dom = spot(b.v) + '-' + n++; used.add(dom); if (b.type === 'h2') toc.push({ dom, t: bare(b.v) }); return { ...b, dom }; }
    if (b.type === 'img') { const p = picture(b.src); return p ? { ...b, src: p.src, w: p.width, h: p.height } : /^https?:/.test(b.src) ? { ...b, src: '', lost: '다른 사이트의 사진은 넣을 수 없습니다.' } : { ...b, src: '', lost: LOST }; }
    if (b.type === 'imgs') return { ...b, pics: b.pics.map((x) => picture(x)?.src ?? '') };
    if (b.type === 'pair') return { ...b, before: picture(b.before)?.src ?? '', after: picture(b.after)?.src ?? '' };
    if (b.type === 'file') return { ...b, href: files['../content/posts/' + b.url.replace(/^\.\//, '')] };
    if (b.type === 'foot') return { ...b, no: ++notes };
    return b;
  });
  return { blocks: out, toc };
}

let made;
// 글 수에 맞춰 2쪽부터 만들 쪽 번호
export const later = (count) => Array.from({ length: Math.max(0, Math.ceil(count / SITE.perPage) - 1) }, (_, i) => i + 2);
export async function allPosts() {
  return made ??= Object.entries(texts).map(([path, text]) => {
    const slug = path.split('/').pop().replace(/\.md$/, ''), [h, body] = splitHead(text), at = String(h.date ?? '');
    // 여기서 멈추면 지금 보이는 블로그는 그대로 있고, 어느 글이 문제인지 GitHub에 남습니다.
    if (!h.title || !/^\d{4}-\d{2}-\d{2}/.test(at)) throw new Error(`${slug}.md 파일의 맨 위에 title과 date(2026-01-04 모양)가 있어야 합니다.`);
    const id = String(h.category ?? ''), cat = cats.find((c) => c.id === id) ?? cats.find((c) => !id && c) ?? other(id), tags = [].concat(h.keywords ?? []).map(String), { blocks, toc } = ready(fromMd(body)), image = String(h.image ?? '');
    // 고른 사진, 고른 우주먼지, 글의 첫 사진 순서로 씁니다. 모두 없으면 아래에서 우주먼지를 골라 줍니다.
    const pick = image.startsWith('dust:') ? image.slice(5) : '', dust = photo(pick) ? pick : '', own = picture(image)?.src || (dust ? '' : blocks.find((b) => b.type === 'img' && b.src)?.src ?? '');
    return { slug, sum: sum(text), title: String(h.title), search: String(h.search ?? '').trim(), desc: String(h.description ?? ''), at, date: at.slice(0, 10).replaceAll('-', '.'), cat, tags, own, dust, blocks, toc, text: blocks.map((b) => bare(veil(words(b.type === 'secret' ? { title: b.title } : b)))).join(' ').replace(/\s+/g, ' ').trim() };
  }).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : a.slug < b.slug ? 1 : -1)).reduceRight((done, p) => {
    // 먼저 쓴 글부터 고르므로, 새 글이 늘어도 예전 글의 사진은 바뀌지 않습니다.
    const dust = p.own ? '' : p.dust || autoPhoto(p.cat.look, p.slug, done.map((x) => x.dust)), shot = dust ? 'dust' : p.blocks.some((b) => [b.src, b.before, b.after, ...(b.pics ?? [])].includes(p.own)) ? '' : 'own';
    return [{ ...p, dust, shot, cover: p.own || photo(dust) }, ...done];
  }, []);
}
export const brief = (p) => ({ slug: p.slug, title: p.title, desc: p.desc, date: p.date, cat: p.cat.id, tags: p.tags, cover: p.cover });
// 페이지 안에 넣는 자료에 </script> 같은 글자가 있어도 페이지가 깨지지 않게 합니다.
export const pack = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
