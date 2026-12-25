// 글 내용으로 만든 짧은 값입니다. 블로그에 있는 글이 방금 올린 글과 같은지 비교합니다.
export const sum = (text) => { let h = 2166136261; for (const c of new TextEncoder().encode(String(text).replace(/\r/g, ''))) h = Math.imul(h ^ c, 16777619); return (h >>> 0).toString(36); };
