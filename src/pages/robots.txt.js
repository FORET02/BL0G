import { full } from '../lib/feed.js';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${full('sitemap-index.xml')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
