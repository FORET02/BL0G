import { full, postUrl, safe, xml } from '../lib/feed.js';
import { allPosts } from '../lib/posts.js';
import { SITE } from '../site.mjs';
export async function GET() {
  const items = (await allPosts()).slice(0, 30).map((p) => `<item><title>${safe(p.title)}</title><link>${safe(postUrl(p.slug))}</link><guid isPermaLink="true">${safe(postUrl(p.slug))}</guid><description>${safe(safe(p.desc))}</description><category>${safe(p.cat.label)}</category><pubDate>${new Date(p.at).toUTCString()}</pubDate></item>`);
  return xml(`<rss version="2.0"><channel><title>${safe(SITE.name)}</title><link>${full()}</link><description>${safe(SITE.about)}</description><language>ko</language>\n${items.join('\n')}\n</channel></rss>\n`);
}
