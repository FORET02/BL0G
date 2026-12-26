// 여러 화면이 함께 쓰는 부품입니다.
import { Component } from 'preact';
import { SITE } from '../site.mjs';
import { me } from '../lib/me.js';
import { dust, hasPics } from '../lib/looks.js';

export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const Icon = ({ d, size = 24, width = 3 }) => <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={width} stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d={d} /></svg>;
export const ICON = { find: 'M10.500 3.500a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5', up: 'M12 21V4M4 12l8-8 8 8', left: 'M15 4l-8 8 8 8', right: 'M9 4l8 8-8 8', close: 'M5 5l14 14M19 5L5 19' };

const flipDark = () => { const root = document.documentElement, on = root.dataset.dark !== 'on'; root.dataset.dark = on ? 'on' : 'off'; try { localStorage.setItem('foret-dark', on ? 'on' : 'off'); } catch { /* 이번에만 바뀝니다 */ } dispatchEvent(new Event('foret-dark')); };
export const Moon = ({ size = 54 }) => <button type="button" class="moon" onClick={flipDark} aria-label="밝은 화면과 어두운 화면 바꾸기" style={`width: ${size}px; height: ${size}px; border-radius: ${size / 2}px`}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a.6.6 0 0 0-.8-.7 9.7 9.7 0 1 0 12.2 12.2.6.6 0 0 0-.7-.8z" /></svg></button>;

// 나에게만 보이는 것. 이 기기에서 키로 연결한 적이 있을 때만 나타나고, 다른 사람이 받는 페이지에는 들어 있지 않습니다.
class OnlyMe extends Component {
  look = () => { const on = me.has(); if (on !== !!this.state.on) this.setState({ on }); };
  componentDidMount() { this.look(); addEventListener('pageshow', this.look); addEventListener('storage', this.look); }
  render({ children }, { on }) { return on ? children : null; }
}
const PEN = 'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4';
export const Pen = () => <OnlyMe><a class="pen" href={BASE + 'write/'}><Icon d={PEN} size={22} /><span>글쓰기</span></a></OnlyMe>;
// 올린 글을 고치거나 삭제하러 가는 단추. 여기서 바로 바뀌는 것은 없고, 글쓰기 화면에서 키로 연결한 다음에 이어집니다.
export const Mine = ({ slug }) => <OnlyMe><span class="mine">{[['edit', '수정하기', PEN], ['drop', '삭제하기', 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13']].map(([k, name, d]) => <a key={k} href={`${BASE}write/?${k}=${encodeURIComponent(slug)}`}><Icon d={d} size={20} />{name}</a>)}</span></OnlyMe>;

export const Logo = () => <a class="logo" href={BASE}>{dust('logo') && <img src={dust('logo')} alt="" />}<span>{SITE.name}</span></a>;

// 글 맨 위의 사진. 고른 우주먼지나 본문에 없는 대표 사진은 그대로 보여 주고, 본문에 있는 사진이면 카테고리의 먼지를 세웁니다.
export const HeroPic = ({ shot, src, img, width }) => shot && src
  ? <img class="shot" src={src} alt="" width="800" height={shot === 'dust' ? 800 : 600} style={`width: ${width}; aspect-ratio: ${shot === 'dust' ? '1' : '4 / 3'}`} />
  : img ? <img src={img} alt="" width="560" height="568" style={`flex: 0 1 auto; width: ${width}; height: auto; display: block; margin: 28px auto 0`} /> : null;

export const Foot = () => (
  <footer class="foot">
    <div>
      <span class="fat" style="font-size: 38px; line-height: 1.3">{SITE.who}</span>
      <span style="font-size: clamp(19px, 5vw, 22px); font-weight: 700">{SITE.footer}</span>
      <a href={`https://github.com/${SITE.owner}`} style="font-size: clamp(16px, 4.8vw, 21px); font-weight: 700; line-height: 46px; white-space: nowrap">github.com/{SITE.owner}</a>
      {hasPics && <span style="font-size: 18px">캐릭터 이미지: 우주먼지(PETTYDUST)</span>}
    </div>
    <a class="totop" href="#top"><span><Icon d={ICON.up} size={20} width={4} />맨 위로</span>{dust('foot') && <img src={dust('foot')} alt="" />}</a>
  </footer>
);

// 글자 안의 굵게, 형광펜, 코드, 키, 링크, 가리기
export const Inline = ({ parts }) => parts.map((s, i) => s.href
  ? <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" style="font-weight: 700; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 5px">{s.t}</a>
  : s.secret ? <button key={i} type="button" onClick={s.show} aria-label={s.open ? undefined : '가린 말 보기'} style={s.look}>{s.t}</button>
  : <span key={i} class={s.cls} style={s.look}>{s.t}</span>);

// 복사: 새 방식이 막혀 있으면 예전 방식으로 한 번 더 해 보고, 정말 된 경우에만 true를 줍니다
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 아래 방식으로 다시 */ }
  const box = document.createElement('textarea'), back = document.activeElement; box.value = text; box.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.appendChild(box); box.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } box.remove(); back?.focus?.({ preventScroll: true }); return ok;
}
