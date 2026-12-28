import { PORTFOLIO_MAX_BYTES } from '@repo/db/constants';

import { createFile } from '@/tests/create-file';

import { getPortfolioError } from './get-portfolio-error';

const FORMAT_ERROR = 'pdf, docx 파일만 올릴 수 있습니다';
const DOCX = 'PK\x03\x04 [Content_Types].xml word/document.xml';

describe('getPortfolioError', () => {
  it.each([
    ['pdf', '%PDF-1.7', 'cv.pdf'],
    ['대문자 확장자', '%PDF-1.7', 'CV.PDF'],
    ['앞에 다른 바이트가 있는 pdf', `${' '.repeat(1019)}%PDF-1.7`, 'cv.pdf'],
    ['docx', DOCX, 'cv.docx'],
  ])('통과: %s', async (_name, content, fileName) => {
    expect(await getPortfolioError(createFile(content, fileName))).toBeNull();
  });

  it.each([
    ['png', '\x89PNG', 'a.png'],
    ['hwp', 'HWP', 'a.hwp'],
    ['확장자 없음', '%PDF-1.7', 'cv'],
    ['이름만 pdf인 png', '\x89PNG', 'a.pdf'],
    ['이름만 docx인 zip', 'PK\x03\x04 a.txt', 'a.docx'],
    ['이름만 docx인 pdf', '%PDF-1.7', 'a.docx'],
    ['이름만 pdf인 docx', DOCX, 'a.pdf'],
    ['%PDF-가 1024바이트 뒤에 있음', `${' '.repeat(1020)}%PDF-1.7`, 'a.pdf'],
    ['빈 파일', '', 'a.pdf'],
  ])('거절: %s', async (_name, content, fileName) => {
    const file = createFile(content, fileName, 'application/pdf');
    expect(await getPortfolioError(file)).toBe(FORMAT_ERROR);
  });

  it('10MB까지 받는다', async () => {
    const fileOf = (size: number) => createFile('%PDF-'.padEnd(size), 'cv.pdf');
    expect(await getPortfolioError(fileOf(PORTFOLIO_MAX_BYTES))).toBeNull();
    expect(await getPortfolioError(fileOf(PORTFOLIO_MAX_BYTES + 1))).toBe(
      '10MB 이하 파일만 올릴 수 있습니다',
    );
  });
});
