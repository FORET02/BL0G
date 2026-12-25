// 글 파일(Markdown)과 글쓰기 화면의 칸을 서로 바꿉니다.
// 칸마다 바꿨다가 되돌려 보고, 한 글자라도 달라지면 그 칸은 JSON으로 적어서 내용을 잃지 않습니다.
const FIELDS = {
  text: { v: '' }, h2: { v: '' }, h3: { v: '' }, list: { v: '' }, check: { rows: [] }, quote: { v: '', from: '' }, fold: { title: '', v: '' }, secret: { title: '', v: '' }, foot: { v: '', from: '' },
  code: { file: '', lang: '글자만', mark: '', v: '' }, diff: { file: '', lang: '글자만', mark: '', v: '' }, term: { file: '터미널', v: '' }, tabs: { rows: [] }, note: { kind: 'info', v: '' },
  img: { src: '', alt: '', cap: '', size: 'mid' }, imgs: { pics: [], cap: '' }, pair: { before: '', after: '', cap: '' }, link: { url: '', title: '', meta: '' }, video: { url: '', title: '' }, file: { url: '', title: '', meta: '' },
  table: { rows: [] }, time: { rows: [] }, steps: { start: 1, rows: [] }, tree: { v: '' }, flow: { v: '' }, math: { v: '' }
};
export const TYPES = Object.keys(FIELDS);
export const clean = (b) => { const f = FIELDS[b?.type]; if (!f) return { type: 'text', v: String(b?.v ?? '') }; return { type: b.type, ...Object.fromEntries(Object.entries(f).map(([k, d]) => { const v = b[k] ?? d; return [k, k === 'rows' ? [].concat(v).map((r) => [].concat(r).map(String)) : Array.isArray(d) ? [].concat(v).map(String) : typeof d === 'number' ? (Number.isFinite(Number(v)) ? Number(v) : d) : typeof v === 'object' ? d : String(v)]; })) }; };
// 꾸미는 기호를 뺀 글자만 남깁니다
export const bare = (t) => String(t ?? '').replace(/\[([^\]]+)\]\((?:\([^\s()]*\)|[^)])*\)/g, '$1').replace(/\*\*|==|`|\|\||\[\[|\]\]/g, '');
// 가린 말은 검색 결과와 소개에 나오지 않게 바꿉니다
export const veil = (t) => String(t ?? '').replace(/\|\|(?!\s)[^|]*[^|\s]\|\|/g, '…');
export const words = (b) => [b.v, b.title, b.from, b.cap, b.alt, ...(b.rows ?? []).flat()].filter((x) => x && x !== 'x').join('\n');
export const videoId = (url) => String(url ?? '').match(/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/)?.[1] ?? '';
export const host = (url) => url.replace(/^https?:\/\//, '').split(/[/?#]/)[0];

const LANG = { PowerShell: 'powershell', Bash: 'bash', Python: 'python', C: 'c', JavaScript: 'js', SQL: 'sql', YARA: 'yara', Sigma: 'yaml', '설정 파일': 'ini', 글자만: 'text' };
const NAMED = { ...Object.fromEntries(Object.entries(LANG).map(([k, v]) => [v, k])), ps1: 'PowerShell', sh: 'Bash', shell: 'Bash', py: 'Python', cpp: 'C', javascript: 'JavaScript', yml: 'Sigma', '': '글자만' };
const NOTE = { info: 'NOTE', tip: 'TIP', warn: 'WARNING', danger: 'CAUTION' }, KIND = { NOTE: 'info', INFO: 'info', IMPORTANT: 'info', TIP: 'tip', WARNING: 'warn', CAUTION: 'danger', DANGER: 'danger' };
const q = (s) => JSON.stringify(String(s)).replace(/`/g, '\\u0060');
const attrs = (o) => Object.entries(o).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => ` ${k}=${q(v)}`).join('');
const fence = (info, v) => { const f = '`'.repeat(Math.max(3, ...[...v.matchAll(/`+/g)].map((m) => m[0].length + 1))); return `${f}${info}\n${v}\n${f}`; };
const cell = (c) => c.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\n/g, '<br>');

function plain(b) {
  const r = b.rows ?? [];
  switch (b.type) {
    case 'text': return b.v.split('\n').join('  \n');
    case 'h2': return '## ' + b.v;
    case 'h3': return '### ' + b.v;
    case 'list': return b.v.split('\n').map((l) => '- ' + l).join('\n');
    case 'check': return r.map((x) => `- [${x[0] || ' '}] ${x[1]}`).join('\n');
    case 'steps': return r.map((x, i) => `${i + b.start}. ${x[1]}`).join('\n');
    case 'quote': return b.v.split('\n').map((l) => '> ' + l).join('\n') + (b.from ? '\n> — ' + b.from : '');
    case 'note': return `> [!${NOTE[b.kind]}]\n` + b.v.split('\n').map((l) => '> ' + l).join('\n');
    case 'table': return r.map((x, i) => '| ' + x.map(cell).join(' | ') + ' |' + (i ? '' : '\n|' + x.map(() => '---|').join(''))).join('\n');
    case 'code': return fence((LANG[b.lang] ?? b.lang) + attrs({ file: b.file, mark: b.mark }), b.v);
    case 'diff': return fence('diff' + attrs({ file: b.file, lang: b.lang === '글자만' ? '' : b.lang, mark: b.mark }), b.v);
    case 'term': return fence('console' + attrs({ file: b.file === '터미널' ? '' : b.file }), b.v);
    case 'img': return `![${b.alt}](${b.src}${b.cap ? ' ' + q(b.cap) : ''})${b.size === 'mid' ? '' : `{${b.size}}`}`;
    case 'link': return b.title === host(b.url) && b.meta === b.url ? b.url : fence('link' + attrs({ url: b.url, title: b.title, meta: b.meta }), '');
    case 'video': return b.title ? fence('video' + attrs({ url: b.url, title: b.title }), '') : b.url;
    case 'file': return fence('file' + attrs({ url: b.url, title: b.title, meta: b.meta }), '');
    case 'imgs': return fence('photos' + attrs({ cap: b.cap }), b.pics.join('\n'));
    case 'pair': return fence('compare' + attrs({ cap: b.cap }), b.before + '\n' + b.after);
    case 'time': return fence('time', r.map((x) => x[0] + ' | ' + x[1]).join('\n'));
    case 'tabs': return fence('tabs', r.map((x) => '=== ' + x[0] + '\n' + x[1]).join('\n'));
    case 'fold': case 'secret': return fence(b.type + attrs({ title: b.title }), b.v);
    case 'foot': return fence('foot' + attrs({ from: b.from }), b.v);
    default: return fence(b.type, b.v);
  }
}
export function toMd(block) {
  const b = clean(block), same = JSON.stringify(b); let text = '';
  try { text = plain(b); const back = fromMd(text); if (back.length === 1 && JSON.stringify(clean(back[0])) === same) return text; } catch { /* JSON으로 적습니다 */ }
  return fence('dust', JSON.stringify(b, null, 1));
}

const START = /^(?:(`{3,}|~{3,})|#{1,6}\s|\||>|\s*[-*•] |\s*\d{1,3}[.)] |!\[[^\]]*\]\()/;
const row = (l) => { const out = ['']; const t = l.trim().replace(/^\|/, ''); for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '\\' && /[\\|]/.test(t[i + 1] ?? '')) out[out.length - 1] += t[++i]; else if (c === '|') out.push(''); else out[out.length - 1] += c; } if (!out.at(-1).trim() && out.length > 1) out.pop(); return out.map((c) => c.replace(/^ | $/g, '').replace(/<br\s*\/?>/g, '\n')); };
function boxed(info, v) {
  const [, name, rest] = info.trim().match(/^(\S*)\s*(.*)$/), a = {};
  for (const [, k, x] of rest.matchAll(/(\w+)=("(?:[^"\\]|\\.)*"|\S+)/g)) { try { a[k] = x[0] === '"' ? JSON.parse(x) : x; } catch { a[k] = x; } }
  const L = v.split('\n'), key = name.toLowerCase();
  switch (key) {
    case 'dust': {
      // 모양이 맞지 않는 칸은 코드 칸으로 보여 주고 내용은 그대로 둡니다
      const b = JSON.parse(v), f = FIELDS[b?.type], odd = (x, d) => typeof x !== typeof d || Array.isArray(x) !== Array.isArray(d);
      if (!f || Object.entries(f).some(([k, d]) => odd(b[k] ?? d, d)) || (b.pics ?? []).some((x) => typeof x !== 'string') || (f.rows && (!b.rows?.length || b.rows.some((r) => !Array.isArray(r) || r.length < (b.type === 'table' ? 1 : 2))))) throw new Error('모르는 형식입니다.'); return clean(b); }
    case 'console': case 'terminal': return { type: 'term', file: a.file ?? '터미널', v };
    case 'diff': return { type: 'diff', file: a.file ?? '', lang: a.lang ?? '글자만', mark: a.mark ?? '', v };
    case 'link': case 'video': case 'file': return { type: key, url: '', title: '', ...a };
    case 'photos': return { type: 'imgs', cap: a.cap ?? '', pics: L.filter(Boolean) };
    case 'compare': return { type: 'pair', cap: a.cap ?? '', before: L[0] ?? '', after: L[1] ?? '' };
    case 'time': return { type: 'time', rows: L.map((l) => { const i = l.indexOf(' | '); return i < 0 ? ['', l] : [l.slice(0, i), l.slice(i + 3)]; }) };
    case 'tabs': { const rows = []; for (const l of L) if (l.startsWith('=== ')) rows.push([l.slice(4)]); else if (rows.length) rows.at(-1)[1] = rows.at(-1)[1] === undefined ? l : rows.at(-1)[1] + '\n' + l; return { type: 'tabs', rows: rows.map((r) => [r[0], r[1] ?? '']) }; }
    case 'fold': case 'secret': case 'foot': case 'tree': case 'flow': case 'math': return { type: key, v, ...a };
    default: return { type: 'code', lang: NAMED[key] ?? name, file: a.file ?? a.title ?? '', mark: a.mark ?? '', v };
  }
}
export function fromMd(text) {
  const L = String(text).replace(/\r/g, '').split('\n'), out = [], take = (i, ok) => { let j = i; while (j < L.length && ok(L[j], j)) j++; return j; };
  for (let i = 0; i < L.length;) {
    const l = L[i]; let j, m;
    if (!l.trim() || /^\s*<br\s*\/?>\s*$/.test(l)) { i++; continue; }
    if ((m = l.match(/^(`{3,}|~{3,})(.*)$/))) { const end = new RegExp('^' + m[1][0] + '{' + m[1].length + ',}\\s*$'); j = take(i + 1, (x) => !end.test(x)); const v = L.slice(i + 1, j).join('\n'); let b; try { b = boxed(m[2], v); } catch { b = { type: 'code', lang: '글자만', file: '', mark: '', v }; } out.push(b); i = j + 1; continue; }
    if ((m = l.match(/^(#{1,6})\s(.*)$/))) { out.push({ type: m[1].length > 2 ? 'h3' : 'h2', v: m[2] }); i++; continue; }
    if (/^\|/.test(l)) { j = take(i, (x) => /^\|/.test(x)); const rows = L.slice(i, j).filter((x, n) => n !== 1 || !/^[\s|:-]+$/.test(x)).map(row), w = Math.max(...rows.map((x) => x.length)); out.push({ type: 'table', rows: rows.map((x) => [...x, ...Array(w - x.length).fill('')]) }); i = j; continue; }
    if (/^>/.test(l)) {
      j = take(i, (x) => /^>/.test(x)); const v = L.slice(i, j).map((x) => x.replace(/^> ?/, '')); i = j;
      if ((m = v[0].match(/^\[!(\w+)\]-?\s*(.*)$/)) && KIND[m[1].toUpperCase()]) { out.push({ type: 'note', kind: KIND[m[1].toUpperCase()], v: [...(m[2] ? [m[2]] : []), ...v.slice(1)].join('\n') }); continue; }
      const from = v.length > 1 && v.at(-1).startsWith('— ') ? v.pop().slice(2) : ''; out.push({ type: 'quote', v: v.join('\n'), from }); continue;
    }
    if ((m = l.match(/^!\[([^\]]*)\]\((\S+?)(?: ("(?:[^"\\]|\\.)*"))?\)(?:\{(small|full)\})?\s*$/))) { let cap = ''; try { cap = m[3] ? JSON.parse(m[3]) : ''; } catch { cap = m[3].slice(1, -1); } out.push({ type: 'img', alt: m[1], src: m[2], cap, size: m[4] ?? 'mid' }); i++; continue; }
    if (/^\s*[-*] \[[ xX]\] /.test(l)) { j = take(i, (x) => /^\s*[-*] \[[ xX]\] /.test(x)); out.push({ type: 'check', rows: L.slice(i, j).map((x) => [/\[x\]/i.test(x.slice(0, x.indexOf(']') + 1)) ? 'x' : '', x.replace(/^\s*[-*] \[.\] /, '')]) }); i = j; continue; }
    if (/^\s*[-*•] /.test(l)) { j = take(i, (x) => /^\s*[-*•] /.test(x)); out.push({ type: 'list', v: L.slice(i, j).map((x) => x.replace(/^\s*[-*•] /, '')).join('\n') }); i = j; continue; }
    if ((m = l.match(/^\s*(\d{1,3})[.)] /))) { j = take(i, (x) => /^\s*\d{1,3}[.)] /.test(x)); out.push({ type: 'steps', start: Number(m[1]), rows: L.slice(i, j).map((x) => ['', x.replace(/^\s*\d{1,3}[.)] /, '')]) }); i = j; continue; }
    if (/^https?:\/\/\S+$/.test(l)) { out.push(videoId(l) ? { type: 'video', url: l, title: '' } : { type: 'link', url: l, title: host(l), meta: l }); i++; continue; }
    j = take(i, (x, n) => x.trim() && (n === i || !START.test(x))); out.push({ type: 'text', v: L.slice(i, j).map((x) => x.replace(/ {2}$/, '').replace(/\s*<br\s*\/?>\s*$/, '')).join('\n') }); i = j;
  }
  return out.map((b) => (b.type === 'steps' ? { type: 'steps', start: b.start, rows: b.rows } : b)).map(clean);
}

// 글 파일의 맨 위에 적는 정보
export const head = (o) => ['---', ...Object.entries(o).filter(([, v]) => v !== '' && v !== undefined).map(([k, v]) => `${k}: ${JSON.stringify(v).replace(/[\u2028\u2029]/g, ' ')}`), '---', ''].join('\n');
export function splitHead(text) {
  const m = String(text).replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/); if (!m) return [{}, String(text)];
  const o = {}; for (const l of m[1].split('\n')) { const x = l.match(/^(\w+):\s*(.*)$/); if (!x) continue; try { o[x[1]] = JSON.parse(x[2]); } catch { o[x[1]] = x[2].replace(/^'(.*)'$/, '$1'); } }
  return [o, m[2]];
}
