// 카테고리에 쓴 내 사진을 그림 파일로 만듭니다.
import { CATEGORIES } from '../../site.mjs';
import { own, fileOf } from '../../lib/stand.js';
export const getStaticPaths = () => CATEGORIES.filter((c) => own(c.pic)).map((c) => ({ params: { file: fileOf(c) }, props: { pic: c.pic } }));
export const GET = ({ props }) => { const [head, body] = props.pic.split(','); return new Response(Buffer.from(body, 'base64'), { headers: { 'Content-Type': head.slice(5, -7) } }); };
