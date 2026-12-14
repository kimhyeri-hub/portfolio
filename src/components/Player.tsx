import { useEffect, useRef, useState } from 'react';
import { MENU, PROFILE, PROJECTS, type CareerItem } from '../data/portfolio';
import { careerOf, credentialOf, isCareer, isCredentialKind, titleOf, type Screen } from '../nav';
import type { LinkState } from './ContactUsb';

/** 첫 방문 안내 애니메이션에서 '눌린 것처럼' 보여줄 버튼 */
export type Ghost = 'next' | 'prev' | null;
/** 전원 ON 단계: off(꺼짐) → on(백라이트 · 로고) → menu(메뉴 등장) → null(평소 상태) */
export type Boot = 'off' | 'on' | 'menu' | null;

export type PlayerControls = {
  scroll: (dir: 1 | -1) => void;
  prev: () => void;
  next: () => void;
  menu: () => void;
  select: () => void;
  play: () => void;
};

type Props = {
  screen: Screen;
  menuCursor: number;
  projectCursor: number;
  itemCursor: number;
  playing: boolean;
  elapsed: number;
  duration: number;
  link: LinkState;
  ghost: Ghost;
  boot?: Boot;
  /** LCD의 "▶ PLAY" 글자를 반짝여 시연 영상을 눌러 보도록 유도 */
  playGlow?: boolean;
  controls: PlayerControls;
  onPick: (row: number) => void;
  /** 시연 영상 (MP3 액정 안에서 재생) */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onPlayingChange: (playing: boolean) => void;
  onTime: (elapsed: number, duration: number) => void;
  onEnded: () => void;
};

const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
const STEP_DEG = 30; // 휠을 이만큼 돌리면 커서 한 칸 이동
const pad = (n: number) => String(n).padStart(2, '0');

export default function Player(props: Props) {
  const { screen, playing, controls } = props;
  const wheelRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, last: 0, acc: 0, moved: false });
  const [pressed, setPressed] = useState<string | null>(null);
  const ctl = useRef(controls);
  ctl.current = controls;

  // 마우스 휠 → 클릭 휠 회전 (페이지 스크롤을 막아야 하므로 passive: false)
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) >= 80) {
        ctl.current.scroll(acc > 0 ? 1 : -1);
        acc = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const angleOf = (e: React.PointerEvent) => {
    const r = wheelRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { active: true, last: angleOf(e), acc: 0, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active) return;
    const a = angleOf(e);
    let delta = a - d.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.last = a;
    d.acc += delta;
    if (Math.abs(d.acc) >= STEP_DEG) {
      if (!d.moved) wheelRef.current?.setPointerCapture(e.pointerId);
      d.moved = true;
      ctl.current.scroll(d.acc > 0 ? 1 : -1); // 시계 방향 = 아래로
      d.acc = 0;
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    drag.current.active = false;
    if (wheelRef.current?.hasPointerCapture(e.pointerId)) wheelRef.current.releasePointerCapture(e.pointerId);
  };

  // 휠을 돌린 직후 손을 뗄 때 생기는 클릭은 무시
  const press = (name: string, fn: () => void) => () => {
    if (drag.current.moved) {
      drag.current.moved = false;
      return;
    }
    setPressed(name);
    window.setTimeout(() => setPressed(null), 140);
    fn();
  };
  const btn = (name: string) => (pressed === name || props.ghost === name ? ' is-pressed' : '');

  // 플레이어에 포커스가 있을 때만 키보드 조작 (페이지 스크롤 키를 가로채지 않음)
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
    const map: Record<string, () => void> = {
      ArrowUp: controls.prev,
      ArrowLeft: controls.prev,
      ArrowDown: controls.next,
      ArrowRight: controls.next,
      Enter: controls.select,
      ' ': controls.play,
      Escape: controls.menu,
      Backspace: controls.menu,
    };
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    fn();
  };

  const isDemo = screen.id === 'demo';
  // 목록 화면: 공통 목록 규격(LcdTrackList)을 쓰는 화면
  const isList = screen.id === 'projects' || isCareer(screen);
  const hasFooter = screen.id === 'project' || screen.id === 'info' || isDemo;

  return (
    <div
      className="device"
      role="group"
      aria-label="HYERI PLAYER. 방향키로 이동, Enter 선택, Esc 뒤로, Space 재생"
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-boot={props.boot ?? undefined}
    >
      <span className="device__floor" aria-hidden />
      <div className="device__shell">
        <span className="device__hold" aria-hidden>
          <i />
        </span>

        <div className="device__face">
          {/* LCD: 본체 안으로 파인 홈(well) → 검은 유리 베젤 → 액정 */}
          <div className="lcd-well">
            <div className="lcd-bezel">
              <div className={`lcd${screen.id === 'profile' ? ' lcd--photo' : ''}`}>
                {/* 전원 ON: 꺼진 화면 → 백라이트 → 로고. 끝나면 사라진다 */}
                {props.boot && (
                  <div className="lcd-boot" aria-hidden>
                    <p className="lcd-boot__logo">
                      HYERI <b>PLAYER</b>
                    </p>
                    <span className="lcd-boot__load">
                      <i />
                    </span>
                  </div>
                )}
                {screen.id === 'profile' && (
                  <div className="lcd-photo">
                    <img src={PROFILE.photo} alt={`${PROFILE.nameKo} 프로필 사진`} draggable={false} />
                    <span className="lcd-photo__tex" aria-hidden />
                    <p className="lcd-photo__top" aria-hidden>
                      <span>PHOTOS</span>
                      <span>IMAGE 01 / 01</span>
                    </p>
                    <p className="lcd-photo__bottom" aria-hidden>
                      <span>{PROFILE.name}</span>
                      <span>MENU 뒤로</span>
                    </p>
                  </div>
                )}
                <div className="lcd__status">
                  <span className="lcd__state">{isDemo && playing ? '▶' : isDemo ? '❚❚' : ''}</span>
                  <span className="lcd__status-title">{titleOf(screen)}</span>
                  <span className="lcd__battery" aria-label="battery">
                    <i />
                  </span>
                </div>

                <div className={`lcd__main lcd__main--${screen.id}${isList ? ' lcd__main--list' : ''}`} key={`${screen.id}-${'index' in screen ? screen.index : ''}`}>
                  <LcdScreen {...props} />
                </div>

                {hasFooter ? (
                  <NowBar {...props} />
                ) : (
                  <p className="lcd__hint" aria-hidden>
                    {screen.id === 'menu' || screen.id === 'projects' || (isCareer(screen) && isCredentialKind(screen.id))
                      ? '◀◀ ▶▶ 이동    ● 선택    MENU 뒤로'
                      : screen.id === 'credential'
                        ? credentialOf(screen.kind, screen.index).image
                          ? '◀◀ ▶▶ 이전 · 다음    ● 확대    MENU 뒤로'
                          : '◀◀ ▶▶ 이전 · 다음    MENU 뒤로'
                        : isList
                        ? '◀◀ ▶▶ 이동    MENU 뒤로'
                        : 'MENU 뒤로'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Click wheel: 본체에 파인 홈(well) 안에 휠이 앉아 있는 구조 */}
          <div className="wheel-well">
            <div
              ref={wheelRef}
              className="wheel"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              title="휠을 돌려 메뉴 이동"
            >
              <button className={`wheel__btn wheel__btn--top${btn('menu')}`} onClick={press('menu', controls.menu)} aria-label="메뉴 (뒤로)">
                MENU
              </button>
              <button className={`wheel__btn wheel__btn--left${btn('prev')}`} onClick={press('prev', controls.prev)} aria-label="위로 / 이전">
                <svg viewBox="0 0 24 12" aria-hidden>
                  <rect x="0" y="0" width="2" height="12" />
                  <path d="M12 0v12L3 6zM22 0v12l-9-6z" />
                </svg>
              </button>
              <button className={`wheel__btn wheel__btn--right${btn('next')}`} onClick={press('next', controls.next)} aria-label="아래로 / 다음">
                <svg viewBox="0 0 24 12" aria-hidden>
                  <path d="M2 0v12l9-6zM12 0v12l9-6z" />
                  <rect x="22" y="0" width="2" height="12" />
                </svg>
              </button>
              <button
                className={`wheel__btn wheel__btn--bottom${btn('play')}`}
                onClick={press('play', controls.play)}
                aria-label={isDemo && playing ? '일시정지' : '시연 영상 재생'}
              >
                <svg viewBox="0 0 24 12" aria-hidden>
                  <path d="M2 0v12l9-6z" />
                  <rect x="14" y="0" width="3" height="12" />
                  <rect x="19" y="0" width="3" height="12" />
                </svg>
              </button>
              <button
                className={`wheel__center${btn('select')}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={press('select', controls.select)}
                aria-label="선택"
              />
            </div>
          </div>
        </div>

        {/* 하단 이어폰 단자 + 꽂힌 플러그. 플러그 끝에서 케이블이 시작된다. */}
        <span className="device__usbc" aria-hidden />
        <div className="device__jack" aria-hidden>
          <span className="plug">
            <span className="plug__body" />
            <span className="plug__boot" data-cable-start />
          </span>
        </div>
      </div>
    </div>
  );
}

/** 커리어 항목의 둘째 줄: 기관 · 역할 · 논문 제목 · 기간 중 있는 것 */
const careerSub = (it: CareerItem) => it.org || it.badge || it.paper || it.period || '';

/**
 * LCD 목록의 공통 규격: PROJECT LIST 디자인이 기준값.
 * 번호 · 이름 · 한 줄 설명, 행 높이 고정(--row), 미끄러지는 선택바.
 * PROJECT LIST · EDUCATION · ACTIVITIES · AWARDS · CERTIFICATIONS 모두 이 컴포넌트를 쓴다.
 * 항목이 화면을 넘으면 LCD 안에서 스크롤되고, 커서가 움직이면 그 줄이 보이도록 따라간다.
 */
function LcdTrackList({
  label,
  rows,
  cursor,
  onPick,
}: {
  label: string;
  rows: { key: string; name: string; sub: string }[];
  cursor: number;
  onPick: (row: number) => void;
}) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = ref.current;
    const box = list?.closest<HTMLElement>('.lcd__main');
    const row = list?.querySelectorAll<HTMLElement>('li:not(.lcd-bar)')[cursor];
    if (!list || !box || !row || box.scrollHeight <= box.clientHeight) return;
    const top = list.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop + row.offsetTop;
    if (cursor === 0) box.scrollTop = 0; // 첫 항목: 위쪽 여백까지 보이게
    else if (top < box.scrollTop) box.scrollTop = top;
    else if (top + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + row.offsetHeight - box.clientHeight;
  }, [cursor]);
  return (
    <ul ref={ref} className="lcd-tracks" aria-label={label} style={{ '--i': cursor } as React.CSSProperties}>
      <li className="lcd-bar" aria-hidden />
      {rows.map((r, i) => (
        <li key={r.key} className={i === cursor ? 'is-cursor' : ''}>
          <button tabIndex={-1} onClick={() => onPick(i)} aria-current={i === cursor}>
            <span className="lcd-tracks__no">{pad(i + 1)}</span>
            <span className="lcd-tracks__name">{r.name}</span>
            <span className="lcd-tracks__go" aria-hidden>
              ›
            </span>
            {r.sub && <span className="lcd-tracks__sub">{r.sub}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** LCD 가운데 영역: 화면별 내용 */
function LcdScreen(props: Props) {
  const { screen, menuCursor, projectCursor, itemCursor, link, onPick } = props;
  if (screen.id === 'menu') {
    return (
      <ul className="lcd-toc" aria-label="메인 메뉴" style={{ '--i': menuCursor } as React.CSSProperties}>
        <li className="lcd-bar" aria-hidden />
        {MENU.map((m, i) => (
          <li key={m.id} className={i === menuCursor ? 'is-cursor' : ''} style={{ '--n': i } as React.CSSProperties}>
            <button tabIndex={-1} onClick={() => onPick(i)} aria-current={i === menuCursor}>
              <span className="lcd-toc__no">{pad(i + 1)}</span>
              <span className="lcd-toc__label">{m.label}</span>
              <span className="lcd-toc__leader" aria-hidden />
              <span className="lcd-toc__go" aria-hidden>
                ›
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  if (screen.id === 'projects') {
    return (
      <LcdTrackList
        label="프로젝트 목록"
        cursor={projectCursor}
        onPick={onPick}
        rows={PROJECTS.map((x) => ({ key: x.id, name: x.name, sub: x.tagline }))}
      />
    );
  }

  if (screen.id === 'project') {
    const p = PROJECTS[screen.index];
    return (
      <div>
        <p className="lcd-label">
          PROJECT {pad(screen.index + 1)}/{pad(PROJECTS.length)}
        </p>
        <p className="lcd-title">{p.name}</p>
        <p className="lcd-line">{p.tagline}</p>
        <p className="lcd-line lcd-line--dim">{p.period}</p>
      </div>
    );
  }

  // 수상 · 자격증 상세: 이름 · 날짜 · 기관
  if (screen.id === 'credential') {
    const c = credentialOf(screen.kind, screen.index);
    const total = careerOf(screen.kind).items.length;
    return (
      <div>
        <p className="lcd-label">
          {screen.kind === 'awards' ? 'AWARD' : 'CERTIFICATION'} {pad(screen.index + 1)}/{pad(total)}
        </p>
        <p className="lcd-title lcd-title--wrap">{c.name}</p>
        <dl className="lcd-dl">
          {c.date && (
            <>
              <dt>DATE</dt>
              <dd>{c.date}</dd>
            </>
          )}
          {c.org && (
            <>
              <dt>{screen.kind === 'awards' ? 'BY' : 'ISSUER'}</dt>
              <dd>{c.org}</dd>
            </>
          )}
        </dl>
      </div>
    );
  }

  if (screen.id === 'info') {
    const p = PROJECTS[screen.index];
    return (
      <div>
        <p className="lcd-label">
          INFO · {pad(screen.index + 1)}/{pad(PROJECTS.length)}
        </p>
        <p className="lcd-title">{p.name}</p>
        <dl className="lcd-dl">
          <dt>ROLE</dt>
          <dd>{p.role}</dd>
          <dt>PERIOD</dt>
          <dd>{p.period}</dd>
          {p.team && (
            <>
              <dt>TEAM</dt>
              <dd>{p.team}</dd>
            </>
          )}
          <dt>STACK</dt>
          <dd>{p.stack.length} TECHS</dd>
        </dl>
      </div>
    );
  }

  if (screen.id === 'demo') {
    const p = PROJECTS[screen.index];
    return p.demo ? (
      <LcdVideo {...props} src={p.demo.src} poster={p.demo.poster} />
    ) : (
      <div>
        <p className="lcd-label">DEMO · {p.name}</p>
        <p className="lcd-title">NO VIDEO YET</p>
        <p className="lcd-line">시연 영상 준비 중입니다</p>
        <p className="lcd-line lcd-line--gap lcd-line--dim">MENU 상세로 돌아가기</p>
      </div>
    );
  }

  if (screen.id === 'profile') {
    return (
      <div>
        <p className="lcd-label">HELLO, I'M HYERI</p>
        <p className="lcd-title">{PROFILE.name}</p>
        {PROFILE.roles.map((r) => (
          <p key={r} className="lcd-line">
            {r}
          </p>
        ))}
      </div>
    );
  }

  if (isCareer(screen)) {
    const sec = careerOf(screen.id);
    if (!sec.items.length)
      return (
        <div>
          <p className="lcd-label">0 ITEMS</p>
          <p className="lcd-line lcd-line--gap">등록된 항목이 없습니다</p>
        </div>
      );
    return (
      <LcdTrackList
        label={`${sec.label} 목록`}
        cursor={itemCursor}
        onPick={onPick}
        rows={sec.items.map((it, i) => ({ key: `${it.title}-${i}`, name: it.title, sub: careerSub(it) }))}
      />
    );
  }

  // contact
  return (
    <div>
      <p className="lcd-label">CONNECT TO HYERI</p>
      <p className="lcd-title">{link === 'connected' ? 'CONNECTED' : link === 'connecting' ? 'CONNECTING…' : 'NOT CONNECTED'}</p>
      <p className="lcd-line">{link === 'connected' ? '메시지를 작성할 수 있습니다' : '케이블 끝의 콘센트로 이동합니다'}</p>
      <p className="lcd-line lcd-line--gap lcd-line--dim">● 콘센트로 이동</p>
    </div>
  );
}

/** 시연 영상: MP3 액정에서 바로 재생. 재생/일시정지는 휠의 ▶❚❚ 버튼과 동기화된다. */
function LcdVideo({ src, poster, playing, videoRef, onPlayingChange, onTime, onEnded, controls }: Props & { src: string; poster?: string }) {
  const [failed, setFailed] = useState(false);

  // 전체화면을 빠져나오면 MP3 화면에서는 다시 컨트롤 없이
  useEffect(() => {
    const onChange = () => {
      const v = videoRef.current;
      if (v && document.fullscreenElement !== v) v.controls = false;
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, [videoRef]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing && v.paused) v.play().catch(() => onPlayingChange(false));
    if (!playing && !v.paused) v.pause();
  }, [playing, onPlayingChange, videoRef]);

  if (failed)
    return (
      <div>
        <p className="lcd-label">DEMO</p>
        <p className="lcd-title">LOAD ERROR</p>
        <p className="lcd-line">영상 파일을 불러오지 못했습니다</p>
      </div>
    );

  return (
    <div className="lcd-video">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={controls.play}
        onPlay={() => onPlayingChange(true)}
        onPause={() => onPlayingChange(false)}
        onTimeUpdate={(e) => onTime(e.currentTarget.currentTime, e.currentTarget.duration || 0)}
        onLoadedMetadata={(e) => onTime(e.currentTarget.currentTime, e.currentTarget.duration || 0)}
        onEnded={onEnded}
        onError={() => setFailed(true)}
      />
      {!playing && (
        <span className="lcd-video__paused" aria-hidden>
          ▶
        </span>
      )}
    </div>
  );
}

/** 프로젝트·데모 화면 하단의 재생 바 */
function NowBar({ screen, playing, elapsed, duration, videoRef }: Props) {
  if (screen.id !== 'project' && screen.id !== 'info' && screen.id !== 'demo') return null;
  const p = PROJECTS[screen.index];
  const isDemo = screen.id === 'demo';
  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const status = isDemo ? (p.demo ? (playing ? 'PLAY' : 'PAUSE') : 'NO VIDEO') : screen.id === 'info' ? 'INFO' : 'READY';

  /** 전체화면: MP3 화면 속 영상을 그대로 키우고, 전체화면에서는 재생 컨트롤을 보여준다 */
  const goFullscreen = () => {
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    v.controls = true;
    if (v.requestFullscreen) v.requestFullscreen().catch(() => (v.controls = false));
    else v.webkitEnterFullscreen?.(); // iOS Safari
  };
  return (
    <div className="lcd__bottom">
      <div className="lcd__track">
        <span>{pad(screen.index + 1)}</span>
        <span className="lcd__track-name">{p.name}</span>
        <span>{status}</span>
        {isDemo && p.demo && (
          <button type="button" className="lcd-fs" onClick={goFullscreen} aria-label="전체화면으로 보기" title="전체화면">
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M1 5V1h4M11 1h4v4M15 11v4h-4M5 15H1v-4" />
            </svg>
          </button>
        )}
      </div>
      <div className="lcd__progress">
        <span>{fmt(elapsed)}</span>
        <div className="lcd__bar">
          <i style={{ width: `${progress * 100}%` }} />
        </div>
        <span>{duration > 0 ? `-${fmt(duration - elapsed)}` : '--:--'}</span>
      </div>
    </div>
  );
}
