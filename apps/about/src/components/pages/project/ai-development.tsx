import { CardList } from './card-list';
import { ReasonCards } from './reason-cards';
import { SubSection } from './sub-section';

const TASKS = [
  {
    label: '문서 작성',
    title: '기획서와 기능 명세',
    text: '팀이 정한 내용을 콘텐츠 기획서, 개발 컨벤션, 기능 명세로 정리했습니다.',
  },
  {
    label: '디자인 생성',
    title: '와이어프레임과 시안',
    text: '화면설계서 브리프를 바탕으로 와이어프레임과 이 소개 사이트의 시안을 만들었습니다.',
  },
  {
    label: '코드 작성',
    title: '화면, API, 테스트',
    text: '기능 명세를 먼저 읽고 구현한 뒤, 명세의 완료 기준으로 결과를 확인했습니다.',
  },
];

const RULES = [
  {
    label: 'CLAUDE.md · AGENTS.md',
    title: '항상 지키는 규칙',
    text: '작업 순서와 코드 구조, 하지 말아야 할 일을 적었습니다. 작업을 시작할 때마다 자동으로 읽습니다.',
  },
  {
    label: '.claude/rules/',
    title: '폴더별 규칙 17개',
    text: '매번 전체 기획서를 읽으면 토큰이 낭비됩니다. 그래서 작업할 기능의 규칙과 명세만 읽게 해, 토큰 소모를 줄이고 작업 속도를 높이려 했습니다.',
  },
  {
    label: 'wireframe-brief.md',
    title: '화면의 기준',
    text: '화면마다 들어갈 요소와 상태, 문구를 정리했습니다.',
  },
  {
    label: 'docs/specs/',
    title: '기능 명세 22개',
    text: '기능별 규칙과 API, 완료 기준을 적었습니다. 코드를 쓰기 전에 먼저 읽습니다.',
  },
];

const REASONS = [
  {
    title: '같은 코드를 쓰게 한 규칙',
    points: [
      {
        title: '팀 컨벤션',
        text: '폴더 구조와 이름 짓는 방법, 코드를 두는 위치를 규칙으로 정했습니다. 팀원 각자의 에이전트가 같은 구조의 코드를 쓰게 했습니다.',
      },
      {
        title: '결과는 검사로 확인',
        text: '규칙 문서만으로는 강제할 수 없습니다. 그래서 ESLint와 테스트, CI 검사로 결과를 한 번 더 확인했습니다.',
      },
    ],
  },
  {
    title: '“PM과 협의가 필요합니다”',
    points: [
      {
        title: '기획을 바꿔야 할 때',
        text: '기획에서 놓친 예외 상황을 만나 API나 데이터, 정책을 바꿔야 하면, 에이전트가 그 부분의 작업을 멈추고 PM에게 물을 내용을 정리합니다.',
      },
      {
        title: '다른 팀원의 코드에 영향을 줄 때',
        text: '공용 코드나 라이브러리, 다른 팀원의 화면과 맞물린 코드를 바꿔야 할 때도 멈춥니다. 서로의 코드를 모르게 고치는 일을 막기 위해서입니다.',
      },
    ],
  },
];

/** AI와 함께 개발한 방법 */
export const AiDevelopment = () => (
  <div className="flex flex-col gap-40 md:gap-44">
    <SubSection title="Claude Code에 맡긴 일">
      <CardList columns={3} items={TASKS} />
    </SubSection>
    <SubSection title="AI가 읽는 규칙과 문서" label="하네스 엔지니어링">
      <CardList columns={4} size="narrow" items={RULES} />
    </SubSection>
    <ReasonCards reasons={REASONS} />
  </div>
);
