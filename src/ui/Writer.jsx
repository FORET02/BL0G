// 글쓰기 화면. 블로그 주인만 여는 화면이고, 방문자가 보는 페이지에는 들어가지 않습니다.
import { Component, Fragment } from 'preact';
import { SITE, CATEGORIES } from '../site.mjs';
import { dress, nextLook, dust as basic, TINTS } from '../lib/looks.js';
import { wear as suit, stand, own as mineOnly, STANDS } from '../lib/stand.js';
import { toMd, fromMd, head, splitHead, bare, veil, words, host, videoId } from '../lib/format.js';
import { sum } from '../lib/sum.js';
import { REAL, connect, readPost, readPicture, readCategories, readAlone, save, saveCategory, known, listPosts, watch, say, Problem } from '../lib/github.js';
import { drafts, vault } from '../lib/device.js';
import { me, VISITOR } from '../lib/me.js';
import { store, keep, keepPhoto, addPhoto, cover as blackOut, used, swap, names, cut, alike, tiny } from '../lib/photos.js';
import { PHOTOS, HUES, hueOf, photo, photoName, autoPhoto } from '../lib/pool.js';
import { BASE, Logo, Moon, HeroPic, copyText } from './parts.jsx';
import { Blocks } from './Blocks.jsx';

const PRACTICE = !!SITE.practice && !REAL && !VISITOR;
const KEYPAGE = `https://github.com/settings/personal-access-tokens/new?name=${SITE.repo}-write&expires_in=30&contents=write`;
const PILL = 'height: 48px; padding: 0 20px; border: 0; border-radius: 24px; font-size: 17px; font-weight: 700; ';
const tone = (on) => (on ? 'background: var(--ink); color: var(--bg)' : 'background: var(--chip); color: var(--ink)');
const LABEL = 'display: block; padding: 0 4px 2px; font-size: 16px; font-weight: 700; color: var(--sub)';

const Field = ({ label, value, type, weight = 700 }) => <label style="display: block; margin-bottom: 8px"><span style={LABEL}>{label}</span><input type="text" class="fld" value={value} onInput={type} style={`box-sizing: border-box; width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font: ${weight} 17px var(--sans)`} /></label>;
// 파일을 고르는 단추
const Button = ({ label, pick, accept = label.includes('사진') ? 'image/*' : undefined, many = false, soft = false }) => <label class="filebtn" style={`position: relative; display: inline-flex; align-items: center; margin-bottom: 8px; box-sizing: border-box; overflow: hidden; ${PILL}${soft ? 'margin-top: 12px; background: var(--bg); color: inherit' : tone(true)}`}>{label}<input type="file" accept={accept} multiple={many} onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) pick(files); }} aria-label={label} style="position: absolute; inset: 0; opacity: 0; cursor: pointer; font-size: 0" /></label>;

// 사진 위를 끌면 그 네모를 검은색으로 덮습니다
class MaskPad extends Component {
  state = { box: null };
  spot = (e) => { const r = e.currentTarget.getBoundingClientRect(), on = (v) => Math.min(1, Math.max(0, v)); return [on((e.clientX - r.left) / r.width), on((e.clientY - r.top) / r.height)]; };
  render({ src, hide }, { box }) {
    const area = box && [Math.min(box[0], box[2]), Math.min(box[1], box[3]), Math.abs(box[0] - box[2]), Math.abs(box[1] - box[3])];
    return (
      <div class="maskpad" onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); const p = this.spot(e); this.setState({ box: [...p, ...p] }); }} onPointerMove={(e) => { if (this.state.box) { const p = this.spot(e); this.setState(({ box: b }) => (b ? { box: [b[0], b[1], ...p] } : {})); } }} onPointerUp={(e) => { if (!box) return; const p = this.spot(e), a = [Math.min(box[0], p[0]), Math.min(box[1], p[1]), Math.abs(box[0] - p[0]), Math.abs(box[1] - p[1])]; this.setState({ box: null }); if (a[2] > 0.005 && a[3] > 0.005) hide(a); }} onPointerCancel={() => this.setState({ box: null })}>
        <img src={src} alt="" draggable={false} />{area && <span style={`left: ${area[0] * 100}%; top: ${area[1] * 100}%; width: ${area[2] * 100}%; height: ${area[3] * 100}%`} />}
      </div>
    );
  }
}

const Pictures = (b) => (
  <>
    <div style="display: flex; flex-wrap: wrap; gap: 6px">
      {b.kind === 'pair' ? <><Button label="바뀌기 전 사진 고르기" pick={b.pickOne('before')} /><Button label="바뀐 뒤 사진 고르기" pick={b.pickOne('after')} /></> : <Button label={b.kind === 'imgs' ? '사진 더 넣기' : b.src ? '다른 사진으로 바꾸기' : '사진 고르기'} pick={b.pick} many />}
      {b.kind === 'img' && b.src && <><button type="button" onClick={b.flipHide} aria-pressed={b.hiding ? 'true' : 'false'} style={PILL + tone(b.hiding)}>{b.hiding ? '다 가렸어요' : '일부 가리기'}</button>{b.sizes.map((z) => <button key={z.name} type="button" onClick={z.pick} aria-pressed={z.on ? 'true' : 'false'} style={PILL + tone(z.on)}>{z.name}</button>)}</>}
    </div>
    {b.hiding && <><p style="margin: 0 4px 10px; font-size: 16px; color: var(--sub)">가릴 곳을 끌어서 고르세요. 가린 부분은 사진에서 완전히 지워지고, 되돌리기를 누르면 돌아옵니다.{b.old && ' 이미 올린 사진은 GitHub의 지난 기록에 원래 모습이 남아 있습니다.'}</p><MaskPad src={b.src} hide={b.hide} /></>}
    {b.kind === 'imgs' && b.pics.length > 0 && <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px">{b.pics.map((p, n) => <button key={p + n} type="button" onClick={() => b.dropPic(n)} aria-label={`${n + 1}번째 사진 빼기`} style="position: relative; width: 96px; height: 96px; padding: 0; border: 0; border-radius: 16px; overflow: hidden; background: var(--chip)"><img src={p} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /><span aria-hidden="true" style="position: absolute; right: 4px; top: 4px; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 15px; background: var(--solid); color: #ffffff"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></span></button>)}</div>}
    {b.kind === 'img' && <Field label="무엇이 보이는 사진인가요 (화면 낭독기와 검색이 읽습니다)" value={b.alt} type={b.typeAlt} weight={500} />}
    <Field label="사진 아래에 적을 말" value={b.cap} type={b.typeCap} weight={500} />
  </>
);

const Drafts = ({ drafts: list, newPost, ownNote, seeOwn }) => {
  const card = (d) => (
    <div key={d.id} style="display: flex; flex-wrap: wrap; align-items: center; border-radius: 22px; background: var(--chip)">
      <button type="button" onClick={d.open} aria-pressed={d.now ? 'true' : 'false'} style="flex: 1 1 180px; min-width: 0; display: flex; align-items: center; gap: 14px; min-height: 84px; padding: 12px 6px 12px 18px; border: 0; border-radius: 22px; background: transparent; color: inherit; text-align: left"><span aria-hidden="true" style={`flex: none; width: 20px; height: 48px; border-radius: 10px; background: ${d.ground}`} /><span style="min-width: 0; line-height: 1.45"><span style="display: block; font-size: 18px; font-weight: 800">{d.title}</span><span style="display: block; font-size: 16px; color: var(--sub)">{d.meta}</span></span></button>
      {(d.view || d.drop) && <span style="flex: none; display: flex; gap: 6px; margin: 0 12px 0 auto; padding: 6px 0">
        {d.view && <button type="button" onClick={d.view} aria-label={`${d.title} 읽기`} style="height: 48px; padding: 0 16px; border: 0; border-radius: 24px; background: var(--bg); color: inherit; font-size: 16px; font-weight: 700">읽기</button>}
        {d.drop && <button type="button" onClick={d.sure ? d.drop : d.ask} aria-label={`${d.title} ${d.sure ? '정말 지우기' : '지우기'}`} style={`height: 48px; padding: 0 16px; border: 0; border-radius: 24px; font-size: 16px; font-weight: 700; ${d.sure ? 'background: #f6b9b1; color: #1d1d1f' : 'background: var(--bg); color: inherit'}`}>{d.sure ? '정말 지우기' : '지우기'}</button>}
      </span>}
    </div>
  );
  return (
    <section aria-label="내 글" style="padding: 8px var(--edge) 28px">
      {ownNote && <div role="status" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-bottom: 20px"><span style="flex: 1 1 300px">나만 보는 글 목록을 읽지 못했습니다. {ownNote}</span><button type="button" onClick={seeOwn} style={PILL + tone(false)}>다시 확인하기</button></div>}
      {[['', '쓰고 있는 글'], ['alone', '나만 보는 글'], ['post', '모두 보는 글']].map(([k, name]) => { const some = list.filter((d) => (d.group ?? '') === k); return (!k || some.length > 0) && (
        <div key={k} style="margin-bottom: 24px">
          <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 800; line-height: 1.4">{name}{k && ' ' + some.length}</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); gap: 12px">
            {!k && <button type="button" onClick={newPost} style="min-height: 84px; padding: 12px 18px; border: 0; border-radius: 22px; background: var(--solid); color: #ffffff; font-size: 18px; font-weight: 800">새 글 쓰기</button>}
            {some.map(card)}
          </div>
        </div>
      ); })}
    </section>
  );
};

// 카테고리를 만들고 꾸미는 창. 왼쪽에 홈에서 보일 모습이 바로 나옵니다.
class Maker extends Component {
  componentDidMount() { this.box.showModal(); if (!this.props.maker.old) this.box.querySelector('input[type=text]').focus(); document.documentElement.style.overflow = 'hidden'; }
  componentWillUnmount() { document.documentElement.style.overflow = ''; }
  render({ maker: m }) {
    const head = 'margin: 0 0 10px; font-size: 20px; font-weight: 800; line-height: 1.4', shut = () => { if (!m.busy) m.shut(); };
    return (
      <dialog class="album maker" ref={(b) => { this.box = b; }} onCancel={(e) => { e.preventDefault(); shut(); }} onClose={m.shut} onClick={(e) => { if (e.target === this.box) shut(); }} aria-labelledby="maker-t">
        <form class="albumin" onSubmit={(e) => { e.preventDefault(); if (m.busy) return; m.go(); if (m.bad) this.box.querySelector('input[type=text]').focus(); }}>
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px"><h2 id="maker-t" class="fat" style="margin: 0; font-size: clamp(26px, 3vw, 34px); line-height: 1.3">{m.old ? '카테고리 꾸미기' : '새 카테고리 만들기'}</h2><button type="button" onClick={shut} style={PILL + tone(false)}>닫기</button></div>
          <div class="makerow">
            <div class="makeshow">
              <div class="maketile" style={`background: ${m.ground}`}><span class="fat" style="position: relative; z-index: 1; display: block; font-size: 30px; line-height: 1.25; overflow-wrap: anywhere">{m.label.trim() || '카테고리 이름'}</span><span style="position: relative; z-index: 1; font-size: 17px; font-weight: 700">글 {m.count}개</span>{m.img && <img class={m.fill ? 'fill' : 'makedust'} src={m.img} alt="" />}</div>
              <p style="margin: 10px 4px 0; font-size: 16px; color: var(--sub)">{m.live ? '저장하면 잠시 뒤 홈에서도 바뀝니다.' : '홈에는 이 카테고리에 첫 글을 올릴 때 나타납니다.'}</p>
            </div>
            <div style="flex: 1 1 340px; min-width: 0">
              <label style="display: block; margin-bottom: 22px"><span style="display: block; margin-bottom: 8px; font-size: 20px; font-weight: 800">이름</span><input type="text" data-own class="fld" value={m.label} maxlength="24" onInput={m.type} style="box-sizing: border-box; width: 100%; height: 52px; padding: 0 18px; border: 0; border-radius: 18px; background: var(--chip); color: inherit; font: 700 19px var(--sans)" /></label>
              <h3 style={head}>바탕색</h3>
              <div role="group" aria-label="바탕색" class="maketints">{m.tints.map((c) => <button key={c.id} type="button" onClick={c.pick} aria-pressed={c.on ? 'true' : 'false'} style={`background: ${c.ground}`}>{c.name}</button>)}</div>
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; margin: 22px 0 8px"><h3 style={head + '; margin: 0'}>그림</h3><Button label={m.isMine ? '다른 내 사진 올리기' : '내 사진 올리기'} accept="image/*" pick={m.mine} /></div>
              <div role="group" aria-label="우주먼지 색" style="display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px">{m.hues.map((h) => <button key={h.name} type="button" onClick={h.pick} aria-pressed={h.on ? 'true' : 'false'} style={PILL + 'padding: 0 16px; ' + tone(h.on)}>{h.name}</button>)}</div>
              <div class="albumlist makelist">{m.list.map((p) => <button key={p.id} type="button" onClick={p.pick} aria-pressed={p.on ? 'true' : 'false'} aria-label={p.name + ' 고르기'} title={p.name}><img src={p.src} alt="" width="200" height="200" loading="lazy" style={`background: ${m.ground}`} /></button>)}</div>
            </div>
          </div>
          <div class="makefoot">
            <p role="alert" style="flex: 1 1 100%; margin: 0; font-weight: 700">{m.note}</p>
            <button type="submit" aria-disabled={m.busy ? 'true' : undefined} style={GO + 'background: var(--ink); color: var(--bg)'}>{m.busy ? '저장하는 중입니다' : m.live ? '저장하기' : m.old ? '바꾸기' : '만들기'}</button>
            {m.empty && !m.busy && <button type="button" onClick={m.drop} style={GO + (m.sure ? 'background: #f6b9b1; color: #1d1d1f' : 'background: var(--chip); color: inherit')}>{m.sure ? '정말 지우기' : '카테고리 지우기'}</button>}
          </div>
        </form>
      </dialog>
    );
  }
}

// 글 화면에서 "삭제하기"를 누르고 왔을 때 한 번 더 묻는 창. 여기서 눌러야만 지워집니다.
class Bye extends Component {
  componentDidMount() { this.box.showModal(); document.documentElement.style.overflow = 'hidden'; }
  componentWillUnmount() { document.documentElement.style.overflow = ''; }
  gone = (b) => ['sent', 'done', 'late'].includes(b.step);
  // 단추가 바뀌면 누르던 자리가 없어지므로, 바뀐 제목으로 옮겨 줍니다.
  componentDidUpdate({ bye: a }) { const b = this.props.bye; if (a.step !== b.step && !(this.gone(a) && this.gone(b))) this.head.focus(); }
  leave = () => { const b = this.props.bye; if (this.gone(b)) b.fresh(); else if (b.step !== 'busy') location.href = b.back; };
  // Esc를 두 번 누르면 브라우저가 막을 새 없이 창을 닫습니다. 지우는 중이면 결과를 볼 수 있게 다시 엽니다.
  shut = () => { if (this.props.bye.step === 'busy') this.box?.showModal(); else this.leave(); };
  render({ bye: b }) {
    const wide = GO + 'justify-content: center; flex: 1 1 200px; min-height: 60px; height: auto; border-radius: 30px; ', busy = b.step === 'busy', gone = this.gone(b);
    return (
      <dialog class="album bye" ref={(x) => { this.box = x; }} onCancel={(e) => { e.preventDefault(); this.leave(); }} onClose={this.shut} aria-labelledby="bye-t" aria-describedby="bye-n bye-d">
        <div class="albumin">
          <h2 id="bye-t" tabindex="-1" autofocus ref={(x) => { this.head = x; }} class="fat" style="margin: 0 0 16px; font-size: clamp(28px, 3.4vw, 38px); line-height: 1.3">{gone ? '글을 삭제했습니다' : busy ? '삭제하고 있습니다' : '이 글을 삭제할까요?'}</h2>
          <p id="bye-n" style="margin: 0 0 14px; padding: 16px 20px; border-radius: 20px; background: var(--chip); font-size: 20px; font-weight: 800; line-height: 1.45; overflow-wrap: anywhere">{b.title}</p>
          <p id="bye-d" role="status" style="margin: 0 4px 22px; line-height: 1.65">{b.text}</p>
          {b.error && <p role="alert" style="margin: 0 0 22px; padding: 14px 20px; border-radius: 18px; background: #eedb58; color: #1d1d1f; font-weight: 700; line-height: 1.5">{b.error}</p>}
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            {gone ? <><a href={BASE} style={wide + 'background: var(--ink); color: var(--bg)'}>홈으로</a><button type="button" onClick={b.fresh} style={wide + 'background: var(--chip); color: inherit'}>새 글 쓰기</button></>
              : <><button type="button" onClick={b.go} aria-disabled={busy ? 'true' : 'false'} style={wide + (busy ? 'background: var(--chip); color: var(--sub)' : 'background: #f6b9b1; color: #1d1d1f')}>{busy ? '잠시만 기다려 주세요' : '삭제하기'}</button>{!busy && <a href={b.back} style={wide + 'background: var(--chip); color: inherit'}>그만두기</a>}</>}
          </div>
        </div>
      </dialog>
    );
  }
}

// 우주먼지를 고르는 창. 색을 누르면 그 색의 사진만 나옵니다.
class Shelf extends Component {
  componentDidMount() { this.box.showModal(); this.box.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); document.documentElement.style.overflow = 'hidden'; }
  componentWillUnmount() { document.documentElement.style.overflow = ''; }
  render({ hues, shelf, shutShelf }) {
    return (
      <dialog class="album" ref={(b) => { this.box = b; }} onClose={shutShelf} onClick={(e) => { if (e.target === this.box) this.box.close(); }} aria-labelledby="shelf-t">
        <div class="albumin">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><h2 id="shelf-t" class="fat" style="margin: 0; font-size: clamp(26px, 3vw, 34px); line-height: 1.3">우주먼지 고르기</h2><button type="button" onClick={() => this.box.close()} style={PILL + tone(false)}>닫기</button></div>
          <div role="group" aria-label="색" style="display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0">{hues.map((h) => <button key={h.name} type="button" onClick={h.pick} aria-pressed={h.on ? 'true' : 'false'} style={PILL + 'padding: 0 16px; ' + tone(h.on)}>{h.name}</button>)}</div>
          <div class="albumlist">{shelf.map((p) => <button key={p.id} type="button" onClick={() => { p.pick(); this.box.close(); }} aria-pressed={p.on ? 'true' : 'false'} aria-label={p.name + ' 고르기'} title={p.name}><img src={p.src} alt="" width="200" height="200" loading="lazy" /></button>)}</div>
        </div>
      </dialog>
    );
  }
}

const BOX = 'box-sizing: border-box; width: 100%; height: 54px; padding: 0 18px; border: 0; border-radius: 16px; background: var(--bg); color: inherit; font-size: 17px; font-weight: 700';
const Secret = ({ label, value, type }) => <label style="display: block"><span style="display: block; padding: 0 4px 4px; font-weight: 700">{label}</span><input type="password" class="mono" value={value} onInput={type} autocomplete="off" spellcheck={false} autocapitalize="off" style={BOX} /></label>;
const Gate = (v) => {
  const unlock = v.stored && v.locked;
  return (
    <form onSubmit={v.link} style="flex: 1 1 min(100%, 440px); min-width: 0; display: flex; flex-direction: column; gap: 16px">
      {unlock ? <Secret label="이 기기에 정해 둔 비밀번호" value={v.passText} type={v.typePass} /> : <>
        <label style="display: block"><span style="display: block; padding: 0 4px 4px; font-weight: 700">블로그 저장소</span><input type="text" readOnly class="mono" value={`${SITE.owner}/${SITE.repo}`} style={BOX} /></label>
        <Secret label="GitHub에서 만든 키" value={v.keyText} type={v.typeKey} />
        <div role="group" aria-label="키를 기억하는 곳" style="display: flex; flex-wrap: wrap; gap: 8px">{v.keeps.map((k) => <button key={k.name} type="button" onClick={k.pick} aria-pressed={k.on ? 'true' : 'false'} style={PILL + (k.on ? tone(true) : 'background: var(--bg); color: var(--ink)')}>{k.name}</button>)}</div>
        {v.keep === 'device' && <Secret label="이 기기에서 쓸 비밀번호 (10자 이상)" value={v.passText} type={v.typePass} />}
      </>}
      <p style="margin: 0 4px; font-size: 17px">{unlock ? '비밀번호를 잊었다면 저장한 키를 지우고 GitHub에서 새 키를 만들어 연결하면 됩니다.' : v.keep === 'tab' ? '글쓰기 화면을 닫거나 다른 화면으로 가면 키를 잊습니다. 다음에 쓸 때 다시 붙여넣어야 하니, 만든 키를 비밀번호 관리 앱에 두세요.' : '키를 비밀번호로 잠가서 이 기기에 둡니다. 다음부터는 이 기기의 홈에 "글쓰기" 버튼이 나타나고, 비밀번호만 넣으면 열립니다. 내 컴퓨터나 내 휴대폰에서만 고르세요.'}</p>
      {v.gateNote && <p role="alert" style="margin: 0; padding: 14px 20px; border-radius: 18px; background: #eedb58; color: #1d1d1f; font-weight: 700; line-height: 1.5">{v.gateNote}</p>}
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        <button type="submit" disabled={v.busy} style="flex: 1 1 220px; min-height: 64px; padding: 12px 26px; border: 0; border-radius: 32px; background: var(--ink); color: var(--bg); font-size: 20px; font-weight: 800">{v.busy ? '연결하는 중입니다' : unlock ? '열기' : v.linkGo}</button>
        {unlock && <button type="button" onClick={v.forget} style="flex: none; min-height: 64px; padding: 12px 26px; border: 0; border-radius: 32px; background: var(--bg); color: inherit; font-size: 18px; font-weight: 700">저장한 키 지우기</button>}
        {v.unlocked ? <button type="button" onClick={v.again} style="flex: none; min-height: 64px; padding: 12px 26px; border: 0; border-radius: 32px; background: var(--bg); color: inherit; font-size: 18px; font-weight: 700">돌아가기</button> : <a href={BASE} style="display: flex; align-items: center; justify-content: center; box-sizing: border-box; flex: none; min-height: 64px; padding: 12px 26px; border-radius: 32px; background: var(--bg); color: inherit; font-size: 18px; font-weight: 700">홈으로</a>}
      </div>
    </form>
  );
};

const GO = 'display: flex; align-items: center; height: 54px; padding: 0 26px; border: 0; border-radius: 27px; font-size: 18px; font-weight: 700; ';
const Sent = ({ job, ground, dust: img, catText, again, retry, seeAlone, postHref, newPost }) => {
  const { step, error, late, changed, alone, hide, name } = job, done = !error && step === (alone && !hide ? 1 : 3), strong = GO + 'background: var(--ink); color: var(--bg)', weak = GO + 'background: var(--bg); color: inherit';
  const rows = alone ? ['글과 사진을 나만 보는 저장소에 저장합니다.', ...(hide ? ['블로그 저장소에서 글을 지웁니다.', 'GitHub가 글을 뺀 블로그를 다시 만듭니다.'] : [])] : ['글과 사진을 GitHub에 저장합니다.', 'GitHub가 블로그를 다시 만듭니다.', `홈, ${catText}, 검색에 글이 나타납니다.`];
  const title = error ? (late ? (alone ? '아직 끝나지 않았습니다' : 'GitHub에는 저장됐습니다') : alone ? '저장하지 못했습니다' : '올리지 못했습니다') : done ? (alone ? '나만 보는 글로 저장했습니다' : '글이 올라갔습니다') : step ? (alone ? '블로그에서 지우고 있습니다' : '블로그를 다시 만들고 있습니다') : '글을 보내고 있습니다';
  const text = error || (done ? (alone ? (hide ? '블로그에서는 사라졌습니다. 예전에 올린 내용은 GitHub의 지난 기록에 남아 있습니다.' + (name ? ` 카테고리 이름 "${name}"도 홈에 남아 있으니, 필요 없으면 "카테고리 꾸미기"에서 지워 주세요.` : '') : '블로그에는 나오지 않습니다. "내 글"에서 언제든 다시 열어 볼 수 있습니다.') : '이제 누구나 이 글을 볼 수 있습니다.') : step ? (alone ? '다 지울 때까지는 다른 사람도 볼 수 있습니다. 끝날 때까지 이 창을 닫지 마세요.' : PRACTICE ? '연습용 블로그라서 1분 안에 끝납니다.' : '길면 10분쯤 걸립니다. 이 창은 닫아도 됩니다.') : '다 보낼 때까지 창을 닫지 마세요.');
  return (
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px clamp(28px, 5vw, 72px)">
      <img class="sentdust" src={img} alt="" style="flex: none; width: clamp(180px, 24vw, 300px); height: auto; display: block; margin-bottom: calc(-1 * clamp(44px, 6vw, 80px)); align-self: flex-end" />
      <div style="flex: 1 1 min(100%, 380px); min-width: 0">
        <h2 id="ready-t" tabindex="-1" class="fat" style="margin: 0 0 14px; font-size: clamp(32px, 3.4vw, 46px); line-height: 1.25">{title}</h2>
        <p role="status" style="margin: 0 0 14px">{text}</p>
        <ol style="list-style: none; margin: 0 0 24px; padding: 0; display: flex; flex-direction: column; gap: 8px">{rows.map((t, i) => <li key={i} style={`display: flex; align-items: flex-start; gap: 14px; ${i > step ? 'color: var(--sub)' : ''}`}><span aria-hidden="true" style={`flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 16px; background: ${i < step ? 'var(--solid)' : i === step && !error ? ground : 'var(--bg)'}; color: ${i < step ? '#ffffff' : i === step && !error ? '#1d1d1f' : 'inherit'}; font-weight: 800; line-height: 1`}>{i < step ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.500l5.500 5.500L20 6.500" /></svg> : i + 1}</span><span style="min-width: 0; font-weight: 700">{t}</span></li>)}</ol>
        <div style="display: flex; flex-wrap: wrap; gap: 8px">
          {done && !alone && <><a href={postHref} style={strong}>올린 글 보기</a><a href={BASE} style={weak}>홈에서 보기</a></>}
          {done && alone && <button type="button" onClick={seeAlone} style={strong}>글 읽기</button>}
          {error && job.again && <button type="button" onClick={job.again} style={strong}>블로그에서 다시 지우기</button>}
          {error && !late && !changed && <button type="button" onClick={retry} style={strong}>{alone ? '다시 저장하기' : '다시 올리기'}</button>}
          {(done || error) && <button type="button" onClick={again} style={changed ? strong : weak}>다시 고치기</button>}
          {done && <button type="button" onClick={newPost} style={weak}>새 글 쓰기</button>}
        </div>
      </div>
    </div>
  );
};

// 넣을 수 있는 형식: [이름, 아이콘, 처음 값, 찾을 때 쓰는 다른 말]
const T = {
  text: ['글', 'M5 6h14M5 12h14M5 18h9', { v: '' }, '문단 본문'],
  h2: ['소제목', 'M5 5v14M15 5v14M5 12h10', { v: '' }, '제목 heading'],
  h3: ['작은 제목', 'M6 8v11M14 8v11M6 13.500h8', { v: '' }, '제목'],
  list: ['목록', 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', { v: '' }, '리스트 점'],
  check: ['할 일', 'M4 5h16v14H4zM8 12l3 3 5-6', { rows: [['', '']] }, '체크리스트 확인'],
  quote: ['인용', 'M5 17c3 0 5-2 5-5V7H5v5h5M14 17c3 0 5-2 5-5V7h-5v5h5', { v: '', from: '' }, '따옴표'],
  fold: ['접는 글', 'M5 9l7 7 7-7', { title: '제목', v: '' }, '토글 펼치기 더보기'],
  secret: ['가린 답', 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM5 19L19 5', { title: '눌러서 정답 보기', v: '' }, '스포일러 플래그 정답'],
  foot: ['각주', 'M4 8h9M4 13h9M4 18h6M18 4v7M16 5.500L18 4', { v: '', from: '' }, '주석 출처'],
  code: ['코드', 'M8 7l-5 5 5 5M16 7l5 5-5 5', { file: '', lang: 'PowerShell', mark: '', v: '' }, 'code 소스'],
  diff: ['바뀐 줄', 'M12 4v8M8 8h8M8 19h8', { file: '', lang: '설정 파일', mark: '', v: '- \n+ ' }, '비교 diff 수정'],
  term: ['명령어', 'M4 6l6 6-6 6M12 19h8', { file: '터미널', v: '$ ' }, '터미널 로그 결과'],
  tabs: ['탭', 'M3 9h18v11H3zM3 9V4h8v5', { rows: [['윈도우', ''], ['리눅스', '']] }, '운영체제'],
  info: ['참고', 'M12 11v6M12 7h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', { type: 'note', kind: 'info', v: '' }, '강조 콜아웃 상자'],
  tip: ['팁', 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z', { type: 'note', kind: 'tip', v: '' }, '강조 콜아웃 상자'],
  warn: ['주의', 'M12 4l9 16H3zM12 10v5M12 17.500h.01', { type: 'note', kind: 'warn', v: '' }, '강조 콜아웃 상자 경고'],
  danger: ['위험', 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16h.01', { type: 'note', kind: 'danger', v: '' }, '강조 콜아웃 상자 경고'],
  img: ['사진', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', { src: '', alt: '', cap: '', size: 'mid' }, '이미지 캡처 스크린샷'],
  imgs: ['여러 장', 'M3 8h12v12H3zM7 8V4h14v12h-6', { pics: [], cap: '' }, '사진 여러 장 이미지 갤러리'],
  pair: ['전후 비교', 'M4 5h16v14H4zM12 5v14', { before: '', after: '', cap: '' }, '사진 이미지 비교'],
  link: ['링크 카드', 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', { url: 'https://', title: '', meta: '' }, '주소 북마크'],
  video: ['영상', 'M4 5h16v14H4zM10 9l5 3-5 3z', { url: '', title: '' }, '유튜브 동영상'],
  file: ['파일', 'M6 3h8l4 4v14H6zM12 10v7M9 14l3 3 3-3', { url: '', title: '', meta: '' }, '첨부 내려받기 pdf'],
  table: ['표', 'M4 5h16v14H4zM4 10h16M10 5v14', { rows: [['', ''], ['', '']] }, '엑셀'],
  time: ['타임라인', 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', { rows: [['', '']] }, '시간 사건 날짜'],
  steps: ['순서', 'M4 5h2v5M4 14h3l-3 5h3M12 7h8M12 17h8', { rows: [['', '']] }, '단계 번호'],
  tree: ['폴더', 'M3 6h6l2 3h10v10H3z', { v: '' }, '구조 파일'],
  flow: ['흐름도', 'M3 9h6v6H3zM15 9h6v6h-6zM9 12h6', { v: '' }, '그림 다이어그램'],
  math: ['수식', 'M18 5H7l6 7-6 7h11', { v: '' }, '공식 암호']
};
const GROUPS = [['h2', 'h3', 'list', 'check', 'quote', 'foot', 'fold', 'secret'], ['code', 'term', 'diff', 'tabs'], ['info', 'tip', 'warn', 'danger'], ['img', 'imgs', 'pair', 'link', 'video', 'file'], ['table', 'time', 'steps', 'flow', 'tree', 'math']];
const TINT = { info: '#8fc3ea', tip: '#a3d3ae', warn: '#eedb58', danger: '#f6b9b1' }, KIND = { info: '참고', tip: '팁', warn: '주의', danger: '위험' };
const LANGS = ['PowerShell', 'Bash', 'Python', 'C', 'JavaScript', 'SQL', 'YARA', 'Sigma', '설정 파일', '글자만'];
const TERMS = { 윈도우: 'windows', 리눅스: 'linux', 이벤트: 'event', 로그온: 'logon', 로그: 'log', 프리패치: 'prefetch', 랜섬웨어: 'ransomware', 권한: 'permission', 패킷: 'packet', 포렌식: 'forensics', 악성코드: 'malware', 침해사고: 'incident', 레지스트리: 'registry', 취약점: 'vulnerability', 암호: 'crypto', 네트워크: 'network', 메모리: 'memory', 풀이: 'writeup' };
const KNOWN = ['랜섬웨어', '침해사고', 'KISA', '윈도우', '로그 분석', 'AI 보안', '개인정보 유출', 'TCP', '와이어샤크', '권한', '명령어', '웹 해킹', 'SQL Injection', '프리패치', 'SIEM', '이벤트 로그', '무차별 대입', 'PowerShell'];
const heads = (...names) => names.flatMap((v) => [{ type: 'h2', v }, { type: 'text', v: '' }]);
const FORMS = {
  issue: { name: '사건 정리', meta: '언제, 어떻게, 얼마나, 대응', cat: 'issue', make: () => [{ type: 'text', v: '' }, { type: 'h2', v: '무슨 일이 있었을까' }, { type: 'time', rows: [['', ''], ['', '']] }, ...heads('어떻게 일어났을까', '피해 규모는 어느 정도일까', '어떻게 대응해야 할까'), { type: 'h2', v: '참고 자료' }, { type: 'link', url: 'https://', title: '', meta: '' }] },
  daily: { name: '일상 기록', meta: '있었던 일, 사진, 느낀 점', cat: 'daily', make: () => [{ type: 'text', v: '' }, { type: 'img', src: '', alt: '', cap: '', size: 'mid' }, ...heads('있었던 일', '느낀 점')] },
  forensic: { name: '포렌식 분석', meta: '증거, 해시, 타임라인, 결과', cat: 'forensic', make: () => [{ type: 'text', v: '' }, { type: 'h2', v: '분석한 증거' }, { type: 'table', rows: [['파일', '해시', '얻은 곳'], ['', '', '']] }, { type: 'h2', v: '시간순으로 정리하기' }, { type: 'time', rows: [['', ''], ['', '']] }, ...heads('분석 과정', '알아낸 것')] },
  study: { name: '공부 노트', meta: '개념, 직접 해 보기, 정리', cat: 'linux', make: () => [...heads('왜 공부했을까', '핵심 개념'), { type: 'h2', v: '직접 해 보기' }, { type: 'term', file: '터미널', v: '$ ' }, ...heads('헷갈렸던 점'), { type: 'note', kind: 'tip', v: '' }] }
};
const IP = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, MAIL = /(?<![\w.])(?!git@)[\w.+-]+@(?:[\w-]+\.)+[A-Za-z]{2,}\b/g, TEL = /(?<!\d)(?:\+82[ -]?|0)1[016789][ .-]?\d{3,4}[ .-]?\d{4}(?!\d)/g, RRN = /\b\d{6}-[1-8]\d{6}\b/g, HOME = /([A-Za-z]:(?:\\{1,2}|\/)(?:[Uu]sers|USERS)(?:\\{1,2}|\/)|\/home\/|\/Users\/)(?!(?:name|Public|PUBLIC|Default|Administrator|All Users)(?![\w.-]))(?:[\w가-힣.-]+(?: [\w가-힣.-]+){1,2}(?=\\)|[\w가-힣.-]+)/g;
const MAC = /^(?:[0-9a-f]{2}:){4,}[0-9a-f]{2}$/i, DOCS = /^(127\.|0\.0\.0\.0|255\.|169\.254\.169\.254)|^(192\.0\.2|198\.51\.100|203\.0\.113)\.|^2001:db8:|@example\.com$|^010-0000-0000$|^000000-/i, IP6 = /\b(?!2001:db8:)(?:f(?:e80|[cd][0-9a-f]{2}):(?::?[0-9a-f]{1,4}){1,7}|(?:[0-9a-f]{1,4}:){2,7}(?::?[0-9a-f]{1,4}){1,6})\b/gi, six = (m) => !MAC.test(m) && (m.split(':').length > 4 || m.includes('::'));
const KEYS = /-----BEGIN [A-Z ]*PRIVATE KEY(?: BLOCK)?-----(?=[\s\S]{0,200}?[A-Za-z0-9+\/]{40})[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY(?: BLOCK)?-----|$)|\bA(?:KIA|SIA)[0-9A-Z]{16}|\bgh[pousr]_[\w.-]{30,}|\bgithub_pat_\w{20,}|\bglpat-[\w-]{20,}|\bnpm_[A-Za-z0-9]{36}|\bhf_[A-Za-z0-9]{30,}|\b[sr]k_live_[A-Za-z0-9]{20,}|\bxox[abpr]-[\w-]{10,}|\bsk-[\w-]*?\w{20,}|\bAIza[\w-]{30,}|hooks\.slack\.com\/services\/T\w+\/B\w+\/\w{20,}|\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]+|(?<!\d)\d{8,10}:AA[\w-]{32,}|discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]{40,}|\bGOCSPX-[\w-]{20,}|\bya29\.[\w-]{20,}|\bSG\.[\w-]{16,}\.[\w-]{30,}|\bpypi-[\w-]{40,}|\bdckr_pat_[\w-]{20,}|\bxapp-[\w-]{20,}|\bwhsec_\w{20,}|\bAccountKey=[\w+\/]{40,}={0,2}/g;
const PASS = /\b[a-z][a-z0-9+.-]{1,15}:\/\/[^\s:/@]+:[^\s/@$]{4,}@|\bAuthorization["']?\s*[:=]\s*["']?(?:Bearer|Basic)\s+[\w.+/=-]{12,}|\bcurl\b[^\n]*\s-u\s*[^\s:$]+:[^\s$]+|(?:password|passwd|pwd|_pass|(?<![a-z])p(?:ass|w)(?![a-z])|secret|token|api[_-]?key|비밀번호|비번|암호)\w*["']?\s*[:=]\s*["']?(?![\w.]*[(\[$])[^\s'",}]{6,}/gi;
const lined = (n) => Math.max(1, n);
// 통째로 붙여넣은 글을 형식별로 나눕니다
const PROMPT = /^\s*(?:[└╰]─+[$#] |\$ |PS [A-Za-z]:[^>\n]*> ?|[A-Za-z]:\\(?:[^>\n]*[^-=\s>])?> ?|[\w.-]+@[\w.-]+:[^$#\n]*[$#] )/, KALI = /^\s*[┌╭]─+[(\[]/;
const CODEY = /^\s*(?![^"'#]*[가-힣])(?:import \w|from \S+ import|def \w|class \w|function\b|const \w|let \w|#include|using \w|public \w|SELECT\b|rule \w+|\$\w+\s*=|[A-Z][a-z]+-[A-Z]\w+)|^(?!\s*[가-힣]).*[;{}]\s*$/;
// 엑셀은 줄이 바뀐 칸을 따옴표로 감싸서 줍니다. 표로 나누기 전에 한 줄로 이어 두고, 나눈 뒤에 줄을 되돌립니다.
const unfold = (t, loose) => t.replace(/\r/g, '').replace(/(^|\t)"((?:[^"]|"")*)"(?=\t|\n|$)/gm, (m, a, v, at, all) => (v.includes('\n') && (loose || a || all[at + m.length] === '\t') ? a + v.replace(/""/g, '"').replace(/\n/g, '\u2028') : m));
const LANG = { powershell: 'PowerShell', ps1: 'PowerShell', bash: 'Bash', sh: 'Bash', shell: 'Bash', python: 'Python', py: 'Python', c: 'C', cpp: 'C', js: 'JavaScript', javascript: 'JavaScript', sql: 'SQL', yara: 'YARA', yaml: 'Sigma', ini: '설정 파일' };
function split(txt) {
  const out = [], L = unfold(txt).split('\n');
  const NEW = /^(#{1,4} |```|>)|^\s*([-*•] |\d{1,2}[.)] |\|)/, after = (n) => L.slice(n + 1).find((x) => x.trim()) ?? '', talk = (x) => /^\S/.test(x) && /[가-힣]/.test(x) && !/^(?:Windows IP 구성|활성 연결|Ping .*데이터 사용:|.*Ping 통계:|.{0,40}어댑터 .*:)\s*$/.test(x);
  // 주석 다음 줄이 코드이면 그 주석도 코드입니다. 빈 줄이 있어도 뒤에 코드가 이어지면 한 칸으로 둡니다.
  const codey = (x) => CODEY.test(x) || /^\s*(?![^"'#]*[가-힣])(?:(?:print|echo|return|\$\w+)\b|(?:for|while|if|with|try)\b(?=.*[(){}\[\]=:;$"'|*])(?!.*[a-z)]\.\s*$))/.test(x), note = (n) => /^\s*(?:#(?!#)|\/\/)/.test(L[n] ?? '') && codey(L[n + 1] ?? '');
  const more = (n) => { let k = n + 1; while (k < L.length && !L[k].trim()) k++; return k < L.length && (/^\s+\S/.test(L[k]) || codey(L[k]) || note(k) || (!/[가-힣]/.test(L[k]) && !NEW.test(L[k]))); };
  const take = (i, ok) => { let j = i; while (j < L.length && ok(L[j], j)) j++; return j; };
  const term = (v) => ({ type: 'term', file: '터미널', v: v.map((l) => l.replace(PROMPT, '$ ')).join('\n') });
  const guess = (v) => (/^\s*(\$\w+\s*=|[A-Z][a-z]+-[A-Z])/m.test(v) ? 'PowerShell' : /^\s*(def |from \S+ import|import \w+$|print\()/m.test(v) ? 'Python' : /^\s*#include/m.test(v) ? 'C' : /^\s*SELECT\b/im.test(v) ? 'SQL' : /^\s*(const|let|function)\b/m.test(v) ? 'JavaScript' : /^\s*rule \w+/m.test(v) ? 'YARA' : '글자만');
  const code = (v, lang, file = '') => ({ type: 'code', file, lang: lang || guess(v), mark: '', v });
  for (let i = 0; i < L.length;) {
    const l = L[i]; let j, m;
    if (!l.trim() || KALI.test(l)) { i++; continue; }
    if ((m = l.match(/^\s*```\s*([\w+-]*)(?:.*(?:title|file)="([^"]*)")?/))) { j = take(i + 1, (x) => !/^\s*```/.test(x)); const v = L.slice(i + 1, j); out.push(v.some((x) => PROMPT.test(x)) ? term(v) : code(v.join('\n'), LANG[m[1].toLowerCase()], m[2])); i = j + 1; continue; }
    if (/^#!/.test(l) || note(i)) { j = take(i, (x, n) => x.trim() || more(n)); out.push(code(L.slice(i, j).join('\n').trimEnd(), /^#!.*sh\b/.test(l) ? 'Bash' : '')); i = j; continue; }
    if ((m = l.match(/^(#{1,4})\s+(.+)/))) { out.push({ type: m[1].length > 2 ? 'h3' : 'h2', v: m[2] }); i++; continue; }
    if (/\S.*\t/.test(l) && /\t/.test(L[i + 1] ?? '') && !PROMPT.test(l) && !CODEY.test(l)) { j = take(i, (x) => /\t/.test(x)); const rows = L.slice(i, j).map((x) => x.split('\t')), w = Math.max(...rows.map((x) => x.length)); out.push({ type: 'table', rows: rows.map((x) => [...x, ...Array(w - x.length).fill('')]) }); i = j; continue; }
    if (/^\s*\|.*\|\s*$/.test(l)) { j = take(i, (x) => /^\s*\|.*\|\s*$/.test(x)); const rows = L.slice(i, j).filter((x, n) => n !== 1 || !/^[\s|:-]+$/.test(x)).map((x) => x.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'))), w = Math.max(...rows.map((x) => x.length)); out.push({ type: 'table', rows: rows.map((x) => [...x, ...Array(w - x.length).fill('')]) }); i = j; continue; }
    if (/^\s*[-*] \[[ x]\] /i.test(l)) { j = take(i, (x) => /^\s*[-*] \[[ x]\] /i.test(x)); out.push({ type: 'check', rows: L.slice(i, j).map((x) => [/\[x\]/i.test(x) ? 'x' : '', x.replace(/^\s*[-*] \[.\] /, '')]) }); i = j; continue; }
    if (/^\s*[-*•] /.test(l)) { j = take(i, (x) => /^\s*[-*•] /.test(x)); out.push({ type: 'list', v: L.slice(i, j).map((x) => x.replace(/^\s*[-*•] /, '')).join('\n') }); i = j; continue; }
    if (/^\s*\d{1,2}[.)] /.test(l)) { const num = /^\s*\d{1,2}[.)] /; j = take(i, (x, n) => num.test(x) || (!x.trim() && num.test(after(n)))); out.push({ type: 'steps', start: parseInt(l, 10), rows: L.slice(i, j).filter((x) => x.trim()).map((x) => ['', x.replace(num, '')]) }); i = j; continue; }
    if (/^>/.test(l)) { j = take(i, (x) => /^>/.test(x)); const v = L.slice(i, j).map((x) => x.replace(/^>\s?/, '')), k = v[0].match(/^\[!(\w+)\]\s*(.*)/); out.push(k ? { type: 'note', kind: { tip: 'tip', warning: 'warn', caution: 'danger', danger: 'danger' }[k[1].toLowerCase()] ?? 'info', v: [k[2], ...v.slice(1)].filter(Boolean).join('\n') } : { type: 'quote', v: v.join('\n'), from: '' }); i = j; continue; }
    if (PROMPT.test(l)) { j = take(i, (x, n) => PROMPT.test(x) || (x.trim() ? !/^\s*```/.test(x) && !(NEW.test(x) && /[가-힣]/.test(x)) : after(n) && !talk(after(n)) && !NEW.test(after(n)))); out.push(term(L.slice(i, j).filter((x) => !KALI.test(x)))); i = j; continue; }
    if (CODEY.test(l)) { j = take(i, (x, n) => x.trim() || more(n)); out.push(code(L.slice(i, j).join('\n').trimEnd())); i = j; continue; }
    j = take(i, (x, n) => x.trim() && (n === i || !(PROMPT.test(x) || KALI.test(x) || /^(```|#{1,4} |>|\s*[-*•] |\s*\d{1,2}[.)] |\s*\|)/.test(x)))); out.push({ type: 'text', v: L.slice(i, j).map((x) => x.trimEnd()).join('\n') }); i = j;
  }
  return JSON.parse(JSON.stringify(out).replace(/\u2028/g, '\\n'));
}
let SEQ = 0;
const born = (b) => ({ ...b, id: 'k' + ++SEQ });
// 칸이 비었는지, 덜 채웠는지, 다 채웠는지 봅니다. 빈 칸은 올릴 때 저절로 빠집니다.
const NEED = { img: '사진을 골라 주세요.', imgs: '사진을 골라 주세요.', pair: '사진 두 장을 모두 골라 주세요.', link: '주소를 https://로 시작하게 적어 주세요.', video: '유튜브 주소를 확인해 주세요.', file: '파일을 골라 주세요.', foot: '본문에 적을 말과 각주에 적을 말을 모두 적어 주세요.', fold: '안에 들어갈 글을 적어 주세요.', secret: '가릴 답을 적어 주세요.', quote: '인용할 말을 적어 주세요.' };
const filled = (b) => {
  const has = (...t) => t.some((x) => String(x ?? '').trim()), two = (a, z) => (a && z ? 'full' : a || z ? 'half' : 'empty');
  switch (b.type) {
    case 'img': return b.src ? 'full' : has(b.alt, b.cap) ? 'half' : 'empty'; case 'imgs': return b.pics.length ? 'full' : has(b.cap) ? 'half' : 'empty';
    case 'pair': return !b.before && !b.after && has(b.cap) ? 'half' : two(b.before, b.after);
    case 'link': return /^https?:\/\/[^\s/.]+\.[^\s]+$/.test(b.url) ? 'full' : /^(https?:\/\/)?$/.test(b.url.trim()) && !has(b.title) ? 'empty' : 'half';
    case 'video': return videoId(b.url) ? 'full' : has(b.url, b.title) ? 'half' : 'empty'; case 'file': return b.url ? 'full' : has(b.title) ? 'half' : 'empty';
    case 'fold': case 'secret': return has(b.v) ? 'full' : has(b.title) && b.title !== T[b.type][2].title ? 'half' : 'empty';
    case 'foot': return two(has(b.v), has(b.from)); case 'term': return has(b.v.replace(/^\s*\$\s*$/gm, '')) ? 'full' : 'empty'; case 'diff': return has(b.v.replace(/^\s*[+-]\s*$/gm, '')) ? 'full' : 'empty';
    case 'quote': return has(b.v) ? 'full' : has(b.from) ? 'half' : 'empty';
    case 'tabs': return has(...b.rows.map((r) => r[1])) ? 'full' : 'empty'; case 'check': case 'steps': return has(...b.rows.map((r) => r[1])) ? 'full' : 'empty';
    case 'table': case 'time': return has(...b.rows.flat()) ? 'full' : 'empty';
    default: return has(b.v) ? 'full' : 'empty';
  }
};
const trim = (b) => (['check', 'steps', 'time', 'tabs'].includes(b.type) ? { ...b, rows: b.rows.filter((r) => (b.type === 'time' ? r.some((c) => c.trim()) : r[1].trim())) } : ['h2', 'h3'].includes(b.type) ? { ...b, v: b.v.trim() } : b.type === 'link' ? { ...b, title: b.title.trim() || host(b.url) } : b);
const every = (b) => [words(b), /^(blob:|\.\/)/.test(b.url ?? '') ? '' : b.url, b.file, b.meta].filter(Boolean).join('\n');
const mapText = (b, fn) => { const n = { ...b }; for (const k of ['v', 'title', 'from', 'cap', 'url', 'alt', 'file', 'meta']) if (typeof n[k] === 'string' && !n[k].startsWith('blob:')) n[k] = fn(n[k]); if (n.rows) n.rows = n.rows.map((r) => r.map(fn)); return n; };
const nameCat = (label, cats) => { const base = TERMS[label] ?? (label.normalize('NFC').toLowerCase().replace(/[^\w가-힣]+/g, '-').replace(/^-|-$/g, '') || 'category'); let id = base, n = 2; while (cats.some((c) => c.id === id)) id = base + '-' + n++; return id; };
// 저장소에 적는 모양. 화면에서만 쓰는 값은 뺍니다.
const plain = (c) => ({ id: c.id, label: c.label, look: c.look, ...(c.pic ? { pic: c.pic } : {}), ...(c.pic && c.fill ? { fill: true } : {}) });
const blank = (cats) => ({ cat: cats[0].id, title: '', search: '', tags: [], blocks: [born({ type: 'text', v: '' })], slug: null, desc: null, cover: null, dust: null, alone: false, origin: null });
const when = (at) => { const d = new Date(at); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const typed = (blob, ext) => new Blob([blob], { type: 'image/' + (ext === 'jpg' ? 'jpeg' : ext) });

// 글 화면에서 "수정하기"(edit)나 "삭제하기"(drop)를 누르고 왔는지 주소에서 봅니다.
const asked = () => { const q = new URLSearchParams(location.search), how = ['edit', 'drop'].find((k) => q.get(k)); return how ? { how, slug: q.get(how), step: '', error: '' } : null; };

export class Writer extends Component {
  constructor(props) {
    super(props); const cats = CATEGORIES.map(suit), first = blank(cats);
    this.state = { cats, savedCats: CATEGORIES.map((c) => c.id), ...first, sel: first.blocks[0].id, menu: null, menuText: '', mode: 'write', drafts: false, forms: false, past: [], typing: '', sent: false, linking: false, linked: PRACTICE, keep: vault.has() ? 'device' : 'tab', tagText: '', maker: null, copied: '', focus: 0, ready: 0, hiding: null, notice: '', saved: '', posts: [], own: [], hidden: '', known: [], hue: null, stash: [], sure: '', job: null, draft: crypto.randomUUID(), keyText: '', passText: '', stored: vault.has(), busy: false, gateNote: '', want: asked(), offer: null };
  }
  // 대표로 고른 사진을 글에서 빼면 대표에서도 뺍니다. 지운 사진이 몰래 올라가지 않게 합니다.
  uncover(s, o) { return o.blocks && !('cover' in o) && s.cover && s.cover !== 'dust' && used(s.blocks).includes(s.cover) && !used(o.blocks).includes(s.cover) ? { ...o, cover: null } : o; }
  snap(s) { return [...s.past.slice(-199), { blocks: s.blocks, title: s.title, search: s.search, tags: s.tags, cat: s.cat, cats: s.cats, slug: s.slug, desc: s.desc, cover: s.cover, dust: s.dust }]; }
  // 바꾸기 전 상태를 남겨 두고 바꿉니다. 같은 칸을 이어서 칠 때는 한 번만 남기고, 잠깐 쉬었다가 치면 새로 남깁니다.
  change(fn, typing = '') { const now = Date.now(), run = now - (this.typedAt ?? 0) < 1500 && now - (this.runAt ?? 0) < 5000; this.typedAt = now; if (!run || typing !== this.state.typing) this.runAt = now; this.setState((s) => ({ ...this.uncover(s, fn(s)), past: run && typing && typing === s.typing ? s.past : this.snap(s), typing, sent: false, linking: false, ...(s.offer ? { offer: null, notice: s.offer.notice === s.notice ? '' : s.notice } : {}) })); }
  edit(id, patch, typing = '') { this.change((s) => ({ blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...(typeof patch === 'function' ? patch(b) : patch) } : b)) }), typing); }
  put(kind, at) {
    const [, , base] = T[kind], b = born({ type: kind, ...JSON.parse(JSON.stringify(base)) }); this.ask = ['img', 'imgs', 'file'].includes(kind);
    this.change((s) => { const i = at ?? s.blocks.findIndex((x) => x.id === (s.menu ?? s.sel)), n = i < 0 ? s.blocks.length : i + 1, list = s.blocks.slice(), prev = list[n - 1]; const over = prev && prev.type === 'text' && !prev.v.replace('/', '').trim() && kind !== 'text'; list.splice(over ? n - 1 : n, over ? 1 : 0, b); return { blocks: list, sel: b.id, menu: null, menuText: '', mode: 'write', focus: s.focus + 1 }; });
  }
  // 만든 칸을 넣습니다. 그 사이에 원래 칸이 없어졌으면 지금 고치는 칸 뒤에 넣습니다.
  place(id, made, sel = made[0].id) {
    this.change((x) => { const l = x.blocks.slice(); let at = l.findIndex((y) => y.id === id); if (at < 0) at = l.findIndex((y) => y.id === x.sel); if (at < 0) at = l.length - 1; const over = l[at]?.type === 'text' && !l[at].v.replace('/', '').trim(); l.splice(over ? at : at + 1, over ? 1 : 0, ...made); return { blocks: l, sel, menu: null, mode: 'write' }; });
  }
  // offer는 알림 옆에 함께 보여 줄 단추입니다. 다른 알림으로 바뀌면 단추도 사라집니다.
  tell = (notice, offer = null) => this.setState({ notice, offer: offer && { ...offer, notice } });

  // ----- 사진과 파일 -----
  async photos(files, use) {
    const pics = files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)), done = []; let bad = files.length - pics.length;
    for (const f of pics) { try { done.push(await addPhoto(f)); } catch { bad++; } }
    if (done.length) use(done); if (bad) this.tell(`열 수 없는 파일이 ${bad}개 있습니다. 사진은 PNG나 JPG로 바꿔서 넣어 주세요.`);
  }
  async attach(id, f) {
    if (!f) return; if (!/\.(pdf|zip|7z|rar|gz|tar|txt|log|csv|tsv|json|ya?ml|ini|conf|md|py|ps1|sh|c|h|cpp|java|go|rs|sql|yara?|rules|evtx|pcap|pcapng|docx?|xlsx?|pptx?|hwpx?|ipynb|png|jpe?g|webp|gif|mp3|mp4)$/i.test(f.name)) return this.tell('이런 파일은 블로그 주소에서 그대로 실행될 수 있어서 넣지 않습니다. zip으로 묶어서 넣어 주세요.');
    if (f.size > 20_000_000) return this.tell('20MB보다 큰 파일은 넣을 수 없습니다.'); if (!f.size) return this.tell('빈 파일입니다.');
    // 고른 뒤에 원래 파일이 바뀌거나 지워져도 올릴 수 있게 지금 읽어 둡니다.
    const blob = new Blob([await f.arrayBuffer()], { type: f.type }), text = f.size < 2e6 && /\.(txt|log|csv|tsv|json|ya?ml|ini|conf|md|py|ps1|sh|c|h|cpp|java|go|rs|sql|yara?|rules|ipynb)$/i.test(f.name) ? (await blob.text()).replace(/\0/g, '') : '';
    if (text.match(KEYS)) return this.tell('파일 안에 접속 키로 보이는 글자가 있어서 넣지 않았습니다. 지운 뒤에 다시 넣어 주세요.');
    const ext = f.name.split('.').pop().slice(0, 8), size = f.size < 1e6 ? Math.max(1, Math.round(f.size / 1e3)) + 'KB' : (f.size / 1e6).toFixed(1) + 'MB'; this.edit(id, { url: keep({ blob, ext, name: f.name }), title: f.name, meta: ext.toUpperCase() + ' 파일, ' + size });
  }
  // 가리기는 한 번에 하나씩 차례로 합니다. 같은 사진을 쓴 곳은 모두 가린 사진으로 바꿉니다.
  hide(id, box) {
    this.masking = (this.masking ?? Promise.resolve()).then(async () => { const old = this.state.blocks.find((b) => b.id === id)?.src; if (!store.get(old)) return; const same = new Set([old]); for (const u of [...used(this.state.blocks), this.state.cover]) if (store.has(u) && !same.has(u) && (await alike(store.get(u).blob, store.get(old).blob))) same.add(u); const url = await blackOut(old, box), to = (u) => (same.has(u) ? url : u); this.change((s) => ({ blocks: swap(s.blocks, to), cover: to(s.cover) })); }).catch(() => this.tell('사진을 가리지 못했습니다. 다시 해 주세요.'));
  }
  open_() { return this.state.linked && !this.state.linking && !this.state.hue && !this.state.maker; }
  onPaste = (e) => { const d = e.clipboardData, pics = [...(d?.files ?? [])].filter((f) => f.type.startsWith('image/')); if (!pics.length || d.getData('text/plain').trim() || !this.open_()) return; e.preventDefault(); this.drop_(pics); };
  onDrag = (e) => { if ([...(e.dataTransfer?.types ?? [])].includes('Files')) { e.preventDefault(); if (e.type === 'drop' && this.open_()) this.drop_([...e.dataTransfer.files]); } };
  drop_(files) {
    const at = this.state.sel, pics = files.filter((f) => f.type.startsWith('image/')), rest = files.filter((f) => !pics.includes(f));
    if (pics.length) this.photos(pics, (urls) => this.place(at, urls.map((src) => born({ type: 'img', ...T.img[2], src }))));
    for (const f of rest) { const b = born({ type: 'file', ...T.file[2] }); this.place(this.state.sel, [b]); this.attach(b.id, f); }
  }

  // ----- 이 기기에 저장하기 -----
  store = async () => {
    clearTimeout(this.timer); if (!this.dirty) return; this.dirty = false;
    const s = this.state, no = (t) => (typeof t === 'string' ? t.replace(KEYS, '[지움]') : t), urls = [...new Set([...used(s.blocks), s.cover])].filter((u) => store.has(u)), cat = s.cats.find((c) => c.id === s.cat);
    try {
      if (!s.title.trim() && !s.blocks.some((b) => filled(b) !== 'empty')) { await this.toss(s.draft); return this.setState((x) => (x.draft === s.draft ? { saved: '' } : {})); }
      let lost = false; for (const u of urls) { const p = store.get(u); if (p.id) continue; const id = 'pic:' + crypto.randomUUID(); try { await drafts.put({ id, at: Date.now(), blob: p.blob, ext: p.ext, name: p.name, path: p.path }); p.id = id; } catch { lost = true; } }
      const to = (u) => (store.has(u) ? store.get(u).id ?? '' : u), blocks = swap(s.blocks, to).map((b) => mapText(b, no)), hid = JSON.stringify(blocks) !== JSON.stringify(swap(s.blocks, to)) || no(s.title) !== s.title;
      const rec = { id: s.draft, at: Date.now(), title: no(s.title), search: no(s.search), tags: s.tags.map(no), cat: s.cat, look: cat && !s.savedCats.includes(cat.id) ? plain(cat) : null, blocks, slug: s.slug, desc: no(s.desc), cover: to(s.cover), dust: s.dust, alone: s.alone, origin: s.origin, pics: urls.map(to).filter(Boolean) };
      await drafts.put(rec); this.setState((x) => ({ stash: [rec, ...x.stash.filter((d) => d.id !== rec.id)], saved: x.draft !== rec.id ? x.saved : lost ? '글만 저장됨, 사진은 저장하지 못했습니다' : hid ? '접속 키만 빼고 이 기기에 저장됨' : '이 기기에 저장됨' }));
    } catch { this.dirty = true; this.setState({ saved: '이 기기에 저장하지 못했습니다' }); }
  };
  async toss(id) { const old = this.state.stash.find((d) => d.id === id); this.setState((x) => ({ stash: x.stash.filter((d) => d.id !== id) })); try { await drafts.drop(id); for (const p of old?.pics ?? []) if (!this.state.stash.some((d) => d.id !== id && d.pics?.includes(p))) await drafts.drop(p); } catch { /* 저장된 것이 없습니다 */ } for (const p of store.values()) if (old?.pics?.includes(p.id)) p.id = undefined; }
  // 같은 글을 두 창에서 고치면 서로 덮어쓰므로, 한 창에서만 엽니다.
  async claim(id) { if (!navigator.locks) return true; let let_; const free = new Promise((r) => { let_ = r; }), got = await new Promise((ok) => { navigator.locks.request('foret-draft-' + id, { ifAvailable: true }, (l) => { ok(!!l); return l ? free : undefined; }).catch(() => ok(true)); }); if (got) { this.free?.(); this.free = let_; } return got; }
  async loadDrafts() {
    let all = []; try { all = await drafts.all(); } catch { return; }
    const list = all.filter((d) => !d.id.startsWith('pic:')).sort((a, b) => b.at - a.at), need = new Set(list.flatMap((d) => d.pics ?? []));
    for (const p of all) if (p.id.startsWith('pic:') && !need.has(p.id) && p.at < Date.now() - 86_400_000) drafts.drop(p.id).catch(() => {});
    this.setState({ stash: list }); if (!list.length || this.state.want) { this.claim(this.state.draft); return; }
    for (const d of list) if (await this.claim(d.id)) { await this.openDraft(d, true); this.tell('쓰던 글을 이어서 열었습니다. 새로 쓰려면 위의 "내 글"에서 "새 글 쓰기"를 누르세요.'); return; }
    this.claim(this.state.draft);
  }
  async openDraft(d, held = false) {
    if (!held && !(await this.claim(d.id))) return this.tell('이 글은 다른 창에서 쓰고 있습니다.');
    const map = new Map(); try { const all = await drafts.all(), now = all.find((p) => p.id === d.id); if (!now) { this.claim(this.state.draft); this.setState((x) => ({ stash: x.stash.filter((y) => y.id !== d.id) })); return this.tell('이 글은 다른 창에서 이미 올렸거나 지웠습니다.'); } d = now; for (const p of all) if (d.pics?.includes(p.id)) { const o = { blob: p.blob, ext: p.ext, name: p.name, path: p.path, id: p.id }; map.set(p.id, p.name ? keep(o) : await keepPhoto(o).catch(() => keep(o))); } } catch { /* 사진 없이 엽니다 */ }
    const to = (u) => (String(u ?? '').startsWith('pic:') ? map.get(u) ?? '' : u); if (d.origin?.sha) known(d.origin.sha);
    this.open({ ...d, blocks: swap(d.blocks, to).map((b) => (b.pics ? { ...b, pics: b.pics.filter(Boolean) } : b)), cover: to(d.cover) || null }, d.id, d.look); return true;
  }
  open(doc, draft = crypto.randomUUID(), look = null) {
    this.store(); // 지금 쓰던 글을 먼저 저장하고 다른 글을 엽니다
    this.fake = null; if (!doc.at) this.claim(draft); const blocks = (doc.blocks.length ? doc.blocks : [{ type: 'text', v: '' }]).map(born), fresh = blocks.length === 1 && filled(blocks[0]) === 'empty';
    this.setState((s) => { const cats = look && !s.cats.some((c) => c.id === look.id) ? [...s.cats, suit(look)] : s.cats; return { cats, cat: cats.some((c) => c.id === doc.cat) ? doc.cat : cats[0].id, title: doc.title, search: doc.search ?? '', tags: doc.tags, blocks, slug: doc.slug, desc: doc.desc, cover: doc.cover, dust: photo(doc.dust) ? doc.dust : null, alone: !!doc.alone, origin: doc.origin ?? null, hue: null, draft, sel: fresh ? blocks[0].id : null, menu: null, past: [], typing: '', drafts: false, forms: false, mode: 'write', sent: false, linking: false, hiding: null, tagText: '', maker: null, saved: '', sure: '', notice: '', job: null }; });
    scrollTo({ top: 0, behavior: 'instant' });
  }
  // 글 파일을 통째로 붙여넣으면 제목과 키워드까지 채웁니다
  pasteFile(top, rest) {
    const own = (u) => (/^\.\/(images|files)\//.test(u) ? '' : u), had = this.state.title.trim() || this.state.blocks.some((b) => filled(b) !== 'empty');
    const tags = [].concat(top.keywords ?? (typeof top.tags === 'string' ? top.tags.replace(/^\[|\]$/g, '').split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean) : top.tags) ?? []).map(String);
    this.change((s) => ({ title: String(top.title), search: String(top.search ?? ''), tags, cat: s.cats.some((c) => c.id === top.category) ? top.category : s.cat, desc: top.description == null ? null : String(top.description), blocks: swap(fromMd(rest), own).map((b) => born(b.pics ? { ...b, pics: b.pics.filter(Boolean) } : b)), sel: null, menu: null }));
    if (had) this.tell('붙여넣은 글 파일로 제목과 본문을 바꿨습니다. 쓰던 글은 "되돌리기"를 누르면 다시 나옵니다.');
  }

  // ----- 올린 글 -----
  // fresh면 고치다가 둔 것이 있어도 저장소에 있는 글을 새로 읽습니다.
  async openPost(slug, alone = false, mode = 'write', fresh = false) {
    const mine = !fresh && this.state.stash.find((d) => d.origin?.slug === slug && !!d.origin.alone === alone); await this.store(); if (mine) return this.openDraft(mine); if (this.busy) return; this.busy = true; this.tell('글을 불러오는 중입니다.');
    try {
      const f = await readPost(slug, alone); known(f.sha); const [h, md] = splitHead(f.text), dust = String(h.image ?? '').startsWith('dust:') ? h.image.slice(5) : null, blocks = fromMd(md), first = blocks.find((b) => b.type === 'img' && b.src)?.src, map = new Map(), pics = used([...blocks, { type: 'img', src: h.image }]).filter((u) => /^\.\/images\//.test(u));
      await Promise.all(pics.map(async (u) => { const path = u.slice(2), ext = path.split('.').pop(); try { map.set(u, await keepPhoto({ blob: typed(await readPicture(path, alone), ext), ext, path })); } catch (e) { if (e.status !== 404) throw e; } }));
      const to = (u) => map.get(u) ?? u, files = used([...blocks, { type: 'img', src: h.image }]).filter((u) => u.startsWith('./')).map((u) => u.slice(2));
      if (!this.state.cats.some((c) => c.id === h.category)) await this.arrive(); const look = alone ? this.state.own.find((p) => p.slug === slug)?.look : null;
      // 저절로 채운 소개와 대표 사진은 다시 저절로 채워지게 둡니다. 본문에서 지운 문장이나 사진이 소개와 표지에 남지 않게 합니다.
      this.open({ cat: h.category, title: String(h.title ?? ''), search: String(h.search ?? ''), tags: [].concat(h.keywords ?? []).map(String), blocks: swap(blocks, to), slug, desc: h.description === this.doc({ ...this.state, blocks }).auto ? null : String(h.description ?? ''), cover: dust ? (first ? 'dust' : null) : !h.image || h.image === first ? null : to(h.image), dust: dust ?? ((!alone && this.state.posts.find((p) => p.slug === slug)?.dust) || null), alone, origin: { slug, date: h.date, files, sha: f.sha, alone } }, undefined, look); if (mode !== 'write') this.setState({ mode, sel: null }); return true;
    } catch (e) { this.trouble(e); } finally { this.busy = false; }
  }
  // 글 화면에서 누르고 온 일을 이어서 합니다. 키로 연결한 다음에, 블로그에 있는 글일 때만 합니다. 삭제는 여기서 하지 않고 한 번 더 묻습니다.
  async follow() {
    if (!this.state.want) return; await this.first; await new Promise((r) => this.setState({}, r));
    const w = this.state.want, post = w && this.state.posts.find((p) => p.slug === w.slug); if (!w || w.step) return;
    if (!post) { this.setState({ want: null }); if (!this.listed) return this.tell('글 목록을 읽지 못했습니다. 인터넷 연결을 확인하고 이 화면을 새로 고쳐 주세요.'); this.plainUrl(); return this.tell('이 글을 블로그에서 찾지 못했습니다. 이미 삭제한 글일 수 있습니다. 올린 글은 "내 글"에서 볼 수 있습니다.'); }
    if (w.how === 'drop') return this.setState({ want: { ...w, title: post.title, step: 'ask' } });
    const left = this.state.stash.find((d) => d.origin?.slug === w.slug && !d.origin.alone);
    if (!(await this.openPost(w.slug))) return this.setState((s) => (s.linking ? {} : { want: null }));
    this.setState({ want: null }); this.plainUrl();
    if (!left) return this.tell('');
    // 올린 글을 먼저 읽은 다음에 버립니다. 읽지 못하면 고치던 내용이 그대로 남습니다.
    const drop = { label: '정말 버리기', go: async () => { if (await this.openPost(w.slug, false, 'write', true)) { await this.toss(left.id); this.tell(''); } else this.setState((s) => (s.linking ? {} : { offer: { ...drop, notice: s.notice } })); } };
    this.tell('지난번에 고치다가 둔 내용을 이어서 열었습니다.', { label: '버리고 올린 글로 열기', go: () => this.tell('고치다가 둔 내용은 버리면 되살릴 수 없습니다.', drop) });
  }
  byeView(s) {
    const w = s.want; if (w?.how !== 'drop' || !w.step || !s.linked || s.linking) return null; const kept = w.left ? ' 고치다가 둔 내용은 "내 글"에 새 글로 남겨 두었습니다.' : '';
    const text = { ask: '홈, 카테고리, 검색에서 모두 사라집니다. GitHub의 지난 기록에는 남아 있으니, 비밀번호나 키가 있었다면 꼭 새로 바꾸세요.', busy: '다 지울 때까지 창을 닫지 마세요.', sent: '저장소에서 지웠습니다. 블로그에서는 1~2분 뒤에 사라집니다. 이 창에서 기다리면 끝났을 때 알려 드립니다.' + kept, done: '블로그에서도 사라졌습니다.' + kept, late: '저장소에서는 지웠지만 블로그에서 사라졌는지 확인하지 못했습니다. 조금 뒤에 홈을 새로 고쳐 확인해 주세요.' + kept }[w.step];
    return { ...w, text, back: `${BASE}posts/${encodeURIComponent(w.slug)}/`, go: () => this.bye(), fresh: () => { this.setState({ want: null }); this.plainUrl(); } };
  }
  plainUrl() { history.replaceState(null, '', location.pathname); }
  async bye() {
    const w = this.state.want; if (!w || this.busy || this.saving) return; this.busy = this.saving = true; const { slug } = w, to = (o) => this.setState((s) => (s.want?.slug === slug ? { want: { ...s.want, ...o } } : {})); to({ step: 'busy', error: '' });
    try {
      const { sha } = await this.remove(slug, false, ''); (this.gone ??= new Set()).add(slug); this.plainUrl();
      // 이 글을 고치다가 둔 것은 새 글로 남겨 둡니다. 다른 창에서 더 썼을 수 있으니 지금 저장된 것을 다시 읽고, 다른 창에서 쓰고 있는 것은 건드리지 않습니다.
      const all = await drafts.all().catch(() => null), kept = []; for (const d of all ?? []) if (d.origin?.slug === slug && !d.origin.alone && !(await this.claimed(d.id))) { const rec = { ...d, origin: null }; await drafts.put(rec).then(() => kept.push(rec), () => {}); }
      this.setState((s) => ({ posts: s.posts.filter((p) => p.slug !== slug), stash: all ? all.filter((d) => !d.id.startsWith('pic:')).sort((a, b) => b.at - a.at).map((d) => kept.find((k) => k.id === d.id) ?? d) : s.stash })); to({ step: 'sent', left: kept.length > 0 });
      watch({ sha, slug, want: '', base: BASE, built: () => {} }).then((list) => { this.gone.delete(slug); this.seePosts(list); to({ step: 'done' }); }, (e) => to({ step: 'late', error: e?.kind === 'build' ? 'GitHub가 블로그를 다시 만들지 못해서, 이 글이 아직 블로그에 보일 수 있습니다.' : '' }));
    } catch (e) { if (e?.kind === 'key' && !PRACTICE) { to({ step: '' }); this.trouble(e); } else to({ step: 'ask', error: say(e) }); } finally { this.busy = this.saving = false; }
  }
  // 저장소 한 곳에서 글과 그 글에만 쓴 사진을 지웁니다. 그 사이에 다른 곳에서 바뀐 글이면 지우지 않습니다.
  async remove(slug, alone, sha) {
    const f = await readPost(slug, alone); if (sha && sha !== f.sha) throw new Problem('changed'); known(f.sha); const [h, md] = splitHead(f.text), drop = used([...fromMd(md), { type: 'img', src: h.image }]).map((u) => u.slice(2)).filter((p) => p.startsWith(`images/${slug}-`) || p.startsWith(`files/${slug}-`));
    return save({ slug, drop, alone });
  }
  async erase(slug, alone = false) {
    if (this.busy || this.saving) return; this.busy = true; this.setState({ sure: '', notice: '글을 지우는 중입니다.' }); const now = (o) => o?.slug === slug && !!o.alone === alone;
    try {
      const o = this.state.origin; let sha; try { ({ sha } = await this.remove(slug, alone, now(o) ? o.sha : '')); } catch (e) { if (e.kind !== 'changed') throw e; this.setState({ origin: null, slug: null }); return this.tell('이 글이 다른 곳에서 바뀌어서 아직 지우지 않았습니다. 지금 쓰던 내용은 따로 두었으니, "내 글"에서 올린 글을 열어 보고 지워 주세요.'); }
      if (alone) return this.setState((s) => ({ own: s.own.filter((p) => p.slug !== slug), origin: now(s.origin) ? null : s.origin, notice: '나만 보는 글을 지웠습니다. 비공개 저장소의 지난 기록에는 남아 있습니다.' }));
      (this.gone ??= new Set()).add(slug); this.setState((s) => ({ posts: s.posts.filter((p) => p.slug !== slug), origin: now(s.origin) ? null : s.origin, notice: '저장소에서 지웠습니다. 블로그에서는 잠시 뒤에 사라집니다. GitHub의 지난 기록에는 남아 있으니, 비밀번호나 키가 있었다면 꼭 새로 바꾸세요.' }));
      watch({ sha, slug, want: '', base: BASE, built: () => {} }).then((list) => { this.gone.delete(slug); this.seePosts(list); this.tell('블로그에서도 사라졌습니다.'); }, (e) => this.tell(say(e)));
    } catch (e) { this.trouble(e); } finally { this.busy = false; }
  }
  trouble(e) { if (e?.kind === 'key' && !PRACTICE) this.setState((s) => ({ linking: true, sent: false, notice: '', gateNote: say(e), ready: s.ready + 1 })); else this.tell(say(e)); }
  seePosts = (list) => { const posts = list.filter((p) => !this.gone?.has(p.slug)); this.setState({ posts, known: [...new Set(posts.flatMap((p) => p.tags))] }); };
  // 나만 보는 글은 비공개 저장소에서 읽습니다. 블로그에 있는 목록 파일에는 들어가지 않습니다.
  seeOwn = () => readAlone().then((own) => this.setState({ own, hidden: 'ok' }), (e) => { this.setState({ hidden: ['hidden', 'opened'].includes(e?.kind) ? e.kind : 'lost' }); if (e?.kind === 'opened') this.tell(`${SITE.hidden} 저장소가 공개로 되어 있어서, 거기에 둔 나만 보는 글을 지금 다른 사람도 볼 수 있습니다. GitHub에서 바로 비공개(Private)로 바꿔 주세요.`); });
  list(s) {
    const ground = (id) => (s.cats.find((c) => c.id === id) ?? s.cats[0]).ground, spot = (o) => o && (o.alone ? 'alone/' : 'post/') + o.slug, busy = new Set([s.origin, ...s.stash.map((d) => d.origin)].map(spot)), written = s.title.trim() || s.origin || s.blocks.some((b) => filled(b) !== 'empty');
    const card = (o) => ({ ...o, title: o.title.trim() || '제목 없는 글', sure: s.sure === o.id, ask: () => this.setState({ sure: o.id }) });
    return [
      ...(written ? [card({ id: 'now', title: s.title, meta: s.origin ? '지금 고치는 글, ' + (s.origin.alone ? '나만 보는 글' : '올린 글') : '지금 쓰는 글', ground: ground(s.cat), now: true, open: () => this.setState({ drafts: false }), drop: s.origin ? () => this.erase(s.origin.slug, !!s.origin.alone) : null })] : []),
      ...s.stash.filter((d) => d.id !== s.draft).map((d) => card({ id: d.id, title: d.title, meta: (d.origin ? (d.origin.alone ? '나만 보는 글을' : '올린 글을') + ' 고치다가 둔 것, ' : '쓰다가 둔 글, ') + when(d.at), ground: d.look ? dress(d.look).ground : ground(d.cat), open: async () => { await this.store(); this.openDraft(d); }, drop: async () => { if (await this.claimed(d.id)) return this.tell('이 글은 다른 창에서 쓰고 있습니다.'); this.toss(d.id); } })),
      ...s.own.filter((p) => !busy.has('alone/' + p.slug)).map((p) => card({ id: 'alone/' + p.slug, group: 'alone', title: p.title, meta: '나만 보는 글, ' + p.date, ground: p.look ? dress(p.look).ground : ground(p.cat), view: () => this.openPost(p.slug, true, 'view'), open: () => this.openPost(p.slug, true), drop: () => this.erase(p.slug, true) })),
      ...s.posts.filter((p) => !busy.has('post/' + p.slug)).map((p) => card({ id: 'post/' + p.slug, group: 'post', title: p.title, meta: '올린 글, ' + p.date, ground: ground(p.cat), open: () => this.openPost(p.slug), drop: () => this.erase(p.slug) }))
    ];
  }
  // 새 카테고리는 글을 올릴 때 함께 저장하고, 이미 있는 카테고리는 바로 저장합니다.
  async shapeCat(m, drop = false) {
    const id = m.id ?? nameCat(m.label, this.state.cats), c = suit({ id, label: m.label, look: m.look, pic: m.pic, fill: m.fill }), put = (l) => (drop ? l.filter((x) => x.id !== id) : l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? c : x)) : [...l, c]), home = (x, l) => (l.some((y) => y.id === x) ? x : l[0].id);
    if (!m.id) return this.change((x) => ({ cats: put(x.cats), cat: id, maker: null }));
    // 되돌리기를 눌러도 카테고리의 그림은 되돌아가지 않게, 지난 기록도 함께 바꿉니다.
    const all = () => this.setState((x) => ({ cats: put(x.cats), cat: home(x.cat, put(x.cats)), past: x.past.map((p) => ({ ...p, cats: put(p.cats), cat: home(p.cat, put(p.cats)) })), maker: null })), note = (o) => this.setState((x) => (x.maker ? { maker: { ...x.maker, ...o } } : {}));
    if (!this.state.savedCats.includes(id)) return all();
    if (this.saving || this.busy) return note({ note: '다른 것을 저장하고 있습니다. 조금 뒤에 다시 눌러 주세요.' });
    this.saving = true; note({ busy: true, note: '' }); let sent;
    try { sent = await saveCategory(plain(c), drop); } catch (e) { return note({ busy: false, sure: false, note: say(e) }); } finally { this.saving = false; }
    all(); if (drop) this.setState((x) => ({ savedCats: x.savedCats.filter((k) => k !== id) })); this.tell(drop ? `"${m.label}" 카테고리를 지웠습니다. 홈에서는 잠시 뒤에 사라집니다.` : `"${m.label}" 카테고리를 저장했습니다. 홈에는 잠시 뒤에 나타납니다.`);
    watch({ sha: sent.sha, slug: '', want: '', base: BASE, built: () => {} }).then(() => this.tell(drop ? '홈에서도 사라졌습니다.' : `홈에 "${m.label}" 카테고리가 바뀐 모습으로 나타났습니다.`), (e) => this.tell(say(e)));
  }
  claimed = async (id) => { try { return (await navigator.locks.query()).held.some((l) => l.name === 'foret-draft-' + id); } catch { return false; } };

  // ----- 올리기 -----
  async publish() {
    if (this.saving) return; await this.masking; const s = this.state, alone = s.alone, was = s.origin, moved = !!was && !!was.alone !== alone, left = alone && !!was && !moved && s.posts.some((p) => p.slug === was.slug), d = this.doc(s), { text, map } = d.file(), slug = d.slug, cat = s.cats.find((c) => c.id === s.cat) ?? s.cats[0]; if (text.match(KEYS)) return this.tell('접속 키로 보이는 글자가 있어서 올리지 않았습니다.');
    // 보는 사람을 바꾸면 저장소가 달라지므로, 사진과 파일을 모두 새 저장소로 옮깁니다.
    const had = moved ? [] : was?.files ?? [], files = [...map].filter(([u, p]) => store.has(u) && !had.includes(p.slice(2))).map(([u, p]) => ({ url: u, blob: store.get(u).blob, path: p.slice(2) })), now = [...map.values()].filter((p) => p.startsWith('./')).map((p) => p.slice(2)), drop = had.filter((p) => !now.includes(p) && (p.startsWith(`images/${slug}-`) || p.startsWith(`files/${slug}-`)));
    const id = crypto.randomUUID(), step = (o) => { if (o.error && (!this.state.sent || this.state.job?.id !== id)) this.tell(`"${s.title}" 글: ` + o.error); this.setState((x) => (x.job?.id === id ? { job: { ...x.job, ...o } } : {})); }; this.saving = true;
    this.setState((x) => ({ job: { id, slug, step: 0, error: '', alone, hide: alone && (moved || left) }, sent: true, sel: null, menu: null, notice: '', hiding: null, ready: x.ready + 1 }));
    let sent; try {
      if (moved) { const f = await readPost(was.slug, !!was.alone).catch((e) => { if (e.kind === 'gone') return was; throw e; }); if (f.sha !== was.sha) throw new Problem('changed');
        for (const p of now) if (!files.some((x) => x.path === p)) { const blob = await readPicture(p, !!was.alone).catch((e) => { if (e.status === 404) return null; throw e; }); if (blob) files.push({ path: p, blob }); } }
      const fresh = !s.savedCats.includes(cat.id), look = plain(cat);
      sent = await save({ slug, text, files, drop, id: s.draft, isNew: !was || moved, alone, cat: fresh && !alone ? look : null, item: alone ? { title: s.title.trim(), date: d.day.replaceAll('-', '.'), cat: cat.id, tags: s.tags, dust: d.dust, ...(fresh ? { look } : {}) } : null });
    }
    catch (e) { this.saving = false; if (e?.kind === 'key' && !PRACTICE) return this.trouble(e); if (['hidden', 'opened'].includes(e?.kind)) this.setState({ hidden: e.kind });
      // 다른 곳에서 바뀐 글이면, 지금 쓴 내용을 따로 남기고 올린 글을 다시 열 수 있게 합니다.
      const other = ['changed', 'gone'].includes(e?.kind); if (other) this.setState((x) => (x.draft === s.draft ? { origin: null, slug: null } : {}), () => { this.dirty = true; this.store(); });
      return step({ error: say(e) + (e?.kind === 'gone' ? ' 지금 쓴 내용은 "쓰다가 둔 글"로 따로 남겨 두었습니다.' : ''), changed: other }); }
    for (const f of files) if (f.url) Object.assign(store.get(f.url), { path: f.path, id: undefined });
    // 저장소를 옮기면서 사진 번호가 바뀌었으면, 예전 번호를 기억하고 있던 사진은 다음에 새 이름을 받게 합니다.
    for (const [u, p] of store) if (p.path?.startsWith(`images/${slug}-`) && map.get(u) !== './' + p.path) p.path = undefined;
    if (!alone) this.gone?.delete(slug); this.saving = false;
    const same = (x) => x.draft === s.draft && x.blocks === s.blocks && x.title === s.title && x.search === s.search && x.tags === s.tags && x.cat === s.cat && x.desc === s.desc && x.cover === s.cover && (x.dust ?? d.dust) === d.dust && x.alone === alone, origin = { slug, date: d.date, files: now, sha: sent.own, alone };
    const done = same(this.state); if (done) { clearTimeout(this.timer); this.dirty = false; await this.toss(s.draft); }
    const line = { slug, title: s.title, date: d.day.replaceAll('-', '.'), cat: cat.id, tags: s.tags, dust: d.dust }, put = (l) => [line, ...l.filter((p) => p.slug !== slug)];
    // 저절로 고른 우주먼지는 올린 뒤에도 그대로 둡니다. 고친 것으로 보지 않게 미리 맞춰 둡니다.
    if (this.was?.[0] === s.draft) this.was[8] ??= d.dust;
    this.setState((x) => ({ ...(alone ? { own: put(x.own), hidden: 'ok' } : { savedCats: [...new Set([...x.savedCats, cat.id])], posts: put(x.posts) }), ...(x.draft === s.draft ? { origin, dust: x.dust ?? d.dust, saved: same(x) ? '' : x.saved } : {}) }), () => {
      // 올리는 동안 더 쓰거나 다른 글을 열었으면, 남겨 둔 글에도 이미 올린 글이라고 적어 둡니다. 같은 글이 두 번 올라가지 않게 합니다.
      if (done) return; if (this.state.draft === s.draft) { this.dirty = true; this.store(); return; }
      const left = this.state.stash.find((r) => r.id === s.draft); if (left) { const rec = { ...left, slug, origin }; drafts.put(rec).catch(() => {}); this.setState((x) => ({ stash: x.stash.map((r) => (r.id === rec.id ? rec : r)) })); }
    });
    if (moved && !alone) { this.saving = true; await this.remove(slug, true, was.sha).then(() => this.setState((x) => ({ own: x.own.filter((p) => p.slug !== slug) })), () => this.tell('블로그에는 올렸지만 나만 보는 글에도 하나 남아 있습니다. "내 글"에서 지워 주세요.')); this.saving = false; }
    step({ step: 1 }); if (alone) return moved || left ? this.pull(slug, moved ? was.sha : '', step, cat) : undefined;
    try { this.seePosts(await watch({ sha: sent.sha, slug, want: sum(text), base: BASE, built: () => step({ step: 2 }) })); step({ step: 3 }); }
    catch (e) { step({ error: ['build', 'slow'].includes(e?.kind) ? say(e) : '저장은 끝났는데 블로그에 나타났는지 확인하지 못했습니다. 조금 뒤에 홈을 새로 고쳐 보세요.', late: true }); }
  }
  // 모두 보던 글을 나만 보기로 바꾸면, 나만 보는 저장소에 저장한 다음 블로그에서 지웁니다.
  async pull(slug, sha, step, cat) {
    step({ step: 1, error: '', again: null }); let sent; this.saving = true;
    try { sent = await this.remove(slug, false, sha); } catch (e) { if (e?.kind === 'gone') sent = await save({ slug }).catch(() => null); else return step({ error: '나만 보는 글로는 저장했지만, 블로그에는 아직 그대로 있어서 다른 사람도 볼 수 있습니다. ' + (e?.kind === 'changed' ? '블로그에 있는 글이 다른 곳에서 바뀌었습니다. "내 글"에서 확인하고 지워 주세요.' : say(e)), late: true, again: e?.kind === 'changed' ? null : () => this.pull(slug, sha, step, cat) }); } finally { this.saving = false; }
    (this.gone ??= new Set()).add(slug); this.setState((s) => ({ posts: s.posts.filter((p) => p.slug !== slug) })); step({ step: 2, name: !CATEGORIES.some((c) => c.id === cat?.id) && !this.state.posts.some((p) => p.cat === cat?.id && p.slug !== slug) ? cat?.label : '' });
    try { if (!sent) throw new Problem('net'); const list = await watch({ sha: sent.sha, slug, want: '', base: BASE, built: () => {} }); this.gone.delete(slug); this.seePosts(list); step({ step: 3 }); }
    catch (e) { step({ error: '저장소에서는 지웠지만 블로그에서 사라졌는지 확인하지 못했습니다. 그때까지는 다른 사람도 볼 수 있으니 조금 뒤에 홈을 새로 고쳐 확인해 주세요. ' + (e?.kind === 'build' ? say(e) : ''), late: true }); }
  }
  async join() {
    if (this.state.busy) return; const s = this.state, unlock = s.stored && !s.linked, fail = (gateNote) => this.setState({ busy: false, gateNote }); let key = s.keyText.trim(); this.setState({ busy: true, gateNote: '' });
    if (unlock) { try { key = await vault.get(s.passText); } catch { return fail('비밀번호가 맞지 않습니다.'); } }
    else if (!key) return fail('GitHub에서 만든 키를 붙여넣어 주세요.');
    else if (REAL && !/^github_pat_\w{20,}$/.test(key)) return fail('github_pat_로 시작하는 키를 붙여넣어 주세요. 다른 키는 내 저장소를 모두 바꿀 수 있어서 받지 않습니다.');
    else if (s.keep === 'device' && s.passText.length < 10) return fail('비밀번호를 10자 이상으로 정해 주세요.');
    try { await connect(key); if (!unlock) { if (s.keep === 'device') await vault.put(key, s.passText); else { vault.drop(); me.on(false); } } } catch (e) { return fail(say(e)); }
    this.setState((x) => ({ linked: true, linking: false, busy: false, keyText: '', passText: '', stored: vault.has(), gateNote: '', ready: x.linked ? x.ready + 1 : x.ready })); if (!s.linked) scrollTo({ top: 0, behavior: 'instant' }); this.arrive(); this.follow();
  }
  arrive = () => { this.seeOwn(); return this.seeCats(); };
  seeCats = () => readCategories().then((list) => { if (list) this.setState((s) => ({ savedCats: list.map((c) => c.id), cats: [...list.map(suit), ...s.cats.filter((c) => !list.some((x) => x.id === c.id) && !s.savedCats.includes(c.id))] })); }).catch(() => {});

  // 고르는 화면에는 작게 줄인 우주먼지 사진을 씁니다
  small = JSON.parse(document.getElementById('small')?.textContent || '{}');
  componentDidMount() {
    document.addEventListener('keydown', (e) => {
      // 브라우저의 되돌리기는 화면 전체를 거슬러 올라가 제목까지 지우므로, 글에 들어가는 칸은 모두 여기서 되돌립니다. 키워드처럼 아직 넣지 않은 글자만 브라우저에 맡깁니다.
      const t = e.target, own = t.matches?.('[data-own], .find, [type=password]'); if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.code !== 'KeyZ' || e.isComposing || !this.open_() || (own && t.value)) return;
      e.preventDefault(); if (!own) this.back();
    });
    for (const n of ['mousedown', 'mouseup', 'dragend']) document.addEventListener(n, () => { this.held = n === 'mousedown'; }, true);
    for (const n of ['dragover', 'drop']) document.addEventListener(n, this.onDrag); document.addEventListener('paste', this.onPaste);
    let again = false; addEventListener('beforeunload', (e) => { this.store(); if (!again && (this.saving || this.dirty)) e.preventDefault(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) this.store(); });
    // '뒤로'를 누르면 브라우저가 떠날 때의 화면을 키까지 그대로 되살립니다. 새로 열어서 다시 연결하게 합니다.
    addEventListener('pageshow', (e) => { if (e.persisted) { again = true; location.reload(); } });
    this.first = Promise.all([this.loadDrafts(), listPosts(BASE).then((list) => { this.listed = true; this.seePosts(list); }).catch(() => {})]); if (PRACTICE) me.on(true); if (PRACTICE) connect(SITE.practice).then(() => { this.arrive(); this.follow(); }, (e) => this.tell('연습용 저장소가 꺼져 있습니다. ' + say(e))); this.componentDidUpdate();
  }
  componentDidUpdate() {
    const s = this.state; document.title = s.linked && !s.alone && s.title.trim() ? s.title : '글쓰기 | ' + SITE.name;
    const now = [s.draft, s.blocks, s.title, s.tags, s.cat, s.slug, s.desc, s.cover, s.dust, s.alone, s.search], was = this.was; this.was = now;
    if (was && was[0] === now[0] && now.some((v, i) => v !== was[i])) { this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(this.store, 700); }
    if ((this.seen ?? 0) !== s.focus) {
      this.seen = s.focus; const box = document.querySelector('.wr .edit'), f = s.menu ? document.querySelector('.wr .find') : box?.querySelector('textarea.body') ?? box?.querySelector('textarea, input[type=text]'), n = this.at ?? f?.value.length; this.at = undefined;
      if (f) { f.focus({ preventScroll: true }); if (f.value) f.setSelectionRange(n, n); (s.menu ? f.closest('.menu') : box ?? f).scrollIntoView({ block: 'nearest' }); }
      if (this.ask) { this.ask = false; box?.querySelector('input[type=file]')?.click(); }
    }
    if ((this.shown ?? 0) !== s.ready) { this.shown = s.ready; document.getElementById('ready-t')?.focus({ preventScroll: true }); document.getElementById('ready')?.scrollIntoView(); }
  }
  wrap(e, a, z, sample, id) {
    const box = e.currentTarget.closest('.edit').querySelector('textarea.body'); const v = box.value, i = box.selectionStart, j = box.selectionEnd, mid = v.slice(i, j).trim() ? v.slice(i, j) : sample;
    const made = typeof a === 'function' ? a(mid) : mid.replace(/\S(?:.*\S)?/g, (m) => a + m + z); this.edit(id, { v: v.slice(0, i) + made + v.slice(j) }); this.caret(box, i + made.length - (z.endsWith('://)') ? 1 : 0));
  }
  caret(box, n) { requestAnimationFrame(() => { box.focus({ preventScroll: true }); box.setSelectionRange(n, n); }); }
  // 되돌린 칸을 열어 두고 커서도 되돌린 자리에 둡니다. 이어서 치는 글자가 사라지지 않습니다.
  back() {
    const x = this.state, p = x.past[x.past.length - 1]; if (!p) return;
    const el = document.activeElement, box = el?.closest?.('.edit'), spot = box ? [...box.querySelectorAll('textarea, input[type=text]')].indexOf(el) : 0, has = (l, id) => l.find((b) => b.id === id);
    const mine = has(p.blocks, x.sel), moved = p.blocks.find((b) => has(x.blocks, b.id) !== b), sel = !x.sel ? null : mine && (mine !== has(x.blocks, x.sel) || !moved) ? x.sel : moved?.id ?? p.blocks[Math.min(p.blocks.length, Math.max(1, x.blocks.findIndex((b) => b.id === x.sel))) - 1]?.id ?? null;
    const was = has(x.blocks, sel)?.v ?? '', now = has(p.blocks, sel)?.v ?? ''; let at = 0;
    if (sel !== x.sel && p.blocks.length < x.blocks.length) while (at < was.length && was[at] === now[at]) at++;
    else { let k = 0; while (k < Math.min(was.length, now.length) && was[was.length - 1 - k] === now[now.length - 1 - k]) k++; at = now.length - k; }
    this.setState({ ...p, past: x.past.slice(0, -1), sel, menu: null, typing: '', sent: false, linking: false }, () => {
      if (!box) return; const here = document.querySelector('.wr .edit'), all = [...(here?.querySelectorAll('textarea, input[type=text]') ?? [])], f = el.isConnected ? el : here?.querySelector('textarea.body') ?? all[Math.min(all.length, Math.max(1, spot)) - 1];
      if (!f) return; f.focus({ preventScroll: true }); if (f.matches('.body')) f.setSelectionRange(at, at); f.scrollIntoView({ block: 'nearest' });
    });
  }
  // 단추를 누르는 동안 화면이 밀리면 누르던 단추를 놓칩니다. 마우스를 뗄 때까지 기다렸다가 바꿉니다.
  later(fn) { if (this.held) document.addEventListener('mouseup', fn, { once: true, capture: true }); else fn(); }
  // 넣기 목록을 닫으면 치던 글자를 본문에 돌려놓고 커서도 그 칸으로 돌아갑니다
  shut() { this.setState((x) => ({ blocks: this.slash && x.menuText ? x.blocks.map((b) => (b.id === x.menu && b.type === 'text' && !b.v ? { ...b, v: '/' + x.menuText } : b)) : x.blocks, sel: x.menu, menu: null, menuText: '', focus: x.focus + 1 })); }
  // 예시 값으로 바꿉니다. 글 하나에서 같은 값은 늘 같은 예시로, 다른 값은 서로 다른 예시로 바뀝니다.
  clean(t) {
    const fake = (this.fake ??= { n: {}, as: {} });
    const give = (kind, make) => (m) => {
      const k = m.toLowerCase(); if (DOCS.test(m)) return m; if (fake.as[k]) return fake.as[k];
      let v; do v = make((fake.n[kind] = (fake.n[kind] ?? 0) + 1)); while ((this.used ?? '').includes(v) && fake.n[kind] < 762);
      return (fake.as[k] = v);
    };
    const ip = give('ip', (n) => ['192.0.2.', '198.51.100.', '203.0.113.'][Math.floor((n - 1) / 254) % 3] + (((n - 1) % 254) + 1)), ip6 = give('ip6', (n) => '2001:db8::' + n.toString(16)), mail = give('mail', (n) => 'user' + (n > 1 ? n : '') + '@example.com');
    return String(t).replace(IP, ip).replace(IP6, (m) => (six(m) ? ip6(m) : m)).replace(MAIL, mail).replace(TEL, '010-0000-0000').replace(RRN, '000000-0000000').replace(HOME, '$1name');
  }

  // 지금 쓴 내용으로 글 주소, 소개, 대표 사진과 글 파일을 만듭니다
  doc(s) {
    const date = s.origin?.date ?? new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 19) + '+09:00', day = String(date).slice(0, 10), taken = new Set([...s.posts, ...s.own].map((p) => p.slug));
    const free = (x) => { let y = cut(x.replace(/-+/g, '-').replace(/^-|-$/g, ''), 120) || day, n = 2; const z = y; while (!s.origin && taken.has(y)) y = z + '-' + n++; return y; }, title = s.title.normalize('NFC');
    const eng = free([...new Set((title.match(/[A-Za-z0-9][\w.-]*|[가-힣]+/g) ?? []).flatMap((w) => (/^[A-Za-z0-9]/.test(w) ? [w.toLowerCase().replace(/[^\w]+/g, '-')] : Object.keys(TERMS).filter((k) => w.startsWith(k)).sort((a, b) => b.length - a.length).slice(0, 1).map((k) => TERMS[k]))))].join('-')), kor = free(title.trim().replace(/[^\w가-힣]+/g, '-'));
    const slug = s.origin?.slug ?? s.slug ?? eng, lead = bare(veil(s.blocks.find((b) => b.type === 'text' && b.v.trim())?.v ?? '')).replace(/\s+/g, ' ');
    let auto = ''; for (const p of lead.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$|[^.!?]+[.!?]+/g) ?? []) { if (auto && (auto + p).length > 90) break; auto += p; } auto = auto.trim().slice(0, 150);
    const desc = s.desc ?? auto, cover = s.cover ?? s.blocks.find((b) => b.type === 'img' && b.src)?.src ?? 'dust', cat = s.cats.find((c) => c.id === s.cat) ?? s.cats[0];
    // 사진이 없는 글에는 고른 우주먼지를, 고르지 않았으면 카테고리 색에 맞고 다른 글에 없는 것을 씁니다.
    const dust = s.dust ?? autoPhoto(cat.look, s.draft, [...s.posts, ...s.own].filter((p) => p.slug !== s.origin?.slug).map((p) => p.dust)), shot = cover === 'dust' ? (dust ? 'dust' : '') : used(s.blocks.filter((b) => b.type !== 'file')).includes(cover) ? '' : 'own';
    return { date, day, eng, kor, slug, auto, desc, cover, dust, shot, seen: [s.title, s.search, desc, slug, cat.label, ...s.tags, ...s.blocks.map(every)].join('\n'), file: () => {
      const blocks = s.blocks.filter((b) => filled(b) !== 'empty').map(trim), pic = cover === 'dust' ? '' : cover, map = names([...blocks, { type: 'img', src: pic }], slug.trim(), !s.origin || !!s.origin.alone !== s.alone ? [] : s.origin.files), to = (u) => map.get(u) ?? u;
      return { map, text: head({ title: s.title.trim(), search: s.search.trim(), description: desc.trim(), date, category: cat.id, keywords: s.tags, image: cover === 'dust' ? dust && 'dust:' + dust : to(pic) }) + '\n' + swap(blocks, to).map(toMd).join('\n\n') + '\n' };
    } };
  }
  block(b, i, s) {
    const id = b.id, on = s.mode === 'write' && s.sel === id, set = (k) => (e) => this.edit(id, { [k]: e.target.value }, id + k), t = b.type;
    const kind = t === 'note' ? b.kind : t, tool = T[kind] ?? T.text, name = tool[0];
    const flatOne = ['text', 'h2', 'h3', 'list'].includes(t), blank = flatOne && !words(b).trim(), empty = filled(b) === 'empty';
    const o = { dom: id, on, shown: !on && !(empty && s.mode !== 'write'), menu: s.mode === 'write' && s.menu === id, name, pickLabel: name + ' 고치기', data: blank && (t === 'text' || t === 'h2' || t === 'h3' || t === 'list') ? { type: 'text', v: t === 'text' ? '여기에 이어서 씁니다.' : name } : { ...b, no: this.notes.indexOf(id) + 1, href: t === 'file' && b.url ? b.url : undefined, w: store.get(b.src)?.w, h: store.get(b.src)?.h }, gap: t === 'h2' ? '16px' : t === 'h3' ? '10px' : '34px', pick: () => this.setState((x) => ({ sel: id, menu: null, typing: '', focus: x.focus + 1 })) };
    if (!on) return o;
    const move = (d) => () => this.change((x) => { const l = x.blocks.slice(), n = i + d; if (n < 0 || n >= l.length) return {}; [l[i], l[n]] = [l[n], l[i]]; return { blocks: l }; });
    Object.assign(o, { up: move(-1), down: move(1), twin: () => this.change((x) => { const c = born({ ...b }), l = x.blocks.slice(); l.splice(i + 1, 0, c); return { blocks: l, sel: c.id }; }), drop: () => this.change((x) => ({ blocks: x.blocks.filter((y) => y.id !== id), sel: null, menu: null })), done: () => this.setState({ sel: null, menu: null, typing: '' }) });
    const flat = ['text', 'h2', 'h3', 'list'].includes(t), codeish = ['code', 'diff', 'term', 'tree', 'flow', 'math'].includes(t);
    o.isPara = t === 'text' || t === 'list'; o.isNote = t === 'note'; o.isCode = t === 'code' || t === 'diff'; o.isTable = t === 'table'; o.isPic = ['img', 'imgs', 'pair'].includes(t); o.isFile = t === 'file'; o.live = !flat && t !== 'check';
    if (o.isPara) o.marks = [['굵게', '**', '**', '굵은 글자', 'font-weight: 800'], ['형광펜', '==', '==', '강조할 말', 'padding: 1px 6px; border-radius: 6px; color: #1d1d1f; background: ' + this.ground], ['코드', '`', '`', 'code', "font-family: var(--mono)"], ['링크', '[', '](https://)', '글자', 'text-decoration: underline; text-underline-offset: 4px'], ['키', '[[', ']]', 'Ctrl', 'padding: 2px 9px; border-radius: 8px; background: var(--ink); color: var(--bg)'], ['가리기', '||', '||', '가릴 말', 'padding: 1px 6px; border-radius: 6px; background: var(--ink); color: var(--bg)'], ['주소 끊기', (m) => m.replace(/http/gi, 'hxxp').replace(/:\/\//g, '[://]').replace(/(?<!\[)\.(?!\])/g, '[.]'), '', 'evil.example.com', '']].map(([n, a, z, sample, look]) => ({ name: n, look, keep: (e) => e.preventDefault(), put: (e) => this.wrap(e, a, z, sample, id) }));
    if (o.isNote) o.kinds = Object.keys(KIND).map((k) => ({ label: KIND[k], ground: TINT[k], on: b.kind === k ? 'true' : 'false', line: b.kind === k ? 'var(--ink)' : TINT[k], pick: () => this.edit(id, { kind: k }) }));
    const titled = { fold: '접었을 때 보이는 제목', secret: '누르기 전에 보이는 말', quote: '누가 한 말인가요', foot: '각주에 적을 말', link: '주소', video: '유튜브 주소', file: '파일 이름' }[t];
    if (titled) { const k = t === 'quote' || t === 'foot' ? 'from' : t === 'link' || t === 'video' ? 'url' : 'title'; Object.assign(o, { hasTitle: true, titleLabel: titled, titleText: b[k] ?? '', typeTitle: (e) => { const v = t === 'link' ? e.target.value.replace(/^\s*(?:https?:\/\/)+(?=https?:\/\/)/i, '') : e.target.value; if (v !== e.target.value) e.target.value = v; this.edit(id, t === 'link' ? (y) => ({ url: v, title: !y.title || y.title === host(y.url) ? host(v) : y.title, meta: v }) : { [k]: v }, id + 'title'); } }); }
    if (t === 'link' || t === 'video') Object.assign(o, { hasName: true, nameLabel: t === 'link' ? '보이는 이름' : '영상 제목', nameText: b.title, typeName: set('title') });
    if (t === 'file') o.pickFile = (files) => this.attach(id, files[0]);
    if (o.isCode) Object.assign(o, { file: b.file, lang: b.lang, mark: b.mark, typeFile: set('file'), typeLang: set('lang'), typeMark: set('mark') });
    o.hasBody = typeof b.v === 'string';
    if (o.hasBody) {
      const big = { h2: "800 clamp(24px, 2.4cqw, 32px)/1.4", h3: '800 22px/1.45' }[t] ?? '500 18px/1.75';
      Object.assign(o, {
        v: b.v, lines: lined(b.v.split('\n').length + (flat ? Math.floor(b.v.length / 46) : 0)), spell: codeish ? 'false' : 'true', bodyClass: codeish ? 'mono fld body' : 'fld body',
        hint: { text: '글을 쓰거나 /를 눌러 형식을 고릅니다.', h2: '소제목', h3: '작은 제목', list: '한 줄에 하나씩 적습니다.', flow: '칸 사이에 >를 넣어 적습니다.', tree: '폴더는 이름 끝에 /를 붙이고, 안에 든 것은 두 칸 들여서 적습니다.', math: '위 글자는 ^, 아래 글자는 _ 뒤에 적습니다.', term: '$ 뒤에 명령어를, 다음 줄에 결과를 적습니다.' }[t] ?? '내용을 적어 주세요.',
        bodyStyle: 'box-sizing: border-box; width: 100%; padding: 12px 16px; border: 0; border-radius: 16px; background: var(--chip); color: inherit; ' + (codeish ? 'font-size: 16px; font-weight: 500; line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere' : 'font: ' + big + " var(--sans)"),
        type: (e) => {
          const v = e.target.value;
          if (t === 'text') { const m = v.match(/^(##|###|-|>|\[\]|```)\s$/) ?? (v === '```' ? [0, '```'] : null); if (m) { const to = { '##': 'h2', '###': 'h3', '-': 'list', '>': 'quote', '[]': 'check', '```': 'code' }[m[1]]; return this.change((x) => ({ blocks: x.blocks.map((y) => (y.id === id ? { ...JSON.parse(JSON.stringify(T[to][2])), type: to, id } : y)), focus: x.focus + 1 })); } if (v === '/') { this.slash = true; return this.setState((x) => ({ menu: id, menuText: '', menuAt: 0, focus: x.focus + 1 })); } }
          this.edit(id, { v }, id + 'v');
        },
        key: (e) => {
          const composing = e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229; if (composing) return;
          if (e.key === 'Escape') return this.setState({ sel: null, menu: null, typing: '' });
          if (e.key === 'Enter' && !e.shiftKey && (t === 'text' || t === 'h2' || t === 'h3')) { e.preventDefault(); const n = e.target.selectionStart, rest = b.v.slice(e.target.selectionEnd), c = born({ type: 'text', v: rest }); this.at = 0; this.change((x) => { const l = x.blocks.map((y) => (y.id === id ? { ...y, v: b.v.slice(0, n) } : y)); l.splice(i + 1, 0, c); return { blocks: l, sel: c.id, focus: x.focus + 1 }; }); }
          const pr = s.blocks[i - 1]; if (e.key === 'Backspace' && b.v && t === 'text' && ['text', 'h2', 'h3'].includes(pr?.type) && !e.target.selectionStart && !e.target.selectionEnd) { e.preventDefault(); this.at = pr.v.length; return this.change((x) => ({ blocks: x.blocks.filter((y) => y.id !== id).map((y) => (y.id === pr.id ? { ...y, v: y.v + b.v } : y)), sel: pr.id, focus: x.focus + 1 })); }
          if (e.key === 'Backspace' && !b.v && flat && i > 0) { e.preventDefault(); this.change((x) => ({ blocks: x.blocks.filter((y) => y.id !== id), sel: x.blocks[i - 1].id, focus: x.focus + 1 })); }
        },
        paste: (e) => {
          const d = e.clipboardData; if (!d) return; const pic = [...(d.files ?? [])].filter((f) => f.type.startsWith('image/')), txt = d.getData('text/plain').trim();
          if (pic.length && !txt) return; // 사진은 화면 전체에서 함께 받습니다. 엑셀처럼 글과 사진이 함께 오면 글을 씁니다
          if (t === 'term') {
            const L = d.getData('text/plain').replace(/\r/g, '').split('\n').filter((l) => !KALI.test(l));
            if (L.some((l) => PROMPT.test(l))) { e.preventDefault(); const { selectionStart: a, selectionEnd: z } = e.target, head = b.v.slice(0, a); const made = (PROMPT.test(L.find((l) => l.trim())) ? head.replace(/(^|\n)\$ ?$/, '$1') : head) + L.map((l) => l.replace(PROMPT, '$ ')).join('\n'); this.edit(id, { v: made + b.v.slice(z) }); return this.caret(e.target, made.length); }
          }
          if (t === 'text' && !/^https?:\/\/\S+$/.test(txt)) { const whole = d.getData('text/plain'), [top, rest] = splitHead(whole.trim()); if (top.title && top.date) { e.preventDefault(); return this.pasteFile(top, rest); } const made = split(whole); if (made.length > 1 || (made[0] && made[0].type !== 'text')) { e.preventDefault(); return this.place(id, made.map(born), null); } }
          if (t === 'text' && !b.v && /^https?:\/\/\S+$/.test(txt)) { e.preventDefault(); const yt = videoId(txt); this.change((x) => ({ blocks: x.blocks.map((y) => (y.id === id ? (yt ? { type: 'video', id, url: txt, title: '' } : { type: 'link', id, url: txt, title: host(txt), meta: txt }) : y)) })); }
        }
      });
      const hits = codeish ? [...(b.v.match(IP) ?? []), ...(b.v.match(IP6) ?? []).filter(six), ...(b.v.match(MAIL) ?? []), ...(b.v.match(HOME) ?? [])].filter((m) => !DOCS.test(m)).length : 0;
      if (hits) Object.assign(o, { hasLogFix: true, logText: 'IP 주소, 이메일, 사용자 이름처럼 보이는 것이 ' + hits + '개 있습니다. 예시 값으로 바꿀까요?', logFix: () => this.edit(id, (y) => ({ v: this.clean(y.v) })) });
    }
    if (b.rows && t !== 'table') {
      const cell = (n, k, v) => this.edit(id, (y) => ({ rows: y.rows.map((r, m) => (m === n ? r.map((c, q) => (q === k ? v : c)) : r)) }), id + n + '-' + k);
      Object.assign(o, { hasRows: true, rowName: { time: '시간 추가', steps: '단계 추가', check: '할 일 추가', tabs: '탭 추가' }[t], addRow: () => this.edit(id, (y) => ({ rows: [...y.rows, ['', '']] })), rows: b.rows.map((r, n) => ({ hasA: t === 'time' || t === 'tabs', a: r[0], b: r[1], aLabel: (t === 'time' ? '시간 ' : '탭 이름 ') + (n + 1), bLabel: n + 1 + '번째 내용', dropLabel: n + 1 + '번째 줄 지우기', typeA: (e) => cell(n, 0, e.target.value), typeB: (e) => cell(n, 1, e.target.value), drop: () => this.edit(id, (y) => ({ rows: y.rows.length > 1 ? y.rows.filter((_, m) => m !== n) : y.rows })), key: (e) => { if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229 || !['check', 'steps'].includes(t)) return; e.preventDefault(); const box = e.currentTarget.closest('.edit'), at = e.target.selectionStart, rest = r[1].slice(e.target.selectionEnd); this.edit(id, (y) => { const l = y.rows.map((q, m) => (m === n ? [q[0], q[1].slice(0, at)] : q)); l.splice(n + 1, 0, ['', rest]); return { rows: l }; }); requestAnimationFrame(() => { const f = box.querySelectorAll('textarea')[n + 1]; f?.focus(); f?.setSelectionRange(0, 0); }); } })) });
    }
    if (o.isTable) {
      const rows = b.rows, w = rows[0].length;
      Object.assign(o, {
        tableMin: w * 140 + 'px',
        cells: rows.map((r, n) => r.map((v, k) => ({ v, label: n + 1 + '번째 줄 ' + (k + 1) + '번째 칸', bg: n ? 'var(--chip)' : this.ground, ink: n ? 'inherit' : '#1d1d1f', weight: n ? 500 : 800, type: (e) => { const x = e.target.value; this.edit(id, (y) => ({ rows: y.rows.map((q, m) => (m === n ? q.map((c, p) => (p === k ? x : c)) : q)) }), id + n + '-' + k); }, paste: (e) => { const txt = e.clipboardData?.getData('text/plain') ?? ''; if (!/\t|\n/.test(txt.trim())) return; e.preventDefault(); const grid = unfold(txt, true).replace(/\n$/, '').split('\n').map((l) => l.split('\t').map((c) => c.replace(/\u2028/g, '\n'))); this.edit(id, (y) => { const wide = Math.max(y.rows[0].length, k + Math.max(...grid.map((g) => g.length))), tall = Math.max(y.rows.length, n + grid.length); return { rows: Array.from({ length: tall }, (_, a) => Array.from({ length: wide }, (_, c) => grid[a - n]?.[c - k] ?? y.rows[a]?.[c] ?? '')) }; }); } }))),
        tableActs: [['+ 줄', (y) => ({ rows: [...y.rows, y.rows[0].map(() => '')] })], ['+ 칸', (y) => ({ rows: y.rows.map((r) => [...r, '']) })], ['마지막 줄 빼기', (y) => ({ rows: y.rows.length > 2 ? y.rows.slice(0, -1) : y.rows })], ['마지막 칸 빼기', (y) => ({ rows: y.rows[0].length > 1 ? y.rows.map((r) => r.slice(0, -1)) : y.rows })]].map(([n, fn]) => ({ name: n, go: () => this.edit(id, fn) }))
      });
    }
    if (o.isPic) Object.assign(o, {
      kind: t, src: b.src, alt: b.alt ?? '', cap: b.cap ?? '', typeAlt: set('alt'), typeCap: set('cap'), pics: b.pics ?? [], before: b.before, after: b.after,
      dropPic: (n) => this.edit(id, (y) => ({ pics: y.pics.filter((_, m) => m !== n) })), pickOne: (k) => (files) => this.photos(files, ([url]) => this.edit(id, { [k]: url })),
      pick: (files) => this.photos(files, (urls) => (t === 'img' ? this.change((y) => { const l = y.blocks.slice(), at = l.findIndex((z) => z.id === id); if (at < 0) return {}; l.splice(at, 1, { ...l[at], src: urls[0] }, ...urls.slice(1).map((src) => born({ type: 'img', ...T.img[2], src }))); return { blocks: l }; }) : this.edit(id, (y) => ({ pics: [...y.pics, ...urls] })))),
      hiding: s.hiding === id && !!b.src, flipHide: () => this.setState({ hiding: s.hiding === id ? null : id }), hide: (box) => this.hide(id, box), old: !!store.get(b.src)?.path,
      sizes: [['small', '작게'], ['mid', '보통'], ['full', '넓게']].map(([k, n]) => ({ name: n, on: b.size === k, pick: () => this.edit(id, { size: k }) }))
    });
    return o;
  }
  look() {
    const s = this.state, asks = s.want && { ...s.want, title: s.posts.find((p) => p.slug === s.want.slug)?.title }, cat = s.cats.find((c) => c.id === s.cat) ?? s.cats[0], write = s.mode === 'write', phone = s.mode === 'phone', doc = this.doc(s), { auto, slug, eng, kor, desc, day } = doc;
    this.ground = cat.ground; this.notes = s.blocks.filter((b) => b.type === 'foot' && filled(b) !== 'empty').map((b) => b.id);
    const all = s.blocks.map((b) => words(b)).join('\n'), plain = all.replace(/[*=`|]{2}|`|\[\[|\]\]/g, ''), prose = s.blocks.filter((b) => !['code', 'diff', 'term'].includes(b.type)).map((b) => bare(words(b))).join('').replace(/\s/g, '');
    const found = [...new Set([...s.known, ...KNOWN])].filter((k) => !s.tags.includes(k) && plain.replace(/\s/g, '').includes(k.replace(/\s/g, ''))).slice(0, 4);
    const seen = doc.seen, find = (re) => seen.match(re) ?? [], secret = [...new Set(find(KEYS))], pass = [...new Set(find(PASS))].filter((m) => !m.includes('[지움]') && !secret.some((k) => m.includes(k))), priv = [...new Set([...find(IP), ...find(IP6).filter(six), ...find(MAIL), ...find(TEL), ...find(RRN), ...find(HOME)])].filter((m) => !DOCS.test(m));
    this.used = seen;
    const pics = s.blocks.filter((b) => ['img', 'imgs', 'pair'].includes(b.type)), shown = pics.filter((b) => filled(b) === 'full'), noAlt = shown.find((b) => !String((b.type === 'img' ? b.alt : b.cap) ?? '').trim()), half = s.blocks.filter((b) => filled(b) === 'half'), moved = !!s.origin && !!s.origin.alone !== s.alone, twin = s.origin ? moved && (s.alone ? s.own : s.posts).some((p) => p.slug === slug) : [...s.posts, ...s.own].some((p) => p.slug === slug);
    const need = [!s.title.trim() && '제목', !s.alone && !s.tags.length && '키워드', !s.alone && !desc.trim() && '짧은 소개', !slug.trim() && '글 주소', !s.blocks.some((b) => filled(b) === 'full') && '본문'].filter(Boolean);
    const GOOD = 'M4 12.500l5.500 5.500L20 6.500', LOOK = 'M12 5v9M12 19h.01', check = (state, name, text, act, go) => ({ name, text, act, go: go ?? (() => {}), bg: state === 'ok' ? 'var(--bg)' : state === 'stop' ? '#f6b9b1' : '#eedb58', ink: state === 'ok' ? 'inherit' : '#1d1d1f', dot: state === 'ok' ? '#a3d3ae' : '#1d1d1f', dotInk: state === 'ok' ? '#1d1d1f' : '#ffffff', icon: state === 'ok' ? GOOD : LOOK, state });
    const jump = (b) => () => this.setState((x) => ({ sel: b.id, mode: 'write', focus: x.focus + 1 }));
    const swap = (re) => () => this.change((x) => ({ blocks: x.blocks.map((b) => { const f = (t) => (typeof t === 'string' ? re(t) : t); const n = { ...b }; ['v', 'title', 'from', 'cap', 'url', 'alt', 'file', 'meta'].forEach((k) => { if (k in n) n[k] = f(n[k]); }); if (n.rows) n.rows = n.rows.map((r) => r.map(f)); return n; }), title: re(x.title), search: re(x.search), tags: [...new Set(x.tags.map(re))], desc: x.desc === null ? null : re(x.desc) }));
    const passAt = s.blocks.find((b) => (every(b).match(PASS) ?? []).length);
    const lost = s.blocks.find((b) => b.type === 'file' && /^\.\//.test(b.url) && !(s.origin?.files ?? []).includes(b.url.slice(2)));
    const checks = [
      need.length ? check('stop', '아직 비어 있습니다', need.join(', ')) : check('ok', '필요한 것을 모두 적었습니다', s.alone ? '제목, 카테고리, 본문' : '제목, 카테고리, 키워드, 소개, 본문'),
      ...(s.alone && s.hidden === 'hidden' ? [check('stop', '지금 키로는 나만 보는 저장소를 열 수 없습니다', `${SITE.hidden} 저장소가 없으면 GitHub에 비공개(Private)로 만들어 주세요. 이미 만들었다면 지금 키에 이 저장소가 빠진 것이니, GitHub에서 키에 이 저장소를 더하거나 두 저장소를 모두 고른 새 키로 바꿔 주세요.`, '다시 확인하기', this.seeOwn)] : []),
      ...(s.alone && s.hidden === 'opened' ? [check('stop', `${SITE.hidden} 저장소가 공개로 되어 있습니다`, 'GitHub에서 비공개(Private)로 바꿔야 나만 볼 수 있습니다.', '다시 확인하기', this.seeOwn)] : []),
      ...(s.alone && s.origin?.alone && s.posts.some((p) => p.slug === slug) ? [check('look', '이 글이 블로그에도 남아 있습니다', '지금은 다른 사람도 볼 수 있습니다. 저장하면 블로그에서도 지웁니다.')] : []),
      ...(moved && s.alone ? [check('look', '이미 다른 사람도 볼 수 있던 글입니다', '저장하면 블로그에서는 사라집니다. 그래도 GitHub의 지난 기록에는 남으니, 비밀번호나 키가 있었다면 꼭 새로 바꾸세요.')] : []),
      ...(moved && !s.alone ? [check('look', '나만 보던 글이 모두에게 보이게 됩니다', '다른 사람이 봐도 되는 내용인지 한 번 더 읽어 주세요.')] : []),
      secret.length ? check('stop', '접속 키가 보입니다', secret.length + '개를 지워야 올릴 수 있습니다.', '모두 지우기', swap((t) => t.replace(KEYS, '[지움]'))) : pass.length ? check('look', '비밀번호인지 봐 주세요', pass.slice(0, 2).join(', '), passAt ? '보러 가기' : '', passAt ? jump(passAt) : null) : check('ok', '비밀번호와 키를 찾지 못했습니다', '사진 속 글자는 직접 확인해 주세요.'),
      priv.length ? check('look', '개인정보인지 봐 주세요', priv.slice(0, 3).join(', ') + (priv.length > 3 ? ' 외 ' + (priv.length - 3) + '개' : ''), '예시 값으로 바꾸기', swap((t) => this.clean(t))) : check('ok', '개인정보를 찾지 못했습니다', '사람 이름과 사진은 직접 확인해 주세요.'),
      noAlt ? check('look', '설명이 없는 사진이 있습니다', '무엇이 보이는 사진인지 한 줄로 적어 주세요.', '적으러 가기', jump(noAlt)) : shown.length ? check('ok', '사진 설명을 모두 적었습니다', '화면 낭독기로도 읽을 수 있습니다.') : check('ok', '사진이 없는 글입니다', '사진을 넣으면 설명이 있는지 확인합니다.'),
      ...(s.blocks.some((b) => b.type === 'file' && b.url) ? [check('look', '첨부 파일은 속까지 확인하지 못합니다', '파일 속 개인정보, 만든 사람 이름, 사진을 찍은 위치를 직접 확인해 주세요.')] : []),
      ...(half.length ? [check('stop', '덜 채운 칸이 있습니다', [...new Set(half.map((b) => T[b.type === 'note' ? b.kind : b.type][0]))].join(', ') + ' 칸의 ' + NEED[half[0].type], '채우러 가기', jump(half[0]))] : []),
      ...(lost ? [check('stop', '저장소에서 지운 파일이 있습니다', '파일을 다시 골라 주세요.', '고르러 가기', jump(lost))] : []),
      ...(!s.origin && !twin && s.title.trim() && s.posts.some((p) => p.title.trim() === s.title.trim()) ? [check('look', '제목이 같은 글이 이미 있습니다', '이대로 올리면 글이 하나 더 생깁니다. 그 글을 고치려면 "내 글"에서 열어 주세요.')] : []),
      ...(twin ? [check('stop', '같은 주소의 글이 이미 있습니다', '글 주소를 바꾸거나, "내 글"에서 그 글을 열어 고쳐 주세요.')] : [])
    ];
    const stop = checks.some((c) => c.state === 'stop'), looks = checks.filter((c) => c.state !== 'ok').length;
    const all1 = [...new Set([...used(s.blocks.filter((b) => ['img', 'imgs', 'pair'].includes(b.type))), ...(s.cover && s.cover !== 'dust' ? [s.cover] : [])])].slice(0, 8);
    // 사진이 있는 글에서 우주먼지를 고르면 우주먼지가 보이고, 사진이 없는 글에서는 나중에 넣은 사진이 먼저 보입니다.
    const hasPic = s.blocks.some((b) => b.type === 'img' && b.src), wear = (id) => this.change(() => ({ dust: id, cover: hasPic ? 'dust' : null })), small = (id) => this.small[id] ?? photo(id);
    const covers = [...all1.map((src, i) => ({ id: src, name: src === s.cover && !used(s.blocks).includes(src) ? '고른 사진' : i ? '사진 ' + (i + 1) : '글의 첫 사진', src })), { id: 'dust', name: doc.dust ? '우주먼지' : '사진 없음', src: small(doc.dust) }].map((c) => ({ ...c, on: doc.cover === c.id ? 'true' : 'false', line: doc.cover === c.id ? 'var(--ink)' : 'transparent', pick: () => (c.id === 'dust' ? wear(doc.dust) : this.change(() => ({ cover: c.id }))) }));
    const hue = s.hue === true ? doc.dust.split('-')[0] || hueOf(cat.look) : s.hue, shelf = !hue ? [] : PHOTOS.filter((p) => p.look === hue).map((p) => ({ id: p.id, name: p.name, src: small(p.id), on: doc.cover === 'dust' && doc.dust === p.id, pick: () => wear(p.id) }));
    const heads = s.blocks.filter((b) => b.type === 'h2' && b.v.trim()).map((b) => bare(b.v));
    const tile = (k) => { const g = TINT[k]; return { name: T[k][0], icon: T[k][1], ground: g ?? '', bg: g ?? 'transparent', tile: g ?? 'var(--bg)', ink: g ? '#1d1d1f' : 'var(--ink)', put: () => this.put(k) }; };
    const near = (k) => { const n = T[k][0].replace(/\s/g, '').toLowerCase(); return !q || n === q ? 0 : n.startsWith(q) ? 1 : 2; };
    const q = s.menuText.trim().replace(/\s/g, '').toLowerCase(), hits = GROUPS.flat().filter((k) => !q || (T[k][0] + T[k][3]).replace(/\s/g, '').toLowerCase().includes(q)).sort((a, b) => near(a) - near(b));
    const raw = s.mode === 'raw' ? doc.file().text : '';
    const addTag = (t) => { const list = [...new Set(t.split(',').map((x) => x.trim().replace(/^#/, '')).filter((x) => x && !s.tags.includes(x)))]; if (list.length) this.change((x) => ({ tags: [...x.tags, ...list], tagText: '' })); else this.setState({ tagText: '' }); };
    const m = s.maker, near2 = m && s.cats.find((c) => c.id !== m.id && c.label.trim().toLowerCase() === m.label.trim().toLowerCase()), draw = (o) => this.setState((x) => (x.maker ? { maker: { ...x.maker, note: '', sure: false, ...o } } : {}));
    const enter = (e) => (e.key === 'Enter' || e.key === ',') && !(e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229);
    return {
      full: s.linked, readyMin: s.linked ? '0' : 'calc(100vh - 90px)', locked: !s.linked, unlocked: s.linked, notice: s.notice, offer: s.offer?.notice === s.notice ? s.offer : null, bye: this.byeView(s), hush: () => this.setState({ notice: '' }), writing: write, viewing: !write, rawMode: s.mode === 'raw', showBlocks: s.mode !== 'raw', savedLabel: s.saved,
      frame: 'container-type: inline-size; ' + (phone ? 'box-sizing: border-box; width: 398px; max-width: calc(100% - 24px); margin: 8px auto 24px; border: 4px solid var(--ink); border-radius: 44px; overflow: hidden' : ''), edge: phone ? '20px' : 'var(--edge)', paper: '860px',
      draftCount: this.list(s).length || '', showDrafts: s.drafts, draftsOpen: s.drafts ? 'true' : 'false', draftsBg: s.drafts ? 'var(--ink)' : 'var(--chip)', draftsInk: s.drafts ? 'var(--bg)' : 'var(--ink)', toggleDrafts: () => this.setState({ drafts: !s.drafts, forms: false }),
      drafts: this.list(s), newPost: () => this.open(blank(s.cats)),
      showForms: s.forms, formsOpen: s.forms ? 'true' : 'false', formsBg: s.forms ? 'var(--ink)' : 'var(--chip)', formsInk: s.forms ? 'var(--bg)' : 'var(--ink)', toggleForms: () => this.setState({ forms: !s.forms, drafts: false }),
      forms: Object.values(FORMS).map((f) => { const c = s.cats.find((y) => y.id === f.cat) ?? cat; return { name: f.name, meta: f.meta, ground: c.ground, img: c.img, use: () => this.change(() => ({ cat: c.id, blocks: f.make().map(born), sel: null, menu: null, forms: false, mode: 'write', desc: null })) }; }),
      coverHint: s.cover === 'dust' ? '글에 사진이 있어도 고른 우주먼지가 보입니다.' : '글에 사진이 없으면 고른 우주먼지가, 사진이 있으면 그 사진이 보입니다.',
      seeOwn: this.seeOwn, ownNote: { hidden: say({ kind: 'hidden' }), opened: `${SITE.hidden} 저장소가 공개로 되어 있습니다. GitHub에서 비공개(Private)로 바꿔 주세요.`, lost: '인터넷 연결을 확인하고 조금 뒤에 다시 눌러 주세요.' }[s.hidden],
      shot: doc.shot, shotSrc: doc.cover === 'dust' ? photo(doc.dust) : doc.cover, shotName: doc.cover === 'dust' ? photoName(doc.dust) : '', shelfOn: !!hue, shelf, hues: HUES.map(([k, n]) => ({ name: n, on: k === hue, pick: () => this.setState({ hue: k }) })), openShelf: () => this.setState({ hue: true }), shutShelf: () => this.setState({ hue: null }),
      alone: s.alone, whos: [[false, '모두 보기', '블로그에 올라가고 누구나 볼 수 있습니다.'], [true, '나만 보기', '블로그에는 나오지 않고, 내 키로 연결했을 때만 보입니다.']].map(([k, name, text]) => ({ name, text, on: s.alone === k, pick: () => { if (s.alone === k) return; this.setState({ alone: k, sent: false, linking: false }); if (k && s.hidden !== 'ok') this.seeOwn(); } })),
      ground: cat.ground, dust: cat.img, catLabel: cat.label, today: day.replaceAll('-', '.'),
      cats: s.cats.map((c) => ({ label: c.label, ground: c.ground, on: c.id === s.cat ? 'true' : 'false', bg: c.id === s.cat ? 'var(--solid)' : '#ffffff', ink: c.id === s.cat ? '#ffffff' : '#1d1d1f', pick: () => this.change(() => ({ cat: c.id })) })),
      newCat: () => { const look = nextLook(s.cats); this.setState({ maker: { id: null, label: '', look, pic: '', fill: false, hue: hueOf(look), note: '', sure: false } }); },
      decorate: () => this.setState({ maker: { id: cat.id, label: cat.label, look: cat.look, pic: cat.pic ?? '', fill: !!cat.fill, hue: cat.pic && !mineOnly(cat.pic) ? cat.pic.split('-')[0] : hueOf(cat.look), note: '', sure: false } }),
      maker: m && {
        ...m, bad: !m.label.trim() || !!near2, old: !!m.id, live: s.savedCats.includes(m.id), ...(({ ground, img, fill }) => ({ ground, img, fill }))(suit({ ...m, id: m.id ?? '' })), shut: () => this.setState((x) => (x.maker?.busy ? {} : { maker: null })), type: (e) => draw({ label: e.target.value }),
        tints: TINTS.map((c) => ({ ...c, on: c.id === m.look, pick: () => draw({ look: c.id }) })), hues: [['', '기본'], ...HUES].map(([k, name]) => ({ name, on: k === m.hue, pick: () => draw({ hue: k }) })),
        list: m.hue ? PHOTOS.filter((p) => p.look === m.hue && STANDS.includes(p.id)).map((p) => ({ id: p.id, name: p.name, src: stand(p.id), on: m.pic === p.id, pick: () => draw({ pic: p.id, fill: false }) })) : [{ id: 'basic', name: '색에 맞는 기본 먼지', src: basic(m.id ?? '') || basic(m.look), on: !m.pic, pick: () => draw({ pic: '', fill: false }) }],
        mine: async ([f]) => { if (!f) return; try { draw(await tiny(f)); } catch { draw({ note: '이 파일은 그림으로 열 수 없습니다. PNG나 JPG 사진을 골라 주세요.' }); } }, isMine: mineOnly(m.pic),
        count: s.posts.filter((p) => p.cat === m.id).length, empty: !!m.id && s.cats.length > 1 && ![...s.posts, ...s.own].some((p) => p.cat === m.id) && !s.stash.some((d) => d.cat === m.id && d.id !== s.draft),
        go: () => { const label = m.label.trim().replace(/\s+/g, ' '); if (!label) return draw({ note: '카테고리 이름을 적어 주세요.' }); if (near2) return draw({ note: `"${near2.label}" 카테고리가 이미 있습니다.` }); this.shapeCat({ ...m, label }); },
        drop: () => (m.sure ? this.shapeCat(m, true) : draw({ sure: true }))
      },
      leaveTag: (e) => { if (!e.relatedTarget?.closest?.('[data-found]')) this.later(() => this.state.tagText.trim() && addTag(this.state.tagText)); },
      title: s.title, titleView: s.title || '제목 없는 글', titleRows: lined(Math.ceil(s.title.length / 17)), typeTitle: (e) => { const v = e.target.value.replace(/\s*\n\s*/g, ' '); if (v !== e.target.value) e.target.value = v; this.change(() => ({ title: v }), 'title'); }, keyTitle: (e) => { if (enter(e)) { e.preventDefault(); const b = s.blocks[0]; if (b) this.setState((y) => ({ sel: b.id, mode: 'write', focus: y.focus + 1 })); else this.put('text'); } },
      tags: s.tags.map((t) => ({ name: t, dropLabel: t + ' 빼기', drop: () => this.change((x) => ({ tags: x.tags.filter((y) => y !== t) })) })), tagText: s.tagText, typeTag: (e) => { const v = e.target.value; if (v.endsWith(',')) addTag(v); else this.setState({ tagText: v }); }, keyTag: (e) => { if (enter(e)) { e.preventDefault(); addTag(s.tagText); } },
      hasFound: found.length > 0, found: found.map((t) => ({ name: t, add: () => addTag(t) })),
      groups: GROUPS.map((g) => ({ tools: g.map(tile) })), langs: LANGS,
      menuText: s.menuText, menuTools: hits.map(tile), menuNone: !hits.length, menuAt: Math.min(s.menuAt ?? 0, hits.length - 1), typeMenu: (e) => this.setState({ menuText: e.target.value, menuAt: 0 }), closeMenu: () => this.shut(),
      keyMenu: (e) => {
        const at = Math.min(this.state.menuAt ?? 0, hits.length - 1), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape') { e.preventDefault(); this.shut(); } else if (d && hits.length) { e.preventDefault(); this.setState({ menuAt: (at + d + hits.length) % hits.length }, () => document.querySelector('.wr .menu [data-at=on]')?.scrollIntoView({ block: 'nearest' })); }
        else if (e.key === 'Enter') { e.preventDefault(); if (hits.length) this.put(hits[at]); else this.shut(); }
      },
      openMenu: () => { const id = s.sel ?? s.blocks[s.blocks.length - 1]?.id; if (!id) return this.put('text'); this.slash = false; this.setState((x) => ({ mode: 'write', menu: x.menu ? null : id, menuText: '', menuAt: 0, focus: x.focus + 1 })); },
      blocks: s.blocks.map((b, i) => this.block(b, i, s)), addText: () => this.put('text', s.blocks.length - 1),
      undoInk: s.past.length ? '#ffffff' : '#8b8b94', undo: () => this.back(),
      modes: [['view', '미리 보기', 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', 'always'], ['phone', '휴대폰', 'M7 3h10v18H7zM11 18h2', 'wide'], ['raw', '글 파일', 'M6 3h8l4 4v14H6zM9 12h6M9 16h6', 'wide']].map(([k, n, icon, cls]) => ({ name: n, icon, cls, on: s.mode === k ? 'true' : 'false', bg: s.mode === k ? '#ffffff' : 'transparent', ink: s.mode === k ? '#1d1d1f' : '#ffffff', pick: () => this.setState({ mode: s.mode === k ? 'write' : k, sel: null, menu: null }) })),
      raw, fileName: slug + '.md', copyRawLabel: s.copied || '복사', copyRaw: async () => { const ok = await copyText(raw); this.setState({ copied: ok ? '복사했습니다' : '복사가 막혀 있습니다' }); setTimeout(() => this.setState({ copied: '' }), 1800); },
      slug, typeSlug: (e) => { const v = cut(e.target.value.normalize('NFC').replace(/[^\w가-힣ㄱ-ㅎㅏ-ㅣ]+/g, '-'), 120); if (v !== e.target.value) e.target.value = v; this.change(() => ({ slug: v }), 'slug'); }, slugLocked: !!s.origin, slugs: s.origin ? [] : [['짧은 영어로', eng], ['한글 제목 그대로', kor]].map(([n, v]) => ({ name: n, on: slug === v ? 'true' : 'false', bg: slug === v ? 'var(--ink)' : 'var(--bg)', ink: slug === v ? 'var(--bg)' : 'var(--ink)', pick: () => this.change(() => ({ slug: v })) })),
      desc, descFrom: s.desc === null ? '첫 문단에서 가져옴' : desc.length + '자', typeDesc: (e) => { const v = e.target.value; this.change(() => ({ desc: v }), 'desc'); }, search: s.search, typeSearch: (e) => { const v = e.target.value; this.change(() => ({ search: v }), 'search'); }, covers,
      facts: [{ k: s.alone ? '저장되는 곳' : '올라가는 곳', v: PRACTICE ? '이 컴퓨터의 연습용 ' + (s.alone ? '비공개 저장소' : '저장소') : SITE.owner + '/' + (s.alone ? SITE.hidden + ' 저장소 (비공개)' : SITE.repo + ' 저장소, 연결됨'), act: PRACTICE ? '' : '키 바꾸기', go: () => this.setState((y) => ({ linking: true, ready: y.ready + 1 })) }, { k: '날짜', v: day.replaceAll('-', '.') + (s.origin ? ' (처음 올린 날짜 그대로)' : '') }, { k: '읽는 시간', v: '약 ' + Math.max(1, Math.round(prose.length / 500)) + '분 (' + prose.length.toLocaleString('ko-KR') + '자)' }, { k: '목차', v: heads.length ? heads.join(', ') : '소제목을 넣으면 만들어집니다.' }],
      checks, checkTitle: looks ? '확인할 것이 ' + looks + '개 있습니다' : '찾은 문제가 없습니다', blocked: stop ? 'true' : 'false', sendBg: stop ? 'var(--bg)' : 'var(--ink)', sendInk: stop ? 'var(--sub)' : 'var(--bg)', sendLabel: need.length ? '빠진 것을 채우면 ' + (s.alone ? '저장할' : '올릴') + ' 수 있습니다' : secret.length ? '접속 키를 지우면 올릴 수 있습니다' : stop ? '빨간 칸을 해결하면 ' + (s.alone ? '저장할' : '올릴') + ' 수 있습니다' : s.alone ? (s.origin && !moved ? '고친 글 저장하기' : '나만 보게 저장하기') : s.origin && !moved ? '고친 글 올리기' : '블로그에 올리기', send: () => { if (!stop) this.publish(); },
      goLabel: s.alone ? '저장하기' : '올리기', goesTo: s.alone ? '저장하면 "내 글"에 나옵니다. 홈, 검색, 카테고리에는 나오지 않습니다.' : '올리면 홈, ' + cat.label + (s.tags.length ? ', 키워드 ' + s.tags.length + '개' : '') + ', 검색, 목차에 자동으로 추가됩니다.',
      sent: s.sent, linking: s.linking || !s.linked, notSent: s.linked && !s.sent && !s.linking,
      linkTitle: s.linked ? '키를 바꿉니다' : asks ? (asks.how === 'drop' ? '글을 삭제하려면 연결해 주세요' : '글을 수정하려면 연결해 주세요') : '블로그 주인만 글을 쓸 수 있습니다', linkText: s.linked ? '새 키를 넣으면 그다음부터 새 키로 올립니다.' : asks ? `${asks.title ? `"${asks.title}" 글입니다. ` : ''}${s.stored ? '이 기기에 정해 둔 비밀번호를' : 'GitHub에서 만든 키를'} 넣으면 바로 이어집니다.${asks.how === 'drop' ? ' 삭제하기 전에 한 번 더 물어봅니다.' : ''}` : '연결하기 전에는 누가 이 주소를 열어도 이 화면만 보입니다.', linkGo: s.linked ? '새 키로 연결하기' : asks ? '연결하고 이어서 하기' : '연결하고 글쓰기', again: () => { this.setState({ sent: false, linking: false }); scrollTo({ top: 0, behavior: 'instant' }); }, job: s.job, catText: cat.label, retry: () => this.publish(), seeAlone: () => { this.setState({ mode: 'view', sent: false, sel: null }); scrollTo({ top: 0, behavior: 'instant' }); }, postHref: BASE + 'posts/' + encodeURIComponent(s.job?.slug ?? slug) + '/', keyText: s.keyText, passText: s.passText, stored: s.stored, busy: s.busy, gateNote: s.gateNote, typeKey: (e) => this.setState({ keyText: e.target.value }), typePass: (e) => this.setState({ passText: e.target.value }), link: (e) => { e.preventDefault(); this.join(); }, forget: () => { vault.drop(); me.off(); this.setState({ stored: false, keep: 'device', passText: '', gateNote: '이 기기에 저장한 키를 지웠습니다.' }); }, keep: s.keep, keyPage: KEYPAGE,
      linkSteps: [{ n: 1, t: 'GitHub에서 키를 만듭니다', d: '이름과 권한이 채워진 화면이 열립니다. Only select repositories에서 ' + SITE.repo + ' 저장소를 고르고 만듭니다. "나만 보기"도 쓰려면 먼저 GitHub에 ' + SITE.hidden + ' 저장소를 비공개(Private)로 만들어 두고, 여기서 함께 고릅니다.', go: true }, { n: 2, t: '만든 키를 여기에 붙여넣습니다', d: '키는 블로그 코드나 글에 들어가지 않습니다.', go: false }, { n: 3, t: '글쓰기 화면이 열립니다', d: '키의 사용 기간이 끝나면 새 키로 다시 연결합니다.', go: false }],
      keeps: [['tab', '기억하지 않기'], ['device', '이 기기에서 기억하기']].map(([k, n]) => ({ name: n, on: s.keep === k, pick: () => this.setState({ keep: k }) })), pickCover: (files) => this.photos(files, ([url]) => this.change(() => ({ cover: url }))),
    };
  }
  render() {
    const v = this.look();
    return (<>{v.shelfOn && <Shelf {...v} />}{v.maker && <Maker maker={v.maker} />}{v.bye && <Bye bye={v.bye} />}<div id="top" class="wr">
      {v.full && (<>
        <header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 20px; padding: 16px var(--edge)">
          <Logo />
          <div class="tops" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px"><span aria-live="polite" style="padding: 0 8px; font-size: 17px; font-weight: 700; color: var(--sub)">{v.savedLabel}</span>
            <button type="button" class="pill" onClick={v.toggleDrafts} aria-expanded={v.draftsOpen} style={`height: 48px; padding: 0 18px; border: 0; border-radius: 24px; background: ${v.draftsBg}; color: ${v.draftsInk}; font-size: 17px; font-weight: 700`}>내 글 {v.draftCount}</button>
            <button type="button" class="pill" onClick={v.toggleForms} aria-expanded={v.formsOpen} style={`height: 48px; padding: 0 18px; border: 0; border-radius: 24px; background: ${v.formsBg}; color: ${v.formsInk}; font-size: 17px; font-weight: 700`}>틀</button>
            <Moon size={48} />
          </div>
        </header>
        {v.showDrafts && <Drafts {...v} />}
        {v.showForms && (<>
          <section aria-label="틀 고르기" style="padding: 8px var(--edge) 28px">
            <p style="margin: 0 0 12px; font-size: 18px; font-weight: 700">고르면 본문이 이 틀로 바뀝니다. 지금 쓴 본문은 되돌리기를 누르면 다시 나옵니다.</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 12px">
              {v.forms.map((f, i) => <Fragment key={i}>
                <button type="button" onClick={f.use} style={`position: relative; display: flex; flex-direction: column; align-items: flex-start; min-height: 196px; padding: 18px 20px 84px; border: 0; border-radius: 24px; background: ${f.ground}; color: #1d1d1f; overflow: hidden; text-align: left; line-height: 1.5`}><span style="font-family: var(--fat); font-size: 24px">{f.name}</span><span style="font-size: 16px; font-weight: 700">{f.meta}</span>
                  {f.img && <img src={f.img} alt="" style="position: absolute; right: 14px; bottom: 0; height: 92px; width: auto; display: block" />}</button>
              </Fragment>)}
            </div>
          </section>
        </>)}
        <div style={v.frame}>
          <div class="hero" style={`background: ${v.ground}; color: #1d1d1f; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 0 40px; padding: 0 ${v.edge}; overflow: hidden`}>
            <div style="flex: 1 1 min(100%, 520px); min-width: 0; align-self: center; display: flex; flex-direction: column; align-items: stretch; gap: 18px; padding: clamp(28px, 4cqw, 56px) 0">
              {v.writing && (<>
                <div role="group" aria-label="카테고리" style="display: flex; flex-wrap: wrap; gap: 8px">
                  {v.cats.map((c, i) => <Fragment key={i}>
                    <button type="button" onClick={c.pick} aria-pressed={c.on} style={`display: inline-flex; align-items: center; gap: 9px; height: 44px; padding: 0 16px 0 12px; border: 0; border-radius: 22px; background: ${c.bg}; color: ${c.ink}; font-size: 17px; font-weight: 700`}><span aria-hidden="true" style={`width: 20px; height: 20px; border-radius: 10px; background: ${c.ground}`}></span>{c.label}</button>
                  </Fragment>)}
                  {[['새 카테고리', v.newCat], ['카테고리 꾸미기', v.decorate]].map(([name, go]) => <button key={name} type="button" onClick={go} style="height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: var(--solid); color: #ffffff; font-size: 17px; font-weight: 700">{name}</button>)}
                </div>
                <textarea class="title" rows={v.titleRows} aria-label="제목" value={v.title} onInput={v.typeTitle} onKeyDown={v.keyTitle} placeholder="제목을 적어 주세요" style="box-sizing: border-box; width: 100%; margin: 0; padding: 4px 8px; margin-left: -8px; border: 0; border-radius: 16px; background: transparent; color: #1d1d1f; text-wrap: balance; font-family: var(--sans); font-size: clamp(32px, 4.4cqw, 60px); font-weight: 800; line-height: 1.25; letter-spacing: -0.025em; word-break: keep-all; overflow: hidden"></textarea>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px">
                  {v.tags.map((t, i) => <Fragment key={i}>
                    <button type="button" onClick={t.drop} aria-label={t.dropLabel} style="display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px 0 18px; border: 0; border-radius: 22px; background: #ffffff; color: #1d1d1f; font-size: 17px; font-weight: 700">{t.name}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
                  </Fragment>)}
                  <input type="text" data-own aria-label="키워드 추가" value={v.tagText} onInput={v.typeTag} onKeyDown={v.keyTag} onBlur={v.leaveTag} placeholder="키워드를 적고 Enter" style="width: 210px; height: 44px; box-sizing: border-box; padding: 0 18px; border: 0; border-radius: 22px; background: #ffffff; color: #1d1d1f; font: 500 17px var(--sans)" />
                </div>
                {v.hasFound && (<>
                  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; font-size: 17px; font-weight: 700"><span>본문에 있는 키워드</span>
                    {v.found.map((t, i) => <Fragment key={i}>
                      <button type="button" data-found onClick={t.add} style="height: 44px; padding: 0 4px; border: 0; background: transparent; color: #1d1d1f; font-size: 17px; font-weight: 700; text-decoration: underline; text-underline-offset: 5px">+ {t.name}</button>
                    </Fragment>)}
                  </div>
                </>)}
              </>)}
              {v.viewing && (<>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 19px; font-weight: 700"><span style="padding: 7px 16px; border-radius: 10px; background: var(--solid); color: #ffffff">{v.catLabel}</span><span>{v.today}</span>
                </div>
                <h1 style="margin: 0; text-wrap: balance; font-size: clamp(32px, 4.4cqw, 60px); font-weight: 800; line-height: 1.25; letter-spacing: -0.025em">{v.titleView}</h1>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; font-size: 17px; font-weight: 700; line-height: 44px">
                  {v.tags.map((t, i) => <Fragment key={i}><span style="padding: 0 18px; border-radius: 22px; background: #ffffff">{t.name}</span>
                  </Fragment>)}
                </div>
              </>)}
            </div>
            {v.writing ? <button type="button" class="heropic" onClick={v.openShelf}><HeroPic shot={v.shot} src={v.shotSrc} img={v.dust} width="clamp(230px, 24cqw, 340px)" /><span class="pickpic">우주먼지 고르기</span></button> : <HeroPic shot={v.shot} src={v.shotSrc} img={v.dust} width="clamp(170px, 24cqw, 340px)" />}
          </div>
          <main style={`display: flex; align-items: flex-start; gap: clamp(32px, 5cqw, 80px); padding: clamp(28px, 4cqw, 56px) ${v.edge} 40px`}>
            {v.writing && (<>
              <nav class="side" aria-label="넣을 것" style="flex: 0 0 284px">
                <p style="margin: 0 0 10px; font-family: var(--fat); font-size: 26px; line-height: 1.3">넣기</p>
                {v.groups.map((g, i) => <Fragment key={i}>
                  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; margin-bottom: 14px">
                    {g.tools.map((t, i) => <Fragment key={i}>
                      <button type="button" class="tool" data-g={t.ground} onClick={t.put} style={`display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 4px 10px; border: 0; border-radius: 14px; background: ${t.bg}; color: ${t.ink}; font-size: 17px; font-weight: 700; line-height: 1.3; text-align: left`}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d={t.icon} /></svg>{t.name}</button>
                    </Fragment>)}
                  </div>
                </Fragment>)}
              </nav>
            </>)}
            <div style={`flex: 1 1 0; min-width: 0; max-width: ${v.paper}`}>
              {v.rawMode && (<>
                <div style="border-radius: 24px; background: var(--chip); padding: 16px clamp(16px, 2.4vw, 26px) 24px">
                  <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px"><span class="mono" style="min-width: 0; font-size: 17px; font-weight: 700">{v.fileName}</span>
                    <button type="button" onClick={v.copyRaw} style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--ink); color: var(--bg); font-size: 16px; font-weight: 700">{v.copyRawLabel}</button>
                  </div>
                  <pre tabindex="0" class="mono" aria-label="글 파일" style="margin: 0; font-size: 16px; line-height: 1.8; white-space: pre-wrap; overflow-wrap: anywhere">{v.raw}</pre>
                </div>
              </>)}
              {v.showBlocks && (<>
                {v.blocks.map((b) => <Fragment key={b.dom}>
                  <div id={b.dom} style={`position: relative; margin-bottom: ${b.gap}`}>
                    {b.shown && (<><Blocks b={b.data} tone={v.ground} />
                      {v.writing && (<>
                        <button type="button" class="hit" onClick={b.pick} aria-label={b.pickLabel} style="position: absolute; inset: -10px -14px; border: 4px solid var(--ink); border-radius: 24px; background: transparent; padding: 0"><span style="position: absolute; right: -4px; top: -4px; padding: 5px 18px; border-radius: 0 20px 0 20px; background: var(--ink); color: var(--bg); font-size: 16px; font-weight: 700">고치기</span></button>
                      </>)}
                    </>)}
                    {b.on && (<>
                      <div class="edit" style="border: 4px solid var(--ink); border-radius: 26px; background: var(--bg); padding: 10px clamp(10px, 2cqw, 18px) clamp(12px, 2cqw, 18px)">
                        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-bottom: 8px"><span style="flex: 1 1 auto; padding-left: 4px; font-size: 18px; font-weight: 800">{b.name}</span>
                          <button type="button" onClick={b.up} aria-label="위로 옮기기" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: var(--chip); color: inherit; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V4M5 11l7-7 7 7" /></svg></button>
                          <button type="button" onClick={b.down} aria-label="아래로 옮기기" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: var(--chip); color: inherit; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M5 13l7 7 7-7" /></svg></button>
                          <button type="button" onClick={b.twin} aria-label="하나 더 만들기" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: var(--chip); color: inherit; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8h12v12H8zM4 16V4h12" /></svg></button>
                          <button type="button" onClick={b.drop} aria-label="지우기" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: var(--chip); color: inherit; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg></button>
                          <button type="button" onClick={b.done} style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--ink); color: var(--bg); font-size: 17px; font-weight: 700">다 했어요</button>
                        </div>
                        {b.isPara && (<>
                          <div role="group" aria-label="글자 꾸미기" style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px">
                            {b.marks.map((m, i) => <Fragment key={i}>
                              <button type="button" onMouseDown={m.keep} onClick={m.put} style="height: 44px; padding: 0 14px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700"><span style={m.look}>{m.name}</span></button>
                            </Fragment>)}
                          </div>
                        </>)}
                        {b.isNote && (<>
                          <div role="group" aria-label="강조 종류" style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px">
                            {b.kinds.map((k, i) => <Fragment key={i}>
                              <button type="button" onClick={k.pick} aria-pressed={k.on} style={`height: 44px; padding: 0 20px; border: 4px solid ${k.line}; border-radius: 22px; background: ${k.ground}; color: #1d1d1f; font-size: 17px; font-weight: 800; line-height: 1`}>{k.label}</button>
                            </Fragment>)}
                          </div>
                        </>)}
                        {b.hasTitle && (<>
                          <label style="display: block; margin-bottom: 8px"><span style="display: block; padding: 0 4px 2px; font-size: 16px; font-weight: 700; color: var(--sub)">{b.titleLabel}</span>
                            <input type="text" class="fld" value={b.titleText} onInput={b.typeTitle} style="box-sizing: border-box; width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font: 700 18px var(--sans)" />
                          </label>
                        </>)}
                        {b.isFile && <Button label="파일 고르기" pick={b.pickFile} />}
                        {b.hasName && <Field label={b.nameLabel} value={b.nameText} type={b.typeName} />}
                        {b.isCode && (<>
                          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px">
                            <label style="flex: 2 1 180px"><span style="display: block; padding: 0 4px 2px; font-size: 16px; font-weight: 700; color: var(--sub)">파일 이름</span>
                              <input type="text" class="mono fld" value={b.file} onInput={b.typeFile} spellcheck="false" style="box-sizing: border-box; width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700" />
                            </label>
                            <label style="flex: 1 1 130px"><span style="display: block; padding: 0 4px 2px; font-size: 16px; font-weight: 700; color: var(--sub)">언어</span>
                              <select value={b.lang} onChange={b.typeLang} style="box-sizing: border-box; width: 100%; height: 48px; padding: 0 12px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700">
                                {v.langs.map((l, i) => <Fragment key={i}><option value={l}>{l}</option>
                                </Fragment>)}</select>
                            </label>
                            <label style="flex: 1 1 130px"><span style="display: block; padding: 0 4px 2px; font-size: 16px; font-weight: 700; color: var(--sub)">강조할 줄</span>
                              <input type="text" class="mono fld" value={b.mark} onInput={b.typeMark} placeholder="4 또는 2-5" style="box-sizing: border-box; width: 100%; height: 48px; padding: 0 16px; border: 0; border-radius: 14px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700" />
                            </label>
                          </div>
                        </>)}
                        {b.hasBody && (<>
                          <textarea class={b.bodyClass} rows={b.lines} aria-label={b.name} value={b.v} onInput={b.type} onKeyDown={b.key} onPaste={b.paste} placeholder={b.hint} spellcheck={b.spell} style={b.bodyStyle}></textarea>
                        </>)}
                        {b.hasLogFix && (<>
                          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 8px; padding: 10px 10px 10px 18px; border-radius: 18px; background: #eedb58; color: #1d1d1f; font-size: 17px; font-weight: 700"><span style="flex: 1 1 200px">{b.logText}</span>
                            <button type="button" onClick={b.logFix} style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--solid); color: #ffffff; font-size: 17px; font-weight: 700">한 번에 바꾸기</button>
                          </div>
                        </>)}
                        {b.hasRows && (<>
                          <div style="display: flex; flex-direction: column; gap: 8px">
                            {b.rows.map((r, i) => <Fragment key={i}>
                              <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 6px; padding: 8px; border-radius: 18px; background: var(--chip)">
                                {r.hasA && (<>
                                  <input type="text" aria-label={r.aLabel} value={r.a} onInput={r.typeA} style="box-sizing: border-box; flex: 1 1 130px; min-width: 0; max-width: 210px; height: 48px; padding: 0 14px; border: 0; border-radius: 12px; background: var(--bg); color: inherit; font: 700 17px var(--sans)" />
                                </>)}
                                <textarea rows="1" aria-label={r.bLabel} value={r.b} onInput={r.typeB} onKeyDown={r.key} style="box-sizing: border-box; flex: 3 1 190px; min-width: 0; min-height: 48px; padding: 9px 14px; border: 0; border-radius: 12px; background: var(--bg); color: inherit; font: 500 17px/1.75 var(--sans)"></textarea>
                                <button type="button" onClick={r.drop} aria-label={r.dropLabel} style="flex: none; width: 48px; height: 48px; border: 0; border-radius: 24px; background: transparent; color: inherit; display: grid; place-items: center; padding: 0"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
                              </div>
                            </Fragment>)}
                            <button type="button" onClick={b.addRow} style="align-self: flex-start; height: 48px; padding: 0 20px; border: 0; border-radius: 24px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700">+ {b.rowName}</button>
                          </div>
                        </>)}
                        {b.isTable && (<>
                          <div tabindex="0" role="region" aria-label="표 고치기" style="overflow-x: auto; margin: 0 -4px; padding: 4px">
                            <table class="t" style={`width: 100%; min-width: ${b.tableMin}`}>
                              <tbody>
                                {b.cells.map((r, i) => <Fragment key={i}>
                                  <tr>
                                    {r.map((c, i) => <Fragment key={i}>
                                      <td style="padding: 2px">
                                        <textarea rows="1" aria-label={c.label} value={c.v} onInput={c.type} onPaste={c.paste} style={`box-sizing: border-box; width: 100%; min-height: 48px; padding: 9px 14px; border: 0; border-radius: 12px; background: ${c.bg}; color: ${c.ink}; font: ${c.weight} 17px/1.75 var(--sans)`}></textarea></td>
                                    </Fragment>)}
                                  </tr>
                                </Fragment>)}
                              </tbody>
                            </table>
                          </div>
                          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                            {b.tableActs.map((a, i) => <Fragment key={i}>
                              <button type="button" onClick={a.go} style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--chip); color: inherit; font-size: 17px; font-weight: 700">{a.name}</button>
                            </Fragment>)}
                          </div>
                          <p style="margin: 8px 4px 0; font-size: 16px; color: var(--sub)">엑셀에서 복사한 표를 칸에 붙여넣으면 줄과 칸이 자동으로 나뉩니다.</p>
                        </>)}
                        {b.isPic && <Pictures {...b} />}
                        {b.live && (<>
                          <p style="margin: 16px 4px 8px; font-size: 16px; font-weight: 700; color: var(--sub)">글에서는 이렇게 보입니다</p><Blocks b={b.data} tone={v.ground} />
                        </>)}
                      </div>
                    </>)}
                    {b.menu && (<>
                      <div class="menu" style="margin-top: 14px; padding: 16px clamp(12px, 2cqw, 18px) 18px; border-radius: 26px; background: var(--chip)">
                        <div style="display: flex; gap: 8px; margin-bottom: 12px">
                          <input type="text" class="fld find" aria-label="넣을 것 찾기" value={v.menuText} onInput={v.typeMenu} onKeyDown={v.keyMenu} placeholder="무엇을 넣을까요?" style="box-sizing: border-box; flex: 1 1 0; min-width: 0; height: 52px; padding: 0 20px; border: 0; border-radius: 26px; background: var(--bg); color: inherit; font: 500 18px var(--sans)" />
                          <button type="button" onClick={v.closeMenu} style="flex: none; height: 52px; padding: 0 20px; border: 0; border-radius: 26px; background: var(--bg); color: inherit; font-size: 17px; font-weight: 700">닫기</button>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 124px), 1fr)); gap: 6px">
                          {v.menuTools.map((t, i) => <Fragment key={i}>
                            <button type="button" data-at={i === v.menuAt ? 'on' : undefined} onClick={t.put} style={`display: flex; align-items: center; gap: 9px; min-height: 52px; padding: 4px 12px; border: 0; border-radius: 16px; background: ${t.tile}; color: ${t.ink}; font-size: 17px; font-weight: 700; line-height: 1.3; text-align: left`}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d={t.icon} /></svg>{t.name}</button>
                          </Fragment>)}
                        </div>
                        {v.menuNone && (<>
                          <p style="margin: 6px 4px 0; font-weight: 700">그런 형식은 없습니다. 다른 말로 찾아 보세요.</p>
                        </>)}
                      </div>
                    </>)}
                  </div>
                </Fragment>)}
                {v.writing && (<>
                  <button type="button" onClick={v.addText} style="box-sizing: border-box; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 64px; margin: 0; padding: 10px 22px; border: 0; border-radius: 22px; background: var(--chip); color: var(--sub); font-size: 18px; font-weight: 700; text-align: left"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" style="flex: none"><path d="M12 5v14M5 12h14" /></svg><span>이어서 쓰기</span></button>
                  <p style="margin: 14px 4px 0; font-size: 17px; color: var(--sub)">쓴 글은 누르면 바로 고칠 수 있습니다. 빈 줄에서{' '}<span class="mono" style="color: var(--ink); font-weight: 700">/</span>를 누르면 넣을 수 있는 형식이 모두 나옵니다. 다른 곳에 써 둔 글은 통째로 붙여넣어도 코드, 명령어, 표, 목록으로 나뉩니다.</p>
                </>)}
              </>)}
            </div>
          </main>
        </div>
        <div role="toolbar" aria-label="글쓰기 도구" style="position: sticky; bottom: 14px; z-index: 6; display: flex; justify-content: center; padding: 14px 12px; flex-direction: column; align-items: center; gap: 10px">
          {v.notice && <div role="alert" style="display: flex; align-items: center; gap: 6px; max-width: min(100%, 720px); box-sizing: border-box; padding: 6px 6px 6px 22px; border-radius: 28px; background: #eedb58; color: #1d1d1f; font-size: 17px; font-weight: 700; line-height: 1.45"><span>{v.notice}</span>{v.offer && <button type="button" onClick={v.offer.go} style="flex: none; min-height: 44px; margin-left: auto; padding: 4px 18px; border: 0; border-radius: 22px; background: #ffffff; color: #1d1d1f; font-size: 16px; font-weight: 700; line-height: 1.3">{v.offer.label}</button>}<button type="button" onClick={v.hush} style="flex: none; height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--solid); color: #ffffff; font-size: 16px; font-weight: 700">확인</button></div>}
          <div style={`display: flex; align-items: center; gap: 4px; max-width: 100%; box-sizing: border-box; padding: 6px; border-radius: 34px; background: var(--solid); color: #ffffff; border: 2px solid var(--barline)`}>
            <button type="button" onClick={v.openMenu} aria-label="형식 넣기" style="display: flex; align-items: center; justify-content: center; gap: 8px; height: 50px; min-width: 48px; padding: 0 12px; border: 0; border-radius: 25px; background: transparent; color: inherit; font-size: 17px; font-weight: 700"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg><span class="wide">넣기</span></button>
            <button type="button" onClick={v.undo} aria-label="되돌리기" style={`display: flex; align-items: center; justify-content: center; gap: 8px; height: 50px; min-width: 48px; padding: 0 12px; border: 0; border-radius: 25px; background: transparent; color: ${v.undoInk}; font-size: 17px; font-weight: 700`}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3" /></svg><span class="wide">되돌리기</span></button>
            {v.modes.map((m, i) => <Fragment key={i}>
              <button type="button" class={m.cls} onClick={m.pick} aria-pressed={m.on} aria-label={m.name} style={`align-items: center; justify-content: center; gap: 8px; height: 50px; min-width: 48px; padding: 0 12px; border: 0; border-radius: 25px; background: ${m.bg}; color: ${m.ink}; font-size: 17px; font-weight: 700`}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d={m.icon} /></svg><span class="wide">{m.name}</span></button>
            </Fragment>)}
            <a href="#ready" style={`display: flex; align-items: center; height: 50px; padding: 0 22px; border-radius: 25px; background: ${v.ground}; color: #1d1d1f; font-size: 18px; font-weight: 800; text-decoration: none; white-space: nowrap`}>{v.goLabel}</a>
          </div>
        </div>
      </>)}
      {v.locked && (<>
        <header style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px var(--edge)">
          <Logo />
        </header>
      </>)}
      <section id="ready" aria-labelledby="ready-t" style={`box-sizing: border-box; min-height: ${v.readyMin}; background: var(--chip); padding: clamp(36px, 5vw, 64px) var(--edge) clamp(44px, 6vw, 80px)`}>
        {v.notSent && (<>
          <h2 id="ready-t" tabindex="-1" style="margin: 0 0 24px; font-family: var(--fat); font-weight: 400; font-size: clamp(32px, 3.4vw, 46px); line-height: 1.25">{v.alone ? '저장하기 전에' : '올리기 전에'}</h2>
          <div role="group" aria-labelledby="who-t" style="margin: 0 0 36px"><h3 id="who-t" style="margin: 0 0 10px; font-size: 23px; font-weight: 800; line-height: 1.4">누가 볼 수 있나요?</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 12px">{v.whos.map((w) => <button key={w.name} type="button" onClick={w.pick} aria-pressed={w.on ? 'true' : 'false'} style={`flex: 1 1 min(100%, 300px); min-width: 0; padding: 18px 24px; border: 0; border-radius: 26px; background: ${w.on ? 'var(--ink)' : 'var(--bg)'}; color: ${w.on ? 'var(--bg)' : 'inherit'}; text-align: left; line-height: 1.5`}><span style="display: block; font-size: 22px; font-weight: 800">{w.name}</span><span style="display: block; font-size: 17px; font-weight: 500">{w.text}</span></button>)}</div></div>
          <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 40px clamp(32px, 5vw, 80px)">
            <div style="flex: 1 1 min(100%, 440px); min-width: 0; display: flex; flex-direction: column; gap: 20px">
              <h3 style="margin: 0; font-size: 23px; font-weight: 800; line-height: 1.4">자동으로 채웠습니다</h3>
              <label style="display: block"><span style="display: block; padding: 0 4px 4px; font-weight: 700">글 주소</span><span style="display: flex; align-items: center; min-height: 54px; box-sizing: border-box; padding: 0 18px; border-radius: 16px; background: var(--bg); font-size: 17px"><span class="mono" style="color: var(--sub)">/posts/</span>
                  <input type="text" class="mono" value={v.slug} readOnly={v.slugLocked} onInput={v.typeSlug} spellcheck="false" style="flex: 1 1 0; min-width: 0; height: 46px; border: 0; padding: 0 4px; background: transparent; color: inherit; font-size: 17px; font-weight: 700" /></span>
              </label>
              <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: -12px">
                {v.slugs.map((s, i) => <Fragment key={i}>
                  <button type="button" onClick={s.pick} aria-pressed={s.on} style={`height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: ${s.bg}; color: ${s.ink}; font-size: 16px; font-weight: 700`}>{s.name}</button>
                </Fragment>)}
              </div>
              <label style="display: block"><span style="display: flex; justify-content: space-between; gap: 12px; padding: 0 4px 4px; font-weight: 700"><span>짧은 소개</span><span style="font-weight: 500; color: var(--sub)">{v.descFrom}</span></span>
                <textarea rows="3" value={v.desc} onInput={v.typeDesc} style="box-sizing: border-box; width: 100%; min-height: 96px; padding: 13px 18px; border: 0; border-radius: 16px; background: var(--bg); color: inherit; font: 500 18px/1.65 var(--sans)"></textarea>
              </label>
              {!v.alone && (<label style="display: block"><span style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; padding: 0 4px 4px; font-weight: 700"><span>검색용 제목</span><span style="font-weight: 500; color: var(--sub)">비워 두면 글 제목을 씁니다</span></span>
                <input type="text" class="search-title" value={v.search} onInput={v.typeSearch} style="box-sizing: border-box; width: 100%; height: 54px; padding: 0 18px; border: 0; border-radius: 16px; background: var(--bg); color: inherit; font: 500 18px/1.65 var(--sans)" />
              </label>)}
              <div><span style="display: block; padding: 0 4px 4px; font-weight: 700">대표 사진</span>
                <div style="display: flex; flex-wrap: wrap; gap: 10px">
                  {v.covers.map((c, i) => <Fragment key={i}>
                    <button type="button" onClick={c.pick} aria-pressed={c.on} style="padding: 0; border: 0; background: transparent; color: inherit; text-align: left; font-size: 16px; font-weight: 700; line-height: 1.5"><span style={`display: block; width: 148px; height: 148px; box-sizing: border-box; border: 6px solid ${c.line}; border-radius: 26px; overflow: hidden; background: ${v.ground}`}>
                        {c.src && <img src={c.src} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" />}</span><span style="display: block; padding: 6px 4px 0">{c.name}</span></button>
                  </Fragment>)}
                </div>
                <p style="margin: 6px 4px 0; font-size: 17px">{v.coverHint}</p>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px"><button type="button" onClick={v.openShelf} style={PILL + 'margin: 12px 0 8px; ' + tone(true)}>우주먼지 고르기</button><Button label="내 사진 고르기" pick={v.pickCover} soft /></div>
              </div>
              <dl style="margin: 0; display: flex; flex-direction: column; gap: 6px">
                {v.facts.map((f, i) => <Fragment key={i}>
                  <div style="display: flex; flex-wrap: wrap; gap: 0 18px"><dt style="flex: 0 0 104px; font-weight: 800">{f.k}</dt><dd style="flex: 1 1 200px; margin: 0">{f.v}
                      {f.act && (<>
                        <button type="button" onClick={f.go} style="height: 44px; margin-left: 12px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--bg); color: inherit; font-size: 17px; font-weight: 700">{f.act}</button>
                      </>)}</dd>
                  </div>
                </Fragment>)}
              </dl>
            </div>
            <div style="flex: 1 1 min(100%, 440px); min-width: 0; display: flex; flex-direction: column; gap: 12px">
              <h3 style="margin: 0 0 4px; font-size: 23px; font-weight: 800; line-height: 1.4">{v.checkTitle}</h3>
              {v.checks.map((c, i) => <Fragment key={i}>
                <div style={`display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 12px 12px 12px 14px; border-radius: 20px; background: ${c.bg}; color: ${c.ink}`}><span aria-hidden="true" style={`flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 18px; background: ${c.dot}; color: ${c.dotInk}`}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d={c.icon} /></svg></span><span style="flex: 1 1 180px; min-width: 0; line-height: 1.5"><span style="display: block; font-weight: 800">{c.name}</span><span style="display: block; font-size: 17px">{c.text}</span></span>
                  {c.act && (<>
                    <button type="button" onClick={c.go} style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: var(--solid); color: #ffffff; font-size: 17px; font-weight: 700">{c.act}</button>
                  </>)}
                </div>
              </Fragment>)}
              <p style="margin: 14px 4px 4px; font-weight: 700">{v.goesTo}</p>
              <button type="button" onClick={v.send} aria-disabled={v.blocked} style={`width: 100%; min-height: 72px; padding: 12px 24px; border: 0; border-radius: 36px; background: ${v.sendBg}; color: ${v.sendInk}; font-size: 22px; font-weight: 800`}>{v.sendLabel}</button>
            </div>
          </div>
        </>)}
        {v.linking && (<>
          <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 28px clamp(32px, 5vw, 80px)">
            <div style="flex: 1 1 min(100%, 440px); min-width: 0">
              <h2 id="ready-t" tabindex="-1" style="margin: 0 0 14px; font-family: var(--fat); font-weight: 400; font-size: clamp(32px, 3.4vw, 46px); line-height: 1.25; text-wrap: balance">{v.linkTitle}</h2>
              <p style="margin: 0 0 22px; max-width: 34em">{v.linkText}</p>
              <ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 14px">
                {v.linkSteps.map((s, i) => <Fragment key={i}>
                  <li style="display: flex; align-items: flex-start; gap: 14px"><span aria-hidden="true" style={`flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 20px; background: ${v.ground}; color: #1d1d1f; font-family: var(--fat); font-size: 21px; line-height: 1`}>{s.n}</span><span style="min-width: 0; padding-top: 5px"><span style="display: block; font-weight: 800">{s.t}</span><span style="display: block; font-size: 17px; color: var(--sub)">{s.d}</span>
                      {s.go && (<>
                        <a href={v.keyPage} target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; height: 46px; margin-top: 8px; padding: 0 20px; border-radius: 23px; background: var(--bg); color: inherit; font-size: 17px; font-weight: 700; text-decoration: none">키 만드는 곳 열기</a>
                      </>)}</span></li>
                </Fragment>)}
              </ol>
            </div>
            <Gate {...v} />
          </div>
        </>)}
        {v.sent && <Sent {...v} />}
      </section>
    </div></>);
  }
}
