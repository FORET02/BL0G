// 이 기기에만 두는 것: 쓰던 글, 그리고 잠가 둔 키
import { KEYBOX } from './me.js';
const open = () => new Promise((ok, no) => { const r = indexedDB.open('foret-write', 1); r.onupgradeneeded = () => r.result.createObjectStore('drafts', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let db; const run = async (mode, fn) => { const d = await (db ??= open().catch((e) => { db = null; throw e; })); return new Promise((ok, no) => { const t = d.transaction('drafts', mode), r = fn(t.objectStore('drafts')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
export const drafts = { put: (d) => run('readwrite', (s) => s.put(d)), all: () => run('readonly', (s) => s.getAll()), drop: (id) => run('readwrite', (s) => s.delete(id)) };

// 키를 기억할 때는 비밀번호로 잠가서 둡니다. 비밀번호는 어디에도 저장하지 않습니다.
const NAME = KEYBOX, b64 = (a) => btoa(String.fromCharCode(...new Uint8Array(a))), un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const derive = async (pass, salt) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600_000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export const vault = {
  has: () => { try { return !!localStorage.getItem(NAME); } catch { return false; } },
  drop: () => { try { localStorage.removeItem(NAME); } catch { /* 저장된 것이 없습니다 */ } },
  async put(key, pass) { const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(pass, salt), new TextEncoder().encode(key)); localStorage.setItem(NAME, JSON.stringify({ salt: b64(salt), iv: b64(iv), data: b64(data) })); },
  async get(pass) { const o = JSON.parse(localStorage.getItem(NAME)); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(o.iv) }, await derive(pass, un64(o.salt)), un64(o.data))); }
};
