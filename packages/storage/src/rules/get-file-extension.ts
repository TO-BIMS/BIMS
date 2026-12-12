/** 파일 이름의 확장자(소문자, 점 없음). 없으면 빈 문자열 */
export const getFileExtension = (fileName: string): string => {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
};
