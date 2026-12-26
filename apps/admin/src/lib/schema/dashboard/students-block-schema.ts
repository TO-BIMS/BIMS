import { z } from 'zod';

const count = z.int().min(0);

/** 15번 `StudentsBlock` (GET /api/dashboard/students, STUDENTS_VIEW 권한) */
export const studentsBlockSchema = z.object({
  enrolled: count,
  onLeave: count,
  /** DROP_OUT만. 개강 전 취소는 세지 않는다 */
  dropped: count,
  completed: count,
  /** 대상이 0명이면 null */
  dropoutRate: z.number().nullable(),
});

export type StudentsBlock = z.infer<typeof studentsBlockSchema>;
