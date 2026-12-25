// 댓글(Giscus). 남의 스크립트를 이 블로그 안에서 돌리지 않고, giscus.app 화면만 칸 안에 띄웁니다.
// 글쓰기 화면과 주소가 같아서, 남의 스크립트를 넣으면 쓰던 글까지 읽힐 수 있기 때문입니다.
import { Component, createRef } from 'preact';
import { SITE } from '../site.mjs';

const HOST = 'https://giscus.app', KEEP = 'giscus-session';
// 색은 public/talk-light.css와 talk-dark.css에서 가져옵니다. 내 컴퓨터에서 볼 때(http)는 giscus가 그 파일을 못 읽어서 기본 색을 씁니다.
const theme = () => { const dark = document.documentElement.dataset.dark === 'on'; return location.protocol === 'https:' ? `${location.origin}/${SITE.repo}/talk-${dark ? 'dark' : 'light'}.css` : dark ? 'transparent_dark' : 'light'; };

export class Comments extends Component {
  state = { src: '', height: 320 };
  frame = createRef();
  componentDidMount() {
    if (!SITE.comments.repoId) return;
    // 댓글을 쓰려고 GitHub에 로그인하고 돌아오면 주소 끝에 표가 붙어 옵니다. 기억해 두고 주소에서는 지웁니다.
    const url = new URL(location.href), given = url.searchParams.get('giscus'); url.searchParams.delete('giscus');
    if (given) history.replaceState(history.state, '', url);
    try { if (given) localStorage.setItem(KEEP, JSON.stringify(given)); this.session = given || JSON.parse(localStorage.getItem(KEEP) ?? '""'); } catch { this.session = given ?? ''; }
    url.hash = ''; this.home = url.href; this.load();
    addEventListener('message', this.hear); addEventListener('foret-dark', this.paint);
  }
  componentWillUnmount() { removeEventListener('message', this.hear); removeEventListener('foret-dark', this.paint); }
  load() {
    const { repo, repoId, category, categoryId } = SITE.comments, { slug, title } = this.props;
    this.setState({ src: `${HOST}/ko/widget?` + new URLSearchParams({ origin: this.home + '#talk', session: this.session || '', theme: theme(), reactionsEnabled: '1', emitMetadata: '0', inputPosition: 'top', repo, repoId, category, categoryId, strict: '1', description: title, backLink: this.home, term: 'posts/' + slug }) });
  }
  paint = () => this.frame.current?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, HOST);
  hear = (e) => {
    if (e.origin !== HOST || e.source !== this.frame.current?.contentWindow) return; const d = e.data?.giscus; if (!d) return;
    if (d.resizeHeight) this.setState({ height: Math.min(20000, Number(d.resizeHeight) || 320) });
    if (this.session && (d.signOut || /Bad credentials|Invalid state value|State has expired/.test(d.error ?? ''))) { this.session = ''; try { localStorage.removeItem(KEEP); } catch { /* 기억한 것이 없습니다 */ } this.load(); }
  };
  render({}, { src, height }) {
    if (!SITE.comments.repoId && !SITE.practice) return null;
    return (
      <section aria-labelledby="talk">
        <h2 id="talk" class="fat" style="margin: 0 0 14px; font-size: 28px; line-height: 1.3">댓글</h2>
        {!SITE.comments.repoId ? <div style="padding: 32px 28px; border-radius: 24px; background: var(--chip); font-size: 18px; line-height: 1.6">댓글은 블로그를 github.io에 올린 뒤에 켤 수 있습니다. 이 자리에 나옵니다.</div>
          : src ? <iframe ref={this.frame} src={src} title="댓글" loading="lazy" allow="clipboard-write" style={`display: block; width: 100%; height: ${height}px; border: 0; color-scheme: light dark`} /> : <div style={`height: ${height}px`} />}
      </section>
    );
  }
}
