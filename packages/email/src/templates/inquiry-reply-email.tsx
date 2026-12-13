import { Text } from '@react-email/components';
import type { InquiryType } from '@repo/db/constants';

import { EmailLayout, textStyle } from './email-layout';

// 한국어는 11번 문의 유형, 영어는 콘텐츠 기획서 7.4
const TYPE_LABEL_KO: Record<InquiryType, string> = {
  APPLY: '수강 신청',
  CURRICULUM: '커리큘럼',
  COST: '비용·지원금',
  ETC: '기타',
};
const TYPE_LABEL_EN: Record<InquiryType, string> = {
  APPLY: 'Course application',
  CURRICULUM: 'Curriculum',
  COST: 'Cost and funding',
  ETC: 'Other',
};

// 문의 내용·답변은 사용자가 쓴 여러 줄 글이라 줄바꿈을 유지한다
const multiline = { ...textStyle, whiteSpace: 'pre-wrap' as const };

type Props = { name: string; inquiryType: InquiryType; inquiryContent: string; answer: string };

// 콘텐츠 기획서 7.4 ④ 문의 답변
export const inquiryReplyEmail = ({ name, inquiryType, inquiryContent, answer }: Props) => ({
  subject: '[T/O Camp] 문의하신 내용에 답변드립니다 / Reply to your inquiry',
  body: (
    <EmailLayout
      korean={
        <>
          <Text style={textStyle}>{name}님 안녕하세요, T/O Camp에 문의해 주셔서 감사합니다.</Text>
          <Text style={textStyle}>남겨 주신 문의에 아래와 같이 답변드립니다.</Text>
          <Text style={textStyle}>· 문의 유형: {TYPE_LABEL_KO[inquiryType]}</Text>
          <Text style={multiline}>· 문의 내용: {inquiryContent}</Text>
          <Text style={multiline}>· 답변: {answer}</Text>
        </>
      }
      english={
        <>
          <Text style={textStyle}>Hello {name}, thank you for contacting T/O Camp.</Text>
          <Text style={textStyle}>Here is our reply to your inquiry.</Text>
          <Text style={textStyle}>· Type: {TYPE_LABEL_EN[inquiryType]}</Text>
          <Text style={multiline}>· Your inquiry: {inquiryContent}</Text>
          <Text style={multiline}>· Reply: {answer}</Text>
        </>
      }
    />
  ),
});
