import { Card } from '@/components/ui';

const CASES = [
  {
    problem: '다른 관리자가 고친 값이 되돌아가는 문제',
    cause: '이름만 고쳐도 창을 열 때의 옛 전화번호까지 함께 저장했습니다.',
    solution: '직접 고친 칸만 보내게 바꿨습니다.',
  },
  {
    problem: '버튼을 빠르게 두 번 누르면 요청이 두 번 가는 문제',
    cause: '버튼이 비활성으로 바뀌는 시점이 두 번째 클릭보다 늦었습니다.',
    solution: '상태를 바로 알리게 바꿔 다음 클릭 전에 버튼을 막았습니다.',
  },
  {
    problem: '배포한 게시판만 열리지 않는 문제',
    cause: '본문을 안전하게 거르는 라이브러리의 하위 패키지를 배포 환경에서 불러오지 못했습니다.',
    solution: '호환되는 버전으로 고정했습니다.',
  },
];

const BOX_CLASS =
  'flex flex-col gap-2 rounded-[14px] px-16 py-14 text-text-primary md:gap-6 md:rounded-[20px] md:p-24';

/** 문제 해결 사례 3개 (문제 → 원인 → 해결) */
export const ProblemCases = () => (
  <ul className="flex flex-col gap-20 md:gap-28">
    {CASES.map((problemCase) => (
      <li key={problemCase.problem}>
        <Card className="flex flex-col gap-16 md:gap-24">
          <div className="flex flex-col gap-2 md:gap-6">
            <p className="font-bold">문제</p>
            <h4 className="font-ibm-plex text-18 leading-[28px] font-bold text-text-primary md:text-24 md:leading-[36px]">
              {problemCase.problem}
            </h4>
          </div>
          <div className="grid gap-12 md:grid-cols-2 md:gap-20">
            <div className={`${BOX_CLASS} bg-bg-brand`}>
              <p className="font-bold text-text-secondary">원인</p>
              <p>{problemCase.cause}</p>
            </div>
            <div className={`${BOX_CLASS} bg-brand-lavender-200`}>
              <p className="font-bold">해결</p>
              <p>{problemCase.solution}</p>
            </div>
          </div>
        </Card>
      </li>
    ))}
  </ul>
);
