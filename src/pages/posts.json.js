// 글쓰기 화면의 "내 글"이 읽는 목록입니다. sum은 방금 올린 글이 나타났는지 확인할 때 씁니다.
import { allPosts } from '../lib/posts.js';
export const GET = async () => new Response(JSON.stringify((await allPosts()).map((p) => ({ slug: p.slug, title: p.title, date: p.date, cat: p.cat.id, tags: p.tags, dust: p.dust, sum: p.sum }))));
