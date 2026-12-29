import type { ContentGroup } from '@/components/ui';

import { AiDevelopment } from './ai-development';
import { Architecture } from './architecture';
import { BranchStrategy } from './branch-strategy';
import { CardList } from './card-list';
import { GithubCollaboration } from './github-collaboration';
import { KeyDecisions } from './key-decisions';
import { NameMeanings } from './name-meanings';
import { PlanningProcess } from './planning-process';
import { ProblemCases } from './problem-cases';
import { Schedule } from './schedule';
import { Subdomains } from './subdomains';
import { TechStack } from './tech-stack';
import { TwoInOne } from './two-in-one';

const AUDIENCES = [
  {
    title: '부트캠프 운영진',
    text: '실제로 쓸 수 있는 운영 도구와 사용자 경험을 제안합니다.',
  },
  {
    title: '부트캠프 수강생',
    text: '신청부터 후기 확인, 수강 중 소통까지 막힘없는 경험을 만듭니다.',
  },
  {
    title: '우리 팀',
    text: '실제 납품 가능성을 열어 두고 운영 현실에 맞춰 만들며 실무와 비슷한 경험을 쌓았습니다.',
  },
];

const ADOPTION_STEPS = [
  { title: '1. 템플릿 제공', text: '정형화된 레이아웃과 기능을 제공합니다.' },
  {
    title: '2. 맞춤 디자인 · 기능',
    text: '고객사와 협업해 스타일과 필요한 CMS 기능을 더합니다.',
  },
  {
    title: '3. 고객사 이름 · 로고',
    text: 'T/O Camp 자리에 고객사의 이름과 로고가 들어갑니다.',
  },
];

const DESIGN_SYSTEM = [
  {
    title: 'Figma와 코드를 같은 값으로',
    text: 'Figma Variables에서 정한 색과 모서리 값을 JSON으로 내보내고, 스크립트로 Tailwind 설정으로 바꿨습니다.',
  },
  {
    title: '공통 컴포넌트',
    text: '버튼, 입력칸, 모달을 공용 패키지로 만들고 Storybook에 정리해 3개의 앱이 함께 씁니다.',
  },
];

const OPERATION_DESIGNS = [
  {
    title: '동시에 처리해도 한 번만',
    text: "관리자 2명이 같은 신청을 동시에 승인해도 한 번만 처리됩니다. 늦은 쪽에는 '이미 처리된 신청입니다.'라고 알려 줍니다.",
  },
  {
    title: '출결은 서버가 판정',
    text: '출석과 지각은 휴대폰 시간이 아니라 서버 시간으로 판정합니다.',
  },
];

const ADMIN_PROTECTION = [
  {
    title: '연속으로 틀리면 15분 차단',
    text: '같은 IP에서 비밀번호를 3회 연속 틀리면 관리자 로그인을 15분간 막습니다. 같은 사무실의 동료까지 막힐 수 있어, 영구 차단 대신 시간이 지나면 풀리게 했습니다. 실제 서비스에서는 2단계 인증도 검토해야 합니다.',
  },
  {
    title: '계정에 맞춘 로그인 정책',
    text: '관리자 계정은 보안을 위해 한 곳에서만 로그인됩니다. 회원은 PC에 QR을 띄우고 휴대폰으로 스캔해야 해서 여러 기기에서 로그인할 수 있습니다. 여러 사람이 함께 쓰는 데모 관리자 계정은 예외입니다.',
  },
  {
    title: '권한과 기록',
    text: '권한은 화면뿐 아니라 서버에서도 확인하고, 관리자의 변경 작업은 감사 로그에 남깁니다.',
  },
];

const EMAIL_VERIFICATION = [
  {
    title: '처음에는 왜 넣지 않았나요',
    text: '메일 무료 한도가 하루 100통이라, 인증번호까지 보내면 다른 기능을 시연할 메일이 부족해질 수 있었습니다.',
  },
  {
    title: '왜 다시 넣었나요',
    text: '마지막 멘토링에서 보안에 들이는 노력이 더 중요해졌다는 조언을 듣고 넣기로 했습니다. 그날 보낸 메일이 70통이 되면 인증번호 발송을 멈춰, 합격 메일이 나갈 몫을 남깁니다.',
  },
  {
    title: '무엇을 막나요',
    text: '초대 링크를 다른 사람이 얻어도 신청한 메일로 받은 번호가 없으면 수강을 확정할 수 없습니다. 인증번호는 10분 동안만 쓸 수 있고, 5번 틀리면 새로 받아야 합니다.',
  },
];

const FILE_PROTECTION = [
  {
    title: '비공개 저장소에 보관',
    text: '포트폴리오는 주소를 알아도 열 수 없는 비공개 저장소에 둡니다. 권한이 있는 관리자가 열 때만 5분 동안 쓸 수 있는 주소를 만듭니다.',
  },
  {
    title: '결과가 나오면 자동 삭제',
    text: '합격이나 불합격으로 처리하면 포트폴리오 파일을 자동으로 지웁니다.',
  },
  {
    title: '파일 내용까지 두 번 검사',
    text: '이름만 pdf로 바꾼 파일을 걸러 내기 위해 파일 내용을 확인합니다. 화면을 거치지 않고 보낸 파일도 막도록 서버에서 한 번 더 검사합니다.',
  },
];

const ABUSE_PREVENTION = [
  {
    title: '반복 제출 막기',
    text: '신청과 문의는 각각 10분에 5번, 커뮤니티 글은 10분에 5개, 댓글은 10개까지 받습니다. 넘으면 몇 분 뒤에 다시 할 수 있는지 알려 줍니다.',
  },
  {
    title: '봇 거르기',
    text: '신청과 문의에는 사람에게 보이지 않는 칸을 두어 자동 입력 봇을 거릅니다.',
  },
];

const BROWSER_PROTECTION = [
  {
    label: 'HttpOnly · Secure · SameSite=Lax',
    title: '로그인 쿠키 지키기',
    text: '화면에 심은 스크립트(XSS)가 로그인 쿠키를 읽지 못하고, 쿠키는 HTTPS로만 보냅니다. 다른 사이트가 몰래 보낸 요청에는 쿠키를 빼되, 초대 링크로 들어온 회원의 로그인은 유지합니다.',
  },
  {
    label: 'sanitizeHTML',
    title: '본문의 스크립트 지우기',
    text: '커뮤니티 글과 뉴스, 인터뷰의 본문은 저장할 때와 보여 줄 때 두 번 스크립트를 지웁니다. 누군가 글에 스크립트를 심어도 다른 사람의 화면에서 실행되지 않게 합니다.',
  },
  {
    label: 'X-Frame-Options · CSP frame-ancestors',
    title: '화면 끼워 넣기 막기',
    text: '다른 사이트가 우리 화면을 몰래 끼워 넣어 클릭을 유도하는 클릭재킹을 막습니다. 스크립트까지 제한하는 CSP는 방문 분석과 에러 수집 도구에 맞춘 설정이 더 필요해, 이번에는 넣지 않았습니다.',
  },
  {
    label: 'Permissions-Policy',
    title: '카메라는 QR 출결에서만',
    text: '쓰지 않는 카메라, 마이크, 위치 권한은 모두 끕니다. QR을 스캔하는 출결 페이지에서만 카메라를 열었습니다.',
  },
  {
    label: 'Cache-Control: no-store',
    title: '개인정보는 저장하지 않기',
    text: '회원과 수강생의 정보가 담긴 응답은 브라우저에 저장하지 않습니다. 마이페이지는 열 때마다 서버에서 최신 정보를 가져옵니다.',
  },
  {
    label: 'HSTS · Referrer-Policy · nosniff',
    title: '주소와 파일 형식 지키기',
    text: 'HTTP로 들어와도 HTTPS로 연결합니다. 초대 링크의 전체 주소를 다른 사이트에 알리지 않고, 브라우저가 파일 형식을 추측해 실행하지 못하게 합니다.',
  },
];

const PONYTAIL = [
  {
    title: '왜 골랐나요',
    text: 'AI는 요청하지 않은 옵션이나 나중에 쓸 코드까지 미리 만들 때가 많습니다. 팀원이 읽고 고치기 쉬운 코드를 위해, 필요한 만큼만 만들게 하는 Claude Code 플러그인 Ponytail을 골랐습니다.',
  },
  {
    title: '어떻게 적용했나요',
    text: '저장소 설정에 넣어 팀원 모두가 같은 규칙으로 개발했습니다. PR을 열기 전에 지울 코드가 있는지 확인하고, 그 결과를 PR에 적었습니다.',
  },
  {
    title: '어떤 효과가 있었나요',
    text: 'PR 190개 이상에 확인 결과를 남겼습니다. 두 앱에 따로 있던 파일 삭제 코드를 하나로 합치고, 확인창 3곳에 반복된 취소 버튼을 하나로 줄였습니다.',
  },
];

const NEXT_PLANS = [
  {
    title: '관리자 로그인',
    text: '지금은 연속으로 실패하면 잠시 막습니다. 실제 서비스에서는 2단계 인증을 검토해야 합니다.',
  },
  { title: '출결 연동', text: '정부 기관 출결 앱과의 연동은 구현하지 않았습니다.' },
  {
    title: '다음 계획',
    text: '수강생 과제 제출, 관리자 시스템 모바일 지원, 비밀번호 찾기',
  },
];

/** 프로젝트 본문의 묶음 6개, 항목 22개 (ABT-03). 목차도 이 순서로 만든다 */
export const PROJECT_GROUPS: ContentGroup[] = [
  {
    id: 'intro',
    title: '프로젝트 소개',
    items: [
      {
        id: 'why',
        title: '왜 만들었나요',
        description:
          '수강신청을 직접 해 본 경험에서 출발해, 프로젝트가 끝난 뒤에도 실제 운영 환경에서 쓰일 가능성이 있는 B2B 서비스를 목표로 했습니다.',
        content: <CardList columns={3} tone="soft" items={AUDIENCES} />,
      },
      {
        id: 'two-in-one',
        title: '홈페이지와 운영을 하나로',
        label: '투인원 시스템',
        description:
          '기수를 한 번 등록하면 지원자가 보는 모집 페이지와 운영진이 쓰는 수업 관리가 함께 만들어집니다. 둘은 같은 기수로 1:1로 이어져 정보가 어긋나지 않습니다. 관리자는 어디가 최신인지 고민하지 않아도 됩니다.',
        content: <TwoInOne />,
      },
      {
        id: 'adoption',
        title: '도입 방식',
        content: (
          <div className="flex flex-col gap-24 md:gap-44">
            <CardList columns={3} tone="soft" items={ADOPTION_STEPS} />
            <p className="text-14 leading-[24px] text-text-secondary md:text-16 md:leading-[28px]">
              데모 홈페이지는 어디까지나 데모입니다. 실제 배포는 고객사와 협업한 맞춤 디자인으로
              제작합니다.
            </p>
          </div>
        ),
      },
      { id: 'name', title: 'T/O라는 이름', content: <NameMeanings /> },
    ],
  },
  {
    id: 'plan',
    title: '기획과 일정',
    items: [
      {
        id: 'planning-process',
        title: '기획 과정',
        description: '개발 컨벤션 → 콘텐츠 기획서 → 화면설계서 순서로 만들었습니다.',
        content: <PlanningProcess />,
      },
      {
        id: 'schedule',
        title: '개발 일정',
        description: '2026-12-08 ~ 2026-12-30',
        content: <Schedule />,
      },
    ],
  },
  {
    id: 'design',
    title: '설계와 기술',
    items: [
      { id: 'tech-stack', title: '기술 스택', content: <TechStack /> },
      {
        id: 'architecture',
        title: '아키텍처',
        description: '앱 구성과 데이터 흐름',
        content: <Architecture />,
      },
      {
        id: 'subdomains',
        title: '서브도메인 구성',
        description:
          '도메인 하나(bims.kr)를 서브도메인으로 나눠 서비스, 개발 환경, 이미지, 메일을 분리했습니다.',
        content: <Subdomains />,
      },
      {
        id: 'design-system',
        title: '디자인 시스템',
        content: <CardList columns={2} tone="soft" items={DESIGN_SYSTEM} />,
      },
      {
        id: 'operation',
        title: '운영을 고려한 설계',
        content: <CardList columns={2} tone="soft" items={OPERATION_DESIGNS} />,
      },
    ],
  },
  {
    id: 'security',
    title: '보안',
    items: [
      {
        id: 'admin-protection',
        title: '관리자 계정 보호',
        description: '수강생의 개인정보를 다루는 관리자 계정은 회원 계정보다 엄격하게 지킵니다.',
        content: <CardList columns={3} items={ADMIN_PROTECTION} />,
      },
      {
        id: 'email-verification',
        title: '메일로 본인 확인',
        description: '신청, 문의, 회원가입, 수강 확정에서 메일로 받은 6자리 인증번호를 확인합니다.',
        content: <CardList columns={3} items={EMAIL_VERIFICATION} />,
      },
      {
        id: 'file-protection',
        title: '개인정보와 파일 보호',
        content: <CardList columns={3} items={FILE_PROTECTION} />,
      },
      {
        id: 'abuse-prevention',
        title: '악용 막기',
        content: <CardList columns={2} items={ABUSE_PREVENTION} />,
      },
      {
        id: 'browser-protection',
        title: '브라우저 공격 막기',
        content: <CardList columns={3} items={BROWSER_PROTECTION} />,
      },
    ],
  },
  {
    id: 'development',
    title: '개발 방법',
    items: [
      {
        id: 'ai',
        title: 'AI와 함께 개발한 방법',
        description:
          '팀원 모두 Claude Code를 개발 도구로 썼습니다. AI가 기획한 의도대로 만들도록 규칙과 문서를 먼저 갖췄습니다.',
        content: <AiDevelopment />,
      },
      {
        id: 'ponytail',
        title: '오버엔지니어링을 줄인 방법',
        label: 'Ponytail',
        content: <CardList columns={3} items={PONYTAIL} />,
      },
      {
        id: 'github',
        title: 'GitHub로 협업한 방법',
        description:
          '기능 단위 작업을 Issue로 등록하고, 타임라인에서 일정을 함께 봤습니다. PR을 병합하면 진행 상황도 함께 바뀝니다.',
        content: <GithubCollaboration />,
      },
      {
        id: 'ci-cd',
        title: '브랜치 전략과 CI/CD',
        description:
          '기능 브랜치에서 만들고, dev에 모아 확인한 뒤, main으로 운영에 반영합니다. 검사와 배포는 자동으로 돌아갑니다.',
        content: <BranchStrategy />,
      },
    ],
  },
  {
    id: 'decisions',
    title: '의사결정과 문제 해결',
    items: [
      { id: 'key-decisions', title: '주요 의사결정', content: <KeyDecisions /> },
      { id: 'problem-cases', title: '문제 해결 사례', content: <ProblemCases /> },
      {
        id: 'next-plans',
        title: '한계와 다음 계획',
        content: <CardList columns={3} tone="soft" items={NEXT_PLANS} />,
      },
    ],
  },
];
