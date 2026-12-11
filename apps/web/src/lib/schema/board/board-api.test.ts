import { boardCommentSchema } from './board-comment-schema';
import { commentRequestSchema } from './comment-request-schema';
import { createPostRequestSchema } from './create-post-request-schema';
import { postDetailSchema } from './post-detail-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';
const at = '2026-12-01T00:00:00.000Z';
const author = { nickname: '홍길동', badges: ['FE 16기'], withdrawn: false };

describe('10번 web 게시판 응답', () => {
  it('PostDetail: 탈퇴 작성자(nickname null, badges []) 통과', () => {
    expect(
      postDetailSchema.safeParse({
        id: ID,
        title: '제목',
        author: { nickname: null, badges: [], withdrawn: true },
        commentCount: 0,
        createdAt: at,
        updatedAt: at,
        contentHtml: '<p>본문</p>',
        imageKeys: ['board/a.webp'],
        isMine: false,
      }).success,
    ).toBe(true);
  });

  it('BoardComment: 평문 content, banned 같은 명세 밖 필드는 결과에 없다', () => {
    const parsed = boardCommentSchema.parse({
      id: ID,
      content: '댓글\n줄바꿈',
      author: { ...author, banned: true },
      isMine: true,
      createdAt: at,
      updatedAt: at,
    });
    expect(parsed.author).not.toHaveProperty('banned');
  });
});

describe('10번 web 게시판 요청', () => {
  const post = { title: '제목', contentHtml: '<p>본문</p>', imageKeys: [] as string[] };

  it('CreatePostRequest: imageKeys 0~5개', () => {
    expect(createPostRequestSchema.safeParse(post).success).toBe(true);
    const five = Array.from({ length: 5 }, (_, i) => `temp/${i}.webp`);
    expect(createPostRequestSchema.safeParse({ ...post, imageKeys: five }).success).toBe(true);
    expect(
      createPostRequestSchema.safeParse({ ...post, imageKeys: [...five, 'temp/5.webp'] }).success,
    ).toBe(false);
    expect(
      createPostRequestSchema.safeParse({ title: '제목', contentHtml: '<p>본문</p>' }).success,
    ).toBe(false);
  });

  it('CommentRequest: trim 후 1~500자', () => {
    expect(commentRequestSchema.parse({ content: ' 안녕 ' }).content).toBe('안녕');
    expect(commentRequestSchema.safeParse({ content: 'a'.repeat(501) }).success).toBe(false);
  });
});
