import { z } from 'zod';

// SPEC: 19 PM 결정(2026-12-25) 입력 오류 문구
/** 차수 등록·수정 모달의 폼 값. 모양은 TeamProjectRequest와 같고 오류 문구만 붙인다 */
export const teamProjectFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, '차수 이름을 입력해 주세요.')
      .max(50, '차수 이름은 50자 이내로 입력해 주세요.'),
    startDate: z.iso.date('시작일을 선택해 주세요.'),
    endDate: z.iso.date('종료일을 선택해 주세요.'),
  })
  .refine((value) => !value.endDate || value.endDate >= value.startDate, {
    path: ['endDate'],
    message: '종료일은 시작일과 같거나 늦어야 합니다.',
    // 이름이 비어 있어도 날짜 순서를 바로 알려 준다
    when: () => true,
  });
