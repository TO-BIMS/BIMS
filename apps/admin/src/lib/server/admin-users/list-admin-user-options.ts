import 'server-only';

import { getMongoDb } from '@repo/db';
import type { AdminRole } from '@repo/db/constants';

import type { AdminUserOption } from '@/lib/schema/admin-users';

/** 담당자·연차 대상 선택 목록: 활성 관리자(비활성·삭제 제외)의 이름과 역할만, 이름순 (04번) */
export const listAdminUserOptions = async (): Promise<AdminUserOption[]> => {
  const users = await getMongoDb()
    .collection<{ name: string; role: AdminRole }>('admin_user')
    .find({ banned: { $ne: true }, deletedAt: null }, { projection: { name: 1, role: 1 } })
    .sort({ name: 1 })
    .toArray();
  return users.map((user) => ({ id: String(user._id), name: user.name, role: user.role }));
};
