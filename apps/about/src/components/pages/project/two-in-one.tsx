import { Card } from '@/components/ui';

const ROWS = [
  {
    when: '기수를 등록하면',
    homepage: '기수 상세 페이지와 신청 폼이 만들어집니다.',
    admin: '같은 기수의 수업 일정과 출결 QR이 만들어집니다.',
  },
  {
    when: '기수 정보를 고치면',
    homepage: '모집 기간과 수업 시간이 새 정보로 바뀝니다.',
    admin: '캘린더와 내일부터의 수업 일정이 함께 바뀝니다.',
  },
  {
    when: '수강을 확정하면',
    homepage: '지원자가 신청한 기수의 수강생이 됩니다.',
    admin: '같은 기수의 수강생 명단에 등록되고, 출결과 보고서로 이어집니다.',
  },
];

/** 홈페이지와 관리자 시스템이 함께 바뀌는 내용. PC는 표, 모바일은 카드 */
export const TwoInOne = () => (
  <>
    <div className="hidden overflow-hidden rounded-[28px] border-1 border-border-brand-subtle md:block">
      <table className="w-full table-fixed text-left text-16 leading-[28px] text-text-primary">
        <thead className="bg-brand-lavender-200">
          <tr>
            <th scope="col" className="w-1/5 px-28 py-20">
              <span className="sr-only">구분</span>
            </th>
            <th scope="col" className="px-28 py-20 font-bold">
              홈페이지
            </th>
            <th scope="col" className="px-28 py-20 font-bold">
              관리자 시스템
            </th>
          </tr>
        </thead>
        <tbody className="divide-y-1 divide-border-brand-subtle">
          {ROWS.map((row) => (
            <tr key={row.when}>
              <th scope="row" className="p-28 align-top text-18 leading-[28px] font-bold">
                {row.when}
              </th>
              <td className="p-28 align-top">{row.homepage}</td>
              <td className="p-28 align-top">{row.admin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <ul className="flex flex-col gap-20 md:hidden">
      {ROWS.map((row) => (
        <li key={row.when}>
          <Card className="flex flex-col gap-12 text-text-primary">
            <h4 className="font-ibm-plex text-18 leading-[28px] font-bold">{row.when}</h4>
            {[
              { title: '홈페이지', text: row.homepage },
              { title: '관리자 시스템', text: row.admin },
            ].map((side) => (
              <div key={side.title} className="rounded-[14px] bg-bg-brand px-16 py-14">
                <p className="mb-2 font-bold">{side.title}</p>
                <p>{side.text}</p>
              </div>
            ))}
          </Card>
        </li>
      ))}
    </ul>
  </>
);
