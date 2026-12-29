/** 파일 내용이 MIME(pdf 또는 docx)과 맞는지. 화면과 서버 저장 단계가 함께 쓴다 */
export const isPortfolioContent = (bytes: Uint8Array, mime: string): boolean => {
  // 1바이트를 글자 하나로 바꿔 파일 안의 표시를 찾는다
  const content = new TextDecoder('latin1').decode(bytes);
  if (mime === 'application/pdf') return content.slice(0, 1024).includes('%PDF-');
  // docx는 zip이라 앞부분만 보면 이름만 바꾼 zip도 통과한다
  return content.startsWith('PK\x03\x04') && content.includes('word/');
};
