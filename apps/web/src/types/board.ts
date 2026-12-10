export type Author = {
  id: string;
  nickname: string;
  /** 기수 뱃지. 예: ['FE 16기'], 없으면 [] */
  badges: string[];
  withdrawn: boolean;
  /**
   * 커뮤니티 이용 정지(밴) 여부. 작성자 태그에 '정지'를 붙이고 닉네임에 취소선을 긋는다.
   * SPEC: 10 명세의 작성자 정보에는 없는 필드. 사용자 결정(2026-12-10)으로 추가했다. 명세 수정 필요.
   */
  banned: boolean;
};

/** 작성자 옆에 보이는 태그 한 개. kind로 색·모양을 정한다 */
export type AuthorTag = {
  label: string;
  kind: 'cohort' | 'member' | 'banned' | 'withdrawn';
};

export type Post = {
  id: string;
  title: string;
  /** 본문 HTML (Tiptap). 화면에 그릴 때는 sanitizePostHtml을 거친다 */
  contentHtml: string;
  author: Author;
  isHidden: boolean;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: string;
  postId: string;
  content: string;
  author: Author;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
};

/** 작성·수정 폼에서 보내는 값 */
export type PostInput = {
  title: string;
  contentHtml: string;
};
