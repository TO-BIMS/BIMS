import type { SeedData } from './build-seed';
import { SAMPLE_ASSIGNMENT_PDF, SAMPLE_PORTFOLIO_PDF } from './sample-pdf';

type SeedFile = { key: string; body: Buffer };

/** 시드 문서가 가리키는 비공개 버킷 파일. 처리가 끝나 지워진 포트폴리오는 뺀다 */
export const seedFiles = ({ collections }: SeedData): SeedFile[] => {
  const portfolios = collections.applications
    .map((doc) => doc.portfolio as { key: string; deletedAt?: Date } | undefined)
    .filter((file) => file && !file.deletedAt);
  const submissions = collections.assignment_submissions
    .map((doc) => doc.file as { key: string } | undefined)
    .filter((file) => file !== undefined);
  return [
    ...portfolios.map((file) => ({ key: file!.key, body: SAMPLE_PORTFOLIO_PDF })),
    ...submissions.map((file) => ({ key: file.key, body: SAMPLE_ASSIGNMENT_PDF })),
  ];
};
