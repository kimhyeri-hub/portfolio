import { Fragment, useEffect, useRef, useState } from 'react';
import { PROFILE, PROJECTS, type CareerItem } from '../data/portfolio';
import { careerOf, credentialOf, hasDetail, isCareer, isCredentialKind, parentOf, titleOf, type CareerId, type CredentialKind, type Screen } from '../nav';
import type { LinkState } from './ContactUsb';
import { ItemBody, ProofModal } from './CareerTrack';

type Props = {
  screen: Screen;
  menuCursor: number;
  projectCursor: number;
  itemCursor: number;
  playing: boolean;
  link: LinkState;
  navigate: (s: Screen) => void;
  onPlayingChange: (playing: boolean) => void;
  onStop: () => void;
  onFullVideo: (index: number) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  elapsed: number;
  duration: number;
};

const DEV = import.meta.env.DEV;
const pad = (n: number) => String(n).padStart(2, '0');

/** 현재 화면까지의 경로 (MENU › PROJECT LIST › YAKSSOOK) */
function trail(s: Screen): Screen[] {
  const out: Screen[] = [s];
  while (out[0].id !== 'menu') out.unshift(parentOf(out[0]));
  return out;
}

export default function ContentPanel(incoming: Props) {
  // 메인 메뉴로 돌아오면 패널이 닫히는 동안 직전 화면 내용을 그대로 보여준다
  const last = useRef<Screen | null>(null);
  if (incoming.screen.id !== 'menu') last.current = incoming.screen;
  const closed = incoming.screen.id === 'menu';
  const props = { ...incoming, screen: last.current ?? incoming.screen };
  const { screen, navigate } = props;
  const path = trail(screen);
  const bodyRef = useRef<HTMLDivElement>(null);

  // 화면이 바뀌면 제목으로 포커스를 옮겨 스크린 리더에도 전환을 알림.
  // 단, 플레이어(키보드 조작 중)에 포커스가 있으면 그대로 둔다.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (document.activeElement?.closest('.device')) return;
    bodyRef.current?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [screen]);

  return (
    <section className="panel" aria-label="플레이어 화면 내용" inert={closed} aria-hidden={closed}>
      {/* 위치 표시는 메뉴에 들어간 뒤에만 (대기 화면은 미리보기 카드만) */}
      <nav className="crumbs" aria-label="현재 위치" hidden={screen.id === 'menu'}>
        <button className={`crumbs__back${path.length < 2 ? ' is-hidden' : ''}`} onClick={() => navigate(parentOf(screen))} tabIndex={path.length < 2 ? -1 : undefined} aria-hidden={path.length < 2}>
          ‹ 뒤로
        </button>
        <ol>
          {path.map((s, i) => (
            <li key={i}>
              {i < path.length - 1 ? (
                <button onClick={() => navigate(s)}>{titleOf(s)}</button>
              ) : (
                <span aria-current="page">{titleOf(s)}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="panel__body" key={path.map((s) => titleOf(s)).join('/')} ref={bodyRef}>
        <Body {...props} />
      </div>

    </section>
  );
}

function Body(props: Props) {
  const { screen } = props;
  switch (screen.id) {
    case 'menu':
      return null;
    case 'profile':
      return <ProfileView />;
    case 'projects':
      return <ProjectList {...props} />;
    case 'project':
      return <ProjectDetail index={screen.index} navigate={props.navigate} onFullVideo={props.onFullVideo} />;
    case 'info':
      return <ProjectInfo index={screen.index} navigate={props.navigate} />;
    case 'demo':
      return <DemoView {...props} index={screen.index} />;
    case 'contact':
      return <ContactView link={props.link} />;
    case 'credential':
      return <CredentialDetail kind={screen.kind} index={screen.index} navigate={props.navigate} />;
    default:
      if (!isCareer(screen)) return null;
      return isCredentialKind(screen.id) ? (
        <CredentialList kind={screen.id} itemCursor={props.itemCursor} navigate={props.navigate} />
      ) : (
        <CareerView id={screen.id} itemCursor={props.itemCursor} />
      );
  }
}

/* ── MY PROFILE ───────────────────────────────────────────── */
function ProfileView() {
  return (
    <>
      <header className="vhead vhead--banner">
        <p className="eyebrow">MY PROFILE</p>
        <h2 tabIndex={-1}>
          {PROFILE.nameKo} <span>{PROFILE.name}</span>
        </h2>
        <p className="vhead__sub">{PROFILE.roles.join(' · ')}</p>
      </header>

      <p className="prose profile-intro">{PROFILE.intro}</p>

      <section className="vsec">
        <h3>핵심 강점</h3>
        <ul className="pstrengths">
          {PROFILE.strengths.map((s, i) => (
            <li key={s.title}>
              <span className="pstrengths__no">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p className="pstrengths__title">
                  <mark>{s.title}</mark>
                </p>
                <p className="pstrengths__detail">{s.detail}</p>
                <p className="pstrengths__proj">
                  <span>관련 프로젝트</span>
                  {s.projects.join(' · ')}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="vsec">
        <h3>기술 스택</h3>
        <dl className="pskills">
          {PROFILE.skills.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>
                {g.items.map((it) => (
                  <span key={it}>{it}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <a className="pill-btn" href={PROFILE.github} target="_blank" rel="noreferrer">
        GitHub ↗
      </a>
    </>
  );
}

/* ── PROJECT LIST: 이름 · 한 줄 소개 · 기간 · 선택 상태만 ─────────── */
function ProjectList({ projectCursor, navigate }: Props) {
  return (
    <>
      <header className="vhead">
        <p className="eyebrow">PROJECT LIST · {PROJECTS.length}</p>
        <h2 tabIndex={-1}>프로젝트</h2>
        <p className="vhead__sub">실제 문제를 해결하기 위해 설계한 백엔드 및 AI 서비스 프로젝트입니다.</p>
      </header>

      <ol className="plist">
        {PROJECTS.map((p, i) => (
          <li key={p.id}>
            <button
              className={`pcard${i === projectCursor ? ' is-cursor' : ''}`}
              onClick={() => navigate({ id: 'project', index: i })}
              aria-current={i === projectCursor ? 'true' : undefined}
            >
              <span className="pcard__no">{pad(i + 1)}</span>
              <span className="pcard__main">
                <span className="pcard__name">{p.name}</span>
                <span className="pcard__tagline">{p.tagline}</span>
              </span>
              <span className="pcard__period">{p.period}</span>
              <span className="pcard__state">{i === projectCursor ? '● 선택됨' : '›'}</span>
              <span className="pcard__meta">
                <span className="pcard__role">{p.role}</span>
                <span className="pcard__tags">
                  {p.core.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ── PROJECT DETAIL ───────────────────────────────────────── */
function ProjectDetail({
  index,
  navigate,
  onFullVideo,
}: {
  index: number;
  navigate: (s: Screen) => void;
  onFullVideo: (index: number) => void;
}) {
  const p = PROJECTS[index];
  // 첫 번째 기술을 기본으로 펼쳐 설명이 바로 보이게
  const [tech, setTech] = useState<string | null>(p.stack[0]?.name ?? null);
  const selected = p.stack.find((t) => t.name === tech) ?? null;

  return (
    <>
      <header className="vhead vhead--banner">
        <p className="eyebrow">
          PROJECT {pad(index + 1)} / {pad(PROJECTS.length)}
        </p>
        <h2 tabIndex={-1}>{p.name}</h2>
        <p className="vhead__sub">
          {p.nameKo} — {p.tagline}
        </p>
      </header>

      <dl className="pmeta">
        <div>
          <dt>Role</dt>
          <dd>{p.role}</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{p.period}</dd>
        </div>
        {p.team && (
          <div>
            <dt>Team</dt>
            <dd>
              {p.team}
              {p.teamNote && <small>{p.teamNote}</small>}
            </dd>
          </div>
        )}
      </dl>

      <div className="pv-actions">
        <button className="pill-btn pill-btn--primary" onClick={() => navigate({ id: 'info', index })}>
          ● INFO 상세 정보
        </button>
        <button className="pill-btn" onClick={() => navigate({ id: 'demo', index })}>
          ▶ 시연 영상
        </button>
        <FullVideoButton index={index} onFullVideo={onFullVideo} />
        {p.repo && (
          <a className="pill-btn" href={p.repo} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        )}
      </div>

      <section className="vsec">
        <h3>프로젝트 소개</h3>
        <p className="prose">{p.summary}</p>
      </section>

      <section className="vsec">
        <h3>목표</h3>
        <p className="prose">{p.goal}</p>
      </section>

      <section className="vsec stack">
        <h3>기술 스택 · {p.stack.length}</h3>
        <ul className="stack__list">
          {p.stack.map((t, i) => (
            <li key={t.name} style={{ animationDelay: `${60 + i * 40}ms` }}>
              <button
                className={`tech${tech === t.name ? ' is-on' : ''}`}
                aria-expanded={tech === t.name}
                aria-controls="tech-detail"
                onClick={() => setTech(t.name)}
              >
                {t.name}
              </button>
            </li>
          ))}
        </ul>
        <div id="tech-detail" className={`techdetail${selected ? ' is-open' : ''}`} aria-live="polite">
          {selected ? (
            <div className="techdetail__inner" key={selected.name}>
              <p className="techdetail__title">
                {selected.name} <span>in {p.name}</span>
              </p>
              <ul className="bullets">
                {selected.usage.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
              {selected.source && <p className="techdetail__src">{selected.source}</p>}
            </div>
          ) : (
            <p className="techdetail__empty">기술을 선택하면 이 프로젝트에서 어떻게 썼는지 볼 수 있습니다.</p>
          )}
        </div>
      </section>

      <nav className="pnext" aria-label="다른 프로젝트">
        <button onClick={() => navigate({ id: 'project', index: (index - 1 + PROJECTS.length) % PROJECTS.length })}>
          ‹ {PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length].name}
        </button>
        <button onClick={() => navigate({ id: 'project', index: (index + 1) % PROJECTS.length })}>
          {PROJECTS[(index + 1) % PROJECTS.length].name} ›
        </button>
      </nav>
    </>
  );
}

/* ── PROJECT INFO: 담당 역할 · 주요 구현 기능 · 아키텍처 ──────────── */
function ProjectInfo({ index, navigate }: { index: number; navigate: (s: Screen) => void }) {
  const p = PROJECTS[index];
  return (
    <>
      <header className="vhead vhead--banner">
        <p className="eyebrow">
          INFO · PROJECT {pad(index + 1)} / {pad(PROJECTS.length)}
        </p>
        <h2 tabIndex={-1}>{p.name}</h2>
        <p className="vhead__sub">
          {p.nameKo} — {p.tagline}
        </p>
      </header>

      <dl className="pmeta">
        <div>
          <dt>Role</dt>
          <dd>{p.role}</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{p.period}</dd>
        </div>
        {p.team && (
          <div>
            <dt>Team</dt>
            <dd>
              {p.team}
              {p.teamNote && <small>{p.teamNote}</small>}
            </dd>
          </div>
        )}
      </dl>

      <section className="vsec">
        <h3>담당 역할 · {p.role}</h3>
        <ul className="bullets">
          {p.myWork.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>

      <section className="vsec">
        <h3>주요 구현 기능</h3>
        <ul className="bullets">
          {p.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </section>

      <section className="vsec">
        <h3>아키텍처</h3>
        <ol className="arch">
          {p.architecture.map((a, i) => (
            <li key={a.name}>
              <span className="arch__no">{pad(i + 1)}</span>
              <span className="arch__name">{a.name}</span>
              <span className="arch__detail">{a.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      {p.notes && (
        <ul className="pinfo__notes">
          {p.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}

      <div className="pv-actions">
        <button className="pill-btn" onClick={() => navigate({ id: 'project', index })}>
          ‹ 개요 · 기술 스택
        </button>
        <button className="pill-btn pill-btn--primary" onClick={() => navigate({ id: 'demo', index })}>
          ▶ 시연 영상
        </button>
        {p.repo && (
          <a className="pill-btn" href={p.repo} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        )}
      </div>
    </>
  );
}

/* ── DEMO: 영상은 MP3 액정에서 재생, 여기는 재생 상태와 조작만 ──────── */
const fmtTime = (sec: number) => {
  const t = Math.max(0, Math.floor(sec));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** VIEW FULL VIDEO: 영상이 있는 프로젝트만 활성화 (없으면 준비 중으로 비활성) */
function FullVideoButton({ index, onFullVideo, wide }: { index: number; onFullVideo: (i: number) => void; wide?: boolean }) {
  const has = !!PROJECTS[index].demo;
  return (
    <button
      className={`pill-btn fullbtn${wide ? ' fullbtn--wide' : ''}`}
      onClick={() => onFullVideo(index)}
      disabled={!has}
      aria-disabled={!has}
      title={has ? '시연 영상을 큰 화면으로 보기' : '시연 영상 준비 중'}
    >
      <span aria-hidden>⛶</span> VIEW FULL VIDEO{!has && <small> · 준비 중</small>}
    </button>
  );
}

function DemoView({ index, playing, onPlayingChange, onStop, onFullVideo, navigate, videoRef, elapsed, duration }: Props & { index: number }) {
  const p = PROJECTS[index];
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - r.left) / r.width) * duration;
  };

  return (
    <>
      <header className="vhead">
        <p className="eyebrow">DEMO · {p.name}</p>
        <h2 tabIndex={-1}>시연 영상</h2>
        <p className="vhead__sub">{p.demo ? 'MP3 화면에서 재생됩니다.' : `${p.nameKo} — ${p.tagline}`}</p>
      </header>

      {p.demo ? (
        <div className="nowcard">
          <p className="nowcard__state">
            <span className={`led2${playing ? ' is-on' : ''}`} aria-hidden />
            {playing ? 'NOW PLAYING' : 'PAUSED'}
          </p>
          <p className="nowcard__title">{p.name}</p>
          <p className="nowcard__sub">{p.tagline}</p>
          <div
            className="nowcard__bar"
            role="slider"
            aria-label="재생 위치"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(elapsed)}
            tabIndex={0}
            onClick={seek}
            onKeyDown={(e) => {
              const v = videoRef.current;
              if (!v) return;
              if (e.key === 'ArrowRight') v.currentTime = Math.min(duration, v.currentTime + 5);
              if (e.key === 'ArrowLeft') v.currentTime = Math.max(0, v.currentTime - 5);
            }}
          >
            <i style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="nowcard__time">
            <span>{fmtTime(elapsed)}</span>
            <span>{duration > 0 ? fmtTime(duration) : '--:--'}</span>
          </p>
          <div className="pv-actions">
            <button className="pill-btn pill-btn--primary" onClick={() => onPlayingChange(!playing)}>
              {playing ? '❚❚ PAUSE' : '▶ PLAY'}
            </button>
            <button className="pill-btn" onClick={onStop}>
              ■ STOP
            </button>
          </div>
          <FullVideoButton index={index} onFullVideo={onFullVideo} wide />
          <p className="nowcard__hint">휠의 ▶❚❚ 로 재생 · 일시정지, 가운데 버튼으로 정지합니다.</p>
        </div>
      ) : (
        <div className="demo demo--empty" role="status">
          <div className="demo__icon" aria-hidden>
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="14" height="14" rx="2" />
              <path d="M17 10l4-2.5v9L17 14" />
            </svg>
          </div>
          <p className="demo__title">시연 영상 준비 중</p>
          <p className="demo__text">
            {p.name} 시연 영상은 준비되는 대로 MP3 화면에서 재생됩니다. 지금은 상세 화면에서 구현 내용을 확인할 수 있습니다.
          </p>
          {DEV && (
            <p className="demo__dev">
              DEV: public/videos/ 에 영상을 넣고 portfolio.ts 의 <code>demo</code> 에 경로를 지정하세요.
            </p>
          )}
          <FullVideoButton index={index} onFullVideo={onFullVideo} wide />
        </div>
      )}

      <div className="pv-actions">
        <button className="pill-btn" onClick={() => navigate({ id: 'project', index })}>
          ‹ 상세로 돌아가기
        </button>
      </div>
    </>
  );
}

/* ── EDUCATION / ACTIVITIES / AWARDS / CERTIFICATIONS ─────── */

function Item({ item, active, sectionId }: { item: CareerItem; active: boolean; sectionId: string }) {
  return (
    <li className={`citem${active ? ' is-cursor' : ''}`}>
      <ItemBody sectionId={sectionId} item={item} />
    </li>
  );
}

function CareerView({ id, itemCursor }: { id: CareerId; itemCursor: number }) {
  const sec = careerOf(id);
  return (
    <>
      <header className="vhead">
        <p className="eyebrow">{sec.label}</p>
        <h2 tabIndex={-1}>{sec.lead}</h2>
      </header>
      {sec.items.length ? (
        <ul className={`citems citems--${id}`}>
          {sec.items.map((it, i) => (
            <Item key={`${it.title}-${i}`} item={it} active={i === itemCursor} sectionId={id} />
          ))}
        </ul>
      ) : (
        <p className="empty">
          {DEV ? <span className="todo">portfolio.ts 의 {sec.id} 항목에 실제 내역을 입력하세요</span> : '업데이트 예정입니다.'}
        </p>
      )}
    </>
  );
}

/* ── AWARDS / CERTIFICATIONS: 목록 → 상세 (플레이어 전용) ──────── */

/** 목록: 항목마다 이름 · 날짜 · 기관, 상장이 있으면 작은 미리보기. 누르면 상세로 */
function CredentialList({ kind, itemCursor, navigate }: { kind: CredentialKind; itemCursor: number; navigate: (s: Screen) => void }) {
  const sec = careerOf(kind);
  return (
    <>
      <header className="vhead">
        <p className="eyebrow">{sec.label}</p>
        <h2 tabIndex={-1}>{sec.lead}</h2>
      </header>
      {sec.items.length ? (
        <ul className="citems">
          {sec.items.map((_, i) => {
            const c = credentialOf(kind, i);
            const cat = c.item.category;
            // 분야가 바뀌는 곳에 분야 이름을 한 줄 넣어 AI · CLOUD / DATA / DESIGN 을 구분
            const newGroup = !!cat && cat !== sec.items[i - 1]?.category;
            return (
              <Fragment key={`${c.name}-${i}`}>
              {newGroup && (
                <li className={`cred-group${c.item.minor ? ' cred-group--minor' : ''}`} aria-hidden>
                  {cat}
                </li>
              )}
              <li className={`citem cred-item${i === itemCursor ? ' is-cursor' : ''}`}>
                {hasDetail(kind) ? (
                <button className="cred-item__btn" onClick={() => navigate({ id: 'credential', kind, index: i })}>
                  {c.image && <img className="cred-item__thumb" src={c.image} alt="" loading="lazy" />}
                  <span className="cred-item__text">
                    <span className="cred-item__name">{c.name}</span>
                    {c.item.paper && <span className="cred-item__paper">{c.item.paper}</span>}
                    <span className="cred-item__meta">{[c.date, c.org].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="cred-item__go" aria-hidden>
                    ›
                  </span>
                </button>
                ) : (
                  // 자격증: 들어가서 볼 상세가 없으므로 누를 수 없는 정보 카드
                  <div className="cred-item__btn cred-item__btn--static">
                  {c.image && <img className="cred-item__thumb" src={c.image} alt="" loading="lazy" />}
                  <span className="cred-item__text">
                    <span className="cred-item__name">{c.name}</span>
                    {c.item.paper && <span className="cred-item__paper">{c.item.paper}</span>}
                    <span className="cred-item__meta">{[c.date, c.org].filter(Boolean).join(' · ')}</span>
                  </span>
                  </div>
                )}
              </li>
              </Fragment>
            );
          })}
        </ul>
      ) : (
        <p className="empty">
          {DEV ? <span className="todo">portfolio.ts 의 {sec.id} 항목에 실제 내역을 입력하세요</span> : '업데이트 예정입니다.'}
        </p>
      )}
    </>
  );
}

/** 상세: 이름 · 날짜 · 기관 · 실제 상장/자격증 이미지 (누르거나 휠 가운데 버튼으로 확대) */
function CredentialDetail({ kind, index, navigate }: { kind: CredentialKind; index: number; navigate: (s: Screen) => void }) {
  const c = credentialOf(kind, index);
  const total = careerOf(kind).items.length;
  const [zoom, setZoom] = useState(false);
  const image = c.image;
  // 휠 가운데 버튼(App에서 보내는 이벤트)으로도 확대
  useEffect(() => {
    if (!image) return;
    const open = () => setZoom(true);
    window.addEventListener('credential:zoom', open);
    return () => window.removeEventListener('credential:zoom', open);
  }, [image]);
  const noun = kind === 'awards' ? '상장' : '자격증';

  return (
    <>
      <header className="vhead">
        <p className="eyebrow">
          {kind === 'awards' ? 'AWARD' : 'CERTIFICATION'} {pad(index + 1)} / {pad(total)}
        </p>
        <h2 tabIndex={-1}>{c.name}</h2>
        {c.item.paper && <p className="vhead__sub">{c.item.paper}</p>}
      </header>

      <dl className="pmeta cred-meta">
        {c.item.category && (
          <div>
            <dt>분야</dt>
            <dd>{c.item.category}</dd>
          </div>
        )}
        <div>
          <dt>{c.dateLabel}</dt>
          <dd>{c.date ?? (DEV ? <span className="todo">입력 필요</span> : '—')}</dd>
        </div>
        <div>
          <dt>{c.orgLabel}</dt>
          <dd>{c.org ?? (DEV ? <span className="todo">입력 필요</span> : '—')}</dd>
        </div>
        {c.item.projects && (
          <div>
            <dt>관련 프로젝트</dt>
            <dd>{c.item.projects.join(' · ')}</dd>
          </div>
        )}
      </dl>

      {image ? (
        <figure className="cred-figure">
          <button className="cred-figure__btn" onClick={() => setZoom(true)} aria-label={`${noun} 이미지 크게 보기`}>
            <img src={image} alt={`${c.name} ${noun}`} />
            <span className="cred-figure__zoom" aria-hidden>
              ⛶ 크게 보기
            </span>
          </button>
        </figure>
      ) : (
        DEV && (
          <p className="empty">
            <span className="todo">portfolio.ts 의 proof.src 에 {noun} 이미지 경로를 넣으면 여기에 표시됩니다</span>
          </p>
        )
      )}

      <div className="pv-actions">
        <button className="pill-btn" onClick={() => navigate({ id: kind })}>
          ‹ {careerOf(kind).label} 목록
        </button>
        {total > 1 && (
          <button className="pill-btn" onClick={() => navigate({ id: 'credential', kind, index: (index + 1) % total })}>
            다음 {kind === 'awards' ? '수상' : '자격증'} ›
          </button>
        )}
      </div>

      {zoom && image && <ProofModal src={image} title={`${c.name} — ${noun}`} onClose={() => setZoom(false)} />}
    </>
  );
}

/* ── CONTACT: 폼은 페이지 끝 콘센트에 있다 ───────────────────── */
function ContactView({ link }: { link: LinkState }) {
  const go = () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <>
      <header className="vhead">
        <p className="eyebrow">CONTACT</p>
        <h2 tabIndex={-1}>CONNECT TO HYERI</h2>
        <p className="vhead__sub">이어폰 케이블을 따라 페이지 끝의 콘센트에 플러그를 꽂으면 메시지 창이 열립니다.</p>
      </header>
      <div className="menu-preview">
        <p className="eyebrow">STATUS</p>
        <p className="menu-preview__title">
          {link === 'connected' ? 'CONNECTED' : link === 'connecting' ? 'CONNECTING…' : 'NOT CONNECTED'}
        </p>
        <p className="menu-preview__desc">
          {link === 'connected' ? '연결되었습니다. 메시지를 작성할 수 있습니다.' : '아직 콘센트에 연결되지 않았습니다.'}
        </p>
        <button className="pill-btn pill-btn--primary" onClick={go}>
          콘센트로 이동 ↓
        </button>
      </div>
      <a className="textlink" href={PROFILE.github} target="_blank" rel="noreferrer">
        GitHub ↗
      </a>
    </>
  );
}
