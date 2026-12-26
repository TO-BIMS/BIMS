import { z } from 'zod';

import { assignmentRequestSchema } from './assignment-schema';

// SPEC: 19 PM 결정(2026-12-24) 입력 오류 문구
/** 과제 등록·수정 모달의 폼 값. 모양은 AssignmentRequest와 같고 오류 문구만 붙인다 */
export const assignmentFormSchema = assignmentRequestSchema.extend({
  title: z
    .string()
    .trim()
    .min(1, '과제 이름을 입력해 주세요.')
    .max(50, '과제 이름은 50자 이내로 입력해 주세요.'),
  description: z.string().trim().max(1000, '설명은 1,000자 이내로 입력해 주세요.'),
  // DateTimeField는 비우면 null을 준다
  dueAt: z.iso.datetime({ error: '마감 일시를 선택해 주세요.' }),
});
