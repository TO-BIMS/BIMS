import { Card } from '@/components/ui';

type Reason = { title: string; points: { title: string; text: string }[] };

/** 판단 이유 카드. 제목 옆(모바일은 아래)에 근거 2개를 둔다 */
export const ReasonCards = ({ reasons }: { reasons: Reason[] }) => (
  <ul className="flex flex-col gap-20 md:gap-28">
    {reasons.map((reason) => (
      <li key={reason.title}>
        <Card
          tone="soft"
          className="grid gap-20 py-28 md:px-44 md:pt-44 md:pb-46 min-[1280px]:grid-cols-[260px_1fr_1fr] min-[1280px]:gap-40"
        >
          <h4 className="font-ibm-plex text-18 leading-[28px] font-bold text-balance md:text-24 md:leading-[36px]">
            {reason.title}
          </h4>
          {reason.points.map((point) => (
            <div key={point.title} className="flex flex-col gap-6 md:gap-8">
              <h5 className="font-ibm-plex text-16 leading-[26px] font-bold md:text-18 md:leading-[28px]">
                {point.title}
              </h5>
              <p>{point.text}</p>
            </div>
          ))}
        </Card>
      </li>
    ))}
  </ul>
);
