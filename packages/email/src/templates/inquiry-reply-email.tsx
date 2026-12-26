import { Text } from '@react-email/components';
import type { InquiryType } from '@repo/db/constants';

import { EmailLayout, textStyle } from './email-layout';

// 11번 문의 유형
const TYPE_LABEL: Record<InquiryType, string> = {
  APPLY: '수강 신청',
  CURRICULUM: '커리큘럼',
  COST: '비용·지원금',
  ETC: '기타',
};

// 문의 내용·답변은 사용자가 쓴 여러 줄 글이라 줄바꿈을 유지한다
const multiline = { ...textStyle, whiteSpace: 'pre-wrap' as const };

type Props = { name: string; inquiryType: InquiryType; inquiryContent: string; answer: string };

// 콘텐츠 기획서 7.4 ④ 문의 답변
export const inquiryReplyEmail = ({ name, inquiryType, inquiryContent, answer }: Props) => ({
  subject: '[T/O Camp] 문의하신 내용에 답변드립니다',
  body: (
    <EmailLayout>
      <Text style={textStyle}>{name}님 안녕하세요, T/O Camp에 문의해 주셔서 감사합니다.</Text>
      <Text style={textStyle}>남겨 주신 문의에 아래와 같이 답변드립니다.</Text>
      <Text style={textStyle}>· 문의 유형: {TYPE_LABEL[inquiryType]}</Text>
      <Text style={multiline}>· 문의 내용: {inquiryContent}</Text>
      <Text style={multiline}>· 답변: {answer}</Text>
    </EmailLayout>
  ),
});
