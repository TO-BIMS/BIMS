import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { PostWrite } from '@/components/pages/board';
import { requireActiveMember } from '@/lib/auth';
import { nullOnApiError } from '@/lib/server/errors';

const BoardWritePage = async () => {
  // 비로그인은 proxy.ts가 로그인으로 보낸다. 여기서는 만료된 세션·밴을 화면을 그리기 전에 막는다
  const session = await requireActiveMember(await headers()).catch(nullOnApiError);
  if (!session) redirect('/board');

  return (
    <div className="mx-auto w-full max-w-568 md:max-w-1200">
      <PostWrite />
    </div>
  );
};

export default BoardWritePage;
