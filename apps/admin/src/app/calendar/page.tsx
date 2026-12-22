import { Notice, PageContainer } from '@repo/ui';
import { headers } from 'next/headers';

import { CalendarCreateButton, CalendarFilters } from '@/components/pages/calendar';
import { ScheduleCalendar } from '@/components/ui';
import { getAdminSession, hasAdminRole } from '@/lib/auth';

const CalendarPage = async ({ searchParams }: PageProps<'/calendar'>) => {
  const params = await searchParams;
  // 과정이 빈 값이면 주요 일정. 기수는 예시 값이라 JavaScript 단계에서 id로 바꾼다
  const query = {
    courseId: String(params.courseId ?? ''),
    cohortId: String(params.cohortId ?? ''),
  };
  const cohortName = query.cohortId === '' ? null : query.cohortId;
  const session = await getAdminSession(await headers());
  // manager는 조회만 한다 (04번, 21번 SCHEDULES_EDIT 기본값)
  const canEdit = hasAdminRole(session?.user.role, ['super_admin', 'admin']);

  return (
    <PageContainer
      variant="admin"
      bgClassName="min-h-screen bg-bg-page"
      className="flex flex-col gap-24"
    >
      <header className="flex items-center justify-between">
        <h1 className="font-ibm-plex text-26 leading-[36px] font-bold text-text-primary">캘린더</h1>
        {canEdit && (
          <CalendarCreateButton
            cohortName={cohortName}
            disabled={query.courseId !== '' && cohortName === null}
          />
        )}
      </header>
      <Notice
        tone="info"
        title={
          canEdit
            ? '출석 · 지각 · 조퇴 · 퇴실 판정은 이 일정의 시작 · 종료 시각을 기준으로 동작해요.'
            : '조회만 가능해요 (manager)'
        }
      />
      <ScheduleCalendar cohortName={cohortName} canEdit={canEdit}>
        <CalendarFilters {...query} />
      </ScheduleCalendar>
    </PageContainer>
  );
};

export default CalendarPage;
