import { defineConfig } from 'astro/config';
import { SITE } from './src/site.mjs';

export default defineConfig({
  site: `https://${SITE.owner.toLowerCase()}.github.io`,
  base: `/${SITE.repo}`,
  trailingSlash: 'always',
  vite: {
    // 작은 파일도 따로 내보냅니다. 페이지 안에 끼워 넣은 코드는 실행을 막아 두었기 때문입니다.
    build: { assetsInlineLimit: 0 },
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }
  }
});
