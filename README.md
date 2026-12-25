# FORET 로그

보안과 개발을 공부하며 정리하는 기술 블로그입니다.

- 블로그: https://foret02.github.io/BL0G/
- 글쓰기: https://foret02.github.io/BL0G/write/ (블로그 주인의 GitHub 키가 있어야 열립니다)

## 글이 올라가는 방식

글쓰기 화면에서 글을 올리면 `src/content/posts`에 저장되고, GitHub Actions가 블로그를 다시 만들어 GitHub Pages에 올립니다. 키는 이 저장소의 코드에 들어 있지 않습니다.

## 폴더

| 폴더 | 들어 있는 것 |
|---|---|
| `src/content/posts` | 글과 글에 넣은 사진, 첨부 파일 |
| `src/data` | 카테고리와 사진 이름 |
| `src/ui` | 홈, 글, 글쓰기 화면 |
| `src/lib` | 글 형식 바꾸기, GitHub에 저장하기 |
| `src/assets` | 블로그에 쓰는 그림 |

## 내 컴퓨터에서 보기

Node.js 22.23.4 이상이 필요합니다.

```
npm ci
npm run dev
```

## 그림

우주먼지 캐릭터 그림의 권리는 원작자에게 있습니다.
