type AutoNumberProps = { label: string; value: string };

/** 서버가 매기는 차수·팀 번호. 바꿀 수 없어서 입력칸이 아니라 글자로 보여 준다 */
export const AutoNumber = ({ label, value }: AutoNumberProps) => (
  <div className="flex flex-col gap-8 text-15 leading-[22px] font-bold text-text-primary">
    <p>
      {label} <span className="text-13 font-normal text-text-secondary">(자동)</span>
    </p>
    <p className="rounded-[10px] bg-bg-page px-16 py-14 text-text-body">{value}</p>
  </div>
);
