import { PORTFOLIO_MAX_BYTES } from '@repo/db/constants';

import { getPortfolioMime } from './get-portfolio-mime';

const FORMAT_ERROR = 'pdf, docx 파일만 올릴 수 있습니다';

/**
 * 첨부하기 전에 확장자, 크기, 파일 내용을 확인한다. 문제가 없으면 null.
 * File.type은 브라우저가 확장자로 정한 값이라 쓰지 않는다
 */
export const getPortfolioError = async (file: File) => {
  if (!getPortfolioMime(file.name)) return FORMAT_ERROR;
  if (file.size > PORTFOLIO_MAX_BYTES) return '10MB 이하 파일만 올릴 수 있습니다';

  try {
    // 1바이트를 글자 하나로 바꿔 파일 안의 표시를 찾는다
    const content = new TextDecoder('latin1').decode(await file.arrayBuffer());
    const isPdf = content.slice(0, 1024).includes('%PDF-');
    // docx는 zip이라 앞부분만 보면 이름만 바꾼 zip도 통과한다
    const isDocx = content.startsWith('PK\x03\x04') && content.includes('word/');
    const isValid = /\.pdf$/i.test(file.name) ? isPdf : isDocx;
    return isValid ? null : FORMAT_ERROR;
  } catch {
    // 이름이 .pdf인 폴더처럼 읽을 수 없는 것
    return FORMAT_ERROR;
  }
};
