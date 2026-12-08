import type { RequestHandler } from 'msw';

// 가짜 API 응답. 기능 작업 때 http.get('/api/...', ...) 형태로 추가한다.
export const handlers: RequestHandler[] = [];
