/** 새 글·댓글용 가짜 Id (ObjectId처럼 24자 hex) */
export const createMockId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
