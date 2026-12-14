import type { Screen } from '../nav';

/** 상단 바: 타이틀만 (메뉴 이동은 플레이어에서) */
export function TopBar({ navigate }: { screen?: Screen; navigate: (s: Screen) => void }) {
  return (
    <header className="topbar">
      <button className="topbar__logo" onClick={() => navigate({ id: 'menu' })}>
        HYERI PLAYER
      </button>
    </header>
  );
}
