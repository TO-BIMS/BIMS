import { cn } from '@repo/ui';

const STEPS = [
  { title: '신청서 제출', description: '지금 이 화면' },
  { title: '신청 완료 메일', description: '제출 직후 발송' },
  { title: '합격 · 불합격 안내', description: '이메일로 결과 안내' },
  { title: '수강 확정', description: '합격 메일의 초대 링크로' },
];

export const ApplySteps = () => (
  <section className="rounded-lg border-1 border-border-default bg-bg-surface p-24">
    <h2 className="text-16 leading-[24px] font-bold text-text-primary">
      신청 후 이렇게 진행됩니다
    </h2>
    <ol className="mt-18 flex flex-col gap-18">
      {STEPS.map(({ title, description }, index) => (
        <li key={title} className="flex gap-14">
          <span
            className={cn(
              'flex size-28 shrink-0 items-center justify-center rounded-full text-13 font-bold',
              index === 0 ? 'bg-action-primary text-text-inverse' : 'bg-bg-brand text-text-link',
            )}
          >
            {index + 1}
          </span>
          <div>
            <p className="text-15 leading-[22px] font-bold text-text-primary">{title}</p>
            <p className="text-13 leading-[20px] text-text-secondary">{description}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);
