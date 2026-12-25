import { render, h } from 'preact';
import { REAL } from '../lib/github.js';
import { Writer } from '../ui/Writer.jsx';
const app = document.getElementById('app');
// 다른 사이트가 이 화면을 끼워 넣어 단추를 대신 누르게 하지 못하도록, 진짜 블로그에서는 혼자 열렸을 때만 보입니다.
if (REAL && window.top !== window) app.textContent = '이 화면은 다른 화면 안에서 열 수 없습니다.';
else { app.textContent = ''; render(h(Writer), app); }
