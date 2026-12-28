import { PageContainer } from '@repo/ui';
import type { Metadata } from 'next';
import { headers } from 'next/headers';

import { InviteDone, InviteLink, InviteLogin, InviteUnavailable } from '@/components/pages/invites';
import { getMemberSession } from '@/lib/auth';
import { createPageMetadata } from '@/lib/metadata';
import { nullOnApiError } from '@/lib/server/errors';
import { getInviteInfo } from '@/lib/server/invites';

// 초대 코드와 기수 이름은 메타에 넣지 않는다
export const generateMetadata = (): Metadata =>
  createPageMetadata({ title: '수강 확정', isIndexable: false });

const InvitePage = async ({ params }: PageProps<'/invite/[code]'>) => {
  const { code } = await params;
  const session = await getMemberSession(await headers());
  // 06번 MUST: 조회만 한다. 페이지를 여는 것으로는 코드를 쓰지 않는다
  const invite = await getInviteInfo(code, session?.user).catch(nullOnApiError);
  const qrBaseUrl = process.env.QR_BASE_URL;

  const renderContent = () => {
    if (!invite) return <InviteUnavailable reason="NOT_FOUND" />;
    const { cohortName, cohortBadge, linkedToMe, needsEmailCode, state } = invite;
    if (linkedToMe) {
      return <InviteDone cohortBadge={cohortBadge} qrBaseUrl={qrBaseUrl} isJustLinked={false} />;
    }
    if (state !== 'VALID') return <InviteUnavailable reason={state} />;
    if (!session)
      return <InviteLogin code={code} cohortName={cohortName} cohortBadge={cohortBadge} />;
    return (
      <InviteLink
        code={code}
        cohortName={cohortName}
        cohortBadge={cohortBadge}
        nickname={session.user.name}
        needsEmailCode={needsEmailCode}
        qrBaseUrl={qrBaseUrl}
      />
    );
  };

  return <PageContainer>{renderContent()}</PageContainer>;
};

export default InvitePage;
