// 시드 문구 모음. 모두 가짜 예시이며 문구가 확정되면 이 파일만 고친다(17번 명세 TBD: 시드 문구 확정).
// 이메일은 @example.com, 전화번호는 가상 번호만 쓴다.

export const COURSES = [
  {
    code: 'FE',
    name: '프론트엔드 개발자 과정',
    slug: 'frontend',
    templateKey: 'fe',
    summary: 'React와 Next.js로 실무형 웹 서비스를 만드는 6개월 과정',
  },
  {
    code: 'BE',
    name: '백엔드 개발자 과정',
    slug: 'backend',
    templateKey: 'be',
    summary: 'Node.js와 데이터베이스로 안정적인 서버를 설계하는 6개월 과정',
  },
  {
    code: 'AI',
    name: 'AI 서비스 개발자 과정',
    slug: 'ai-service',
    templateKey: 'ai',
    summary: 'LLM API를 활용해 AI 기능이 들어간 서비스를 만드는 과정',
  },
] as const;

export const INSTRUCTORS = ['김도윤', '이서연', '박지호', '최유나', '정민재'] as const;

/** 흔한 가명. 수강생·신청자·회원 이름에 순서대로 쓴다 */
export const PERSON_NAMES = [
  '김민준',
  '이서준',
  '박도윤',
  '최예준',
  '정시우',
  '강하준',
  '조지호',
  '윤주원',
  '장지후',
  '임준우',
  '한서연',
  '오서윤',
  '서지우',
  '신하은',
  '권민서',
  '황하윤',
  '안윤서',
  '송지민',
  '전채원',
  '홍수아',
  '김지안',
  '이다은',
  '박예린',
  '최소율',
  '정유진',
  '강시은',
  '조하린',
  '윤수빈',
  '장예은',
  '임지유',
  '한도현',
  '오건우',
  '서우진',
  '신현우',
  '권선우',
  '황연우',
  '안정우',
  '송승우',
  '전민재',
  '홍현준',
  '김은우',
  '이지환',
  '박승민',
  '최준서',
  '정유찬',
  '강지훈',
  '조태윤',
  '윤민성',
  '장재윤',
  '임시후',
  '한예서',
  '오나은',
  '서가은',
  '신다인',
  '권지원',
  '황채윤',
  '안서아',
  '송하율',
  '전유나',
  '홍지아',
] as const;

/** 회원 닉네임 (2~12자, 한글·영문·숫자) */
export const AUTHOR_NICKNAMES = [
  '코딩하는감자',
  '리액트러버',
  '야근없는삶',
  '타입스크립트',
  '버그헌터',
  '새벽커밋',
  '깃허브정원사',
  '훅마스터',
  'devmin',
  '열정만수르',
  '꾸준히한걸음',
  'nextjs초보',
  '모니터두대',
] as const;

// docs/planning/seed-texts.md 5절 원문
export const BANNERS = [
  {
    subtitle: 'FE 17기 모집 중',
    title: 'T/O Camp 17기에서 프론트엔드 개발자로 성장하세요!',
    description: 'HTML 기초부터 React와 Next.js 팀 프로젝트까지 함께 배웁니다.',
    alt: '강의실에서 노트북으로 코딩하는 수강생들',
    linkUrl: '/courses/frontend',
  },
  {
    subtitle: '백엔드 개발자 과정',
    title: '서비스의 뒷단을 직접 설계하고 만들어 보세요',
    description: 'API와 데이터베이스를 배우고 팀 프로젝트로 완성합니다.',
    alt: '화이트보드에 시스템 구조를 그리는 수강생들',
    linkUrl: '/courses/backend',
  },
  {
    subtitle: '수강생 인터뷰',
    title: '비전공자에서 개발자로, 먼저 걸어간 선배들의 이야기',
    description: '수료생이 직접 들려주는 공부 방법과 팀 프로젝트 경험을 만나 보세요.',
    alt: '인터뷰 중인 수료생',
    linkUrl: '/interviews',
  },
  {
    subtitle: 'AI 서비스 개발자 과정',
    title: 'AI를 활용한 서비스를 내 손으로 만들어 보세요',
    description: '모델 활용부터 서비스 개발까지 한 과정에서 배웁니다.',
    alt: '모니터의 코드를 함께 살펴보는 수강생들',
    linkUrl: '/courses/ai-service',
  },
] as const;

export const NEWS_TITLES = [
  'FE 17기 모집을 시작합니다',
  '수료생 취업 현황 업데이트',
  '현직자 초청 특강 안내',
  '프로젝트 발표회 현장 스케치',
  '백엔드 과정 커리큘럼 개편 소식',
  '협력 기업 채용 연계 프로그램 안내',
  '[임시저장] 연말 행사 안내',
  '[숨김] 지난 이벤트 공지',
] as const;

export const INTERVIEW_TITLES = [
  '비전공자에서 프론트엔드 개발자로',
  '팀 프로젝트가 가장 큰 자산이었어요',
  '매일의 회고가 저를 바꿨습니다',
  '포트폴리오보다 중요한 건 꾸준함',
  '[임시저장] 수료생 인터뷰 초안',
] as const;

export const BOARD_TITLES = [
  '오늘 배운 useEffect 정리해 봤어요',
  '팀 프로젝트 주제 추천 부탁드려요',
  'Next.js App Router 질문 있습니다',
  '스터디원 모집합니다 (알고리즘)',
  '개발자 커리어 고민 나눠요',
  'Git 충돌 해결 팁 공유',
  '타입스크립트 제네릭 너무 어려워요',
  '면접 후기 공유합니다',
  '추천하는 개발 서적 있나요?',
  '첫 PR 머지됐어요!',
  'CSS 레이아웃 꿀팁',
  '주말에 같이 코딩하실 분',
  '테스트 코드 어디서부터 시작하나요',
  '탈퇴한 회원이 남긴 글',
  '운영 정책 위반으로 숨김 처리된 글',
] as const;

/** 게시판 신고 4건 (seed-texts.md "신고"). post는 BOARD_TITLES 순번(1부터), comment는 그 글의 댓글 순번(1부터) */
export const BOARD_REPORTS = [
  {
    post: 12,
    comment: null,
    reporter: '새벽커밋',
    status: 'PENDING',
    reason:
      '외부 화상 모임을 모집하는 글인데, 커뮤니티에서 모집해도 되는 내용인지 확인 부탁드립니다.',
  },
  {
    post: 12,
    comment: 1,
    reporter: '버그헌터',
    status: 'PENDING',
    reason:
      '수강생끼리 모이는 글에 수강생이 아닌 분이 참여를 요청하고 있어 확인이 필요해 보입니다.',
  },
  {
    post: 15,
    comment: null,
    reporter: '타입스크립트',
    status: 'APPROVED',
    reason:
      '공부와 관계없는 중고 물품 판매 글입니다. 비슷한 글이 반복해서 올라오는 것 같아 신고합니다.',
  },
  {
    post: 5,
    comment: null,
    reporter: '일반회원',
    status: 'REJECTED',
    reason: '수업과 관계없는 개인적인 고민 글이라 게시판 성격에 맞지 않는 것 같습니다.',
  },
] as const;

export const COMMENT_TEXTS = [
  '정리 감사합니다! 많이 배워 갑니다.',
  '저도 같은 고민 했어요.',
  '공식 문서 해당 부분 같이 보면 좋아요.',
  '참여하고 싶어요!',
  '좋은 팁이네요 👍',
  '저는 이렇게 해결했어요. 한번 시도해 보세요.',
  '응원합니다!',
] as const;

export const INQUIRIES = [
  { type: 'APPLY', content: '포트폴리오가 없어도 지원할 수 있나요?' },
  { type: 'APPLY', content: '신청 후 결과는 언제 알 수 있나요?' },
  { type: 'CURRICULUM', content: '프론트엔드 과정에서 백엔드 내용도 배우나요?' },
  { type: 'CURRICULUM', content: '수업은 온라인으로도 들을 수 있나요?' },
  { type: 'COST', content: '교육비 지원 제도가 있는지 궁금합니다.' },
  { type: 'COST', content: '중도 하차 시 비용은 어떻게 되나요?' },
  { type: 'ETC', content: '수료 후 취업 연계 프로그램이 있나요?' },
  { type: 'ETC', content: '노트북을 지참해야 하나요?' },
] as const;

export const SPECIAL_SCHEDULES = [
  '현직자 초청 특강',
  '코드 리뷰 세미나',
  '취업 준비 특강',
] as const;
export const PROJECT_SCHEDULES = ['2차 팀 프로젝트 킥오프', '2차 팀 프로젝트 발표'] as const;
export const COMMON_HOLIDAYS = ['T/O Camp 창립기념일', '시설 점검일'] as const;

export const ASSIGNMENT_TITLES = [
  '반응형 소개 페이지 만들기',
  'REST API 연동 게시판',
  '테스트 코드 작성하기',
] as const;

export const TEAM_IDEAS = [
  { name: '커밋요정', projectName: '모여봐', topic: '동네 소모임 일정 조율 서비스' },
  { name: null, projectName: '오늘의 냉장고', topic: '남은 재료로 레시피를 추천하는 서비스' },
  { name: '새벽배포단', projectName: '책갈피', topic: '독서 기록과 문장 공유 서비스' },
  { name: '버그사냥꾼', projectName: '걸음', topic: '산책 코스 기록과 추천 서비스' },
] as const;

export const TEAM_ROLES = ['팀장', '개발', '디자인, 개발', '기획, 개발', '개발'] as const;

export const TEAM_MEMO = '주 1회 멘토링 진행. 역할 분담이 잘 되어 있고 일정 관리만 확인하면 됨.';

export const SAMPLE_ESSAY =
  '웹 화면을 직접 만들어 보면서 개발에 흥미를 느꼈습니다. 혼자 공부하며 부족했던 협업 경험을 쌓고 싶어 지원합니다.';

export const toHtml = (text: string): string => `<p>${text}</p>`;
