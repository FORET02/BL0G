// 구글 서치 콘솔에 등록한 주소라서 이름을 바꾸지 않습니다.
import { full, xml } from '../lib/feed.js';
export const GET = () => xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${full('sitemap-0.xml')}</loc></sitemap></sitemapindex>\n`);
