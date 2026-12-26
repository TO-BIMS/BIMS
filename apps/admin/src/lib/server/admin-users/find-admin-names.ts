import 'server-only';

import { getMongoDb, type CmsPostDoc } from '@repo/db';

type ObjectId = CmsPostDoc['authorId'];

/** 관리자 id → 이름 (한 번에 조회). 삭제한 관리자도 "<이름>(삭제됨)"으로 남아 있다 */
export const findAdminNames = async (ids: (ObjectId | null | undefined)[]) => {
  const unique = ids.filter((id) => id);
  if (unique.length === 0) return new Map<string, string>();
  const admins = await getMongoDb()
    .collection<{ name: string }>('admin_user')
    .find({ _id: { $in: unique } } as never, { projection: { name: 1 } })
    .toArray();
  return new Map(admins.map((admin) => [String(admin._id), admin.name]));
};
