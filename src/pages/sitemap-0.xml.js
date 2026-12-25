import { full, postUrl, safe, xml } from '../lib/feed.js';
import { allPosts, cats } from '../lib/posts.js';
export async function GET() {
  const posts = await allPosts(), one = (url, day) => `<url><loc>${safe(url)}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}</url>`, used = cats.filter((c) => posts.some((p) => p.cat.id === c.id));
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[one(full(), posts[0]?.at.slice(0, 10)), ...used.map((c) => one(full(`category/${encodeURIComponent(c.id)}/`))), ...posts.map((p) => one(postUrl(p.slug), p.at.slice(0, 10)))].join('\n')}\n</urlset>\n`);
}
