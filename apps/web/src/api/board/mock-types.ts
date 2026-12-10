/** MockAPI 응답의 펼쳐진 작성자 필드 */
export type MockAuthorFields = {
  authorId: string;
  authorNickname: string;
  authorBadges: string[] | null;
  authorWithdrawn: boolean;
  /** 예전 데이터에는 없다. 없으면 정지 아님 */
  authorBanned?: boolean;
};

/** MockAPI posts 리소스 원본. faker 데이터의 날짜는 유닉스 초(숫자), 앱에서 쓴 값은 ISO 문자열 */
export type MockPost = MockAuthorFields & {
  id: string;
  title: string;
  /** 에디터 이후 글은 HTML, faker·예전 글은 평문 */
  content: string;
  /** 에디터 이전 글의 첨부 이미지(data URL). 새 글은 본문 HTML에 넣고 []로 저장한다 */
  images: string[] | null;
  isHidden: boolean;
  commentCount: number;
  createdAt: string | number;
  updatedAt: string | number;
};

/** MockAPI comments 리소스 원본. posts의 자식이 아닌 최상위 리소스이고 postId로 글과 연결한다 */
export type MockComment = MockAuthorFields & {
  id: string;
  postId: number;
  content: string;
  isHidden: boolean;
  createdAt: string | number;
  updatedAt: string | number;
};
