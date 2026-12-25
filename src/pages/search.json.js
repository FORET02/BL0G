import { allPosts } from '../lib/posts.js';
export const GET = async () => new Response(JSON.stringify(Object.fromEntries((await allPosts()).map((p) => [p.slug, p.text]))));
