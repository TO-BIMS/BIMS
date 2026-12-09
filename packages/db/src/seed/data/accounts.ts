// 시드 데모 계정의 아이디·비밀번호. 팀 전원이 같은 값을 쓰도록 코드 상수로 둔다.
// 누가 `pnpm seed`를 돌려도 비밀번호가 바뀌지 않는다.
// 데모용 공개 값이다. 실제 운영 super_admin(isDemo 아님)에는 절대 쓰지 않는다.
// 관리자 규칙: 10자 이상·대문자·숫자·특수문자 / 회원 규칙: 8자 이상·영문+숫자

export const SEED_ADMIN_PASSWORD = 'Demo1234!@';
export const SEED_MEMBER_PASSWORD = 'demo1234';

export const SEED_ADMIN_ACCOUNTS = [
  { role: 'super_admin', email: 'demo-sa@example.com', name: '데모 슈퍼관리자' },
  { role: 'admin', email: 'demo-admin@example.com', name: '데모 관리자' },
  { role: 'manager', email: 'demo-manager@example.com', name: '데모 매니저' },
] as const;

export const SEED_MEMBER_ACCOUNTS = {
  /** 진행 중 기수(FE 16기)에 연동된 데모 수강생 */
  demoStudent: { email: 'demo-student@example.com', name: '데모수강생' },
  /** 수강생이 아닌 일반 회원 */
  general: { email: 'member@example.com', name: '일반회원' },
  /** 밴 회원 (status: BANNED) */
  banned: { email: 'banned@example.com', name: '밴된회원' },
  /** 게시판 작성자: author01@example.com ~ author13@example.com (닉네임은 texts.ts) */
} as const;
