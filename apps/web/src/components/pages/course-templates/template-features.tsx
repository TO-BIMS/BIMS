import { Icon } from '@repo/ui';

export type Feature = { title: string; description: string };

// 세 과정 모두 특징 3개의 주제와 순서가 같다
const FEATURE_ICONS = ['monitor', 'users', 'check-square'] as const;

export const TemplateFeatures = ({ features }: { features: Feature[] }) => (
  <ol className="grid grid-cols-1 gap-24 md:grid-cols-3">
    {features.map((feature, index) => (
      <li
        key={feature.title}
        className="rounded-lg border-2 border-border-brand bg-bg-surface p-22 md:p-32"
      >
        <span className="flex size-48 items-center justify-center rounded-md bg-action-primary text-text-inverse">
          <Icon type={FEATURE_ICONS[index]!} className="size-24" />
        </span>
        <h2 className="mt-20 flex gap-10 font-ibm-plex text-21 leading-[32px] font-bold break-keep text-text-primary md:text-24 md:leading-[36px]">
          <span aria-hidden className="text-action-primary">
            {index + 1}
          </span>
          {feature.title}
        </h2>
        <p className="mt-10 text-17 leading-[27px] break-keep text-text-link">
          {feature.description}
        </p>
      </li>
    ))}
  </ol>
);
