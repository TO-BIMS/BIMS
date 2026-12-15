// 시드 데모 계정의 아이디·비밀번호. 팀 전원이 같은 값을 쓰도록 코드 상수로 둔다.
// 누가 `pnpm seed`를 돌려도 비밀번호가 바뀌지 않는다.
// 데모용 공개 값이다(관리자 3개·공개 회원 계정 모두 접속 정보 공개, 17번 명세).
// prod에도 비공개 super_admin은 두지 않는다. 공개돼도 되도록 isDemo 계정은 변경·삭제를 서버에서 막는다(02번).
// 관리자 규칙: 10자 이상·대문자·숫자·특수문자 / 회원 규칙: 8자 이상·영문+숫자

export const SEED_ADMIN_ACCOUNTS = [
  {
    role: 'super_admin',
    email: 'super_admin@example.com',
    name: '데모 슈퍼관리자',
    password: 'Super@12345678',
  },
  {
    role: 'admin',
    email: 'demo-admin@example.com',
    name: '데모 관리자',
    password: 'Demo1234!@',
  },
  {
    role: 'manager',
    email: 'demo-manager@example.com',
    name: '데모 매니저',
    password: 'Demo1234!@',
  },
] as const;

export const SEED_MEMBER_PASSWORD = 'demo1234';

export const SEED_MEMBER_ACCOUNTS = {
  /** 진행 중 기수(FE 16기)에 연동된 데모 수강생. 공개 계정(isDemo) */
  demoStudent: { email: 'demo-student@example.com', name: '데모수강생' },
  /** 수강생이 아닌 일반 회원. 공개 계정(isDemo) */
  general: { email: 'member@example.com', name: '일반회원' },
  /** 밴 회원 (status: BANNED). 비밀번호는 시드마다 무작위라 로그인할 수 없다(17번) */
  banned: { email: 'banned@example.com', name: '밴된회원' },
  /** 게시판 작성자: author01@example.com ~ author13@example.com (닉네임은 texts.ts) */
} as const;

/** 관리자 데모 계정 비밀번호 (이메일 기준) */
export const seedAdminPassword = (email: string): string => {
  const account = SEED_ADMIN_ACCOUNTS.find((a) => a.email === email);
  if (!account) {
    throw new Error(`시드 관리자 계정이 아닙니다: ${email}`);
  }
  return account.password;
};
