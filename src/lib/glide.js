// 화면을 부드럽게 옮깁니다. 천천히 출발해서 천천히 멈추고, 멀수록 조금 더 오래 갑니다.
// 움직임의 빠르기는 아래 두 줄(TIME, EASE)에서 바꿉니다.
const TIME = (far) => Math.min(1050, 360 + far * 0.43);
const EASE = (p) => (1 - Math.cos(Math.PI * p ** 0.8)) / 2;
const TOUCH = ['wheel', 'touchmove', 'mousedown', 'keydown'];

export let moving = false;
let stop = () => {};

// jump는 도착할 자리로 바로 옮기는 일, spot은 도착할 곳입니다. 자리를 알아낸 뒤 원래 자리로 돌아와 거기까지 천천히 갑니다.
export function glide(jump, spot) {
  stop();
  const root = document.documentElement, from = scrollY; root.style.scrollBehavior = 'auto';
  jump(); const far = scrollY - from;
  if (Math.abs(far) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) { root.style.scrollBehavior = ''; return; }
  scrollTo({ top: from });
  const place = () => spot.getBoundingClientRect().top + scrollY, gap = from + far - place(), ms = TIME(Math.abs(far)), url = location.href;
  let id, last, gone = 0, rolled = 0;
  const step = (now) => {
    // 그리는 일이 잠깐 밀려도 그만큼 건너뛰지 않고 이어서 갑니다.
    gone += Math.min(now - (last ?? now - 16), 40); last = now;
    const p = Math.min(1, gone / ms); scrollTo({ top: from + (place() + gap - from) * EASE(p) });
    if (p < 1) id = requestAnimationFrame(step); else stop();
  };
  // 움직이는 중에 직접 화면을 옮기면(휠, 밀기, 스크롤 막대, 화살표 같은 글쇠) 바로 멈춥니다. 살짝 닿거나 누른 것, Ctrl 같은 글쇠는 그냥 둡니다.
  const hand = (e) => {
    if (e.type === 'wheel') { if (e.ctrlKey || (rolled += Math.abs(e.deltaY)) < 20) return; }
    else if (e.type === 'keydown') { if (e.repeat || !/^( |Tab|Esc|Page|Home|End|Arrow)/.test(e.key)) return; }
    else if (e.type === 'mousedown' && e.target !== root) return;
    stop();
  };
  // 뒤로 가기를 하면 브라우저가 자리를 정합니다.
  const back = () => { if (location.href !== url) stop(); };
  stop = () => { cancelAnimationFrame(id); TOUCH.forEach((t) => removeEventListener(t, hand, true)); removeEventListener('popstate', back); root.style.scrollBehavior = ''; moving = false; stop = () => {}; };
  TOUCH.forEach((t) => addEventListener(t, hand, { capture: true, passive: true })); addEventListener('popstate', back);
  moving = true; id = requestAnimationFrame(step);
}

// "맨 위로", "최근 글", 목차처럼 같은 화면 안에서 옮겨 가는 링크도 똑같이 움직입니다.
export const links = () => {
  // 같은 자리를 빠르게 두 번 누르면 두 번째는 무시합니다. 고른 카테고리가 도로 풀리거나, 그사이 밀려온 다른 것이 눌리지 않습니다.
  let was = null;
  addEventListener('click', (e) => {
    if (moving && was && e.detail && e.timeStamp - was.timeStamp < 500 && Math.hypot(e.clientX - was.clientX, e.clientY - was.clientY) < 40) { e.preventDefault(); e.stopImmediatePropagation(); } else was = e;
  }, true);
  addEventListener('click', follow);
};
const follow = (e) => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const spot = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (!spot) return;
  e.preventDefault();
  // 누르면 목차가 접히기도 하므로, 그것이 그려진 다음에 자리를 잽니다. 주소와 키보드 순서는 브라우저가 하던 대로 바뀝니다.
  requestAnimationFrame(() => glide(() => { location.href = a.href; spot.scrollIntoView(); }, spot));
};
