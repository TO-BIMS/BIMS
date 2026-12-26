import 'server-only';

import { apiErrors } from '@repo/api';
import { Student } from '@repo/db';

import { findStudent } from './students';

/** 관리자 메모 추가 (07번). 수정은 없고 지우고 다시 쓴다 */
export const addStudentMemo = async (id: string, content: string, adminId: string) => {
  await findStudent(id);
  await Student.updateOne(
    { _id: id },
    { $push: { memos: { content, by: adminId, at: new Date() } } },
  );
  return findStudent(id);
};

/** 관리자 메모 삭제. 수강생이나 메모가 없으면 404 */
export const deleteStudentMemo = async (id: string, memoId: string) => {
  await findStudent(id);
  const result = await Student.updateOne(
    { _id: id, 'memos._id': memoId },
    { $pull: { memos: { _id: memoId } } },
  );
  if (result.modifiedCount === 0) throw apiErrors.notFound();
  return findStudent(id);
};
