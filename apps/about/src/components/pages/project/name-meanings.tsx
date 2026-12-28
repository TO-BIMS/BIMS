const MEANINGS = [
  { name: '취업 TO', text: '희망하는 포지션에 채용 인원(TO)이 있기를 바라는 마음' },
  { name: 'TEAM ONE', text: '하나의 팀' },
  { name: 'Team Orumi', text: '이스트캠프 프론트엔드 오르미 16기의 오르미' },
];

/** T/O라는 이름의 뜻 3가지 */
export const NameMeanings = () => (
  <ul className="grid gap-24 md:gap-28 min-[1280px]:grid-cols-3">
    {MEANINGS.map((meaning) => (
      <li key={meaning.name} className="flex flex-col gap-4 md:gap-10">
        <h4 className="font-ibm-plex text-26 leading-[38px] font-bold text-brand-periwinkle-500 md:text-36 md:leading-[50px]">
          {meaning.name}
        </h4>
        <p className="text-14 leading-[24px] text-text-primary md:text-16 md:leading-[28px]">
          {meaning.text}
        </p>
      </li>
    ))}
  </ul>
);
