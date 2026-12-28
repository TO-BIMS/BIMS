import { cn } from '@repo/ui';

import { Screenshot, type Shot } from '@/components/ui';

export type ScenarioStep = { title: string; text: string; shot: Shot; mobileShot: Shot };

/** 실제로 쓰는 순서대로 이어지는 화면. 5단계는 첫 줄에 2개, 둘째 줄에 3개를 둔다 */
export const ScenarioSteps = ({ steps }: { steps: ScenarioStep[] }) => (
  <ol className="grid gap-20 md:grid-cols-2 md:gap-28 min-[1280px]:grid-cols-6">
    {steps.map((step, index) => (
      <li
        key={step.title}
        className={cn(
          'overflow-hidden rounded-[20px] border-1 border-border-brand-subtle bg-brand-lavender-200 text-text-primary shadow-[0_4px_16px_rgb(0_0_41/0.08)] md:rounded-[24px]',
          steps.length === 5 && index < 2 ? 'min-[1280px]:col-span-3' : 'min-[1280px]:col-span-2',
        )}
      >
        <Screenshot shot={step.shot} mobileShot={step.mobileShot} />
        <div className="flex flex-col gap-4 px-20 pt-20 pb-24 md:gap-6 md:px-28 md:pt-26 md:pb-32">
          <p className="text-14 leading-[24px] font-bold md:text-16 md:leading-[26px]">
            {index + 1}단계
          </p>
          <h4 className="font-ibm-plex text-18 leading-[28px] font-bold md:text-20 md:leading-[30px]">
            {step.title}
          </h4>
          <p className="text-14 leading-[24px] md:text-16 md:leading-[28px]">{step.text}</p>
        </div>
      </li>
    ))}
  </ol>
);
