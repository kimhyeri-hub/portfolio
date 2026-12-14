import { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { contactProvider } from '../lib/contact';
import ContactForm from './ContactForm';

export type LinkState = 'idle' | 'connecting' | 'connected';

const DEV = import.meta.env.DEV;
const CONNECT_MS = 700;
/** 카드가 떠오른 뒤 커넥터가 꽂히기까지의 간격 */
const AFTER_REVEAL_MS = 750;

/**
 * CONTACT: 커리어 트랙을 따라 내려온 케이블 끝의 USB-C 커넥터가
 * 메시지 카드 위쪽 포트에 휴대폰 충전기처럼 꽂히면 입력창이 켜진다.
 * 카드가 화면에 보이면 자동으로 연결되고, 버튼으로도 연결할 수 있다.
 */
export default function ContactUsb({ link, onLink }: { link: LinkState; onLink: (s: LinkState) => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  // classList 대신 상태로: 연결 상태가 바뀌어 className이 다시 그려져도 유지된다
  const [revealed, setRevealed] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const linkRef = useRef(link);
  linkRef.current = link;

  const connect = () => {
    if (linkRef.current !== 'idle') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onLink('connected');
    onLink('connecting');
    window.setTimeout(() => onLink('connected'), CONNECT_MS);
  };

  // 마지막 연출: 케이블이 닿는 기준선(화면 아래 30% 위)을 넘으면
  // 카드가 떠오르고 → 커넥터가 꽂히고 → CONNECTED → 메시지 폼 순서로 진행
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          setRevealed(true);
          io.disconnect();
          timer = window.setTimeout(connect, AFTER_REVEAL_MS);
        }),
      { rootMargin: '0px 0px -30% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connected = link === 'connected';

  return (
    <section id="contact" className={`connect connect--${link}${revealed ? ' is-in' : ''}`} aria-labelledby="connect-title">
      <div className="charge" ref={cardRef}>
        {/* 케이블 끝 USB-C 커넥터: 카드 위쪽 포트로 내려와 꽂힌다 */}
        <div className="usbc" aria-hidden>
          <span className="usbc__anchor" data-cable-end />
          <span className="usbc__plug">
            <span className="usbc__boot" />
            <span className="usbc__body" />
            <span className="usbc__tip" />
          </span>
        </div>
        <span className="charge__port" aria-hidden />

        <div className="mailbox">
          <header className="mailbox__head">
            <div>
              <p className="eyebrow">CONTACT</p>
              <h2 id="connect-title">To. {PROFILE.name}</h2>
            </div>
            <div className="mailbox__side">
              <p className="charge__state" role="status" aria-live="polite" key={link}>
                <span className={`led2${connected ? ' is-on' : ''}`} aria-hidden />
                {connected ? 'CONNECTED' : link === 'connecting' ? 'CONNECTING…' : 'NOT CONNECTED'}
              </p>
              {link === 'idle' && (
                <button className="pill-btn" onClick={connect}>
                  연결하기
                </button>
              )}
            </div>
          </header>

          <ul className="mailbox__links">
            <li>
              <a href={PROFILE.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </li>
            {PROFILE.email ? (
              <li>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              </li>
            ) : (
              DEV && (
                <li>
                  <span className="todo">PROFILE.email 입력 필요</span>
                </li>
              )
            )}
          </ul>

          {!contactProvider && DEV && (
            <p className="mailbox__dev">
              DEV: .env.local 에 VITE_CONTACT_ENDPOINT 또는 EmailJS 값을 설정하면 실제로 전송됩니다 (.env.example 참고).
            </p>
          )}

          {/* 연결 전에는 화면이 꺼진 것처럼 흐리게, 입력도 막아 둔다 */}
          <div className="charge__screen" inert={!connected}>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
