import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { keyBytes, keyToWords, wordsToKey, boxLink, WORD_COUNT } from '../lib/box.js';
import { track } from '../lib/analytics.js';
import BoxSwitch from './BoxSwitch.jsx';

/* 보관 시각을 쉬운 말로 */
const ago = (at) => {
  if (!at) return '';
  const m = Math.floor((Date.now() - at) / 60000);
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h}시간 전` : `${Math.floor(h / 24)}일 전`;
};

/* 달력 탭: 내 사서함 (보관 상태 · 열쇠 보기 · 다른 사서함 열기 · 기록 모두 지우기) */
export default function BoxCard({ sync, days }) {
  const count = Object.keys(days).length;
  const { box, state, message, setMessage, openOther, clearAll, markKeySaved, keyRequested, keyShown, pending, confirmOther, cancelOther, prev, undoOther } = sync;
  const [view, setView] = useState(''); /* '' | key | open | clear */
  const [words, setWords] = useState([]);
  const [qr, setQr] = useState('');
  const [inputs, setInputs] = useState(() => Array(WORD_COUNT).fill(''));
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const firstInput = useRef(null);
  const rootRef = useRef(null);

  /* 안내 카드에서 [열쇠 저장하기]로 왔으면 열쇠 보기를 펼쳐서 보여 줌 */
  useEffect(() => {
    if (!keyRequested) return;
    setView('key');
    keyShown();
    rootRef.current?.scrollIntoView({ block: 'start' });
  }, [keyRequested, keyShown]);

  /* 열쇠 보기: 단어 · QR 만들기 (QR 라이브러리는 이때만 불러옴) */
  useEffect(() => {
    if (view !== 'key' || !box) return;
    let alive = true;
    track('box_key_view');
    keyToWords(keyBytes(box)).then((w) => alive && setWords(w));
    import('qrcode').then((Q) => Q.toDataURL(boxLink(box), { margin: 2, width: 480, color: { dark: '#23201b', light: '#ffffff' } }))
      .then((url) => alive && setQr(url))
      .catch(() => alive && setQr(''));
    return () => { alive = false; };
  }, [view, box]);

  useEffect(() => {
    if (view === 'open') firstInput.current?.focus();
  }, [view]);

  const toggle = (v) => {
    if (pending) cancelOther();
    setView((cur) => (cur === v ? '' : v));
    setError('');
    setCopied('');
    setMessage('');
  };

  const copyWords = async () => {
    try {
      await navigator.clipboard.writeText(words.join(' '));
      setCopied('열쇠 문구를 복사했어요. 메모장 같은 안전한 곳에 붙여 넣어 두세요.');
      track('box_key_save', { method: 'copy' });
      markKeySaved();
    } catch {
      setCopied('복사하지 못했어요. 단어 8개를 직접 적어 두세요.');
    }
  };

  /* 붙여 넣으면 단어별로 나눠 채움 */
  const typeWord = (i, value) => {
    const parts = value.trim().split(/\s+/);
    setError('');
    if (parts.length > 1) {
      setInputs((prev) => prev.map((w, j) => (j >= i && parts[j - i] !== undefined ? parts[j - i] : w)));
      return;
    }
    setInputs((prev) => prev.map((w, j) => (j === i ? value : w)));
  };

  const open = async (e) => {
    e.preventDefault();
    const r = await wordsToKey(inputs);
    if (r.bad) {
      setError(`${r.bad.join(', ')}번째 단어를 다시 확인해 주세요. 열쇠 보기 화면의 단어와 똑같이 적어야 해요.`);
      return;
    }
    setBusy(true);
    const res = await openOther(r.key);
    setBusy(false);
    if (res.error) { setError(res.error); return; }
    setInputs(Array(WORD_COUNT).fill(''));
    if (res.applied) setView('');
  };

  /* 30일 되돌리기: 예전 사서함을 미리 받아서 확인 카드 */
  const [undoError, setUndoError] = useState('');
  const doUndo = async () => {
    if (view === 'undo') { cancelOther(); setView(''); return; }
    setView('undo');
    setUndoError('');
    setBusy(true);
    const res = await undoOther();
    setBusy(false);
    if (res.error) setUndoError(res.error);
  };

  const clear = async () => {
    setBusy(true);
    const ok = await clearAll();
    setBusy(false);
    if (!ok) setError('지우지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
  };

  const stateText = {
    syncing: '사서함에 보관하는 중이에요…',
    saved: count ? `기록 ${count}일치를 사서함에 보관했어요 · ${ago(box?.at)}` : '사서함이 준비됐어요. 기록이 생기면 알아서 보관돼요.',
    offline: '지금은 사서함에 연결할 수 없어요. 기록은 이 기기에 저장돼 있고, 연결되면 다시 보관할게요.'
  }[state];

  return (
    <section className="box" aria-labelledby="boxTitle" ref={rootRef} tabIndex={-1}>
      <div className="box__head">
        <span className="box__icon" aria-hidden="true"><Icon name="i-mail" /></span>
        <h3 className="box__title" id="boxTitle">내 사서함</h3>
      </div>
      <p className={`box__state${state === 'offline' ? ' box__state--off' : ''}`} role="status">
        <Icon name={state === 'offline' ? 'i-info' : 'i-check'} />
        {stateText}
      </p>
      <p className="box__desc">기록은 열쇠로 잠겨서 보관돼요. 소소 우체국도 읽을 수 없어요. <strong>열쇠를 저장해 두면</strong> 폰을 바꾸거나 브라우저 기록이 지워져도 이어서 쓸 수 있어요.</p>
      {message && <p className="box__message" role="status">{message}</p>}

      <button type="button" className="btn btn--primary btn--block" aria-expanded={view === 'key'} aria-controls="boxKey" onClick={() => toggle('key')}>
        <Icon name="i-link" />
        내 열쇠 보기
      </button>
      {view === 'key' && (
        <div className="box__panel box-key" id="boxKey">
          {qr ? <img className="box-key__qr" src={qr} alt="내 사서함 열쇠 QR 코드. 새 기기의 카메라로 찍으면 사서함이 열려요." width="200" height="200" /> : <p className="box__desc">QR을 만드는 중이에요…</p>}
          <p className="box__desc">새 기기의 카메라로 QR을 찍으면 바로 열려요. 못 찍을 땐 아래 단어 8개를 순서대로 입력해요.</p>
          <ol className="box-key__words" aria-label="열쇠 단어 8개">
            {words.map((w, i) => (
              <li key={i} className="box-key__word"><span className="box-key__n">{i + 1}</span>{w}</li>
            ))}
          </ol>
          <p className="box-key__warn"><Icon name="i-info" /><span>열쇠를 잃어버리면 우리도 찾아 줄 수 없어요. QR 이미지를 사진첩에 저장해 두세요. 열쇠를 다른 사람에게 보여 주면 그 사람도 기록을 볼 수 있어요.</span></p>
          {qr && (
            <a className="btn btn--primary btn--block" href={qr} download="소소우체국-사서함-열쇠.png" onClick={() => { track('box_key_save', { method: 'qr' }); markKeySaved(); }}>
              <Icon name="i-download" />
              QR 이미지 저장하기
            </a>
          )}
          <button type="button" className="btn btn--block" onClick={copyWords} disabled={!words.length}>
            <Icon name="i-link" />
            열쇠 문구 복사하기
          </button>
          {copied && <p className="box__message" role="status">{copied}</p>}
        </div>
      )}

      <button type="button" className="btn btn--block" aria-expanded={view === 'open'} aria-controls="boxOpen" onClick={() => toggle('open')}>
        <Icon name="i-open" />
        다른 사서함 열기
      </button>
      {view === 'open' && pending?.method === 'words' && (
        <BoxSwitch
          pending={pending}
          localDays={days}
          onConfirm={() => { confirmOther(); setView(''); }}
          onCancel={() => { cancelOther(); setView(''); }}
        />
      )}
      {view === 'open' && !pending && (
        <form className="box__panel box-key" id="boxOpen" onSubmit={open} noValidate>
          <p className="box__desc"><strong>기록이 더 많은 기기</strong>에서 [내 열쇠 보기]를 누르고, 그 단어 8개를 여기에 순서대로 입력해 주세요. 띄어쓰기로 한 번에 붙여 넣어도 돼요. 이 기기 기록은 그 사서함 기록으로 완전히 바뀌어요.</p>
          <ol className="box-key__words">
            {inputs.map((w, i) => (
              <li key={i} className="box-key__field">
                <label className="box-key__n" htmlFor={`boxWord${i}`}>{i + 1}번째</label>
                <input
                  ref={i === 0 ? firstInput : undefined}
                  id={`boxWord${i}`}
                  className="box-key__input"
                  value={w}
                  onChange={(e) => typeWord(i, e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'boxError' : undefined}
                />
              </li>
            ))}
          </ol>
          {error && <p className="box__error" id="boxError" role="alert">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            <Icon name="i-open" />
            {busy ? '여는 중이에요…' : '사서함 열기'}
          </button>
        </form>
      )}

      {prev && (
        <button type="button" className="btn btn--block" aria-expanded={view === 'undo'} aria-controls="boxUndo" onClick={doUndo} disabled={busy}>
          <Icon name="i-open" />
          예전 기록으로 되돌리기
        </button>
      )}
      {view === 'undo' && pending?.method === 'undo' && (
        <div id="boxUndo">
          <BoxSwitch
            pending={pending}
            localDays={days}
            onConfirm={() => { confirmOther(); setView(''); }}
            onCancel={() => { cancelOther(); setView(''); }}
          />
        </div>
      )}
      {view === 'undo' && undoError && <p className="box__error" role="alert">{undoError}</p>}

      <button type="button" className="btn btn--block box__clear" aria-expanded={view === 'clear'} aria-controls="boxClear" onClick={() => toggle('clear')}>
        <Icon name="i-trash" />
        기록 모두 지우기
      </button>
      {view === 'clear' && (
        <div className="box__panel" id="boxClear">
          <p className="box__desc"><strong>이 기기와 사서함의 고른 하루 · 소인 · 한 줄 기록 · 스티커가 모두 지워지고, 처음부터 다시 시작해요.</strong> 지운 기록은 우리도 되살릴 수 없어요. 같은 사서함을 쓰는 다른 기기의 기록도 그 기기를 다음에 열 때 지워져요.</p>
          {error && <p className="box__error" role="alert">{error}</p>}
          <button type="button" className="btn btn--danger btn--block" onClick={clear} disabled={busy}>
            <Icon name="i-trash" />
            {busy ? '지우는 중이에요…' : '네, 모두 지울게요'}
          </button>
          <button type="button" className="btn btn--block" onClick={() => toggle('clear')}>그만두기</button>
        </div>
      )}
    </section>
  );
}
