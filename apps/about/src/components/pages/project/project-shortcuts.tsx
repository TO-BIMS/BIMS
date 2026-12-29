import { Card } from '@/components/ui';

const SHORTCUTS = [
  { href: '#plan', title: '기획과 일정', text: '기획 과정, 기획 문서, 개발 일정' },
  { href: '#design', title: '설계와 기술', text: '기술 스택, 아키텍처, 디자인 시스템' },
  { href: '#security', title: '보안', text: '계정, 본인 확인, 파일, 악용 막기' },
  { href: '#development', title: '개발 방법', text: 'AI 활용, GitHub 협업, CI/CD' },
  { href: '#decisions', title: '의사결정과 문제 해결', text: '주요 의사결정, 문제 해결 사례' },
];

/** 같은 페이지의 묶음으로 가는 카드 5개 */
export const ProjectShortcuts = () => (
  <ul className="grid gap-20 md:grid-cols-2 md:gap-28 min-[1280px]:grid-cols-3 min-[1600px]:grid-cols-5 min-[1600px]:gap-20">
    {SHORTCUTS.map((shortcut) => (
      <li key={shortcut.href}>
        <a href={shortcut.href} className="group block h-full">
          <Card className="flex h-full items-center justify-between gap-12 md:pr-36 md:pb-36 md:pl-40 min-[1600px]:pr-24 min-[1600px]:pl-28">
            <span className="flex flex-col gap-4 md:gap-6">
              <span className="font-ibm-plex text-18 leading-[28px] font-bold text-text-primary group-hover:underline md:text-24 md:leading-[36px]">
                {shortcut.title}
              </span>
              <span>{shortcut.text}</span>
            </span>
            <span
              aria-hidden="true"
              className="flex size-44 shrink-0 items-center justify-center rounded-full bg-action-dark font-bold text-text-inverse md:size-48"
            >
              ↓
            </span>
          </Card>
        </a>
      </li>
    ))}
  </ul>
);
