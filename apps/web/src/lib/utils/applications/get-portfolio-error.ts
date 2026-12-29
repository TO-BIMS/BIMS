import { PORTFOLIO_MAX_BYTES } from '@repo/db/constants';
import { isPortfolioContent } from '@repo/utils';

import { getPortfolioMime } from './get-portfolio-mime';

const FORMAT_ERROR = 'pdf, docx 파일만 올릴 수 있습니다';

/**
 * 첨부하기 전에 확장자, 크기, 파일 내용을 확인한다. 문제가 없으면 null.
 * File.type은 브라우저가 확장자로 정한 값이라 쓰지 않는다
 */
export const getPortfolioError = async (file: File) => {
  const mime = getPortfolioMime(file.name);
  if (!mime) return FORMAT_ERROR;
  if (file.size > PORTFOLIO_MAX_BYTES) return '10MB 이하 파일만 올릴 수 있습니다';

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return isPortfolioContent(bytes, mime) ? null : FORMAT_ERROR;
  } catch {
    // 이름이 .pdf인 폴더처럼 읽을 수 없는 것
    return FORMAT_ERROR;
  }
};
