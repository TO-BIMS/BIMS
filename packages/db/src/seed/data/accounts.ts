import { z } from 'zod';

// 시드 데모 계정. 아이디와 회원 비밀번호는 팀 전원이 같은 값을 쓰도록 코드 상수로 둔다(17번 명세).
// SPEC: 17 PM 결정(2026-12-27) 저장소가 공개라서 관리자 비밀번호는 환경 변수에서만 읽는다(기본값 없음)
// prod에도 비공개 super_admin은 두지 않는다. isDemo 계정은 변경·삭제를 서버에서 막는다(02번).
// 회원 비밀번호 규칙: 8자 이상·영문+숫자

export const SEED_ADMIN_ACCOUNTS = [
  {
    role: 'super_admin',
    email: 'super_admin@example.com',
    name: '데모 슈퍼관리자',
    passwordEnv: 'SEED_SUPER_ADMIN_PASSWORD',
  },
  {
    role: 'admin',
    email: 'demo-admin@example.com',
    name: '데모 관리자',
    passwordEnv: 'SEED_ADMIN_PASSWORD',
  },
  {
    role: 'manager',
    email: 'demo-manager@example.com',
    name: '데모 매니저',
    passwordEnv: 'SEED_ADMIN_PASSWORD',
  },
] as const;

export const SEED_MEMBER_PASSWORD = 'demo1234';

export const SEED_MEMBER_ACCOUNTS = {
  /** 진행 중 기수(FE 16기)의 데모 수강생. 공개 계정(isDemo) */
  demoStudent: { email: 'demo-student@example.com', name: '데모수강생' },
  /** 수강생이 아닌 일반 회원. 공개 계정(isDemo) */
  general: { email: 'member@example.com', name: '일반회원' },
  /** 밴 회원 (status: BANNED). 비밀번호는 시드마다 무작위라 로그인할 수 없다(17번) */
  banned: { email: 'banned@example.com', name: '밴된회원' },
  /** 게시판 작성자: author01@example.com ~ author13@example.com (닉네임은 texts.ts) */
} as const;

// 02번 "관리자 비밀번호 규칙". admin 앱의 adminPasswordSchema와 같은 규칙이다(패키지는 앱을 import할 수 없다)
const adminPasswordRule = z
  .string()
  .min(10)
  .regex(/[A-Z]/)
  .regex(/\d/)
  .regex(/[^A-Za-z0-9]/);

/** 관리자 데모 계정 비밀번호 (이메일 → 비밀번호). 데이터를 지우기 전에 불러서, 값이 잘못됐으면 먼저 멈춘다 */
export const readSeedAdminPasswords = () => {
  const passwords = new Map<string, string>();
  for (const { email, passwordEnv } of SEED_ADMIN_ACCOUNTS) {
    const result = adminPasswordRule.safeParse(process.env[passwordEnv]);
    // 오류는 터미널과 Sentry에 남으므로 값은 적지 않는다
    if (!result.success) {
      throw new Error(`${passwordEnv} 환경 변수가 없거나 관리자 비밀번호 규칙에 맞지 않습니다.`);
    }
    passwords.set(email, result.data);
  }
  return passwords;
};
