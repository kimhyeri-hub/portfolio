import { useEffect, useRef, useState } from 'react';
import { JOURNEY, type CareerItem, type JourneyEntry } from '../data/portfolio';
import { fromHash, type Screen } from '../nav';

const DEV = import.meta.env.DEV;
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * CAREER JOURNEY: 케이블이 지나가는 순서 EDUCATION → EXPERIENCE → AWARDS & RECOGNITION → ACTIVITIES (→ CONTACT).
 * 각 노드는 요약만 보여주고(JOURNEY 데이터), 상세 · 상장 이미지는 플레이어 메뉴에서 연다.
 */

/** 확인되지 않은 값: 개발 모드에서만 '입력 필요' 표시, 배포 빌드에서는 숨김 */
function Value({ v, label }: { v?: string; label: string }) {
  if (v) return <>{v}</>;
  return DEV ? <span className="todo">{label} 입력 필요</span> : null;
}

/** 항목 본문: "- 제목" → 기간 → 소속 → 설명 / 목록 → 논문명 → 정보 항목 (커리어 트랙 카드 · 플레이어 화면 공용) */
export function ItemBody({ item: it }: { sectionId?: string; item: CareerItem }) {
  return (
    <>
      <div className="titem__head">
        <div className="titem__top">
          <p className="titem__title">{it.title}</p>
          {(it.period || (DEV && it.period !== undefined)) && (
            <p className="titem__period">
              <Value v={it.period} label="기간" />
            </p>
          )}
        </div>
        {(it.badge || it.proof) && (
          <div className="titem__aside">
            {it.badge && <span className="titem__badge">{it.badge}</span>}
            {it.proof && <ProofButton proof={it.proof} title={it.title} />}
          </div>
        )}
      </div>
      {it.org !== undefined && (it.org || DEV) && (
        <p className="titem__org">
          <Value v={it.org} label="기관" />
        </p>
      )}
      {it.detail && <p className="titem__detail">{it.detail}</p>}
      {it.bullets && (
        <ul className="bullets bullets--small titem__bullets">
          {it.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {it.paper && (
        <div className="titem__paper">
          <span>논문명</span>
          <p>{it.paper}</p>
        </div>
      )}
      {it.projects && (
        <p className="titem__projects">
          <span>관련 프로젝트</span>
          {it.projects.map((p) => (
            <b key={p}>{p}</b>
          ))}
        </p>
      )}
      {it.facts && <Facts facts={it.facts} />}
    </>
  );
}

/** 케이블 카드용 요약: 이름 · 역할 · 날짜 · 핵심 수치만 */
function JourneyItem({ item: it }: { item: JourneyEntry }) {
  return (
    <>
      <div className="titem__head">
        <div className="titem__top">
          <p className="titem__title">
            {it.title}
            {it.meta && <span className="titem__meta"> · {it.meta}</span>}
          </p>
          {it.period && <p className="titem__period">{it.period}</p>}
        </div>
      </div>
      {it.facts && <Facts facts={it.facts} />}
    </>
  );
}

/** 상장 · 자격증 증빙 버튼: 이미지 · PDF는 모달로, 외부 링크는 새 탭으로. 자료가 없으면 '준비 중' */
function ProofButton({ proof, title }: { proof: NonNullable<CareerItem['proof']>; title: string }) {
  const [open, setOpen] = useState(false);
  if (proof.href)
    return (
      <a className="proof-btn" href={proof.href} target="_blank" rel="noreferrer">
        {proof.label} ↗
      </a>
    );
  if (!proof.src)
    return (
      <button type="button" className="proof-btn" disabled title="증빙 자료 준비 중">
        {proof.label} <small>· 준비 중</small>
      </button>
    );
  return (
    <>
      <button type="button" className="proof-btn" onClick={() => setOpen(true)}>
        {proof.label} ⛶
      </button>
      {open && <ProofModal src={proof.src} title={`${title} — ${proof.label}`} onClose={() => setOpen(false)} />}
    </>
  );
}

export function ProofModal({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="vmodal pmodal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="vmodal__box">
        <header className="vmodal__head">
          <h2>{title}</h2>
          <button className="vmodal__close" onClick={onClose} aria-label="닫기 (ESC)">
            <span aria-hidden>×</span> 닫기
          </button>
        </header>
        {/\.pdf($|[?#])/i.test(src) ? (
          <iframe className="pmodal__img pmodal__pdf" src={`${src}#toolbar=0&navpanes=0&view=FitH`} title={title} />
        ) : (
          <img className="pmodal__img" src={src} alt={title} />
        )}
      </div>
    </dialog>
  );
}

/** 졸업 예정 같은 정보 항목 */
export function Facts({ facts }: { facts: NonNullable<CareerItem['facts']> }) {
  return (
    <dl className="facts">
      {facts.map((f) => (
        <div key={f.label} className={f.emphasis ? 'is-em' : undefined}>
          <dt>{f.label}</dt>
          <dd>
            {f.value}
            {f.suffix && <span>{f.suffix}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * 플레이어에서 내려온 이어폰 케이블이 지나가는 커리어 트랙.
 * 케이블 끝이 각 노드에 닿는 시점(화면 높이 70% 지점)에 맞춰
 * 소켓 → 카드 → 제목 → 항목 이름·기간 → 세부 설명 순으로 한 번씩 등장한다.
 */
export default function CareerTrack({ navigate }: { navigate: (s: Screen) => void }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = [...root.querySelectorAll<HTMLElement>('[data-reveal]')];
    // 노드는 카드 위쪽이 아니라 소켓(케이블 연결 지점)이 기준선을 넘을 때 등장 → 케이블이 먼저 닿는다
    const watchOf = (t: HTMLElement) => t.querySelector<HTMLElement>('.socket') ?? t;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('is-in'));
      return;
    }
    // 노드 카드는 케이블이 소켓에 닿을 때 Cable이 등장시킨다.
    // 여기서는 제목과, 케이블 측정이 실패했을 때를 위한 예비로만 조금 늦은 기준선을 쓴다.
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target.closest('[data-reveal]') ?? e.target).classList.add('is-in');
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -40% 0px' },
    );
    targets.forEach((t) => io.observe(watchOf(t)));
    return () => io.disconnect();
  }, []);

  return (
    <section className="track" aria-labelledby="track-title" ref={rootRef}>
      <header className="track__head reveal" data-reveal>
        <p className="eyebrow">CAREER JOURNEY</p>
        <h2 id="track-title">케이블을 따라 이어지는 성장 기록</h2>
        <p className="track__lead">
          교육, 경험, 수상, 활동을 순서대로 요약했습니다. 상세 내용과 상장 이미지는 플레이어 메뉴에서 확인할 수 있습니다.
        </p>
      </header>

      <ol className="track__nodes">
        {JOURNEY.map((s, i) => (
          <li key={s.id} className={`tnode tnode--${i % 2 ? 'right' : 'left'} tnode--${s.id}`} data-reveal>
            <span className="socket" data-cable-node aria-hidden>
              <i />
            </span>
            <article className="tcard" aria-labelledby={`t-${s.id}`}>
              <header className="tcard__head">
                <span className="tcard__no">{pad(i + 1)}</span>
                <div>
                  <h3 id={`t-${s.id}`} className="tcard__label">
                    {s.label}
                  </h3>
                  <p className="tcard__lead">{s.lead}</p>
                </div>
              </header>

              {s.items.length ? (
                <ul className="titems">
                  {s.items.map((it, k) => (
                    <li key={`${it.title}-${k}`} className="titem" style={{ '--k': k } as React.CSSProperties}>
                      <JourneyItem item={it} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="titems titems--empty">
                  {DEV ? <span className="todo">portfolio.ts 의 {s.id} 항목에 실제 내역을 입력하세요</span> : '업데이트 예정입니다.'}
                </p>
              )}

              <button
                className="tcard__open"
                style={{ '--k': s.items.length } as React.CSSProperties}
                onClick={() => navigate(fromHash(s.link))}
              >
                {s.linkLabel} ›
              </button>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
