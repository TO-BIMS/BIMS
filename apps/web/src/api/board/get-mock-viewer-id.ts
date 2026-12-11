import { currentUser } from '@/mocks/current-user';

/**
 * 지금 보고 있는 회원 id. 비로그인이면 null.
 * SPEC: 10 실서버는 세션으로 isMine·작성자를 정한다. MockAPI 단계에서는 mocks/current-user.ts 값으로 대신한다.
 */
export const getMockViewerId = () => currentUser?.id ?? null;
