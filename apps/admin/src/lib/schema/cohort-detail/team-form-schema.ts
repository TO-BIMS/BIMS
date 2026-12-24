import { z } from 'zod';

import { teamRequestSchema } from './team-schema';

const PROGRESS_MESSAGE = '0~100 사이의 정수로 입력해 주세요.';
const STUDENT_MESSAGE = '수강생을 선택해 주세요.';

/** 선택 입력. 비우면 빈 문자열이고 저장할 때 null로 바꾼다 */
const optionalText = (max: number, message: string) => z.string().trim().max(max, message);
const linkField = z
  .string()
  .trim()
  .max(500, '주소는 500자 이내로 입력해 주세요.')
  .refine((value) => value === '' || teamRequestSchema.shape.repoUrl.safeParse(value).success, {
    error: 'http 또는 https 주소를 입력해 주세요.',
  });

// SPEC: 19 PM 결정(2026-12-25) 입력 오류 문구
/** 팀 등록·수정 페이지의 폼 값 */
export const teamFormSchema = z.object({
  name: optionalText(30, '팀 명칭은 30자 이내로 입력해 주세요.'),
  projectName: optionalText(50, '프로젝트 이름은 50자 이내로 입력해 주세요.'),
  topic: optionalText(200, '주제는 200자 이내로 입력해 주세요.'),
  repoUrl: linkField,
  siteUrl: linkField,
  progress: z.int(PROGRESS_MESSAGE).min(0, PROGRESS_MESSAGE).max(100, PROGRESS_MESSAGE),
  memo: optionalText(2000, '메모는 2,000자 이내로 입력해 주세요.'),
  members: z
    .array(
      z.object({
        // 선택 상자의 빈 선택지는 null이다
        studentId: z.string(STUDENT_MESSAGE).min(1, STUDENT_MESSAGE),
        role: z
          .string()
          .trim()
          .min(1, '역할을 입력해 주세요.')
          .max(20, '역할은 20자 이내로 입력해 주세요.'),
      }),
    )
    .max(20)
    .refine((members) => {
      // 아직 고르지 않은 줄끼리는 같은 수강생으로 보지 않는다
      const ids = members.map((member) => member.studentId).filter(Boolean);
      return new Set(ids).size === ids.length;
    }, '같은 수강생을 두 번 넣을 수 없습니다.'),
});

export type TeamFormValues = z.infer<typeof teamFormSchema>;
