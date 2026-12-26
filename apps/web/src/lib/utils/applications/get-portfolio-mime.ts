import { PORTFOLIO_MIME } from '@repo/db/constants';

const [PDF_MIME, DOCX_MIME] = PORTFOLIO_MIME;

/** docx는 컴퓨터에 따라 File.type이 비어 있어 확장자로 MIME을 정한다. pdf·docx가 아니면 null */
export const getPortfolioMime = (fileName: string) => {
  if (/\.pdf$/i.test(fileName)) return PDF_MIME;
  if (/\.docx$/i.test(fileName)) return DOCX_MIME;
  return null;
};
