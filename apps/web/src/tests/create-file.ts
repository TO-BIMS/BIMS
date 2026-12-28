/** 테스트용 파일. jsdom의 File에는 arrayBuffer가 없어 채운다. 글자 하나가 1바이트다 */
export const createFile = (content: string, fileName: string, type?: string) => {
  const bytes = Uint8Array.from(content, (char) => char.charCodeAt(0));
  const file = new File([bytes], fileName, { type });
  file.arrayBuffer = async () => bytes.buffer;
  return file;
};
