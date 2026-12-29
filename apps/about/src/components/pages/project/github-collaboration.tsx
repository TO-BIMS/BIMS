import type { CardItem } from './card-list';
import { FlowCards } from './flow-cards';
import { ReasonCards } from './reason-cards';
import { SubSection } from './sub-section';

const STEPS: CardItem[] = [
  {
    label: 'GitHub Issues',
    title: '작업 등록',
    text: '기능과 버그를 정해 둔 양식으로 등록하고 담당자를 정합니다. 할 일은 체크리스트로 나눠 적습니다.',
  },
  {
    label: 'GitHub Projects',
    title: '타임라인으로 일정 공유',
    text: '시작일과 종료일을 막대로 보여 주는 타임라인에서 누가 무엇을 언제까지 하는지 함께 봅니다.',
  },
  {
    label: 'Pull Request',
    title: '병합하면 자동으로 완료',
    text: 'PR에 Issue 번호를 적어 연결합니다. dev에 병합하면 Issue가 닫히고 프로젝트의 상태도 완료로 바뀝니다.',
  },
];

const REASONS = [
  {
    title: '따로 보고하지 않아도 보이는 진행 상황',
    points: [
      {
        title: '자동으로 바뀌는 상태',
        text: 'Issue 80개 이상을 한 프로젝트에 모았습니다. 상태는 GitHub 자동화로 옮겨서, 각자 진행 상황을 고쳐 적거나 따로 보고하는 일을 줄였습니다.',
      },
      {
        title: '기록으로 남는 협업',
        text: 'PR 460개 이상을 병합하며 바꾼 내용과 확인한 결과를 본문에 남겼습니다. 왜 이렇게 만들었는지 나중에도 Issue와 PR에서 찾을 수 있습니다.',
      },
    ],
  },
];

/** GitHub로 협업한 방법 */
export const GithubCollaboration = () => (
  <div className="flex flex-col gap-40 md:gap-44">
    <SubSection title="작업 흐름" label="Issue → 타임라인 → PR">
      <FlowCards items={STEPS} />
    </SubSection>
    <ReasonCards reasons={REASONS} />
  </div>
);
