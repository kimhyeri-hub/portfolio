import { useEffect, useRef } from 'react';
import { PROJECTS } from '../data/portfolio';

type Props = {
  index: number;
  /** 이어서 볼 지점(초) */
  start: number;
  onClose: (at: number) => void;
};

/**
 * VIEW FULL VIDEO: 선택한 프로젝트의 시연 영상을 큰 화면으로 보여주는 모달.
 * <dialog>를 써서 ESC 닫기와 포커스 가두기를 브라우저가 처리하고, 열려 있는 동안 배경 스크롤을 막는다.
 */
export default function VideoModal({ index, start, onClose }: Props) {
  const p = PROJECTS[index];
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevOverflow;
    };
  }, []);

  const close = () => onClose(videoRef.current?.currentTime ?? 0);

  if (!p.demo) return null;

  return (
    <dialog
      ref={dialogRef}
      className="vmodal"
      aria-labelledby="vmodal-title"
      onCancel={(e) => {
        e.preventDefault(); // ESC: 기본 닫기 대신 상태를 정리하며 닫는다
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close(); // 바깥(배경) 클릭
      }}
    >
      <div className="vmodal__box">
        <header className="vmodal__head">
          <div>
            <p className="eyebrow">DEMO · FULL VIDEO</p>
            <h2 id="vmodal-title">
              {p.name} <span>{p.nameKo}</span>
            </h2>
          </div>
          <button className="vmodal__close" onClick={close} aria-label="닫기 (ESC)">
            <span aria-hidden>×</span> 닫기
          </button>
        </header>
        <video
          ref={videoRef}
          className="vmodal__video"
          src={p.demo.src}
          poster={p.demo.poster}
          controls
          playsInline
          autoPlay
          onLoadedMetadata={(e) => {
            if (start > 0) e.currentTarget.currentTime = start;
          }}
        />
      </div>
    </dialog>
  );
}
