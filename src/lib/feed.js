// 검색 엔진과 RSS 구독기에 알려 줄 주소를 만듭니다.
import { SITE } from '../site.mjs';
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const full = (path = '') => `https://${SITE.owner.toLowerCase()}.github.io${BASE}${path}`;
export const postUrl = (slug) => full(`posts/${encodeURIComponent(slug)}/`);
export const safe = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
export const xml = (body) => new Response('<?xml version="1.0" encoding="UTF-8"?>\n' + body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
