// 화면이 그려지기 전에 밝은 화면인지 어두운 화면인지 정합니다.
try { if (localStorage.getItem('foret-dark') === 'on') document.documentElement.dataset.dark = 'on'; } catch (e) { /* 저장을 막아 둔 브라우저에서는 밝은 화면으로 둡니다 */ }
