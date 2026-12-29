import { hhmmSchema, isoDateSchema, recruitOptionSchema, weekdaySchema } from '@repo/db/schemas';
import { z } from 'zod';

import { cohortStatusSchema } from './cohort-status-schema';

const NUMBER_MESSAGE = '1 이상의 숫자로 입력해 주세요.';
const CAPACITY_MESSAGE = '1~999 사이의 숫자로 입력해 주세요.';

const dateField = (message: string) =>
  z.string().refine((value) => isoDateSchema.safeParse(value).success, message);
const timeField = (message: string) =>
  z.string().refine((value) => hhmmSchema.safeParse(value).success, message);
const staffField = z.array(z.string()).max(10, '최대 10명까지 고를 수 있습니다.');

const instructorFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, '강사 이름을 입력해 주세요.')
      .max(20, '강사 이름은 20자 이하로 입력해 주세요.'),
    imageFile: z.instanceof(File).nullable(),
    /** 저장된 이미지. 새 강사는 빈 값 */
    imageKey: z.string(),
    imageUrl: z.string(),
    /** 이미지 크기·비율 검사 결과. 파일을 읽어야 알 수 있어 강사 줄이 채운다 */
    imageError: z.string(),
  })
  .superRefine((instructor, ctx) => {
    const hasImage = instructor.imageFile !== null || instructor.imageKey !== '';
    const message = hasImage ? instructor.imageError : '소개 이미지를 올려 주세요.';
    if (message) ctx.addIssue({ code: 'custom', path: ['imageFile'], message });
  });

/** 다른 칸이 비어 있어도 앞뒤 순서를 바로 알려 준다 (Zod는 앞 단계가 실패하면 refine을 건너뛴다) */
const always = () => true;

export const cohortFormSchema = z
  .object({
    // 선택 상자의 빈 선택지는 null이다
    courseId: z.string('과정을 선택해 주세요.').min(1, '과정을 선택해 주세요.'),
    name: z
      .string()
      .trim()
      .min(1, '기수명을 입력해 주세요.')
      .max(30, '기수명은 30자 이하로 입력해 주세요.'),
    number: z.int(NUMBER_MESSAGE).min(1, NUMBER_MESSAGE),
    capacity: z.int(CAPACITY_MESSAGE).min(1, CAPACITY_MESSAGE).max(999, CAPACITY_MESSAGE),
    status: cohortStatusSchema,
    // SPEC: 04 PM 결정(2026-12-20) 모집 기간은 날짜만 받아 00:00:00 ~ 23:59:59(KST)로 저장한다
    recruitStart: dateField('모집 시작일을 선택해 주세요.'),
    recruitEnd: dateField('모집 마감일을 선택해 주세요.'),
    startDate: dateField('개강일을 선택해 주세요.'),
    endDate: dateField('수료일을 선택해 주세요.'),
    classDays: z.array(weekdaySchema).min(1, '수업 요일을 하나 이상 선택해 주세요.'),
    classStart: timeField('수업 시작 시간을 입력해 주세요.'),
    classEnd: timeField('수업 종료 시간을 입력해 주세요.'),
    portfolio: recruitOptionSchema,
    essay: recruitOptionSchema,
    classManagerIds: staffField,
    adminIds: staffField,
    instructors: z.array(instructorFormSchema).max(10),
  })
  .refine((value) => !value.recruitEnd || value.recruitEnd >= value.recruitStart, {
    path: ['recruitEnd'],
    message: '모집 마감일은 모집 시작일과 같거나 늦어야 합니다.',
    when: always,
  })
  // SPEC: 04 PM 결정(2026-12-29) 마감일 23:59까지 신청을 받으므로 개강일과 같은 날도 막는다
  .refine((value) => !value.recruitEnd || !value.startDate || value.recruitEnd < value.startDate, {
    path: ['recruitEnd'],
    message: '모집 마감일은 개강일보다 빨라야 합니다.',
    when: always,
  })
  .refine((value) => !value.endDate || value.endDate >= value.startDate, {
    path: ['endDate'],
    message: '수료일은 개강일과 같거나 늦어야 합니다.',
    when: always,
  })
  .refine((value) => !value.classEnd || value.classEnd > value.classStart, {
    path: ['classEnd'],
    // SPEC: 04 PM 결정(2026-12-24) 공용 classTimeSchema와 문구가 다르다
    message: '종료 시간은 시작 시간보다 늦어야 합니다',
    when: always,
  });

export type CohortFormValues = z.infer<typeof cohortFormSchema>;
