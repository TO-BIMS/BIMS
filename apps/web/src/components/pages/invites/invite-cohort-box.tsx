import { TrackMark } from '@repo/ui';

import { TrackBox } from '@/components/ui';

type InviteCohortBoxProps = { cohortName: string; cohortBadge: string };

/** 수강할 기수. API에 과정 코드가 없어 기수 뱃지('FE 16')의 앞 글자로 색을 정한다 */
export const InviteCohortBox = ({ cohortName, cohortBadge }: InviteCohortBoxProps) => {
  const [code = ''] = cohortBadge.split(' ');

  return (
    <TrackBox code={code} className="flex gap-14 p-18">
      <TrackMark code={code} />
      <div>
        <p className="text-13 leading-[18px] font-bold text-text-secondary">수강할 기수</p>
        <p className="text-16 leading-[24px] font-bold break-keep text-text-primary">
          T/O Camp {cohortName}
        </p>
      </div>
    </TrackBox>
  );
};
