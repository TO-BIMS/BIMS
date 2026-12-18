import 'server-only';

import { connectDB, Student } from '@repo/db';

import type { StudentsBlock } from '@/lib/schema/dashboard';

/** GET /api/dashboard/students (15번) */
export const getStudentsBlock = async (): Promise<StudentsBlock> => {
  await connectDB();
  // SPEC: 15 PM 결정(2026-12-18) 끝난 기수까지 모든 기수. 개강 전 취소는 어디에도 넣지 않는다
  const [enrolled, onLeave, dropped, completed] = await Promise.all([
    Student.countDocuments({ status: 'ENROLLED' }),
    Student.countDocuments({ status: 'ON_LEAVE' }),
    Student.countDocuments({ status: 'DROPPED', 'drop.type': 'DROP_OUT' }),
    Student.countDocuments({ status: 'COMPLETED' }),
  ]);
  const total = enrolled + onLeave + dropped + completed;
  const dropoutRate = total === 0 ? null : Math.round((dropped / total) * 1000) / 10;
  return { enrolled, onLeave, dropped, completed, dropoutRate };
};
