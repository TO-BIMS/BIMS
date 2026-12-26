import { utcToKstDate } from '@repo/utils';

import type { ReportData } from './report-data';

// PDF·XLSX가 같이 쓰는 공통 구성 (14번 "공통 레이아웃")

export const APPROVAL_LABELS = ['작성', '검토', '승인'];
export const EMPTY_TABLE_TEXT = '해당 내역이 없습니다.';

/** 머리글 항목 */
export const headerRows = (data: ReportData) => [
  ['기관명', 'T/O Camp'],
  ['과정·기수', `${data.courseName} · ${data.cohortName}`],
  ['보고 기간', `${data.from} ~ ${data.to}`],
  ['작성일', utcToKstDate(data.createdAt)],
  ['작성자', data.authorName],
];

export const footerText = (data: ReportData) => {
  const time = data.createdAt.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `생성 일시 ${utcToKstDate(data.createdAt)} ${time} (KST) · BIMS에서 자동 생성`;
};
