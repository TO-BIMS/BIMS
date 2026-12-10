import { escapeHtml } from './escape-html';

/** 줄바꿈이 있는 평문을 문단 HTML로 바꾼다 (에디터 이전에 저장된 평문 글 표시용) */
export const plainTextToHtml = (text: string) =>
  text
    .split('\n')
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
