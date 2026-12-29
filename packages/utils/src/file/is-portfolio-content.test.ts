import { describe, expect, it } from 'vitest';

import { isPortfolioContent } from './is-portfolio-content';

const PDF = 'application/pdf';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const DOCX_CONTENT = 'PK\x03\x04 [Content_Types].xml word/document.xml';

const check = (content: string, mime: string) =>
  isPortfolioContent(new TextEncoder().encode(content), mime);

describe('isPortfolioContent', () => {
  it('pdf: 앞 1,024바이트 안에 %PDF-가 있어야 한다', () => {
    expect(check('%PDF-1.7', PDF)).toBe(true);
    expect(check(`${' '.repeat(1019)}%PDF-1.7`, PDF)).toBe(true);
    expect(check(`${' '.repeat(1020)}%PDF-1.7`, PDF)).toBe(false);
    expect(check(DOCX_CONTENT, PDF)).toBe(false);
    expect(check('', PDF)).toBe(false);
  });

  it('docx: zip이고 word/가 있어야 한다', () => {
    expect(check(DOCX_CONTENT, DOCX)).toBe(true);
    expect(check('PK\x03\x04 a.txt', DOCX)).toBe(false);
    expect(check('word/document.xml', DOCX)).toBe(false);
    expect(check('%PDF-1.7', DOCX)).toBe(false);
  });
});
