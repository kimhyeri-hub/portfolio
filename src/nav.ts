import { CAREER, MENU, PROJECTS, type CareerItem, type MenuId } from './data/portfolio';

/**
 * 플레이어 화면(= LCD 화면 + 오른쪽 콘텐츠) 구조
 *
 *   menu ─┬─ profile
 *         ├─ projects ── project(i) ─┬─ info(i)
 *         │                          └─ demo(i)
 *         ├─ education / activities
 *         ├─ awards ── credential(awards, i)                 상장 상세 (이미지 확대)
 *         ├─ certifications ── credential(certifications, i) 자격증 상세
 *         └─ contact
 *
 * 역할 분리: 플레이어 = PORTFOLIO ARCHIVE(상세 탐색), 케이블 = CAREER JOURNEY(교육 · 경험 · 활동 요약).
 * 수상 · 자격증 상세는 플레이어에서만 보여준다.
 *
 * URL 해시(#/projects/mypass 등)와 동기화되어 브라우저 뒤로 가기가 MENU 버튼처럼 동작한다.
 */
export type CareerId = 'education' | 'activities' | 'awards' | 'certifications';
/** 상세 화면이 있는 목록: 수상 · 자격증 */
export type CredentialKind = 'awards' | 'certifications';

export type Screen =
  | { id: 'menu' }
  | { id: 'profile' }
  | { id: 'projects' }
  | { id: 'project'; index: number }
  | { id: 'info'; index: number }
  | { id: 'demo'; index: number }
  | { id: CareerId }
  | { id: 'credential'; kind: CredentialKind; index: number }
  | { id: 'contact' };

export const CAREER_IDS: CareerId[] = ['education', 'activities', 'awards', 'certifications'];

export const isCareer = (s: Screen): s is { id: CareerId } => (CAREER_IDS as string[]).includes(s.id);

export const careerOf = (id: CareerId) => CAREER.find((c) => c.id === id)!;

export const isCredentialKind = (id: string): id is CredentialKind => id === 'awards' || id === 'certifications';

/** 상세 화면이 있는 종류: 수상만 (상장 이미지). 자격증은 목록만 보여준다 */
export const hasDetail = (id: string): id is CredentialKind => id === 'awards';

/** 수상 · 자격증 상세에 보여줄 값. 데이터 구조는 그대로 두고 읽는 방식만 맞춘다. */
export type Credential = {
  name: string;
  date?: string;
  dateLabel: string;
  org?: string;
  orgLabel: string;
  image?: string;
  item: CareerItem;
};

export function credentialOf(kind: CredentialKind, index: number): Credential {
  const item = careerOf(kind).items[index];
  const fact = (label: string) => item.facts?.find((f) => f.label === label)?.value;
  if (kind === 'awards')
    return { name: item.title, date: fact('수상일') ?? item.period, dateLabel: '수상일', org: fact('수여기관') ?? item.org, orgLabel: '수여 기관', image: item.proof?.src, item };
  return { name: item.title, date: item.period, dateLabel: '취득일', org: item.org, orgLabel: '발급 기관', image: item.proof?.src, item };
}

/** 화면이 속한 메인 메뉴 항목 */
export function menuIdOf(s: Screen): MenuId | null {
  if (s.id === 'menu') return null;
  if (s.id === 'project' || s.id === 'info' || s.id === 'demo') return 'projects';
  if (s.id === 'credential') return s.kind;
  return s.id;
}

/** MENU 버튼(뒤로)으로 갈 화면 */
export function parentOf(s: Screen): Screen {
  if (s.id === 'demo' || s.id === 'info') return { id: 'project', index: s.index };
  if (s.id === 'project') return { id: 'projects' };
  if (s.id === 'credential') return { id: s.kind };
  return { id: 'menu' };
}

export function screenOfMenu(id: MenuId): Screen {
  return { id } as Screen;
}

export function toHash(s: Screen): string {
  if (s.id === 'menu') return '#/';
  if (s.id === 'project') return `#/projects/${PROJECTS[s.index].id}`;
  if (s.id === 'demo') return `#/projects/${PROJECTS[s.index].id}/demo`;
  if (s.id === 'info') return `#/projects/${PROJECTS[s.index].id}/info`;
  if (s.id === 'credential') return `#/${s.kind}/${s.index + 1}`;
  return `#/${s.id}`;
}

export function fromHash(hash: string): Screen {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!parts.length) return { id: 'menu' };
  const [head, pid, sub] = parts;
  if (head === 'projects') {
    if (!pid) return { id: 'projects' };
    const index = PROJECTS.findIndex((p) => p.id === pid);
    if (index < 0) return { id: 'projects' };
    if (sub === 'demo') return { id: 'demo', index };
    if (sub === 'info') return { id: 'info', index };
    return { id: 'project', index };
  }
  if (hasDetail(head) && pid) {
    const index = Number(pid) - 1;
    if (Number.isInteger(index) && index >= 0 && index < careerOf(head).items.length) return { id: 'credential', kind: head, index };
    return { id: head };
  }
  if (MENU.some((m) => m.id === head)) return screenOfMenu(head as MenuId);
  return { id: 'menu' };
}

export function titleOf(s: Screen): string {
  if (s.id === 'menu') return 'MAIN MENU';
  if (s.id === 'project') return PROJECTS[s.index].name;
  if (s.id === 'demo') return 'NOW PLAYING';
  if (s.id === 'info') return 'INFO';
  if (s.id === 'credential') return `${s.kind === 'awards' ? 'AWARD' : 'CERT'} ${String(s.index + 1).padStart(2, '0')}`;
  return MENU.find((m) => m.id === s.id)!.label;
}

/** 프로젝트 화면(상세 · INFO · 데모)이면 프로젝트 번호 */
export const projectIndexOf = (s: Screen): number | null =>
  s.id === 'project' || s.id === 'info' || s.id === 'demo' ? s.index : null;
