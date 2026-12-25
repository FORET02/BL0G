// 글에 넣는 형식 28가지. 올린 글과 글쓰기 화면이 똑같이 이 부품으로 그립니다.
import { Component, Fragment } from 'preact';
import { dust } from '../lib/looks.js';
import { videoId } from '../lib/format.js';
import { Inline, copyText } from './parts.jsx';

const NOTES = {
  info: { label: '참고', ground: '#8fc3ea', img: dust('blue') },
  tip: { label: '팁', ground: '#a3d3ae', img: dust('green') },
  warn: { label: '주의', ground: '#eedb58', img: dust('yellow') },
  danger: { label: '위험', ground: '#f6b9b1', img: dust('pink') }
};
const FOLDER = 'M2 4.5A1.5 1.5 0 0 1 3.5 3h4l2 2.5h7A1.5 1.5 0 0 1 18 7v8.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 2 15.500z';
const PAPER = 'M4 3.500A1.500 1.500 0 0 1 5.500 2H12l4 4v10.500a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 4 16.500z';
const LINK = 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1';
const DOWN = 'M12 4v11M6 10l6 6 6-6M5 20h14';
const lineSet = (text) => new Set(String(text ?? '').split(',').flatMap((p) => { const [a, z] = p.split('-').map((n) => parseInt(n, 10)); if (!a) return []; const out = []; for (let i = a; i <= Math.min(z || a, a + 400); i++) out.push(i); return out; }));
const colour = (line) => {
  const out = []; let at = 0; const re = /(^\s*#.*$|\s#\s.*$|\/\/.*$)|('[^']*'|"[^"]*")|(\$[A-Za-z_]\w*|\b(?:def|return|import|from|if|else|for|while|const|let|function|class|SELECT|FROM|WHERE|AND|OR|UNION|Get-WinEvent|Select-Object|Get-Date)\b)/g;
  for (let m; (m = re.exec(line));) { if (m.index > at) out.push({ t: line.slice(at, m.index), look: '' }); out.push({ t: m[0], look: m[1] ? 'color: var(--note)' : m[2] ? 'color: var(--str)' : 'color: var(--key); font-weight: 700' }); at = m.index + m[0].length; if (!m[0].length) re.lastIndex++; }
  if (at < line.length || !out.length) out.push({ t: line.slice(at) || ' ', look: '' });
  return out;
};
// 칼리, PowerShell, 명령 프롬프트의 앞부분은 모두 '$ '로 바꿔서 보여 주고 복사합니다
export const KALI = /^\s*[┌╭]─+[(\[]/, PROMPT = /^(?:[└╰]─+[$#] |\$ |PS [A-Za-z]:[^>\n]*> ?|[A-Za-z]:\\(?:[^>\n]*[^-=\s>])?> ?|[\w.-]+@[\w.-]+:[^$#\n]*[$#] )/;
const typed = (v) => v.split('\n').filter((l) => !KALI.test(l)).map((l) => l.replace(PROMPT, '$ ')).join('\n');

export class Blocks extends Component {
  state = { open: {} };
  inline(text, id, mark) {
    const out = []; let at = 0; const v = String(text ?? '');
    const re = /\*\*(?!\s)([^*]*[^*\s])\*\*|==(?!\s)([^=]*[^=\s])==|`([^`]+)`|\[\[([^\]]+)\]\]|\|\|(?!\s)([^|]*[^|\s])\|\||\[([^\]]+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/g;
    const plain = (t, cls, look) => out.push({ plain: true, t, cls, look });
    for (let m; (m = re.exec(v));) {
      if (m.index > at) plain(v.slice(at, m.index), '', '');
      if (m[1]) plain(m[1], '', 'font-weight: 800');
      else if (m[2]) plain(m[2], '', 'padding: 1px 4px; border-radius: 6px; color: #1d1d1f; background: ' + mark);
      else if (m[3]) plain(m[3], 'mono in', '');
      else if (m[4]) plain(m[4], 'mono', 'display: inline-block; padding: 0 10px; border-radius: 9px; background: var(--ink); color: var(--bg); font-size: 16px; font-weight: 700; line-height: 1.75');
      else if (m[5]) { const k = id + '-s' + out.length, on = this.state.open[k]; out.push({ secret: true, open: on, t: m[5], show: () => this.flip(k), look: 'padding: 1px 8px; border: 0; border-radius: 8px; font: inherit; line-height: 1.5; background: ' + (on ? mark : 'var(--ink)') + '; color: ' + (on ? '#1d1d1f' : 'transparent') }); }
      else out.push({ href: m[7], t: m[6] });
      at = m.index + m[0].length;
    }
    if (at < v.length || !out.length) plain(v.slice(at), '', '');
    return out;
  }
  flip(k, v) { this.setState((s) => ({ open: { ...s.open, [k]: v === undefined ? !s.open[k] : v } })); }
  async copied(k, text) { const some = String(text ?? '').trim(), ok = some && (await copyText(text)), say = (v) => this.setState((s) => ({ open: { ...s.open, [k]: v } })); say(!some ? '복사할 것이 없습니다' : ok ? '복사했습니다' : '복사가 막혀 있습니다'); clearTimeout(this['t' + k]); this['t' + k] = setTimeout(() => say(undefined), 1800); }
  view(b, i, ctx) {
    const { tone, mark } = ctx, id = 'b' + i, st = this.state.open, on = !!st[id];
    const o = { ...b, name: b.name ?? '', flip: () => this.flip(id), open: on ? 'true' : 'false', opened: on };
    const lines = (b.type === 'term' ? typed(String(b.v ?? '')) : String(b.v ?? '')).split('\n'), parts = (t, k = '', m = mark) => this.inline(t, id + k, m);
    switch (b.type) {
      case 'text': return { ...o, isText: true, parts: parts(b.v) };
      case 'h2': return { ...o, isH2: true, parts: parts(b.v) };
      case 'h3': return { ...o, isH3: true, parts: parts(b.v) };
      case 'list': return { ...o, isList: true, lines: lines.filter((l) => l.trim()).map((l, n) => ({ parts: parts(l, '-' + n) })) };
      case 'quote': return { ...o, isQuote: true, parts: parts(b.v) };
      case 'check': return { ...o, isCheck: true, rows: b.rows.map((r, n) => { const k = id + '-' + n, yes = st[k] ?? r[0] === 'x'; return { parts: parts(r[1], '-c' + n).map((s) => (s.plain ? s : { t: s.secret ? '||' + s.t + '||' : s.t, cls: '', look: '' })), checked: yes ? 'true' : 'false', box: yes ? tone : 'transparent', tick: yes ? 1 : 0, flip: () => this.flip(k, !yes) }; }) };
      case 'note': return { ...o, isNote: true, parts: parts(b.v, '', '#ffffff'), ...(NOTES[b.kind] ?? NOTES.info) };
      case 'code': case 'diff': case 'term': {
        const term = b.type === 'term', diff = b.type === 'diff', marks = lineSet(b.mark), wrap = !!st[id + 'w'], cut = lines.every((l) => !l || /^[-+ ] /.test(l)) ? 2 : 1, bare = (l) => (/^[-+ ]/.test(l) ? l.slice(cut) : l);
        // 윈도우 경로 끝의 \는 다음 줄로 이어진다는 표시가 아닙니다
        const raw = String(b.v ?? '').split('\n').filter((l) => !KALI.test(l)), more = (l) => /[`|]\s*$/.test(l) || (/\\\s*$/.test(l) && !/^(?:PS )?[A-Za-z]:\\/.test(raw[at] ?? '') && !/(?:^|\s)[A-Za-z]:\S*$/.test(l));
        const cmds = {}; let at = -1; if (term) lines.forEach((l, n) => { if (l.startsWith('$ ')) cmds[(at = n)] = l.slice(2); else if (at >= 0 && more(lines[n - 1])) cmds[at] += '\n' + l; else at = -1; });
        const many = term && lines.filter((l) => l.startsWith('$ ')).length > 1;
        const code = lines.map((raw, n) => {
          const s = raw[0], add = diff && s === '+', del = diff && s === '-', cmd = term && raw.startsWith('$ ');
          const body = diff ? bare(raw) : cmd ? raw.slice(2) : raw;
          const one = many && cmd, k = id + 'l' + n;
          return { plain: !one, cmd: one ? body : '', copyName: body + ' 복사', copy: () => this.copied(k, cmds[n]), said: st[k] ?? '', copyIcon: st[k] ? 'M4 12.500l5.500 5.500L20 6.500' : 'M8 8h12v12H8zM4 16V4h12', sign: diff ? (add ? '+' : del ? '−' : '') : term ? (cmd ? '$' : '') : n + 1, signInk: cmd ? '#a3d3ae' : add || del ? 'inherit' : 'var(--note)', bg: add ? 'var(--add)' : del ? 'var(--del)' : marks.has(n + 1) ? 'var(--hit)' : 'transparent', parts: term ? [{ t: body || ' ', look: cmd ? 'font-weight: 700' : 'color: #c3c3cc' }] : colour(body) };
        });
        const copy = () => {
          const text = term ? Object.values(cmds).filter((c) => c.trim()).join('\n') || lines.join('\n').replace(/^\$ $/gm, '') : diff ? lines.filter((l) => l[0] !== '-').map(bare).join('\n') : b.v;
          this.copied(id + 'c', text);
        };
        return { ...o, isCode: true, code, copy, copyLabel: st[id + 'c'] ?? '복사', wrapIt: () => this.flip(id + 'w', !wrap), wrapped: wrap ? 'true' : 'false', wrapLabel: wrap ? '한 줄로 보기' : '줄 바꿔 보기', space: wrap ? 'pre-wrap' : 'pre', fit: wrap ? '0' : 'max-content', shade: term ? 'night' : '', ground: term ? 'var(--term)' : 'var(--code)', ink: term ? '#ffffff' : 'inherit', btn: term ? '#ffffff' : 'var(--ink)', btnInk: term ? '#1d1d1f' : 'var(--bg)' };
      }
      case 'tabs': { const at = Math.min(st[id + 't'] || 0, b.rows.length - 1); return { ...o, isTabs: true, name: '탭', copy: () => this.copied(id + 'c', String(b.rows[at]?.[1] ?? '').split('\n').filter((l) => !KALI.test(l)).map((l) => l.replace(PROMPT, '')).join('\n')), copyLabel: st[id + 'c'] ?? '복사', tabName: b.rows[at]?.[0], tabBody: b.rows[at]?.[1], tabs: b.rows.map((r, n) => ({ name: r[0] || '이름', on: n === at ? 'true' : 'false', bg: n === at ? 'var(--ink)' : 'var(--chip)', ink: n === at ? 'var(--bg)' : 'var(--ink)', pick: () => this.flip(id + 't', n) })) }; }
      case 'table': return { ...o, isTable: true, tableMin: Math.max(0, (b.rows[0]?.length ?? 0) * 150) + 'px', head: (b.rows[0] ?? []).map((t, n) => ({ parts: parts(t, '-h' + n, '#ffffff') })), body: b.rows.slice(1).map((r, m) => r.map((t, n) => ({ parts: parts(t, '-' + m + '-' + n), w: n ? 500 : 800 }))) };
      case 'fold': return { ...o, isFold: true, parts: parts(b.v), turn: on ? '180deg' : '0deg' };
      case 'secret': return { ...o, isSecret: true, face: on ? b.v : b.title, cls: on ? 'mono ans' : 'ans', ground: on ? mark : 'var(--ink)', ink: on ? '#1d1d1f' : 'var(--bg)' };
      case 'time': return { ...o, isTime: true, rows: b.rows.map((r, n) => ({ a: r[0], parts: parts(r[1], '-' + n) })) };
      case 'steps': return { ...o, isSteps: true, rows: b.rows.map((r, n) => ({ n: n + (b.start ?? 1), parts: parts(r[1], '-' + n) })) };
      case 'img': return { ...o, isImg: true, flip: (e) => { const f = e.currentTarget.closest('figure'); if (!on && f.offsetWidth >= f.parentElement.clientWidth) open(b.src, '_blank', 'noopener'); else this.flip(id); }, src: b.src, nosrc: b.src ? '' : b.lost ?? '사진을 골라 주세요.', width: on ? '100%' : Math.min({ small: 420, mid: 640 }[b.size] ?? 9999, Math.max(200, (b.w ?? 9999) * 1.25)) + 'px', zoomLabel: on ? '사진 작게 보기' : '사진 크게 보기', zoomIcon: on ? 'M9 4v5H4M15 20v-5h5M4 4l5 5M20 20l-5-5' : 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7' };
      case 'imgs': return { ...o, isImgs: true, pics: (b.pics.length ? b.pics : ['']).map((p, n) => ({ src: p, no: p ? '' : '사진을 골라 주세요.', alt: (b.cap ? b.cap + ' ' : '') + '사진 ' + (n + 1) })) };
      case 'pair': { const at = st[id + 'p'] ?? 50; return { ...o, isPair: true, beforeAlt: b.before ? (b.cap ? b.cap + ' ' : '') + '바뀌기 전' : '', afterAlt: b.after ? (b.cap ? b.cap + ' ' : '') + '바뀐 뒤' : '', before: b.before || undefined, after: b.after || undefined, at, left: at + '%', cut: 100 - at + '%', slide: (e) => this.flip(id + 'p', Number(e.target.value)) }; }
      case 'link': return { ...o, isLink: true, icon: LINK, title: b.title || '링크 주소를 적어 주세요.', href: /^https?:\/\//.test(b.url) ? b.url : undefined, target: '_blank' };
      case 'file': return { ...o, isLink: true, icon: DOWN, title: b.title || '파일을 골라 주세요.', href: b.href, download: b.title || true };
      case 'video': { const v = videoId(b.url), face = b.title || (v ? '눌러서 영상 보기' : '유튜브 주소를 적어 주세요.'); return { ...o, isVideo: true, face, playLabel: face + ' 재생', waiting: !(on && v), playing: on && v ? 'https://www.youtube-nocookie.com/embed/' + v + '?autoplay=1' : '' }; }
      case 'tree': return { ...o, isTree: true, nodes: lines.filter((l) => l.trim()).map((l) => { const dir = l.trim().endsWith('/'); return { t: l.trim(), pad: Math.floor((l.length - l.trimStart().length) / 2) * 28 + 'px', w: dir ? 700 : 500, fill: dir ? tone : 'var(--note)', icon: dir ? FOLDER : PAPER }; }) };
      case 'flow': return { ...o, isFlow: true, flows: lines.filter((l) => l.trim()).map((l) => { const n = l.split('>').map((t) => t.trim()).filter(Boolean); return n.map((t, k) => ({ t, arrow: k > 0, bg: k === n.length - 1 ? tone : 'var(--chip)', ink: k === n.length - 1 ? '#1d1d1f' : 'var(--ink)' })); }) };
      case 'math': { const parts = []; String(b.v ?? '').replace(/([\^_])(\{[^}]*\}|\w)|([^^_]+|[\^_])/g, (_, s, x, t) => { parts.push(s ? { t: x.replace(/[{}]/g, ''), look: 'font-size: .66em; vertical-align: ' + (s === '^' ? 'super' : 'sub') + '; line-height: 0' } : { t, look: 'white-space: pre-wrap' }); return ''; }); return { ...o, isMath: true, parts }; }
      case 'foot': return { ...o, isFoot: true, no: b.no ?? 1, parts: parts(b.v), about: parts(b.from, '-f') };
      default: return { ...o, isText: true, parts: parts(b.v) };
    }
  }
  render({ b: block, tone = '#f3a953' }) {
    const v = { tone, mark: 'var(--mark)', b: this.view(block, 0, { tone, mark: 'var(--mark)' }) };
    return (
      <div class="fm" style={`--tone: ${tone}`}>
      {v.b.isText && (<>
        <p style="margin: 0; white-space: pre-line"><Inline parts={v.b.parts} /></p>
      </>)}
      {v.b.isH2 && (<>
        <h2 id={v.b.dom} class="here" style="margin: 0; font-size: clamp(26px, 2.4cqw, 33px); font-weight: 800; line-height: 1.4; letter-spacing: -0.02em"><span style={`background: linear-gradient(transparent 58%, var(--band) 58%); padding: 0 4px; margin-left: -4px`}><Inline parts={v.b.parts} /></span></h2>
      </>)}
      {v.b.isH3 && (<>
        <h3 id={v.b.dom} class="here" style="margin: 0; font-size: 23px; font-weight: 800; line-height: 1.45; letter-spacing: -0.01em"><Inline parts={v.b.parts} /></h3>
      </>)}
      {v.b.isList && (<>
        <ul style="margin: 0; padding-left: 26px; display: flex; flex-direction: column; gap: 8px">
          {v.b.lines.map((l, i) => <Fragment key={i}>
            <li><Inline parts={l.parts} /></li>
          </Fragment>)}
        </ul>
      </>)}
      {v.b.isCheck && (<>
        <ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px">
          {v.b.rows.map((r, i) => <Fragment key={i}>
            <li>
              <button type="button" role="checkbox" aria-checked={r.checked} onClick={r.flip} style="display: flex; align-items: flex-start; gap: 14px; width: 100%; min-height: 44px; padding: 5px 0; border: 0; background: transparent; color: inherit; font-size: inherit; font-weight: inherit; line-height: 34px; text-align: left"><span style={`flex: none; display: grid; place-items: center; width: 34px; height: 34px; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 11px; background: ${r.box}; color: #1d1d1f`}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style={`opacity: ${r.tick}`}><path d="M4 10.5l4 4 8-9" /></svg></span><span>
                  {r.parts.map((s, i) => <Fragment key={i}><span class={s.cls} style={s.look}>{s.t}</span>
                  </Fragment>)}</span></button></li>
          </Fragment>)}
        </ul>
      </>)}
      {v.b.isQuote && (<>
        <figure style="margin: 0; display: flex; align-items: flex-start; gap: 18px"><svg aria-hidden="true" width="52" height="42" viewBox="0 0 52 42" style="flex: none; margin-top: 6px" fill={v.tone}><path d="M0 24C0 10 8 2 21 0v9c-6 2-9 5-9 10h9v23H0zM28 24C28 10 36 2 49 0v9c-6 2-9 5-9 10h9v23H28z" /></svg>
          <div><blockquote style="margin: 0; font-size: clamp(22px, 2cqw, 27px); font-weight: 800; line-height: 1.55; letter-spacing: -0.015em"><Inline parts={v.b.parts} /></blockquote>
            {v.b.from && (<><figcaption style="margin-top: 6px; font-size: 18px; color: var(--sub)">{v.b.from}</figcaption>
            </>)}
          </div>
        </figure>
      </>)}
      {v.b.isNote && (<>
        <div style={`display: flex; align-items: flex-end; gap: clamp(12px, 2cqw, 22px); padding: 0 clamp(18px, 3cqw, 30px) 0 clamp(12px, 2cqw, 22px); border-radius: 26px; background: ${v.b.ground}; color: #1d1d1f; overflow: hidden`}>
          {v.b.img && <img src={v.b.img} alt="" style="flex: none; width: clamp(74px, 11cqw, 124px); height: auto; display: block; margin-top: 16px" />}
          <div class="lit" style="align-self: center; min-width: 0; padding: 18px 0"><span style="display: block; font-family: var(--fat); font-size: 23px; line-height: 1.4">{v.b.label}</span><span style="display: block; font-weight: 700; line-height: 1.65; white-space: pre-line"><Inline parts={v.b.parts} /></span>
          </div>
        </div>
      </>)}
      {v.b.isCode && (<>
        <div class={v.b.shade} style={`border-radius: 22px; background: ${v.b.ground}; color: ${v.b.ink}; overflow: hidden`}>
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 12px 12px 0 clamp(16px, 2.4cqw, 24px)"><span class="mono" style="flex: 1 1 auto; min-width: 0; font-size: 17px; font-weight: 700; line-height: 1.5">{v.b.file}</span>
            <button type="button" onClick={v.b.wrapIt} aria-pressed={v.b.wrapped} style="height: 44px; padding: 0 14px; border: 0; border-radius: 22px; background: transparent; color: inherit; font-size: 16px; font-weight: 700; text-decoration: underline; text-underline-offset: 5px">{v.b.wrapLabel}</button>
            <button type="button" onClick={v.b.copy} style={`height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: ${v.b.btn}; color: ${v.b.btnInk}; font-size: 16px; font-weight: 700`}>{v.b.copyLabel}</button>
          </div>
          <pre tabindex="0" aria-label={v.b.file} class="mono" style="margin: 0; padding: 10px 0 20px; overflow-x: auto; font-size: clamp(15px, 1.2cqw, 17px); line-height: 1.85; font-weight: 500"><code style={`display: block; font-family: inherit; min-width: ${v.b.fit}`}>
              {v.b.code.map((l, i) => <Fragment key={i}><span style={`display: flex; align-items: baseline; padding: 0 clamp(16px, 2.4cqw, 24px); background: ${l.bg}; white-space: ${v.b.space}`}><span aria-hidden="true" style={`flex: none; min-width: 34px; user-select: none; color: ${l.signInk}; font-weight: 700`}>{l.sign}</span>
                  {l.plain && (<><span style="min-width: 0">
                      {l.parts.map((s, i) => <Fragment key={i}><span style={s.look}>{s.t}</span>
                      </Fragment>)}</span>
                  </>)}
                  {l.cmd && (<>
                    <button type="button" class="cmd" onClick={l.copy} aria-label={l.copyName} style="display: inline-flex; gap: 12px; margin: 0; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 700; text-align: left; white-space: inherit"><span style="min-width: 0">{l.cmd}</span><span style="flex: none; display: inline-flex; align-items: center; gap: 6px; color: #a3d3ae; font-size: 15px"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d={l.copyIcon} /></svg>{l.said}</span></button>
                  </>)}</span>
              </Fragment>)}</code></pre>
        </div>
      </>)}
      {v.b.isTabs && (<>
        <div style="border-radius: 22px; background: var(--code); overflow: hidden">
          <div role="group" aria-label={v.b.name} style="display: flex; flex-wrap: wrap; gap: 8px; padding: 14px clamp(12px, 2cqw, 18px) 4px">
            {v.b.tabs.map((t, i) => <Fragment key={i}>
              <button type="button" onClick={t.pick} aria-pressed={t.on} style={`height: 44px; padding: 0 20px; border: 0; border-radius: 22px; background: ${t.bg}; color: ${t.ink}; font-size: 17px; font-weight: 700`}>{t.name}</button>
            </Fragment>)}
            <button type="button" onClick={v.b.copy} style="height: 44px; margin-left: auto; padding: 0 18px; border: 0; border-radius: 22px; background: var(--ink); color: var(--bg); font-size: 16px; font-weight: 700">{v.b.copyLabel}</button>
          </div>
          <pre tabindex="0" aria-label={v.b.tabName} class="mono" style="margin: 0; padding: 12px clamp(16px, 2.4cqw, 24px) 22px; overflow-x: auto; font-size: clamp(15px, 1.2cqw, 17px); line-height: 1.85; font-weight: 500">{v.b.tabBody}</pre>
        </div>
      </>)}
      {v.b.isTable && (<>
        <div class="scroll" tabindex="0" role="region" aria-label="표" style="overflow-x: auto; border-radius: 22px">
          <table class="t" style={`width: 100%; min-width: ${v.b.tableMin}; border-radius: 22px; font-size: 18px; line-height: 1.6; overflow-wrap: break-word`}>
            <thead>
              <tr>
                {v.b.head.map((h, i) => <Fragment key={i}>
                  <th scope="col" class="lit" style={`padding: 13px 20px; background: ${v.tone}; color: #1d1d1f; font-weight: 800; text-align: left; white-space: pre`}><Inline parts={h.parts} /></th>
                </Fragment>)}
              </tr>
            </thead>
            <tbody>
              {v.b.body.map((r, i) => <Fragment key={i}>
                <tr>
                  {r.map((c, i) => <Fragment key={i}>
                    <td style={`padding: 13px 20px; font-weight: ${c.w}; vertical-align: top`}><Inline parts={c.parts} /></td>
                  </Fragment>)}
                </tr>
              </Fragment>)}
            </tbody>
          </table>
        </div>
      </>)}
      {v.b.isFold && (<>
        <div style="border-radius: 22px; background: var(--chip)">
          <button type="button" onClick={v.b.flip} aria-expanded={v.b.open} style="display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; min-height: 62px; padding: 10px clamp(18px, 2.6cqw, 26px); border: 0; border-radius: 22px; background: transparent; color: inherit; font-size: 19px; font-weight: 700; line-height: 1.5; text-align: left"><span>{v.b.title}</span><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style={`flex: none; transform: rotate(${v.b.turn})`}><path d="M5 9l7 7 7-7" /></svg></button>
          {v.b.opened && (<>
            <p class="fold" style="margin: 0; padding: 0 clamp(18px, 2.6cqw, 26px) 22px; white-space: pre-line"><Inline parts={v.b.parts} /></p>
          </>)}
        </div>
      </>)}
      {v.b.isSecret && (<>
        <button type="button" onClick={v.b.flip} aria-expanded={v.b.open} style={`display: flex; align-items: center; justify-content: center; gap: 14px; width: 100%; min-height: 78px; padding: 14px 24px; border: 0; border-radius: 22px; background: ${v.b.ground}; color: ${v.b.ink}; font-size: 20px; font-weight: 800; line-height: 1.5`}><span class={v.b.cls}>{v.b.face}</span></button>
      </>)}
      {v.b.isTime && (<>
        <dl class="when" style="margin: 0">
          {v.b.rows.map((r, i) => <Fragment key={i}>
            <div><dt><span style={`display: inline-block; padding: 2px 14px; border-radius: 10px; background: ${v.tone}; color: #1d1d1f; font-size: 18px; font-weight: 800; line-height: 1.7`}>{r.a}</span></dt><dd><Inline parts={r.parts} /></dd>
            </div>
          </Fragment>)}
        </dl>
      </>)}
      {v.b.isSteps && (<>
        <ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px">
          {v.b.rows.map((r, i) => <Fragment key={i}>
            <li style="display: flex; align-items: flex-start; gap: 18px"><span aria-hidden="true" style={`flex: none; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 23px; background: ${v.tone}; color: #1d1d1f; font-family: var(--fat); font-size: 24px; line-height: 1`}>{r.n}</span><span style="min-width: 0; padding-top: 6px"><Inline parts={r.parts} /></span></li>
          </Fragment>)}
        </ol>
      </>)}
      {v.b.isImg && (<>
        <figure style={`margin: 0 auto; max-width: ${v.b.width}`}>
          <div style="position: relative; border-radius: 26px; overflow: hidden; background: var(--chip)">
            {v.b.src && (<>
              <img src={v.b.src} alt={v.b.alt} width={v.b.w} height={v.b.h} loading="lazy" style="width: 100%; height: auto; display: block" />
            </>)}
            {v.b.nosrc && (<>
              <div class="nopic">{v.b.nosrc}
              </div>
            </>)}
            {v.b.src && (<>
              <button type="button" onClick={v.b.flip} aria-label={v.b.zoomLabel} style="position: absolute; right: 14px; bottom: 14px; display: grid; place-items: center; width: 48px; height: 48px; border: 0; border-radius: 24px; background: var(--solid); color: #ffffff; padding: 0"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d={v.b.zoomIcon} /></svg></button>
            </>)}
          </div>
          {v.b.cap && (<><figcaption style="margin-top: 10px; font-size: 17px; line-height: 1.6; color: var(--sub); text-align: center">{v.b.cap}</figcaption>
          </>)}
        </figure>
      </>)}
      {v.b.isImgs && (<>
        <figure style="margin: 0">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: 12px">
            {v.b.pics.map((p, i) => <Fragment key={i}>
              {p.src && (<>
                <img src={p.src} alt={p.alt} loading="lazy" style="width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 22px; display: block" />
              </>)}
              {p.no && (<>
                <div class="nopic">{p.no}
                </div>
              </>)}
            </Fragment>)}
          </div>
          {v.b.cap && (<><figcaption style="margin-top: 10px; font-size: 17px; line-height: 1.6; color: var(--sub); text-align: center">{v.b.cap}</figcaption>
          </>)}
        </figure>
      </>)}
      {v.b.isPair && (<>
        <figure style="margin: 0">
          <div style="position: relative; border-radius: 26px; overflow: hidden; aspect-ratio: 16 / 9; background: var(--chip)">
            <img src={v.b.after} alt={v.b.afterAlt} style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block" />
            <img src={v.b.before} alt={v.b.beforeAlt} style={`position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; clip-path: inset(0 ${v.b.cut} 0 0)`} /><span style="position: absolute; left: 14px; top: 14px; padding: 4px 16px; border-radius: 18px; background: var(--solid); color: #ffffff; font-size: 17px; font-weight: 700; line-height: 1.6">전</span><span style="position: absolute; right: 14px; top: 14px; padding: 4px 16px; border-radius: 18px; background: var(--solid); color: #ffffff; font-size: 17px; font-weight: 700; line-height: 1.6">후</span>
            <input type="range" min="0" max="100" value={v.b.at} onInput={v.b.slide} aria-label="전과 후 비교 위치" style="position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize" /><span class="knob" aria-hidden="true" style={`position: absolute; left: ${v.b.left}; top: 0; bottom: 0; width: 6px; margin-left: -3px; background: var(--solid); pointer-events: none`}><span style="position: absolute; left: 50%; top: 50%; width: 52px; height: 52px; margin: -26px 0 0 -26px; border-radius: 26px; background: var(--solid); color: #ffffff; display: grid; place-items: center"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-6 6 6 6M17 7l6 6-6 6" /></svg></span></span>
          </div>
          {v.b.cap && (<><figcaption style="margin-top: 10px; font-size: 17px; line-height: 1.6; color: var(--sub); text-align: center">{v.b.cap}</figcaption>
          </>)}
        </figure>
      </>)}
      {v.b.isLink && (<>
        <a href={v.b.href} target={v.b.target} rel="noopener noreferrer" download={v.b.download} style="display: flex; align-items: center; gap: clamp(14px, 2cqw, 22px); padding: 18px clamp(16px, 2.4cqw, 24px); border-radius: 22px; background: var(--chip); text-decoration: none"><span aria-hidden="true" style={`flex: none; display: grid; place-items: center; width: 60px; height: 60px; border-radius: 18px; background: ${v.tone}; color: #1d1d1f`}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d={v.b.icon} /></svg></span><span style="min-width: 0; line-height: 1.5"><span style="display: block; font-size: 20px; font-weight: 800">{v.b.title}</span><span style="display: block; font-size: 17px; color: var(--sub)">{v.b.meta}</span></span></a>
      </>)}
      {v.b.isVideo && (<>
        <div style="position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; border-radius: 26px; overflow: hidden; background: var(--solid); color: #ffffff; text-align: center">
          {v.b.waiting && (<>
            <button type="button" onClick={v.b.flip} aria-label={v.b.playLabel} style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0; border-radius: 26px; background: transparent; color: inherit; padding: 16px"><svg aria-hidden="true" width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="42" fill={v.tone} /><path d="M34 26l26 16-26 16z" fill="#1d1d1f" /></svg><span style="display: block; margin-top: 12px; font-size: 18px; font-weight: 700; line-height: 1.5">{v.b.face}</span></button>
          </>)}
          {v.b.playing && (<><iframe src={v.b.playing} title={v.b.face} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0" />
          </>)}
        </div>
      </>)}
      {v.b.isTree && (<>
        <div class="mono scroll" tabindex="0" role="region" aria-label="폴더 구조" style="padding: 18px clamp(16px, 2.4cqw, 24px); border-radius: 22px; background: var(--code); font-size: clamp(15px, 1.2cqw, 17px); line-height: 2; overflow-x: auto">
          {v.b.nodes.map((n, i) => <Fragment key={i}>
            <div style={`display: flex; align-items: center; gap: 10px; padding-left: ${n.pad}; white-space: nowrap; font-weight: ${n.w}`}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style="flex: none" fill={n.fill}><path d={n.icon} /></svg><span>{n.t}</span>
            </div>
          </Fragment>)}
        </div>
      </>)}
      {v.b.isFlow && (<>
        <div style="display: flex; flex-direction: column; gap: 14px">
          {v.b.flows.map((f, i) => <Fragment key={i}>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px">
              {f.map((n, i) => <Fragment key={i}>
                {n.arrow && (<><svg aria-label="다음" role="img" width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d="M3 12h23M18 4l8 8-8 8" /></svg>
                </>)}<span style={`padding: 12px 20px; border-radius: 16px; background: ${n.bg}; color: ${n.ink}; font-size: 18px; font-weight: 700; line-height: 1.5`}>{n.t}</span>
              </Fragment>)}
            </div>
          </Fragment>)}
        </div>
      </>)}
      {v.b.isMath && (<>
        <p style="margin: 0; padding: 22px 24px; border-radius: 22px; background: var(--chip); font-family: 'Cambria Math', 'STIX Two Math', Georgia, serif; font-size: clamp(24px, 2.4cqw, 32px); font-style: italic; line-height: 1.5; text-align: center">
          {v.b.parts.map((s, i) => <Fragment key={i}><span style={s.look}>{s.t}</span>
          </Fragment>)}</p>
      </>)}
      {v.b.isFoot && (<>
        <div>
          <p style="margin: 0"><Inline parts={v.b.parts} /><sup style="padding: 0 4px; font-size: 15px; font-weight: 800; line-height: 1">[{v.b.no}]</sup></p>
          <p style="margin: 14px 0 0; font-size: 17px; line-height: 1.65; color: var(--sub)">[{v.b.no}]{' '}<Inline parts={v.b.about} /></p>
        </div>
      </>)}
      </div>
    );
  }
}
