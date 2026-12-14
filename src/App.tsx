import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from './components/ProfilePanel';
import HeroIntro from './components/HeroIntro';
import Player, { type Boot, type Ghost, type PlayerControls } from './components/Player';
import ContentPanel from './components/ContentPanel';
import CareerTrack from './components/CareerTrack';
import ContactUsb, { type LinkState } from './components/ContactUsb';
import VideoModal from './components/VideoModal';
import Cable from './components/Cable';
import { MENU, PROJECTS } from './data/portfolio';
import { careerOf, fromHash, isCareer, isCredentialKind, menuIdOf, parentOf, projectIndexOf, screenOfMenu, toHash, type Screen } from './nav';

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
const wrap = (n: number, len: number) => (n + len) % len;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');

/**
 * 새로고침 시 전원 ON 시퀀스 (원래 아이팟 로딩 화면).
 * off(어두운 LCD) → on(백라이트 + 로고 + 로딩 바) → menu(메뉴 순차 등장)
 * → sweep('김혜리'에 빛 한 번) → done(조작 가능). 하나의 상태로 순서를 제어해 단계가 겹치지 않는다.
 */
type Phase = 'off' | 'on' | 'menu' | 'sweep' | 'done';
const OPENING: [number, Phase][] = [
  [580, 'on'],
  [1560, 'menu'],
  [1940, 'sweep'],
  [3290, 'done'],
];
const bootOf = (p: Phase): Boot => (p === 'off' ? 'off' : p === 'on' ? 'on' : p === 'menu' ? 'menu' : null);
/** [시작 시각(ms), 커서 위치, 눌린 것처럼 보일 버튼] — 오프닝이 끝난 뒤(done 기준) 선택바가 휠을 누른 것처럼 내려갔다 돌아오는 안내 */
const INTRO: [number, number, Ghost][] = [
  [400, 1, 'next'],
  [1100, 2, 'next'],
  [2000, 1, 'prev'],
  [2700, 0, 'prev'],
];

export default function App() {
  const [pageEl, setPageEl] = useState<HTMLDivElement | null>(null);
  const [screen, setScreen] = useState<Screen>(() => fromHash(window.location.hash));
  const [menuCursor, setMenuCursor] = useState(0);
  const [projectCursor, setProjectCursor] = useState(0);
  const [itemCursor, setItemCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ elapsed: 0, duration: 0 });
  const [link, setLink] = useState<LinkState>('idle');
  const [ghost, setGhost] = useState<Ghost>(null);
  // 첫 렌더부터 꺼진 LCD로 시작해야 깜빡임이 없다 (모션 줄이기 설정이면 오프닝 없이 바로 완료)
  const [phase, setPhase] = useState<Phase>(() => (reducedMotion() ? 'done' : 'off'));
  const boot = bootOf(phase);
  // 오프닝 중에는 MP3 조작을 막는다
  const locked = phase !== 'done';
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [fullVideo, setFullVideo] = useState<{ index: number; start: number } | null>(null);
  const prev = useRef<Screen>(screen);
  // 시연 영상은 MP3 액정 안에서 재생: 플레이어와 콘텐츠 패널이 같은 영상을 공유
  const videoRef = useRef<HTMLVideoElement>(null);

  // ── 메인 메뉴: 아이팟을 (왼쪽 브랜딩을 뺀) 메인 영역 정중앙에 단독 배치 ──
  // 메뉴에 들어가면 왼쪽 자리로 미끄러지고 오른쪽 상세 패널이 열린다.
  const heroRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState({ x: 0, y: 0, ix: 0, iy: 0 });
  const [animReady, setAnimReady] = useState(false);
  const isMenu = screen.id === 'menu';
  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const measure = () => {
      const stage = hero.querySelector<HTMLElement>('.stage');
      const unit = hero.querySelector<HTMLElement>('.stage__unit');
      const device = hero.querySelector<HTMLElement>('.device');
      const panel = hero.querySelector<HTMLElement>('.panel');
      const intro = hero.querySelector<HTMLElement>('.intro');
      if (!stage || !unit || !device || !panel || !intro) return;
      const s = stage.getBoundingClientRect();
      const pa = panel.getBoundingClientRect();
      // 패널이 아이팟 아래로 쌓이는 좁은 화면에서는 이동하지 않는다
      if (pa.top > s.top + s.height / 2) return setShift({ x: 0, y: 0, ix: 0, iy: 0 });
      const u = unit.getBoundingClientRect();
      const d = device.getBoundingClientRect();
      const h = hero.getBoundingClientRect();
      // 세로: [아이팟 + 아래 조작 가이드] 묶음을 화면 가운데로
      const unitTop = s.top + parseFloat(getComputedStyle(stage).paddingTop) + window.scrollY;
      const gEl = unit.querySelector<HTMLElement>('.stage__guide');
      const g = gEl?.getBoundingClientRect();
      const groupH = g && gEl && getComputedStyle(gEl).position === 'absolute' ? g.bottom - d.top : d.height;
      const deviceTop = unitTop + (d.top - u.top);
      const y = Math.max(56 - deviceTop, window.innerHeight / 2 - (deviceTop + groupH / 2));
      // 가로: 아이팟은 브라우저 정중앙 (스크롤바를 뺀 폭 기준)
      const vw = document.documentElement.clientWidth;
      const x = vw / 2 - (s.left + unit.offsetWidth / 2);
      // 히어로: 1200px 중앙 컨테이너의 왼쪽 시작선 (= 상세 화면에서 아이팟이 서는 자리).
      // 아이팟과 120px 이상 떨어지도록, 모자라면 더 왼쪽으로 (화면 끝 40px은 남긴다)
      const introW = intro.offsetWidth;
      const containerLeft = h.left + parseFloat(getComputedStyle(hero).paddingLeft);
      const deviceLeft = vw / 2 - d.width / 2;
      const groupLeft = Math.max(40, Math.min(containerLeft, deviceLeft - 120 - introW));
      // 히어로는 아이팟과 세로 가운데를 맞춘다
      const deviceCenterY = deviceTop + y + d.height / 2;
      setShift({
        x: Math.round(x),
        y: Math.round(y),
        ix: Math.round(groupLeft - h.left),
        iy: Math.round(deviceCenterY - (h.top + window.scrollY) - intro.offsetHeight / 2),
      });
    };
    measure();
    // 글꼴 로딩 · 열 너비 변화에도 다시 계산 (첫 화면 위치가 어긋나지 않게)
    const ro = new ResizeObserver(measure);
    ro.observe(hero);
    hero.querySelectorAll('.intro, .stage, .panel').forEach((el) => ro.observe(el));
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    // 첫 배치는 애니메이션 없이, 그 뒤부터 부드럽게
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setAnimReady(true)));
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ── 오프닝 + 첫 방문 안내 애니메이션 (새로고침마다 한 번) ──
  const introTimers = useRef<number[]>([]);
  // 오프닝을 끝내고(남은 단계 건너뜀) 안내 연출도 멈춘다. 화면 이동 등 명시적인 이동에서 호출
  const stopIntro = useCallback(() => {
    introTimers.current.forEach((t) => window.clearTimeout(t));
    introTimers.current = [];
    setGhost(null);
    setPhase('done');
  }, []);

  const later = useCallback((at: number, fn: () => void) => {
    introTimers.current.push(window.setTimeout(fn, at));
  }, []);

  useEffect(() => {
    if (reducedMotion()) return;
    setPhase('off');
    for (const [at, p] of OPENING) later(at, () => setPhase(p));
    // 선택바 안내는 메인 메뉴로 들어왔을 때만, 오프닝이 완전히 끝난 뒤에
    const doneAt = OPENING[OPENING.length - 1][0];
    const onMenu = fromHash(window.location.hash).id === 'menu';
    for (const [at, cursor, g] of onMenu ? INTRO : []) {
      later(doneAt + at, () => {
        setMenuCursor(cursor);
        setGhost(g);
        later(200, () => setGhost(null));
      });
    }
    // 오프닝이 끝난 뒤 방문자가 무엇이든 조작하면 안내 연출을 즉시 중단 (오프닝 중 입력은 무시)
    const stop = () => {
      if (phaseRef.current === 'done') stopIntro();
    };
    window.addEventListener('pointerdown', stop, { capture: true });
    window.addEventListener('keydown', stop, { capture: true });
    window.addEventListener('wheel', stop, { capture: true, passive: true });
    return () => {
      // 예약만 정리 (개발 모드 StrictMode 재마운트 때 다시 off 부터 예약된다)
      introTimers.current.forEach((t) => window.clearTimeout(t));
      introTimers.current = [];
      window.removeEventListener('pointerdown', stop, { capture: true });
      window.removeEventListener('keydown', stop, { capture: true });
      window.removeEventListener('wheel', stop, { capture: true });
    };
  }, [stopIntro, later]);

  // 화면 이동은 URL 해시로: 브라우저 뒤로 가기 = MENU 버튼
  const navigate = useCallback(
    (s: Screen) => {
      stopIntro();
      const h = toHash(s);
      if (window.location.hash === h) setScreen({ ...s });
      else window.location.hash = h;
    },
    [stopIntro],
  );

  useEffect(() => {
    const onHash = () => setScreen(fromHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // 화면이 바뀔 때 커서 위치 · 재생 상태 · 스크롤 위치 정리
  useEffect(() => {
    const from = prev.current;
    prev.current = screen;
    if (screen.id === 'menu') {
      const m = menuIdOf(from);
      if (m) setMenuCursor(MENU.findIndex((x) => x.id === m));
    }
    const fromIdx = projectIndexOf(from);
    if (screen.id === 'projects' && fromIdx !== null) setProjectCursor(fromIdx);
    const idx = projectIndexOf(screen);
    if (idx !== null) setProjectCursor(idx);
    // 상세에서 목록으로 돌아오면 보던 항목에 커서를 둔다
    if (isCareer(screen)) setItemCursor(from.id === 'credential' && from.kind === screen.id ? from.index : 0);
    if (screen.id === 'credential') setItemCursor(screen.index);
    setPlaying(screen.id === 'demo' && !!PROJECTS[screen.index].demo);
    setTime({ elapsed: 0, duration: 0 });

    if (screen.id === 'contact') {
      document.getElementById('contact')?.scrollIntoView({ behavior: smooth(), block: 'start' });
    } else if (screen.id !== from.id && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: smooth() });
    }
  }, [screen]);

  /** PLAY를 눌렀을 때 열 시연 영상: 프로젝트 화면이면 그 프로젝트, 목록이면 커서 위치 */
  const playTarget: number | null =
    screen.id === 'demo' ? null : screen.id === 'projects' ? projectCursor : projectIndexOf(screen);
  // 실제로 재생할 영상이 있을 때만 반짝인다
  const playGlow = playTarget !== null && !!PROJECTS[playTarget].demo;

  /** STOP: 재생을 멈추고 처음으로 되감은 뒤 프로젝트 상세로 돌아간다 */
  const stop = useCallback(() => {
    if (screen.id !== 'demo') return;
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
    navigate({ id: 'project', index: screen.index });
  }, [screen, navigate]);

  const controls: PlayerControls = useMemo(() => {
    const scroll = (dir: 1 | -1) => {
      stopIntro();
      switch (screen.id) {
        case 'menu':
          return setMenuCursor((c) => clamp(c + dir, MENU.length - 1));
        case 'projects':
          return setProjectCursor((c) => clamp(c + dir, PROJECTS.length - 1));
        case 'project':
        case 'info':
        case 'demo':
          return navigate({ id: screen.id, index: wrap(screen.index + dir, PROJECTS.length) });
        case 'credential':
          return navigate({ ...screen, index: wrap(screen.index + dir, careerOf(screen.kind).items.length) });
        default:
          if (isCareer(screen)) setItemCursor((c) => clamp(c + dir, Math.max(0, careerOf(screen.id).items.length - 1)));
      }
    };
    const c: PlayerControls = {
      scroll,
      prev: () => scroll(-1),
      next: () => scroll(1),
      menu: () => navigate(parentOf(screen)),
      select: () => {
          if (screen.id === 'menu') navigate(screenOfMenu(MENU[menuCursor].id));
        else if (screen.id === 'projects') navigate({ id: 'project', index: projectCursor });
        // 프로젝트 상세에서 가운데 버튼 = INFO (한 번 더 누르면 개요로)
        else if (screen.id === 'project') navigate({ id: 'info', index: screen.index });
        else if (screen.id === 'info') navigate({ id: 'project', index: screen.index });
        // 수상 · 자격증 목록에서 가운데 버튼 = 상세, 상세에서 = 이미지 확대
        else if (isCareer(screen) && isCredentialKind(screen.id) && careerOf(screen.id).items.length)
          navigate({ id: 'credential', kind: screen.id, index: itemCursor });
        else if (screen.id === 'credential') window.dispatchEvent(new Event('credential:zoom'));
        // 시연 영상에서 가운데 버튼 = STOP
        else if (screen.id === 'demo') stop();
        else if (screen.id === 'contact') document.getElementById('contact')?.scrollIntoView({ behavior: smooth() });
      },
      play: () => {
        stopIntro();
        if (screen.id === 'demo') {
          if (PROJECTS[screen.index].demo) setPlaying((p) => !p);
          return;
        }
        const i = playTarget;
        if (i !== null) navigate({ id: 'demo', index: i });
      },
    };
    // 오프닝 중에는 휠 · 버튼이 아무 동작도 하지 않는다
    if (!locked) return c;
    const noop = () => {};
    return { scroll: noop, prev: noop, next: noop, menu: noop, select: noop, play: noop };
  }, [screen, menuCursor, projectCursor, itemCursor, navigate, stopIntro, stop, playTarget, locked]);

  /** LCD의 줄을 직접 눌렀을 때 */
  const pick = useCallback(
    (row: number) => {
      if (locked) return;
      if (screen.id === 'menu') {
        setMenuCursor(row);
        navigate(screenOfMenu(MENU[row].id));
      } else if (screen.id === 'projects') {
        setProjectCursor(row);
        navigate({ id: 'project', index: row });
      } else if (isCareer(screen) && isCredentialKind(screen.id)) {
        setItemCursor(row);
        navigate({ id: 'credential', kind: screen.id, index: row });
      } else if (isCareer(screen)) setItemCursor(row);
    },
    [screen, navigate, locked],
  );

  const onTime = useCallback((elapsed: number, duration: number) => setTime({ elapsed, duration }), []);

  // 메인 메뉴: 아무것도 포커스되지 않은 상태에서도 ↑ ↓ / Enter 로 바로 조작 (왼쪽 안내 문구와 일치)
  // 첫 화면이 보일 때만 가로채고, 아래로 스크롤한 뒤에는 방향키가 원래대로 페이지를 스크롤한다.
  const ctlRef = useRef(controls);
  ctlRef.current = controls;
  useEffect(() => {
    if (!isMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const a = document.activeElement;
      if (a && a !== document.body) return; // 버튼 · 링크 · 아이팟에 포커스가 있으면 그쪽 동작을 따른다
      if (window.scrollY > window.innerHeight * 0.4) return;
      const fn = { ArrowUp: ctlRef.current.prev, ArrowDown: ctlRef.current.next, Enter: ctlRef.current.select }[e.key];
      if (!fn) return;
      e.preventDefault();
      fn();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenu]);

  /** VIEW FULL VIDEO: MP3 화면 영상을 멈추고 같은 지점부터 큰 화면으로 */
  const openFull = useCallback(
    (index: number) => {
      if (!PROJECTS[index].demo) return;
      const v = videoRef.current;
      const start = screen.id === 'demo' && screen.index === index && v ? v.currentTime : 0;
      setPlaying(false);
      setFullVideo({ index, start });
    },
    [screen],
  );
  const closeFull = useCallback(
    (at: number) => {
      const v = videoRef.current;
      // 같은 영상을 보던 중이었다면 MP3 화면도 닫은 지점으로 맞춘다
      if (v && fullVideo && screen.id === 'demo' && screen.index === fullVideo.index) v.currentTime = at;
      setFullVideo(null);
    },
    [fullVideo, screen],
  );

  return (
    <div className="page" ref={setPageEl}>
      <Cable root={pageEl} watch={toHash(screen)} />
      <TopBar screen={screen} navigate={navigate} />

      <div
        ref={heroRef}
        className={`hero${isMenu ? ' is-menu' : ' is-open'}${animReady ? ' is-anim' : ''}`}
        style={
          {
            '--shift-x': `${shift.x}px`,
            '--shift-y': `${shift.y}px`,
            '--intro-x': `${shift.ix}px`,
            '--intro-y': `${shift.iy}px`,
          } as React.CSSProperties
        }
      >
        <HeroIntro visible={isMenu} sweep={phase === 'sweep'} ready={!locked} />
        <main className="stage">
          <div className="stage__unit">
          <Player
            screen={screen}
            menuCursor={menuCursor}
            projectCursor={projectCursor}
            itemCursor={itemCursor}
            playing={playing}
            elapsed={time.elapsed}
            duration={time.duration}
            link={link}
            ghost={ghost}
            boot={boot}
            playGlow={playGlow}
            controls={controls}
            onPick={pick}
            videoRef={videoRef}
            onPlayingChange={setPlaying}
            onTime={onTime}
            onEnded={() => setPlaying(false)}
          />
          </div>
        </main>
        <ContentPanel
          screen={screen}
          menuCursor={menuCursor}
          projectCursor={projectCursor}
          itemCursor={itemCursor}
          playing={playing}
          link={link}
          navigate={navigate}
          onPlayingChange={setPlaying}
          onStop={stop}
          onFullVideo={openFull}
          videoRef={videoRef}
          elapsed={time.elapsed}
          duration={time.duration}
        />
      </div>

      <CareerTrack navigate={navigate} />
      <ContactUsb link={link} onLink={setLink} />

      <footer className="site-foot">
        <span>© 2026 KIM HYERI</span>
        <span>HYERI PLAYER · HP-01</span>
      </footer>

      {fullVideo && <VideoModal index={fullVideo.index} start={fullVideo.start} onClose={closeFull} />}
    </div>
  );
}
