import { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

const TYPE_MS = 85;
const DELETE_MS = 40;
const HOLD_MS = 1500;
const GAP_MS = 380;

/** 한 글자씩 쳤다가 지우며 문구들을 반복한다 */
function useTypewriter(phrases: string[], active: boolean) {
  const [text, setText] = useState('');
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reduce) return setText(phrases[0]);
    if (!active) return;
    let i = 0;
    let len = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const target = phrases[i];
      if (!deleting) {
        len += 1;
        setText(target.slice(0, len));
        if (len === target.length) {
          deleting = true;
          timer = window.setTimeout(tick, HOLD_MS);
          return;
        }
        timer = window.setTimeout(tick, TYPE_MS);
      } else {
        len -= 1;
        setText(target.slice(0, len));
        if (len === 0) {
          deleting = false;
          i = (i + 1) % phrases.length;
          timer = window.setTimeout(tick, GAP_MS);
          return;
        }
        timer = window.setTimeout(tick, DELETE_MS);
      }
    };
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduce]);

  return text;
}

/**
 * 첫 화면 왼쪽 소개: 이름 · 직무 · 시스템 메시지 · 조작 안내 · GitHub.
 * 직무명은 한 글자씩 타이핑되며 번갈아 바뀐다.
 */
export default function HeroIntro({ visible, sweep = false, ready = true }: { visible: boolean; sweep?: boolean; ready?: boolean }) {
  // 직무 타이핑은 오프닝(이름 빛)이 끝난 뒤 시작해 시선이 겹치지 않게
  const typed = useTypewriter(PROFILE.roles, visible && ready);
  return (
    <section className="intro" aria-label="소개" aria-hidden={!visible} inert={!visible}>
      <h1 className={`intro__name${sweep ? ' is-sweep' : ''}`}>
        {/* 오프닝 마지막 단계에 한 번만 지나가는 선명한 Light Sweep (CSS만 사용) */}
        <em className="intro__name-ko">{PROFILE.nameKo}</em>
        <span>{PROFILE.name}</span>
      </h1>
      <p className="intro__type" aria-label={PROFILE.roles.join(', ')}>
        <span aria-hidden>
          <b>&gt;</b> {typed}
          <i className="intro__type-cursor">▌</i>
        </span>
      </p>

      <div className="intro__msg">
        <p className="intro__sys">SYSTEM MESSAGE</p>
        <p className="intro__ready">
          Ready to explore
          <i className="intro__cursor" aria-hidden>
            _
          </i>
        </p>
        <p className="intro__desc">메뉴를 선택해 포트폴리오를 탐색해 보세요.</p>
      </div>

      <a className="intro__gh" href={PROFILE.github} target="_blank" rel="noreferrer">
        GitHub <span aria-hidden>↗</span>
      </a>
    </section>
  );
}
