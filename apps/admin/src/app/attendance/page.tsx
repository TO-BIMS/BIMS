import {
  AttendanceFilters,
  AttendanceHeader,
  AttendanceResult,
} from '@/components/pages/attendance';
import { SAMPLE_TODAY } from '@/components/pages/attendance/attendance-samples';

const AttendancePage = async ({ searchParams }: PageProps<'/attendance'>) => {
  // 예시 값. JavaScript 단계에서 진행 중 기수와 오늘(KST)을 기본값으로 쓴다
  const params = await searchParams;
  const query = {
    courseId: String(params.courseId ?? 'FE'),
    cohortId: String(params.cohortId ?? 'FE 16기'),
    date: String(params.date ?? SAMPLE_TODAY),
  };

  return (
    // 배경을 화면 끝까지 칠하려고 layout main의 여백만큼 밖으로 뺀다
    <div className="-mx-32 -my-40 flex min-h-screen flex-col gap-24 bg-bg-page px-32 py-40">
      <AttendanceHeader />
      <AttendanceFilters {...query} today={SAMPLE_TODAY} />
      <AttendanceResult cohortId={query.cohortId} date={query.date} today={SAMPLE_TODAY} />
      <p className="text-13 leading-[18px] text-text-secondary">
        시간은 한국 시간, 판정은 서버 시각 기준이에요. 수강생 이름만 표시하고 다른 개인정보는 보여
        주지 않아요.
      </p>
    </div>
  );
};

export default AttendancePage;
