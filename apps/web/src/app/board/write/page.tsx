import { ApiError } from '@repo/api';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { PostWrite } from '@/components/pages/board';
import { requireActiveMember } from '@/lib/auth';

const BoardWritePage = async () => {
  // WEB-09는 활성 회원만. 화면을 그리기 전에 서버에서 막아 깜빡이지 않게 한다.
  // 비로그인도 목록으로: 로그인 페이지·proxy.ts(03번)가 생기면 proxy가 먼저 로그인으로 보낸다
  // 401·403(ApiError)만 목록으로 보내고, DB 장애 같은 오류는 에러 화면으로 넘긴다
  const session = await requireActiveMember(await headers()).catch((error: unknown) => {
    if (error instanceof ApiError) return null;
    throw error;
  });
  if (!session) redirect('/board');

  return <PostWrite />;
};

export default BoardWritePage;
