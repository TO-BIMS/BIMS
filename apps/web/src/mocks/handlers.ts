import { cmsHandlers } from './handlers/cms';
import { uploadHandlers } from './handlers/uploads';

// 관심사별 MSW 핸들러 (AGENTS.md "MSW 목업 구조"). 명세 API 표의 경로·메서드 그대로 가로챈다.
// 게시판·/api/me는 dev에 실제 API가 있어 넣지 않는다(서버 prefetch와 같은 데이터를 보게). 핸들러 파일은 테스트가 쓴다
export const handlers = [...cmsHandlers, ...uploadHandlers];
