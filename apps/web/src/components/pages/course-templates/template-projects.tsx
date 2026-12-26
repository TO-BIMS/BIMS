import { Badge, CohortBadge, Icon } from '@repo/ui';

import { CheckList } from './check-list';
import { SectionTitle } from './section-title';

type ProjectExample = { name: string; badge: string; description: string; image: string };

export type Project = {
  weeks: string;
  title: string;
  description: string;
  methods: string[];
  results: string[];
  examples: ProjectExample[];
};

// 진행 방식 3개(팀 구성, 주기, 리뷰·발표)의 순서가 모든 과정에서 같다
const METHOD_ICONS = ['users', 'calendar', 'message-square'] as const;

const ProjectExampleCard = ({ example }: { example: ProjectExample }) => (
  <li className="overflow-hidden rounded-md border-1 border-border-dark">
    {/* 이름과 설명이 바로 아래에 있어 이미지는 장식으로 둔다 */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={`/assets/template/${example.image}`}
      alt=""
      loading="lazy"
      className="h-260 w-full bg-bg-surface object-cover"
    />
    <div className="p-16">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h4 className="text-15 leading-[22px] font-bold text-text-inverse">{example.name}</h4>
        <CohortBadge badge={example.badge} />
      </div>
      <p className="mt-6 text-13 leading-[20px] break-keep text-text-inverse-muted">
        {example.description}
      </p>
    </div>
  </li>
);

const ProjectCard = ({ project, order }: { project: Project; order: number }) => (
  <li className="grid grid-cols-1 gap-24 rounded-lg border-1 border-border-brand bg-bg-dark p-24 md:grid-cols-[518fr_568fr] md:gap-40 md:p-36">
    <div className="break-keep">
      <div className="flex items-center gap-14">
        <span
          aria-hidden
          className="flex size-52 shrink-0 items-center justify-center rounded-full bg-action-primary text-21 font-bold text-text-inverse md:text-24"
        >
          {order}
        </span>
        <Badge tone="dark" size="md">
          {project.weeks}
        </Badge>
      </div>
      <h3 className="mt-20 font-ibm-plex text-21 leading-[30px] font-bold text-text-inverse md:text-24 md:leading-[36px]">
        {project.title}
      </h3>
      <p className="mt-4 text-15 leading-[25px] text-text-inverse-muted">{project.description}</p>
      <ul className="mt-20 flex flex-col gap-x-24 gap-y-10 text-14 leading-[20px] text-text-inverse md:flex-row md:flex-wrap">
        {project.methods.map((method, index) => (
          <li key={method} className="flex items-center gap-6">
            <Icon type={METHOD_ICONS[index]!} className="size-18 shrink-0 text-action-secondary" />
            {method}
          </li>
        ))}
      </ul>
      <CheckList
        items={project.results}
        className="mt-20 rounded-md border-1 border-border-dark bg-bg-dark-card px-20 py-18 text-text-inverse md:grid-cols-2"
        iconClassName="text-action-secondary"
      />
    </div>
    <div>
      <p className="text-13 leading-[20px] font-bold text-text-inverse-muted">
        이전 기수 프로젝트 예시
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-12 md:grid-cols-2">
        {project.examples.map((example) => (
          <ProjectExampleCard key={example.name} example={example} />
        ))}
      </ul>
    </div>
  </li>
);

export const TemplateProjects = ({ projects }: { projects: Project[] }) => (
  <section>
    <SectionTitle eyebrow="PROJECTS" title="팀 프로젝트 2회, 이렇게 진행합니다" />
    <ol className="mt-20 flex flex-col gap-24">
      {projects.map((project, index) => (
        <ProjectCard key={project.title} project={project} order={index + 1} />
      ))}
    </ol>
  </section>
);
