import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 라인 스타일 아이콘 (stroke 만 사용, currentColor) */
const Icon = {
  github: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  ),
  top: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </svg>
  ),
};

/** 클립보드 복사 (https · localhost 에서는 Clipboard API, 그 밖에는 임시 입력창으로 대체) */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    el.remove();
    return ok;
  }
}

/** Email 아이콘을 누르면 위에 뜨는 작은 창: 주소 + COPY 버튼 */
function EmailPopover({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const wrap = useRef<HTMLDivElement>(null);
  const copyBtn = useRef<HTMLButtonElement>(null);

  // 바깥을 누르거나 Esc 를 누르면 닫힌다
  useEffect(() => {
    if (!open) return;
    copyBtn.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // 'Copied' 표시는 잠시 뒤 원래대로
  useEffect(() => {
    if (copied === 'idle') return;
    const t = window.setTimeout(() => setCopied('idle'), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);

  return (
    <div className="mailpop" ref={wrap}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="이메일 주소 보기"
        aria-expanded={open}
        aria-controls="mailpop-panel"
        title="Email"
      >
        {Icon.mail}
      </button>
      {open && (
        <div className="mailpop__panel" id="mailpop-panel" role="dialog" aria-label="이메일 주소">
          <span className="mailpop__addr">{email}</span>
          <button
            ref={copyBtn}
            type="button"
            className={`mailpop__copy${copied === 'ok' ? ' is-done' : ''}`}
            onClick={async () => setCopied((await copyText(email)) ? 'ok' : 'fail')}
          >
            {copied === 'ok' ? 'COPIED' : copied === 'fail' ? 'FAILED' : 'COPY'}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied === 'ok' ? '이메일 주소를 복사했습니다' : ''}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * 페이지 맨 아래 Footer: 저작권 · 직무 · 바로가기 아이콘(GitHub / Email / 맨 위로).
 * Email 은 PROFILE.email 이 있으면 주소 + COPY 창을 띄우고, 비어 있으면 페이지의 문의 폼(#contact)으로 연결한다.
 */
export default function SiteFooter() {
  const toTop = () => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  const toContact = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('contact')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <footer className="site-foot">
      <p className="site-foot__copy">© 2026 KIM HYERI. All rights reserved.</p>
      <p className="site-foot__role">{PROFILE.roles.join(' · ')}</p>
      <ul className="site-foot__links">
        <li>
          <a href={PROFILE.github} target="_blank" rel="noreferrer" aria-label="GitHub (새 창)" title="GitHub">
            {Icon.github}
          </a>
        </li>
        <li>
          {PROFILE.email ? (
            <EmailPopover email={PROFILE.email} />
          ) : (
            <a href="#contact" onClick={toContact} aria-label="문의 폼으로 이동" title="Email">
              {Icon.mail}
            </a>
          )}
        </li>
        <li>
          <button type="button" onClick={toTop} aria-label="맨 위로" title="Back to top">
            {Icon.top}
          </button>
        </li>
      </ul>
    </footer>
  );
}
