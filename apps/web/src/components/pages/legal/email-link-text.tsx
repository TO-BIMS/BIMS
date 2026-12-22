const EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

/** 본문 속 이메일만 mailto 링크로 바꾼다 */
export const EmailLinkText = ({ text }: { text: string }) =>
  // 괄호로 묶은 정규식으로 나누면 홀수 번째가 이메일이다
  text.split(EMAIL).map((part, index) =>
    index % 2 === 1 ? (
      <a key={part} href={`mailto:${part}`} className="text-text-link underline">
        {part}
      </a>
    ) : (
      part
    ),
  );
