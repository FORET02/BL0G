// 내 기기에서만 "글쓰기" 버튼을 보여 주기 위한 표시입니다. 키나 비밀번호는 들어 있지 않고, 이 표시만으로는 글을 올릴 수 없습니다.
import { SITE } from '../site.mjs';
export const KEYBOX = 'foret-key'; // 비밀번호로 잠가 둔 키가 들어가는 칸
const MARK = 'foret-me';
// 시험용 블로그에서만: 주소 끝에 ?visitor를 붙이면 다른 사람이 볼 때의 화면이 나옵니다.
export const VISITOR = !!SITE.practice && typeof location !== 'undefined' && new URLSearchParams(location.search).has('visitor');
const each = (fn) => { for (const box of ['localStorage', 'sessionStorage']) try { fn(globalThis[box], box); } catch { /* 저장을 막아 둔 브라우저에서는 버튼을 보이지 않습니다 */ } };
export const me = {
  has() { let yes = false; if (!VISITOR) each((s) => { yes ||= !!(s.getItem(MARK) || s.getItem(KEYBOX)); }); return yes; },
  // stay가 아니면 이 창을 닫을 때 함께 사라집니다.
  on(stay) { each((s, box) => { if (box === (stay ? 'localStorage' : 'sessionStorage')) s.setItem(MARK, '1'); }); },
  off() { each((s) => s.removeItem(MARK)); }
};
