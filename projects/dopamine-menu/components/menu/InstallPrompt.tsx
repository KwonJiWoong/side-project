'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/track';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface Props {
  onClose: (value: 'done' | 'later') => void;
  say: (message: string) => void;
  promptEvent: InstallEvent | null;
  onPromptUsed: () => void;
}

/* 홈 화면에 추가 안내 (휴대폰에서 도장을 찍은 직후 한 번).
 * 안드로이드 Chrome은 설치 창, 아이폰 Safari나 설치 창이 없는 브라우저는 방법을 글로 보여 줌 */
export default function InstallPrompt({ onClose, say, promptEvent, onPromptUsed }: Props) {
  const [steps, setSteps] = useState<string | null>(null);
  const laterRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { track('install_prompt', { step: 'shown' }); }, []);
  useEffect(() => { if (steps) laterRef.current?.focus(); }, [steps]);

  async function onAdd() {
    if (promptEvent) {
      onPromptUsed();
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      track('install_prompt', { step: choice.outcome });
      if (choice.outcome === 'accepted') {
        onClose('done');
        say('홈 화면에 추가했어요.');
      }
      return;
    }
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setSteps(isIos
      ? 'Safari 아래쪽 [공유] 버튼을 누르고, [홈 화면에 추가]를 눌러 주세요.'
      : '브라우저 오른쪽 위 메뉴(⋮)에서 [홈 화면에 추가] 또는 [앱 설치]를 눌러 주세요.');
    track('install_prompt', { step: 'steps' });
  }

  return (
    <aside className="install" aria-labelledby="installTitle">
      <h3 className="install__title" id="installTitle">홈 화면에 추가해 둘까요?</h3>
      <p className="install__text">숏폼 앱 옆에 두면, 열기 전에 여기를 먼저 누를 수 있어요.</p>
      {steps && <p className="install__steps">{steps}</p>}
      <div className="install__actions">
        {!steps && (
          <button type="button" className="btn btn--primary" onClick={onAdd}>
            {promptEvent ? '홈 화면에 추가' : '추가하는 방법 보기'}
          </button>
        )}
        <button type="button" className="btn" ref={laterRef} onClick={() => { track('install_prompt', { step: 'later' }); onClose('later'); }}>
          {steps ? '확인했어요' : '다음에'}
        </button>
      </div>
    </aside>
  );
}

export type { InstallEvent };
