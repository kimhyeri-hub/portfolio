import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 주소: https://kimhyeri-hub.github.io/portfolio/
// 배포 빌드와 미리보기(npm run preview)는 /portfolio/ 아래에서 열리고,
// 로컬 개발 서버(npm run dev)는 그대로 http://localhost:5173/ 에서 연다.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : '/portfolio/',
  plugins: [react()],
}));
