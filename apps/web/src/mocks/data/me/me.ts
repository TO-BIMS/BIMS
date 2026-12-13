import type { Me } from '@/lib/schema/me';

// 가짜 현재 회원 (GET /api/me 응답). 화면 상태를 바꿔 보려면 아래 mockSession.me를 바꾼다.
export const MOCK_ME_ID = '64b000000000000000000001';

const ACTIVE_ME: Me = {
  id: MOCK_ME_ID,
  email: 'member@example.com',
  nickname: '테스트유저',
  image: null,
  badges: ['FE 16기'],
  status: 'ACTIVE',
  ban: null,
  isDemo: true,
};

// 10번 "기수 뱃지": 밴 중이면 badges는 []
const BANNED_UNTIL_DATE_ME: Me = {
  ...ACTIVE_ME,
  badges: [],
  status: 'BANNED',
  ban: { expiresAt: '2027-01-31T00:00:00.000Z' },
};

const BANNED_FOREVER_ME: Me = {
  ...ACTIVE_ME,
  badges: [],
  status: 'BANNED',
  ban: { expiresAt: null },
};

export const mockMes = { ACTIVE_ME, BANNED_UNTIL_DATE_ME, BANNED_FOREVER_ME, GUEST: null };

// 확인할 상태로 바꿔 끼운다: ACTIVE_ME | BANNED_UNTIL_DATE_ME | BANNED_FOREVER_ME | GUEST(비로그인 → 401)
export const mockSession: { me: Me | null } = { me: mockMes.ACTIVE_ME };
