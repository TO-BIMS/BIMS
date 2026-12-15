import { idSchema } from '@repo/db/schemas';
import { z } from 'zod';

const optionalText = (max: number) => z.string().trim().min(1).max(max).nullable();
const linkSchema = z
  .url({ protocol: /^https?$/, error: 'http 또는 https 주소를 입력해 주세요.' })
  .max(500)
  .nullable();
const roleSchema = z.string().trim().min(1).max(20);

const teamFields = {
  /** 팀 명칭(별명) */
  name: optionalText(30),
  projectName: optionalText(50),
  topic: optionalText(200),
  repoUrl: linkSchema,
  siteUrl: linkSchema,
  /** 진척, 관리자 입력 */
  progress: z.int().min(0).max(100),
  /** 관리자 메모 */
  memo: optionalText(2000),
};

/** 19번 `TeamRequest` (POST·PUT, 전체 교체) */
export const teamRequestSchema = z.object({
  ...teamFields,
  members: z
    .array(z.object({ studentId: idSchema, role: roleSchema }))
    .max(20)
    .refine(
      (members) => new Set(members.map((m) => m.studentId)).size === members.length,
      '같은 수강생을 두 번 넣을 수 없습니다.',
    ),
});

export type TeamRequest = z.infer<typeof teamRequestSchema>;

/** 19번 `Team` */
export const teamSchema = z.object({
  id: idSchema,
  /** 서버가 매긴다 */
  number: z.int().min(1),
  ...teamFields,
  members: z.array(
    z.object({
      studentId: idSchema,
      name: z.string(),
      role: z.string(),
      /** 배정 뒤 하차한 수강생 */
      dropped: z.boolean(),
    }),
  ),
});

export type Team = z.infer<typeof teamSchema>;
