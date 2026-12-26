import categories from './data/categories.json';

export const SITE = {
  // 글 목록 한 쪽에 보일 글 수
  perPage: 8,
  owner: 'FORET02',
  repo: 'BL0G',
  // "나만 보기" 글을 두는 비공개 저장소입니다. 이 저장소는 블로그로 만들어지지 않고, 내 키가 있어야만 읽을 수 있습니다.
  hidden: 'foret-private',
  branch: 'main',
  workflow: 'deploy.yml',
  // 저장 기록에 남는 이름과 이메일입니다. 기록 끝의 Signed-off-by에도 씁니다.
  author: { name: 'FORET02', email: 'doeun1101@gmail.com' },
  name: 'FORET 로그',
  who: 'FORET',
  hello: '안녕하세요, FORET입니다',
  about: '보안과 개발을 공부하며 알게 된 것과 일상을 적고 있습니다.',
  // "소개 더 보기"를 누르면 나오는 줄입니다. 비워 두면 단추가 나오지 않습니다.
  more: [
    { k: '이 블로그는', v: '보안과 개발 이야기부터 일상, 잡담, 그 밖의 이것저것까지 편하게 적는 블로그입니다.' },
    { k: 'GitHub', v: 'github.com/FORET02', href: 'https://github.com/FORET02' }
  ],
  footer: '보안과 개발, 일상과 잡담을 적는 블로그입니다.',
  // 댓글(Giscus): giscus.app에서 받은 값을 저장소 설정(Variables)에 PUBLIC_GISCUS_... 이름으로 넣으면 글 아래에 댓글이 나옵니다.
  comments: {
    repo: import.meta.env?.PUBLIC_GISCUS_REPO ?? '',
    repoId: import.meta.env?.PUBLIC_GISCUS_REPO_ID ?? '',
    category: import.meta.env?.PUBLIC_GISCUS_CATEGORY ?? '',
    categoryId: import.meta.env?.PUBLIC_GISCUS_CATEGORY_ID ?? ''
  },
  // 구글 검색에 블로그 주인으로 등록할 때 받은 값입니다. 저장소 설정(Variables)에서 가져옵니다.
  google: import.meta.env?.PUBLIC_GOOGLE_SITE_VERIFICATION ?? '',
  api: import.meta.env?.PUBLIC_API ?? 'https://api.github.com',
  // 내 컴퓨터에서 연습할 때만 값이 들어 있습니다. 실제 블로그에서는 비어 있습니다.
  practice: import.meta.env?.PUBLIC_PRACTICE ?? ''
};

export const CATEGORIES = categories;
