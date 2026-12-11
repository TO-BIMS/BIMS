import type { MockAuthorFields } from './mock-types';

/** 작성자가 지금 회원인지. 비로그인·탈퇴 작성자는 false (10번 `isMine`) */
export const isMockAuthorMine = (raw: MockAuthorFields, viewerId: string | null) =>
  viewerId !== null && !raw.authorWithdrawn && String(raw.authorId) === viewerId;
