import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * 플레이어 하단 플러그([data-cable-start])에서 시작해
 * 커리어 트랙 노드([data-cable-node])를 차례로 지나
 * CONTACT 콘센트의 플러그([data-cable-end])까지 이어지는 이어폰 케이블.
 * 스크롤한 만큼 케이블이 그려지고, 케이블이 닿은 노드에 불이 들어온다.
 */

type Pt = { x: number; y: number };
type Geom = { w: number; h: number; d: string; ys: number[]; cum: number[]; total: number; nodeAt: number };

const NS = 'http://www.w3.org/2000/svg';

function measure(root: HTMLElement): Geom | null {
  const start = root.querySelector<HTMLElement>('[data-cable-start]');
  const end = root.querySelector<HTMLElement>('[data-cable-end]');
  const nodes = [...root.querySelectorAll<HTMLElement>('[data-cable-node]')];
  if (!start || !end) return null;

  const box = root.getBoundingClientRect();
  const at = (el: HTMLElement, edge: 'center' | 'bottom' = 'center'): Pt => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left + r.width / 2, y: (edge === 'bottom' ? r.bottom : r.top + r.height / 2) - box.top };
  };

  const pts = [at(start, 'bottom'), ...nodes.map((n) => at(n)), at(end)];
  const nodeAt = 1;
  const fromBelow = end.dataset.cableFrom === 'below';
  const clear = box.width < 760 ? 120 : 170; // 끝 기기와 겹치지 않도록 옆으로 비켜 가는 거리
  const sway = box.width < 760 ? 8 : 26;
  const f = (n: number) => n.toFixed(1);
  const probe = document.createElementNS(NS, 'path');
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dy = b.y - a.y;
    const last = i === pts.length - 1;
    const s = (i % 2 ? 1 : -1) * sway;
    // 첫 구간(플러그 → 첫 이력 노드)은 흔들림 없이 일자로 떨어지고, 마지막 구간은 콘센트 플러그로 곧게 들어간다
    const c1 = i === 1 ? { x: a.x, y: a.y + dy * 0.5 } : { x: a.x + s, y: a.y + dy * 0.5 };
    let c2 = i === 1 ? { x: b.x, y: b.y - dy * 0.5 } : last ? { x: b.x, y: b.y - Math.min(200, dy * 0.55) } : { x: b.x + s, y: b.y - dy * 0.5 };
    let c1b = c1;
    if (last && fromBelow) {
      // USB-C처럼 아래에서 위로 꽂히는 끝: 기기 옆으로 내려갔다가 아래에서 올라온다
      c1b = { x: b.x + clear, y: a.y + dy * 0.6 };
      c2 = { x: b.x + clear * 0.1, y: b.y + 190 };
    }
    const seg = `C${f(c1b.x)} ${f(c1b.y)} ${f(c2.x)} ${f(c2.y)} ${f(b.x)} ${f(b.y)}`;
    probe.setAttribute('d', `M${f(a.x)} ${f(a.y)} ${seg}`);
    cum.push(cum[i - 1] + probe.getTotalLength());
    d += ` ${seg}`;
  }
  return { w: box.width, h: box.height, d, ys: pts.map((p) => p.y), cum, total: cum[cum.length - 1], nodeAt };
}

export default function Cable({ root, watch }: { root: HTMLElement | null; watch: string }) {
  const [geom, setGeom] = useState<Geom | null>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);

  // 레이아웃이 바뀔 때마다 다시 측정
  useLayoutEffect(() => {
    if (!root) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setGeom(measure(root)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(root);
    window.addEventListener('resize', update);
    document.fonts?.ready.then(update);
    // 메뉴 진입/복귀로 아이팟이 좌우로 미끄러진 뒤 케이블 시작점을 다시 잡는다
    // 이동하는 동안에는 케이블을 잠시 감췄다가, 새 위치에서 다시 그린다
    const isSlide = (e: TransitionEvent) =>
      (e.target as Element).classList?.contains('stage__unit') && e.propertyName === 'transform';
    const onSlideStart = (e: TransitionEvent) => {
      if (isSlide(e)) root.querySelector('.cable')?.classList.add('is-moving');
    };
    const onSlide = (e: TransitionEvent) => {
      if (!isSlide(e)) return;
      update();
      requestAnimationFrame(() => requestAnimationFrame(() => root.querySelector('.cable')?.classList.remove('is-moving')));
    };
    root.addEventListener('transitionrun', onSlideStart);
    root.addEventListener('transitionend', onSlide);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', update);
      root.removeEventListener('transitionrun', onSlideStart);
      root.removeEventListener('transitionend', onSlide);
    };
  }, [root, watch]);

  // 스크롤에 따라 케이블 그리기 + 노드 연결 표시
  useEffect(() => {
    if (!root || !geom) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = [...root.querySelectorAll<HTMLElement>('[data-cable-node]')];
    let raf = 0;
    const draw = () => {
      const { ys, cum, total } = geom;
      // 처음부터 플러그 아래로 케이블이 늘어져 보이도록 최소 길이 보장
      const tip = reduce ? Infinity : Math.max(ys[0] + 200, window.innerHeight * 0.7 - root.getBoundingClientRect().top);
      let len = total;
      if (tip < ys[ys.length - 1]) {
        len = 0;
        for (let i = 1; i < ys.length; i++) {
          if (tip < ys[i]) {
            const t = Math.max(0, Math.min(1, (tip - ys[i - 1]) / Math.max(1, ys[i] - ys[i - 1])));
            len = cum[i - 1] + t * (cum[i] - cum[i - 1]);
            break;
          }
        }
      }
      for (const p of paths.current) {
        if (!p) continue;
        p.style.strokeDasharray = `${total} ${total}`;
        p.style.strokeDashoffset = String(total - len);
      }
      nodes.forEach((n, i) => {
        const lit = tip >= ys[i + geom.nodeAt];
        n.classList.toggle('is-connected', lit);
        // 케이블이 닿는 순간 그 노드의 카드가 등장한다 (한 번 등장하면 유지)
        if (lit) n.closest('[data-reveal]')?.classList.add('is-in');
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [geom, root]);

  if (!geom) return null;
  return (
    <svg className="cable" width={geom.w} height={geom.h} viewBox={`0 0 ${geom.w} ${geom.h}`} aria-hidden>
      <path className="cable__guide" d={geom.d} />
      {['cable__shadow', 'cable__body', 'cable__shine'].map((c, i) => (
        <path
          key={c}
          ref={(el) => {
            paths.current[i] = el;
          }}
          className={c}
          d={geom.d}
        />
      ))}
    </svg>
  );
}
