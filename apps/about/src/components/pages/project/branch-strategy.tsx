import type { CardItem } from './card-list';
import { FlowCards } from './flow-cards';
import { ReasonCards } from './reason-cards';
import { SubSection } from './sub-section';

const FLOWS: { title: string; label: string; items: CardItem[] }[] = [
  {
    title: '브랜치 전략',
    label: 'Feature → dev → main',
    items: [
      {
        label: 'Feature',
        title: '기능을 만드는 브랜치',
        text: '항상 dev에서 만듭니다. PR은 Draft로 먼저 열고, CI 통과를 확인한 뒤 리뷰를 요청합니다.',
      },
      {
        label: 'dev',
        title: '모아서 확인하는 브랜치',
        text: '팀원의 PR은 1명 이상 승인해야 병합합니다. 승인 뒤 코드가 바뀌면 다시 승인받습니다.',
      },
      {
        label: 'main',
        title: '서비스하는 브랜치',
        text: 'PM만 dev에서 병합합니다. 운영 배포도 PM이 승인해야 시작됩니다.',
      },
    ],
  },
  {
    title: '기능 개발',
    label: '기능 브랜치 → dev',
    items: [
      {
        label: 'Husky',
        title: 'push 전 검사',
        text: 'ESLint와 바뀐 부분의 단위 테스트를 내 PC에서 먼저 돌립니다. 실패하면 push가 멈춥니다.',
      },
      {
        label: 'GitHub Actions',
        title: 'CI와 Preview',
        text: 'PR마다 린트, 타입, 단위 테스트를 검사하고, 바뀐 앱을 임시 주소로 배포합니다. 공통 UI가 바뀌면 Storybook도 빌드합니다.',
      },
      {
        label: 'Vercel',
        title: 'Staging 배포',
        text: 'dev에 병합하면 사용자 홈페이지를 확인용 주소에 배포합니다. 운영에 반영하기 전에 여기서 먼저 확인합니다.',
      },
    ],
  },
  {
    title: '운영 반영',
    label: 'dev → main',
    items: [
      {
        label: 'Playwright',
        title: 'E2E 검사',
        text: 'Staging에 실제 브라우저로 접속해 홈 화면이 열리는지 확인합니다. 통과해야 병합할 수 있습니다.',
      },
      {
        label: 'GitHub Environments',
        title: 'PM 승인',
        text: 'main에 병합해도 바로 배포되지 않습니다. PM이 승인해야 다음 단계로 넘어갑니다.',
      },
      {
        label: 'Vercel',
        title: 'Production 배포',
        text: '바뀐 앱만 운영에 배포하고, 결과를 Discord로 알립니다.',
        tone: 'brand',
      },
    ],
  },
];

const REASONS = [
  {
    title: 'push 전 검사를 가볍게 둔 이유',
    points: [
      {
        title: '개발 피로도 줄이기',
        text: 'push할 때마다 전체 테스트를 돌리면 기다리는 시간이 길어져 개발 경험(DX)이 나빠집니다. 그래서 문법 오류와 바뀐 부분만 먼저 확인하고, 전체 검사는 CI에 맡겼습니다.',
      },
      {
        title: 'CI 실패와 비용 줄이기',
        text: '간단한 오류를 push 전에 잡으면 CI가 불필요하게 실패하고 다시 도는 일이 줄어듭니다. 그만큼 서버 비용도 아끼려는 전략입니다.',
      },
    ],
  },
  {
    title: 'Staging을 홈페이지에만 둔 이유',
    points: [
      {
        title: '사용자 홈페이지',
        text: '고객사의 회원이 쓰는 서비스입니다. 실무라고 가정하고, 바로 운영에 올리지 않고 Staging에서 QA/QC를 거친 뒤 반영하는 과정을 연습했습니다.',
      },
      {
        title: '관리자 시스템',
        text: 'BIMS는 개발을 모두 마친 뒤 고객사에 납품하는 제품입니다. 그래서 Staging을 따로 두지 않고, PR마다 만드는 Preview로 확인했습니다.',
      },
    ],
  },
  {
    title: '개발과 운영의 데이터를 나눈 이유',
    points: [
      {
        title: '운영 데이터 보호',
        text: '내 PC와 Preview, Staging은 개발용 DB를, 운영 사이트는 운영용 DB를 씁니다. 개발하다 실수해도 운영 사이트의 회원과 신청 정보에는 영향을 주지 않습니다.',
      },
      {
        title: '실수를 막는 장치',
        text: '개발 중에 예시 데이터를 채우는 명령은 개발용 DB인지 먼저 확인하고, 아니면 멈춥니다. 이미지와 포트폴리오를 담는 파일 저장소도 개발용과 운영용으로 나눴습니다.',
      },
    ],
  },
  {
    title: '데모를 24시간마다 초기화하는 이유',
    points: [
      {
        title: '처음 보여 드리려던 모습 지키기',
        text: '팀원들은 이 데모를 이력서와 포트폴리오에 첨부합니다. 여러 채용 담당자가 시연하며 계정과 게시글을 바꾸면 처음 모습이 사라지기 때문에, 매일 예시 데이터로 되돌립니다.',
      },
      {
        title: '초기화 전까지 지키는 isDemo',
        text: '하루 안에 누군가 데모 계정을 지우면 다음 방문자가 로그인할 수 없습니다. 그래서 데모 계정에 isDemo 표시를 두고, 비밀번호와 이메일 변경, 삭제를 서버에서 막습니다.',
      },
    ],
  },
  {
    title: '봇 전용 Discord 알림방 2개',
    points: [
      {
        title: 'PR 알림방',
        text: '리뷰 요청, 승인, 병합을 웹훅으로 보내고, 확인할 사람을 멘션합니다. 꼭 필요한 알림만 남기려고 Draft PR과 댓글, CI 실패는 뺐습니다.',
      },
      {
        title: '배포 알림방',
        text: 'Staging, Storybook, Production 배포의 성공과 실패를 웹훅으로 팀 전체에 알립니다. 성공하면 주소도 함께 보냅니다.',
      },
    ],
  },
];

/** 브랜치 전략과 CI/CD */
export const BranchStrategy = () => (
  <div className="flex flex-col gap-40 md:gap-44">
    {FLOWS.map((flow) => (
      <SubSection key={flow.title} title={flow.title} label={flow.label}>
        <FlowCards items={flow.items} />
      </SubSection>
    ))}
    <ReasonCards reasons={REASONS} />
  </div>
);
