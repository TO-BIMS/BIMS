import { boardHandlers } from './handlers/board';
import { cmsHandlers } from './handlers/cms';
import { meHandlers } from './handlers/me';
import { uploadHandlers } from './handlers/uploads';

// 관심사별 MSW 핸들러 (AGENTS.md "MSW 목업 구조"). 명세 API 표의 경로·메서드 그대로 가로챈다.
export const handlers = [...boardHandlers, ...cmsHandlers, ...meHandlers, ...uploadHandlers];
