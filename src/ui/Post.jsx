// 다른 사람이 보는 글 화면
import { Component } from 'preact';
import { BASE, Logo, Moon, Pen, Mine, Foot, Icon, ICON, HeroPic } from './parts.jsx';
import { Blocks } from './Blocks.jsx';
import { Comments } from './Comments.jsx';

const Near = ({ p, what }) => p && <a href={`${BASE}posts/${encodeURIComponent(p.slug)}/`} style="display: flex; align-items: center; gap: 18px"><span style={`flex: none; width: 112px; height: 112px; border-radius: 20px; overflow: hidden; background: ${p.ground}`}>{(p.cover || p.img) && <img src={p.cover || p.img} alt="" style={p.cover ? 'display: block; width: 100%; height: 100%; object-fit: cover' : 'display: block; box-sizing: border-box; width: 100%; height: 100%; padding-top: 11%; object-fit: contain; object-position: 50% 100%'} />}</span><span style="line-height: 1.5; min-width: 0"><span style="display: block; font-size: 17px; font-weight: 700; color: var(--sub)">{what}</span><span style="font-size: 20px; font-weight: 800">{p.title}</span></span></a>;

export class Post extends Component {
  state = { toc: false, now: '' };
  componentDidMount() {
    // 지금 읽는 소제목을 목차에 표시합니다.
    const spots = this.props.toc.map((t) => document.getElementById(t.dom)).filter(Boolean); if (!spots.length) return;
    const read = () => { const passed = spots.filter((s) => s.getBoundingClientRect().top < 120), now = passed.at(-1)?.id ?? ''; if (now !== this.state.now) this.setState({ now }); };
    addEventListener('scroll', read, { passive: true }); read();
  }
  // 목차가 화면보다 길면 지금 읽는 소제목이 보이게 목차도 함께 움직입니다.
  componentDidUpdate(_, was) { if (was.now === this.state.now) return; const box = document.querySelector('.toc'), a = box?.querySelector('[aria-current]'); if (box && !a) box.scrollTop = 0; else if (a && box.scrollHeight > box.clientHeight) box.scrollTop = a.offsetTop - box.clientHeight / 2; }
  render({ slug, title, date, cat, tags, cover, shot, blocks, toc, prev, next, alike }, { toc: open, now }) {
    return (
      <div id="top" class="log" style={`font-size: 19px; line-height: 1.8; --tone: ${cat.ground}`}>
        <header style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px var(--edge)">
          <Logo />
          <div style="flex: none; display: flex; align-items: center; gap: clamp(8px, 2.4vw, 12px)">
            <Pen />
            <a href={BASE + '?find'} aria-label="글 검색" style="width: 54px; height: 54px; box-sizing: border-box; border: 4px solid var(--rim); border-radius: 27px; background: #ffffff; color: #1d1d1f; display: grid; place-items: center"><Icon d={ICON.find} /></a>
            <Moon />
          </div>
        </header>
        <div class="posthead" style={`background: ${cat.ground}; color: #1d1d1f; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0 40px; padding: 0 var(--edge); overflow: hidden`}>
          <div style="flex: 1 1 330px; min-width: 0; align-self: center; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; padding: clamp(36px, 5vw, 72px) 0">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 19px; font-weight: 700; line-height: 1.5"><a href={cat.lost ? `${BASE}#posts` : `${BASE}category/${encodeURIComponent(cat.id)}/#posts`} style="padding: 8px 16px; border-radius: 10px; background: var(--solid); color: #ffffff">{cat.label}</a><span>{date}</span><Mine slug={slug} /></div>
            <h1 style="margin: 0; font-size: clamp(32px, 4.4vw, 62px); font-weight: 800; line-height: 1.25; letter-spacing: -0.025em; text-wrap: balance">{title}</h1>
            {tags.length > 0 && <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 17px; font-weight: 700; line-height: 44px">{tags.map((t) => <a key={t} href={`${BASE}?tag=${encodeURIComponent(t)}#posts`} style="padding: 0 18px; border-radius: 22px; background: #ffffff">{t}</a>)}</div>}
          </div>
          <HeroPic shot={shot} src={cover} img={cat.img} width="clamp(200px, 28vw, 400px)" />
        </div>
        <main class="reading" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 40px clamp(40px, 7vw, 112px); padding: clamp(36px, 5vw, 72px) var(--edge) 88px">
          {toc.length > 0 && <nav class="toc" aria-label="목차" onScroll={(e) => { e.currentTarget.dataset.up = e.currentTarget.scrollTop > 4 ? 'on' : 'off'; }} style="flex: 1 1 240px; max-width: 100%">
            <button type="button" class="toc-btn" onClick={() => this.setState({ toc: !open })} aria-expanded={open ? 'true' : 'false'} aria-controls="toc-list" style="width: 100%; min-height: 56px; align-items: center; justify-content: space-between; gap: 12px; padding: 0 22px; border: 0; border-radius: 22px; background: transparent; color: var(--ink); font-size: 18px; font-weight: 700; text-align: left"><span>목차 {toc.length}개</span><span style="text-decoration: underline; text-underline-offset: 5px">{open ? '접기' : '펼치기'}</span></button>
            <p class="toc-name fat" style="margin: 0 0 10px; font-size: 26px; line-height: 1.3">목차</p>
            <ol id="toc-list" data-open={open ? 'on' : 'off'} style="list-style: none; margin: 0; padding: 0; font-size: 18px; font-weight: 700; line-height: 1.5">{toc.map((t) => <li key={t.dom}><a href={'#' + t.dom} onClick={() => this.setState({ toc: false })} aria-current={now === t.dom ? 'true' : undefined} style="display: block; padding: 9px 0">{t.t}</a></li>)}</ol>
          </nav>}
          <article style="flex: 999 1 560px; min-width: 0; max-width: 860px">
            {blocks.map((b, i) => <div key={i} style={`margin-bottom: ${b.type === 'h2' ? '16px' : b.type === 'h3' ? '10px' : ['h2', 'h3'].includes(blocks[i + 1]?.type) ? '56px' : '34px'}`}><Blocks b={b} tone={cat.ground} /></div>)}
            <div style="height: 40px" />
            {(prev || next || alike) && <nav aria-label="다른 글" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px; margin-bottom: 64px"><Near p={prev} what="이전 글" /><Near p={next} what="다음 글" /><Near p={alike} what="같은 키워드의 글" /></nav>}
            <Comments slug={slug} title={title} />
          </article>
        </main>
        <Foot />
      </div>
    );
  }
}
