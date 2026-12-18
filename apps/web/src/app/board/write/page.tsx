import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { PostWrite } from '@/components/pages/board';
import { requireActiveMember } from '@/lib/auth';
import { nullOnApiError } from '@/lib/server/errors';

const BoardWritePage = async () => {
  // WEB-09는 활성 회원만. 화면을 그리기 전에 서버에서 막아 깜빡이지 않게 한다.
  // 비로그인도 목록으로: 로그인 페이지·proxy.ts(03번)가 생기면 proxy가 먼저 로그인으로 보낸다
  const session = await requireActiveMember(await headers()).catch(nullOnApiError);
  if (!session) redirect('/board');

  return <PostWrite />;
};

export default BoardWritePage;
