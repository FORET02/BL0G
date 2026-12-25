// 첫 페이지와 카테고리 페이지
import { Component, Fragment } from 'preact';
import { SITE } from '../site.mjs';
import { dress, dust } from '../lib/looks.js';
import { glide, moving } from '../lib/glide.js';
import { BASE, Logo, Moon, Pen, Foot, Icon, ICON } from './parts.jsx';

const PER_ROW = 6, PHONE_MAX = 6, TAG_MAX = 6;
// 한 줄에 최대 6칸. 줄이 늘면 칸 높이를 낮춰 전체 높이를 비슷하게 유지합니다.
const shelfLook = (rows, n) => rows === 1
  ? { height: 'clamp(300px, 30vw, 460px)', size: n > 5 ? 'clamp(20px, 2vw, 32px)' : 'clamp(20px, 2.3vw, 36px)', pad: 'clamp(16px, 2vw, 28px)', dust: n > 5 ? '55%' : '66%', side: 'center', left: '50%', right: 'auto' }
  : rows === 2
  ? { height: 'clamp(150px, 15.5vw, 236px)', size: 'clamp(18px, 1.9vw, 30px)', pad: 'clamp(12px, 1.6vw, 24px)', dust: '66%', side: 'right', left: 'auto', right: '3%' }
  : { height: 'clamp(118px, 10.5vw, 160px)', size: 'clamp(17px, 1.65vw, 25px)', pad: 'clamp(10px, 1.2vw, 18px)', dust: '68%', side: 'right', left: 'auto', right: '3%' };
const COVER = 'display: block; width: 100%; height: 100%; object-fit: cover';
const STAND = 'display: block; box-sizing: border-box; width: 100%; height: 100%; padding-top: 11%; object-fit: contain; object-position: 50% 100%';

const plainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
// 주소: /page/2/, /category/이름/page/2/, 키워드를 고르면 ?tag=키워드&page=2
const at = (cat, tag, page = 1) => BASE + (cat ? `category/${encodeURIComponent(cat)}/` : '') + (tag ? '?tag=' + encodeURIComponent(tag) + (page > 1 ? '&page=' + page : '') : page > 1 ? `page/${page}/` : '');

export class Home extends Component {
  state = { hi: false, cat: this.props.start ?? '', tag: '', q: '', page: this.props.page ?? 1, found: 1, shelf: false, tags: false, text: null, hold: false };
  componentDidMount() {
    // 주소만 보고도 같은 화면이 나오게 합니다. 뒤로 가기도 그대로 됩니다.
    // 위쪽 높이가 바뀔 때의 자리는 아래 stay가 맞춥니다. 브라우저가 따로 맞추면 두 번 움직입니다.
    document.documentElement.style.overflowAnchor = 'none';
    addEventListener('scroll', this.calm, { passive: true }); addEventListener('resize', this.calm);
    const read = (e) => { const path = location.pathname.slice(BASE.length), ask = new URLSearchParams(location.search), cat = decodeURIComponent(path.match(/^category\/([^/]+)/)?.[1] ?? ''), page = Math.max(1, parseInt(path.match(/(?:^|\/)page\/(\d+)/)?.[1] ?? ask.get('page') ?? 1, 10) || 1); const left = this.state.cat; this.setState({ cat, page, tag: ask.get('tag') ?? '', hold: this.state.hold && left === cat }, () => {
      // 뒤로 가서 첫 화면이 되면, 들어갔던 카테고리 칸에서 이어서 움직일 수 있게 합니다.
      if (e && left && !cat && document.activeElement === document.body) document.querySelector(`.band[data-id="${CSS.escape(left)}"]`)?.focus({ preventScroll: true });
    }); this.name(cat, page); };
    read(); addEventListener('popstate', read);
    if (new URLSearchParams(location.search).has('find')) document.getElementById('q')?.focus();
  }
  name(cat, page) { const c = this.props.cats.find((x) => x.id === cat); document.title = c || page > 1 ? (c ? c.label : '전체 글') + (page > 1 ? ` ${page}쪽` : '') + ' | ' + SITE.name : SITE.name; }
  // 고르면 언제나 같은 자리(키워드 줄부터)로 부드럽게 갑니다.
  land = () => { const box = document.getElementById('posts'); glide(() => box.scrollIntoView(), box); if (!document.activeElement?.closest('.chips')) document.getElementById('list').focus({ preventScroll: true }); this.calm(); };
  // 글이 줄어 페이지가 짧아지면 화면이 갑자기 당겨집니다. 지금 보이는 데까지만 높이를 남기고, 올라가는 만큼 calm이 줄입니다.
  keep(more = 0) { document.getElementById('top').style.minHeight = `calc(${scrollY + innerHeight + more}px / var(--z))`; }
  // 글 목록 위에 무엇이 생기거나 없어져도 보이는 화면은 그대로 있게 합니다.
  stay(next, then) {
    const top = () => document.getElementById('posts').getBoundingClientRect().top, was = top();
    this.setState(next, () => { const moved = top() - was; if (Math.abs(moved) > 0.5) { if (document.getElementById('top').style.minHeight) this.keep(moved); scrollBy({ top: moved, behavior: 'instant' }); } then?.(); });
  }
  // 카테고리를 고르면 인사말은 없어집니다. 보이는 동안 없애면 화면이 튀므로, 움직임이 멈추고 화면 밖으로 나간 뒤에 없앱니다.
  calm = () => {
    const page = document.getElementById('top');
    if (page.style.minHeight) { this.keep(); if (document.documentElement.scrollHeight > scrollY + innerHeight + 1) page.style.minHeight = ''; }
    clearTimeout(this.rest); this.rest = setTimeout(() => {
      if (moving) return;
      const root = document.documentElement, high = page.style.minHeight, y = scrollY, hi = document.getElementById('hello');
      // 올라가다 멈춰서 글 아래 빈 곳이 보이면, 글이 있는 데까지 마저 올라갑니다.
      if (high) { page.style.minHeight = ''; const end = root.scrollHeight - root.clientHeight; if (end < y - 1) { page.style.minHeight = high; scrollTo({ top: y, behavior: 'instant' }); return glide(() => scrollTo({ top: end }), page); } }
      if (this.state.hold && hi && hi.getBoundingClientRect().bottom <= 0) this.stay({ hold: false });
    }, 160);
  };
  go(cat, tag, land) {
    const url = at(cat, tag); if (url !== location.pathname + location.search) history.pushState(null, '', url);
    if (land) this.keep(); this.stay({ cat, tag, page: 1, found: 1, hold: Boolean(cat) && (!this.state.cat || this.state.hold) }, land && this.land); this.name(cat, 1);
  }
  // 휴대폰에서는 키워드가 한 줄로 밀립니다. 카테고리를 바꾸면 처음부터 보이고, 고른 키워드가 가려져 있으면 보이게 밉니다.
  componentDidUpdate(_, was) {
    const { cat, tag } = this.state; if (was.cat === cat && was.tag === tag) return;
    const box = document.querySelector('.chips'); if (!box) return; if (was.cat !== cat) box.scrollLeft = 0;
    const on = box.querySelector('[aria-pressed="true"]'); if (!on) return; const a = on.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (a.left < b.left || a.right > b.right - 40) box.scrollLeft += a.left - b.left - 12;
  }
  // 키보드로 옮겨 갈 때만 가려진 키워드를 끌어옵니다. 마우스로 누를 때 움직이면 다른 것이 눌립니다.
  peek = (e) => { if (e.target.matches(':focus-visible')) e.target.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' }); };
  // 검색 결과의 쪽은 주소에 남기지 않습니다.
  turn(page) {
    this.keep();
    if (this.state.q.trim()) return this.setState({ found: page }, this.land);
    history.pushState(null, '', at(this.state.cat, this.state.tag, page)); this.setState({ page }, this.land); this.name(this.state.cat, page);
  }
  // 본문에서도 찾을 수 있게, 검색 칸을 누를 때 본문 글자를 받아 둡니다.
  warm = () => { if (this.asked) return; this.asked = true; fetch(BASE + 'search.json').then((r) => r.json()).then((text) => this.setState({ text })).catch(() => { this.asked = false; }); };
  split(text, q) {
    if (!q) return [{ t: text, look: '' }];
    const out = [], low = text.toLowerCase();
    let i = 0, at;
    while ((at = low.indexOf(q, i)) > -1) {
      if (at > i) out.push({ t: text.slice(i, at), look: '' });
      out.push({ t: text.slice(at, at + q.length), look: 'background: #ffe14d; color: #1d1d1f; border-radius: 4px' });
      i = at + q.length;
    }
    if (i < text.length) out.push({ t: text.slice(i), look: '' });
    return out;
  }
  look() {
    const { tag, q, cat, text } = this.state, { posts, cats: all } = this.props, word = q.trim().toLowerCase(), n = all.length;
    // 휴대폰에서는 여섯 칸만 먼저 보입니다. 들어간 카테고리가 뒤에 있으면 여섯 번째 자리에 보여 줍니다.
    const mine = all.findIndex((c) => c.id === cat), first = mine >= PHONE_MAX ? PHONE_MAX - 1 : PHONE_MAX, long = (t) => t.split(/\s+/).some((w) => [...w].reduce((a, x) => a + (/[가-힣]/.test(x) ? 1 : 0.6), 0) > 5.2);
    const cats = all.map(dress).map((c, i) => ({
      ...c, count: posts.filter((p) => p.cat === c.id).length, long: long(c.label) || undefined, extra: i >= first && i !== mine ? 'on' : 'off', href: at(cat === c.id ? '' : c.id) + '#posts',
      now: cat === c.id ? 'page' : undefined, grow: cat === c.id ? 1.5 : 1, mood: !cat ? 'idle' : cat === c.id ? 'on' : 'off',
      pick: (e) => { if (!plainClick(e)) return; e.preventDefault(); this.go(cat === c.id ? '' : c.id, '', true); }
    }));
    const lines = Math.ceil(n / PER_ROW), rows = [];
    for (let i = 0, k = 0; i < lines; i++) { const size = Math.ceil((n - k) / (lines - i)), wide = Math.ceil(n / lines), line = cats.slice(k, k + size);
      // 줄마다 칸 수가 달라도 세로 줄이 맞게, 모자란 자리는 마지막 칸이 채웁니다.
      if (lines > 1) line.forEach((c, j) => { c.flex = `0 0 ${(j === size - 1 ? wide - size + 1 : 1) * 100 / wide}%`; });
      rows.push({ ...shelfLook(lines, n), cats: line }); k += size; }
    const shelfOpen = this.state.shelf;
    const byId = (id) => cats.find((c) => c.id === id) ?? dress({ id, label: id });
    const near = (p) => [p.title, p.desc, byId(p.cat).label, ...p.tags].join(' ').toLowerCase().includes(word), deep = (p) => (text?.[p.slug] ?? '').toLowerCase().indexOf(word);
    const pool = posts.filter((p) => (!cat || p.cat === cat) && (!word || near(p) || deep(p) > -1)), found = pool.filter((p) => !tag || p.tags.includes(tag));
    const counts = Object.create(null), none = pool.length === 0;
    (none && word ? posts : pool).forEach((p) => p.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
    if (tag && !counts[tag]) counts[tag] = 0;
    const allTags = Object.entries(counts).sort((a, b) => b[1] - a[1]), shown = this.state.tags ? allTags : allTags.filter(([name], i) => i < TAG_MAX || name === tag);
    const pages = Math.max(1, Math.ceil(found.length / SITE.perPage)), page = Math.min(pages, word ? this.state.found : this.state.page), first1 = Math.max(1, Math.min(page - 4, pages - 8)), near1 = Math.max(1, Math.min(page - 2, pages - 4));
    const link = (n) => ({ n, href: at(cat, tag, n), pick: (e) => { if (!plainClick(e)) return; e.preventDefault(); if (n !== page) this.turn(n); } });
    const view = found.slice((page - 1) * SITE.perPage, page * SITE.perPage).map((p) => {
      const c = byId(p.cat); let desc = p.desc;
      if (word && !near(p)) { const t = text[p.slug], i = deep(p), a = Math.max(0, i - 40); desc = (a ? '…' : '') + t.slice(a, i + word.length + 60) + (i + word.length + 60 < t.length ? '…' : ''); }
      return { ...p, ground: c.ground, catLabel: c.label, img: p.cover || c.img, imgStyle: p.cover || c.fill ? COVER : STAND, href: BASE + 'posts/' + encodeURIComponent(p.slug) + '/', titleParts: this.split(p.title, word), descParts: this.split(desc, word), tagList: [...p.tags].sort((a, b) => (b === tag) - (a === tag)).map((name) => ({ name, pick: () => this.go(this.state.cat, name, true) })) };
    });
    const names = [cat && byId(cat).label, tag].filter(Boolean).join(', '), empty = !word && !tag;
    return {
      q, hasQ: q.length > 0, warm: this.warm, onSearch: (e) => { this.warm(); this.setState({ q: e.target.value, found: 1 }); }, clearQ: () => { this.setState({ q: '' }); document.getElementById('q').focus(); },
      reset: () => { this.setState({ q: '' }); this.go('', '', true); }, me: dust('me'), noneImg: dust('none'),
      home: !cat, intro: !cat || this.state.hold, hello: SITE.hello, about: SITE.about, hasHi: SITE.more.length > 0, hiMore: this.state.hi, hiOpen: this.state.hi ? 'true' : 'false', hiLabel: this.state.hi ? '소개 접기' : '소개 더 보기', toggleHi: () => this.setState((s) => ({ hi: !s.hi })), hi: SITE.more.map((h) => ({ ...h, plain: !h.href })),
      rows, hasMore: n > PHONE_MAX, shelfOpen: shelfOpen ? 'on' : 'off', shelfExpanded: shelfOpen ? 'true' : 'false', moreLabel: shelfOpen ? '카테고리 접기' : '카테고리 ' + n + '개 모두 보기', toggleShelf: () => this.setState({ shelf: !shelfOpen }, () => shelfOpen && document.querySelector('.shelfbox').scrollIntoView({ behavior: 'instant', block: 'nearest' })),
      hasTags: allTags.length > 0, hasMoreTags: allTags.length > TAG_MAX, tagsExpanded: this.state.tags ? 'true' : 'false', tagsLabel: this.state.tags ? '접기' : '키워드 ' + (allTags.length - shown.length) + '개 더 보기', toggleTags: () => this.setState((s) => ({ tags: !s.tags })),
      tags: shown.map(([name, count]) => ({ name, count, pick: () => { if (none && word) this.setState({ q: '' }); this.go(none && word ? '' : cat, tag === name ? '' : name, true); }, pressed: tag === name ? 'true' : 'false', bg: tag === name ? 'var(--ink)' : 'var(--chip)', ink: tag === name ? 'var(--bg)' : 'var(--ink)' })),
      heading: word ? '‘' + q.trim() + '’ 검색 결과' + (names ? ' (' + names + ')' : '') : names || '전체 글', total: found.length, filtered: Boolean(cat || tag || word),
      empty: found.length === 0, noneTitle: empty ? '아직 글이 없습니다.' : '찾는 글이 없습니다.', noneText: empty ? '글을 올리면 여기에 나타납니다.' : '다른 단어로 검색하거나 위의 키워드를 눌러 보세요.', view, short: word ? undefined : 'on', pages, prev: page > 1 && link(page - 1), next: page < pages && link(page + 1),
      // 넓은 화면에는 숫자 9개, 휴대폰에는 5개까지 보입니다.
      numbers: Array.from({ length: Math.min(9, pages) }, (_, i) => first1 + i).map((n) => ({ ...link(n), now: n === page ? 'page' : undefined, far: n < near1 || n > near1 + 4 ? 'on' : undefined }))
    };
  }
  render() {
    const v = this.look(), Title = v.home ? 'h2' : 'h1', Name = v.home ? 'h3' : 'h2';
    return (<>
      <div id="top" class="log">
        <header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 32px; padding: 16px var(--edge)"><Logo /><Pen />
          <div class="finder">
            <div style="flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 10px; height: 54px; box-sizing: border-box; padding: 0 8px 0 18px; background: #ffffff; border: 4px solid var(--rim); border-radius: 27px; color: #1d1d1f" class="findbox"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" style="flex: none"><circle cx="10.5" cy="10.5" r="7" /><path d="M16 16l5 5" /></svg>
              <label for="q" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">글 검색
              </label>
              <input id="q" type="text" onFocus={v.warm} value={v.q} onInput={v.onSearch} placeholder="제목, 내용, 키워드로 검색" autocomplete="off" style="flex: 1 1 auto; min-width: 0; width: 100%; height: 46px; border: 0; outline: 0; background: transparent; color: #1d1d1f; font: 500 18px var(--sans)" />
              {v.hasQ && (<>
                <button type="button" onClick={v.clearQ} aria-label="검색어 지우기" style="flex: none; width: 44px; height: 44px; margin-right: -6px; border: 0; border-radius: 22px; background: #ececef; color: #1d1d1f; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
              </>)}
            </div><Moon />
          </div>
        </header>
        {v.intro && (<>
          <section id="hello" aria-labelledby="hi" style="display: flex; align-items: flex-end; justify-content: space-between; gap: 12px clamp(12px, 4vw, 64px); padding: 0 var(--edge)">
            <div style="flex: 1 1 0; min-width: 0; align-self: center; padding: clamp(18px, 3vw, 40px) 0 clamp(24px, 3.4vw, 48px)">
              <h1 id="hi" style="margin: 0; font-size: clamp(28px, 4vw, 56px); font-weight: 800; line-height: 1.3; letter-spacing: -0.025em; text-wrap: balance">{v.hello}</h1>
              <p style="margin: clamp(6px, 1vw, 12px) 0 0; font-size: clamp(18px, 1.7vw, 23px); line-height: 1.6">{v.about}</p>
              <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: clamp(14px, 1.8vw, 24px)">
                {v.hasHi && (<>
                  <button type="button" onClick={v.toggleHi} aria-expanded={v.hiOpen} style="height: 48px; padding: 0 clamp(15px, 1.8vw, 22px); border: 0; border-radius: 24px; background: var(--ink); color: var(--bg); font-size: 17px; font-weight: 700">{v.hiLabel}</button>
                </>)}
                <a href="#posts" style="display: flex; align-items: center; height: 48px; padding: 0 clamp(15px, 1.8vw, 22px); border-radius: 24px; background: var(--chip); font-size: 17px; font-weight: 700; text-decoration: none">최근 글</a>
              </div>
              {v.hiMore && (<>
                <dl style="margin: 24px 0 0; display: flex; flex-direction: column; gap: 8px">
                  {v.hi.map((h, i) => <Fragment key={i}>
                    <div style="display: flex; flex-wrap: wrap; gap: 0 20px"><dt style="flex: 0 0 150px; font-weight: 800">{h.k}</dt><dd style="flex: 1 1 200px; margin: 0; color: var(--sub)">
                        {h.href && (<>
                          <a class="bare" href={h.href} style="font-weight: 700">{h.v}</a>
                        </>)}
                        {h.plain && (<>{h.v}
                        </>)}</dd>
                    </div>
                  </Fragment>)}
                </dl>
              </>)}
            </div>
            {v.me && <img src={v.me} alt="" style="flex: none; margin-right: clamp(8px, 2vw, 28px); width: clamp(104px, 21vw, 300px); height: auto; aspect-ratio: 54 / 55; display: block" />}
          </section>
        </>)}
        <nav aria-label="카테고리" class="shelfbox">
          <div class="shelfin">
            <div class="shelf" data-open={v.shelfOpen} style="display: flex; flex-direction: column">
              {v.rows.map((r, i) => <Fragment key={i}>
                <div class="row" style={`display: flex; height: ${r.height}`}>
                  {r.cats.map((c, i) => <Fragment key={i}>
                    <a class="band" data-id={c.id} href={c.href} data-extra={c.extra} onClick={c.pick} aria-current={c.now} style={`position: relative; box-sizing: border-box; flex: ${c.flex ?? c.grow + ' 1 0px'}; min-width: 0; padding: ${r.pad}; background: ${c.ground}; color: #1d1d1f; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; text-align: left`}><span class="name" data-long={c.long} style={`position: relative; z-index: 1; font-family: var(--fat); font-size: ${r.size}; line-height: 1.25`}>{c.label}</span><span style="position: relative; z-index: 1; font-size: 17px; font-weight: 700; line-height: 1.5">글 {c.count}개</span>
                      {c.img && c.fill && <img class="fill" src={c.img} alt="" />}{c.img && !c.fill && <img class="dust" data-s={c.mood} data-side={r.side} src={c.img} alt="" style={`position: absolute; left: ${r.left}; right: ${r.right}; bottom: 0; height: ${r.dust}; width: auto; max-width: none; display: block`} />}</a>
                  </Fragment>)}
                </div>
              </Fragment>)}
            </div>
            {v.hasMore && (<>
              <button type="button" class="more" onClick={v.toggleShelf} aria-expanded={v.shelfExpanded} style="width: 100%; height: 54px; border: 0; background: var(--ink); color: var(--bg); font-size: 18px; font-weight: 700">{v.moreLabel}</button>
            </>)}
          </div>
        </nav>
        <main id="posts" class="list">
          {v.hasTags && (<>
            <section aria-labelledby="kw" class="words">
              <h2 id="kw" style="margin: 0; font-family: var(--fat); font-weight: 400; font-size: 26px; line-height: 44px">키워드</h2>
              <div class="chips" onFocusIn={this.peek} data-open={v.tagsExpanded === 'true' ? 'on' : 'off'}>
                {v.tags.map((t, i) => <Fragment key={i}>
                  <button type="button" onClick={t.pick} aria-pressed={t.pressed} style={`display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: ${t.bg}; color: ${t.ink}; font-size: 17px; font-weight: 700`}>{t.name}<span style="font-weight: 500">{t.count}</span></button>
                </Fragment>)}
                {v.hasMoreTags && (<>
                  <button type="button" onClick={v.toggleTags} aria-expanded={v.tagsExpanded} style="height: 44px; padding: 0 10px; border: 0; background: transparent; color: var(--ink); font-size: 17px; font-weight: 700; text-decoration: underline; text-underline-offset: 5px">{v.tagsLabel}</button>
                </>)}
              </div>
            </section>
          </>)}
          <div class="listhead">
            <div aria-live="polite" class="listname">
              <Title id="list" tabindex="-1" style="margin: 0; font-family: var(--fat); font-weight: 400; line-height: 1.25">{v.heading}</Title><span style="font-size: 20px; font-weight: 700">{v.total}개</span>
            </div>
            {v.filtered && (<>
              <button type="button" class="all" onClick={v.reset}>전체 글<span> 보기</span></button>
            </>)}
          </div>
          <div class="rest" data-short={v.short}>
            {v.view.map((p) => <Fragment key={p.slug}>
              <article>
                <a href={p.href} tabindex="-1" aria-hidden="true" class="pic" style={`background: ${p.ground}`}>
                  {p.img && <img src={p.img} alt="" loading="lazy" style={p.imgStyle} />}</a>
                <div class="say">
                  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; font-size: 17px; font-weight: 700"><span style={`padding: 2px 10px; border-radius: 8px; background: ${p.ground}; color: #1d1d1f`}>{p.catLabel}</span><span>{p.date}</span>
                  </div>
                  <Name class="t">
                    <a href={p.href}>
                      {p.titleParts.map((s, i) => <Fragment key={i}><span style={s.look}>{s.t}</span>
                      </Fragment>)}</a></Name>
                  <p class="d">
                    {p.descParts.map((s, i) => <Fragment key={i}><span style={s.look}>{s.t}</span>
                    </Fragment>)}</p>
                  <div class="k">
                    {p.tagList.map((t, i) => <Fragment key={i}>
                      <button type="button" onClick={t.pick} style="height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: var(--chip); color: var(--ink); font-size: 16px; font-weight: 700">{t.name}</button>
                    </Fragment>)}
                  </div>
                </div>
              </article>
            </Fragment>)}
          </div>
          {!v.empty && (
            <nav class="turn" aria-label="글 목록 쪽">
              {v.prev && <a href={v.prev.href} onClick={v.prev.pick} aria-label="앞쪽"><Icon d={ICON.left} size={22} width={3.4} /></a>}
              {v.numbers.map((x) => <a key={x.n} href={x.href} onClick={x.pick} aria-current={x.now} data-far={x.far} aria-label={x.n + '쪽'}>{x.n}</a>)}
              {v.next && <a href={v.next.href} onClick={v.next.pick} aria-label="다음 쪽"><Icon d={ICON.right} size={22} width={3.4} /></a>}
            </nav>
          )}
          {v.empty && (<>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 28px 40px">
              {v.noneImg && <img src={v.noneImg} alt="" style="width: 240px; height: 240px; border-radius: 28px; display: block" />}
              <div style="flex: 1 1 300px">
                <p style="margin: 0 0 6px; font-size: 26px; font-weight: 800; line-height: 1.4">{v.noneTitle}</p>
                <p style="margin: 0; font-size: 19px; color: var(--sub)">{v.noneText}</p>
              </div>
            </div>
          </>)}
        </main><Foot />
      </div>
    </>);
  }
}
