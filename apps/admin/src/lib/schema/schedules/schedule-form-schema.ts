import { isoDateSchema } from '@repo/db/schemas';
import { z } from 'zod';

import { scheduleTypeSchema } from './schedule-type-schema';

// SPEC: ADM-06 담당 팀원 결정(2026-12-22) 폼은 필수 입력만 검사하고, 나머지 규칙은 서버 응답 문구로 보여 준다
/** 일정 등록·수정 모달의 폼 값. 저장할 때 CreateScheduleRequest·UpdateScheduleRequest로 바꾼다 */
export const scheduleFormSchema = z
  .object({
    type: scheduleTypeSchema,
    title: z.string().trim(),
    adminUserId: z.string(),
    // DateTimeField는 비우면 null을 준다
    startAt: z.iso.datetime({ error: '시작을 입력해 주세요.' }),
    endAt: z.iso.datetime({ error: '종료를 입력해 주세요.' }),
    canceled: z.boolean(),
    repeat: z.enum(['NONE', 'WEEKLY']),
    weekdays: z.array(z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI'])),
    until: isoDateSchema.nullable(),
  })
  .superRefine((value, ctx) => {
    const required = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message });

    if (value.type === 'LEAVE' && !value.adminUserId)
      required('adminUserId', '관리자를 선택해 주세요.');
    if (value.type !== 'LEAVE' && !value.title) required('title', '제목을 입력해 주세요.');
    if (value.repeat === 'WEEKLY' && value.weekdays.length === 0) {
      required('weekdays', '반복 요일을 선택해 주세요.');
    }
    if (value.repeat === 'WEEKLY' && !value.until)
      required('until', '반복 종료일을 선택해 주세요.');
  });

export type ScheduleForm = z.infer<typeof scheduleFormSchema>;
