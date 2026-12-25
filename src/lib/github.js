// GitHub에 글을 저장하고, 블로그에 나타날 때까지 확인합니다.
import { SITE } from '../site.mjs';

export const REAL = SITE.api === 'https://api.github.com', POSTS = 'src/content/posts', CATS = 'src/data/categories.json';
let key = REAL ? '' : SITE.practice; // 키는 이 변수에만 둡니다. 글, 주소, 쓰던 글 저장에는 넣지 않습니다.

export class Problem extends Error { constructor(kind, status = 0, detail = '') { super(kind); this.kind = kind; this.status = status; this.detail = detail; } }
const SAY = {
  key: '키가 맞지 않거나 사용 기간이 끝났습니다. GitHub에서 새 키를 만들어 넣어 주세요.',
  right: '이 키로는 글을 올릴 수 없습니다. 블로그 저장소를 골랐는지, Contents가 Read and write인지 확인해 주세요.',
  repo: '블로그 저장소를 찾지 못했습니다. 키를 만들 때 고른 저장소를 확인해 주세요.',
  limit: 'GitHub가 잠시 요청을 막았습니다. 조금 뒤에 다시 눌러 주세요.',
  net: '인터넷 연결이 끊겼거나 GitHub에 닿지 않습니다. 연결을 확인하고 다시 눌러 주세요.',
  same: '같은 주소의 글이 이미 있습니다. 글 주소를 바꿔 주세요.',
  changed: '이 글이 다른 곳에서 바뀌었습니다. 지금 쓴 내용은 "쓰다가 둔 글"로 따로 남겨 두었습니다. "내 글"에서 올린 글을 다시 열어 고쳐 주세요.',
  gone: '이 글이 저장소에 없습니다. 다른 창에서 지웠거나 보는 사람을 바꾼 글일 수 있습니다.',
  busy: '다른 곳에서 동시에 글을 올리고 있습니다. 조금 뒤에 다시 눌러 주세요.',
  secret: 'GitHub가 글에서 접속 키로 보이는 것을 찾아 저장을 막았습니다. 지운 뒤에 다시 올려 주세요.',
  hidden: `지금 키로는 ${SITE.hidden} 저장소를 열 수 없습니다. 저장소가 없으면 GitHub에 비공개(Private)로 만들고, 이미 있으면 이 저장소도 함께 고른 키로 바꿔 주세요.`,
  opened: `${SITE.hidden} 저장소가 공개로 되어 있어서 저장하지 않았습니다. 거기에 둔 나만 보는 글을 지금 다른 사람도 볼 수 있으니, GitHub에서 바로 비공개(Private)로 바꾼 뒤에 다시 눌러 주세요.`,
  build: 'GitHub에는 저장됐지만 블로그를 다시 만들지 못했습니다. 지금 보이는 블로그는 그대로입니다.',
  slow: 'GitHub에는 저장됐습니다. 블로그에 나타나는 데 오래 걸리고 있으니 조금 뒤에 홈을 새로 고쳐 주세요.',
  other: 'GitHub가 요청을 처리하지 못했습니다.'
};
export const say = (e) => (SAY[e?.kind] ?? '예상하지 못한 문제가 생겼습니다. 다시 눌러 주세요.') + (['other', 'busy'].includes(e?.kind) && e.detail ? ` GitHub의 답: ${e.detail.slice(0, 160)}` : '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// alone이면 나만 보는 저장소에, 아니면 블로그 저장소에 묻습니다.
async function github(path, { method = 'GET', body, raw, alone } = {}) {
  let res;
  try {
    res = await fetch(`${SITE.api}/repos/${SITE.owner}/${alone ? SITE.hidden : SITE.repo}${path}`, {
      method, cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2026-03-10', Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (res.ok) return raw ? await res.blob() : await res.json();
  } catch { throw new Problem('net'); }
  const s = res.status, msg = String((await res.json().catch(() => ({}))).message ?? '');
  if (s === 401) throw new Problem('key', s, msg);
  if (s === 429 || (s === 403 && (/rate limit/i.test(msg) || res.headers.get('x-ratelimit-remaining') === '0' || res.headers.has('retry-after')))) throw new Problem('limit', s, msg);
  if (s === 403) throw new Problem('right', s, msg);
  if (s === 404) throw new Problem(alone ? 'hidden' : 'repo', s, msg);
  if (s === 409 && /secret/i.test(msg)) throw new Problem('secret', s, msg);
  throw new Problem('other', s, msg);
}

// 저장소가 보이는지, 글을 쓸 수 있는 키인지 확인합니다. 블로그에는 아무것도 남지 않습니다.
export async function connect(typed) {
  const before = key; key = typed;
  try { await github(''); await github('/git/blobs', { method: 'POST', body: { content: '연결 확인', encoding: 'utf-8' } }); } catch (e) { key = before; throw e; }
}

const at = (path, ref) => `/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${ref}`;
const text64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

// 1MB가 넘는 파일은 GitHub가 내용을 비워서 주므로 한 번 더 물어봅니다.
const words = async (f, alone = false) => text64(f.content || (await github('/git/blobs/' + f.sha, { alone })).content);

// ----- 나만 보는 글 -----
let shut = 'main'; const LIST = 'list.json', home = (alone) => (alone ? 'posts' : POSTS), on = (alone) => (alone ? shut : SITE.branch);
// 정말 비공개 저장소인지 저장하기 전마다 확인합니다. 공개로 바뀌어 있으면 아무것도 보내지 않습니다.
async function closed() { const r = await github('', { alone: true }); if (r.private !== true) throw new Problem('opened'); shut = r.default_branch || 'main'; }
// 방금 만들어 비어 있는 저장소에는 첫 파일을 하나 넣어야 글을 저장할 수 있습니다.
async function fill() {
  await closed();
  try { await github(`/git/ref/heads/${shut}`, { alone: true }); } catch (e) { if (e.status !== 409 && e.status !== 404) throw e; await github('/contents/README.md', { method: 'PUT', alone: true, body: { message: signed('저장소 준비'), content: await base64(new Blob([`# ${SITE.name}에서 나만 보는 글\n\n이 저장소는 비공개로 두세요.\n`])), author: SITE.author, committer: SITE.author } }); }
}
export async function readAlone() { await closed(); const f = await github(at(LIST, shut), { alone: true }).catch((e) => { if (e.status === 404 || e.status === 409) return null; throw e; }); return listed(f, true); }

export async function readPost(slug, alone = false) {
  try { const f = await github(at(`${home(alone)}/${slug}.md`, on(alone)), { alone }); return { sha: f.sha, text: await words(f, alone) }; } catch (e) { if (e.status !== 404) throw e; if (alone) await github('', { alone }); throw new Problem('gone', 404); }
}
export const readPicture = (path, alone = false) => github(at(`${home(alone)}/${path}`, on(alone)), { raw: true, alone });
export const readCategories = async () => { try { return await listed(await github(at(CATS, SITE.branch))); } catch (e) { if (e.kind === 'key' || e.kind === 'net') throw e; return null; } };

const base64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.onerror = no; r.readAsDataURL(blob); });
const mine = new Set(); // 이 창에서 읽었거나 저장하려던 글입니다. 답을 못 받고 다시 눌러도 새 글이 아니라 이 글을 고칩니다.
export const known = (sha) => mine.add(sha);
const tried = new Map(); // 새 글은 같은 글을 다시 누른 것인지도 봅니다. 주소가 같은 다른 새 글이 먼저 올린 글을 덮지 않게 합니다.

// 지금 저장소의 끝에 이어 붙입니다. 그 사이에 다른 저장이 끼어들면 새로 읽고 다시 합니다.
const signed = (message) => `${message}\n\nSigned-off-by: ${SITE.author.name} <${SITE.author.email}>`;
async function push(alone, make) {
  const ask = (path, o) => github(path, { ...o, alone }), branch = on(alone); let why = '';
  for (let turn = 0; turn < 3; turn++) {
    const head = (await ask(`/git/ref/heads/${branch}`)).object.sha, look = (path) => ask(at(path, head)).then((r) => r, (e) => { if (e.status === 404) return null; throw e; });
    const { tree, message, ready } = await make(look); if (!tree) return { sha: head };
    const base = (await ask(`/git/commits/${head}`)).tree.sha, next = await ask('/git/trees', { method: 'POST', body: { base_tree: base, tree } });
    const { sha } = await ask('/git/commits', { method: 'POST', body: { message: signed(message), tree: next.sha, parents: [head], author: SITE.author, committer: SITE.author } }); ready?.();
    try { await ask(`/git/refs/heads/${branch}`, { method: 'PATCH', body: { sha, force: false } }); return { sha }; }
    catch (e) {
      // 저장은 됐는데 답만 못 받았을 수 있으므로 한 번 더 확인합니다.
      if (e.kind === 'net') { for (let i = 0; i < 3; i++) { await wait(1200); const now = await ask(`/git/ref/heads/${branch}`).then((r) => r.object.sha, () => ''); if (now === sha) return { sha }; if (now) break; } throw e; }
      if (e.status !== 422 && e.status !== 409) throw e;
      why = e.detail; await wait(400 * (turn + 1));
    }
  }
  throw new Problem('busy', 0, why);
}
const rows = (list) => '[\n' + list.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n', listed = async (f, alone) => (f ? JSON.parse(await words(f, alone)) : []);
const blob = async (path, content, alone) => ({ path, mode: '100644', type: 'blob', sha: (await github('/git/blobs', { method: 'POST', alone, body: { content, encoding: 'utf-8' } })).sha });
// 이미 있는 카테고리의 이름, 색, 그림을 바꿉니다. gone이면 카테고리를 지웁니다.
export const saveCategory = (cat, gone = false) => push(false, async (look) => {
  const old = await listed(await look(CATS)), list = gone ? old.filter((c) => c.id !== cat.id) : old.some((c) => c.id === cat.id) ? old.map((c) => (c.id === cat.id ? cat : c)) : [...old, cat];
  return !list.length || rows(list) === rows(old) ? {} : { tree: [await blob(CATS, rows(list))], message: `카테고리 ${gone ? '지우기' : '고치기'}: ${cat.id}` };
});

// 글, 사진, 새 카테고리를 한 번에 저장합니다. 중간에 실패하면 블로그는 바뀌지 않습니다.
// 나만 보는 글(alone)은 비공개 저장소에 두고, 제목과 날짜는 그 저장소의 list.json에 함께 적습니다(item).
export async function save({ slug, text = null, files = [], drop = [], cat = null, isNew = false, id = '', alone = false, item = null }) {
  if (alone) await fill();
  const ask = (path, o) => github(path, { ...o, alone }), POSTS = home(alone), post = `${POSTS}/${slug}.md`, tree = []; let own = '';
  const put = async (path, content, encoding) => { const { sha } = await ask('/git/blobs', { method: 'POST', body: { content, encoding } }); tree.push({ path, mode: '100644', type: 'blob', sha }); return sha; };
  for (const f of files) await put(`${POSTS}/${f.path}`, await base64(f.blob), 'base64');
  if (text !== null) own = await put(post, text, 'utf-8');
  const { sha } = await push(alone, async (look) => {
    const there = await look(post), all = [...tree];
    if (there && (isNew ? tried.get(there.sha) !== id : !mine.has(there.sha))) throw new Problem(isNew ? 'same' : 'changed');
    // 다른 창에서 지웠거나 나만 보기로 바꾼 글을 예전 창이 다시 공개하지 않게 합니다.
    if (!there && !isNew && text !== null) throw new Problem('gone', 404);
    if (text === null) { if (!there) return {}; all.push({ path: post, mode: '100644', type: 'blob', sha: null }); }
    for (const d of drop) if (await look(`${POSTS}/${d}`)) all.push({ path: `${POSTS}/${d}`, mode: '100644', type: 'blob', sha: null });
    if (cat) { const list = await listed(await look(CATS)); if (!list.some((c) => c.id === cat.id)) all.push(await blob(CATS, rows([...list, cat]))); }
    if (alone) { const list = (await listed(await look(LIST), true)).filter((p) => p.slug !== slug); if (item) list.unshift({ slug, ...item }); all.push(await blob(LIST, rows(list), true)); }
    // 제목에 [skip ci] 같은 말이 있으면 GitHub가 블로그를 다시 만들지 않으므로, 저장 기록에는 글 주소를 적습니다.
    return { tree: all, message: `${text === null ? '글 지우기' : there ? '글 고치기' : '글 올리기'}: ${slug}`, ready: () => { if (own) { mine.add(own); tried.set(own, id); } } };
  });
  return { sha, own };
}

export const listPosts = (base) => fetch(`${base}posts.json?t=${Date.now()}`, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('목록을 읽지 못했습니다.'); return r.json(); });

// 블로그에 실제로 나타날 때까지(지울 때는 사라질 때까지) 확인합니다.
export async function watch({ sha, slug, want, base, built }) {
  const until = Date.now() + 15 * 60_000, runs = (q) => github(`/actions/workflows/${SITE.workflow}/runs?${q}&per_page=1`).then((r) => r.workflow_runs?.[0], () => null); let told = false, blind = 0;
  while (Date.now() < until) {
    if (!told) {
      let run = await runs(`head_sha=${sha}`);
      // 그 사이에 다른 저장이 있으면 GitHub가 앞의 것을 취소하고 새것만 만듭니다. 그때는 가장 새것이 끝나기를 기다립니다.
      if (run?.conclusion === 'cancelled') run = await runs(`branch=${SITE.branch}`);
      if (!run) blind++;
      if (run?.status === 'completed') { if (run.conclusion !== 'success') throw new Problem('build'); told = true; built(); }
    }
    const list = await listPosts(base).catch(() => null), now = list?.find((p) => p.slug === slug)?.sum ?? '';
    // 지울 때는 이미 안 보이더라도, 블로그를 다시 다 만들 때까지 기다립니다. 기록을 볼 수 없는 키라면 1분쯤만 기다립니다.
    if (list && now === want && (want || told || blind > 20)) { for (const p of ['', 'posts.json', 'search.json', ...(want ? [`posts/${encodeURIComponent(slug)}/`] : [])]) await fetch(base + p, { cache: 'reload' }).catch(() => {}); return list; }
    await wait(document.hidden ? 15_000 : 3_000);
  }
  throw new Problem('slow');
}
