import { Button, Icon, LOGO_MARK_SRC, TrackMark } from '@repo/ui';
import { QRCodeSVG } from 'qrcode.react';

import type { QrMe } from '@/lib/schema/attendance';
import { formatKstDate, formatKstTimeRange } from '@/lib/utils/date';

import { MyAttendance } from './my-attendance';

const QR_LOGO = { src: LOGO_MARK_SRC, width: 28, height: 28, excavate: true };
const CARD_CLASS = 'rounded-lg border-1 border-border-default bg-bg-surface';

type CohortCardProps = {
  cohort: QrMe['cohorts'][number];
  /** 앞선 스캔을 기록하는 중 */
  isScanning: boolean;
  onScan: () => void;
};

/** 기수 하나의 오늘 출결과 출결 QR (QR-01) */
export const CohortCard = ({ cohort, isScanning, onScan }: CohortCardProps) => {
  const { cohortName, today } = cohort;

  return (
    <div className="grid gap-18 md:grid-cols-[minmax(0,1.73fr)_minmax(0,1fr)] md:gap-32 lg:gap-54">
      <section className={`${CARD_CLASS} p-24 md:p-36`}>
        <div className="flex items-center gap-12">
          {/* 과정 코드는 응답에 따로 없어 기수 이름("FE 16기")의 첫 단어를 쓴다 */}
          <TrackMark code={cohortName.replace(/ .*/, '')} size="md" />
          <div className="min-w-0">
            <p className="text-13 leading-[18px] font-bold text-text-secondary">내 기수</p>
            <h2 className="font-heading text-22 leading-[32px] font-bold text-text-primary md:text-24">
              T/O Camp {cohortName}
            </h2>
          </div>
        </div>
        <p className="mt-20 text-15 leading-[24px] break-keep text-text-body md:text-16">
          PC 화면의 QR을 휴대폰으로 찍으면 입실·퇴실이 기록됩니다. 첫 스캔은 입실, 두 번째 스캔은
          퇴실입니다.
        </p>
        <div className="mt-20 flex flex-wrap items-center justify-between gap-x-16 gap-y-4 border-y-1 border-border-divider py-18">
          <span className="text-14 leading-[20px] font-bold text-text-secondary">오늘 수업</span>
          <span className="text-15 leading-[22px] font-bold text-text-primary md:text-16">
            {today
              ? `${formatKstDate(today.startAt)} ${formatKstTimeRange(today.startAt, today.endAt)}`
              : '오늘 수업 없음'}
          </span>
        </div>
        <div className="mt-20 flex flex-col items-start gap-10">
          <span className="text-14 leading-[20px] font-bold text-text-secondary">오늘 내 출결</span>
          <MyAttendance today={today} myAttendance={cohort.myAttendance} />
        </div>
        <Button size="xl" className="mt-20 w-full" disabled={isScanning} onClick={onScan}>
          {isScanning ? '기록 중…' : 'QR 스캔하기'}
        </Button>
        <div className="mt-14 flex gap-12 rounded-md bg-bg-subtle px-16 py-14 text-14 leading-[21px] text-text-body">
          {/* 시안의 안내 아이콘(원 안의 i)은 느낌표를 뒤집은 모양이다 */}
          <Icon type="alert-circle" className="mt-1 size-18 shrink-0 rotate-180 text-text-link" />
          <p className="break-keep">
            PC에서 이 페이지를 열고, 휴대폰으로 같은 페이지에 접속해 스캔하세요
          </p>
        </div>
      </section>
      <section
        className={`${CARD_CLASS} flex flex-col items-center justify-center gap-12 p-16 md:p-24`}
      >
        {/* 가운데 로고가 가려도 읽히게 복원 수준은 H, 둘레 여백은 규격대로 4칸 */}
        <QRCodeSVG
          value={cohort.qrPayload}
          level="H"
          marginSize={4}
          size={256}
          fgColor="var(--color-text-primary)"
          title={`${cohortName} 출결 QR 코드`}
          imageSettings={QR_LOGO}
          className="h-auto w-full max-w-380"
        />
        <p className="text-13 leading-[18px] text-text-secondary">기수 출결 QR · 항상 표시됩니다</p>
      </section>
    </div>
  );
};
