/**
 * 가짜 현재 사용자 (회원 세션 연동 전까지 사용, docs/specs/02 작업 때 교체)
 * 컴포넌트에서 직접 import하지 말고 useCurrentUser()로만 읽는다.
 * 아래 currentUser 값을 바꿔 가며 화면 상태를 확인한다.
 */
export type CurrentUser = {
  id: string;
  nickname: string;
  badges: string[];
  status: 'ACTIVE' | 'BANNED';
  /** 밴 만료 시각(ISO). null이면 "해제 시까지" */
  banExpiresAt: string | null;
} | null;

const ACTIVE_USER: CurrentUser = {
  id: 'user-1',
  nickname: '테스트유저',
  badges: ['FE 16기'],
  status: 'ACTIVE',
  banExpiresAt: null,
};

// 10번 "기수 뱃지": 밴 중이면 서버 Me.badges가 []라 가짜 사용자도 []로 맞춘다
const BANNED_UNTIL_DATE_USER: CurrentUser = {
  ...ACTIVE_USER,
  badges: [],
  status: 'BANNED',
  banExpiresAt: '2027-01-31T00:00:00.000Z',
};

const BANNED_FOREVER_USER: CurrentUser = {
  ...ACTIVE_USER,
  badges: [],
  status: 'BANNED',
  banExpiresAt: null,
};

const GUEST: CurrentUser = null;

export const mockUsers = { ACTIVE_USER, BANNED_UNTIL_DATE_USER, BANNED_FOREVER_USER, GUEST };

// 확인할 상태로 바꿔 끼운다: ACTIVE_USER | BANNED_UNTIL_DATE_USER | BANNED_FOREVER_USER | GUEST
export const currentUser: CurrentUser = mockUsers.ACTIVE_USER;
