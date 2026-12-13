import { Text } from '@react-email/components';

import { EmailLayout, textStyle } from './email-layout';

export type CohortRef = { courseCode: string; number: number };

type Props = { name: string; cohort: CohortRef };

// 콘텐츠 기획서 7.4 ① 신청 완료
export const applicationReceivedEmail = ({ name, cohort }: Props) => {
  const { courseCode: course, number: cohortNo } = cohort;
  return {
    subject: `[T/O Camp] ${course} ${cohortNo}기 지원이 접수되었습니다 / Your application has been received`,
    body: (
      <EmailLayout
        korean={
          <>
            <Text style={textStyle}>
              {name}님 안녕하세요, T/O Camp {course} {cohortNo}기에 지원해 주셔서 감사합니다.
            </Text>
            <Text style={textStyle}>
              지원서가 정상적으로 접수되었습니다. 검토가 끝나면 이 이메일로 결과를 안내해
              드리겠습니다.
            </Text>
            <Text style={textStyle}>본인이 지원하지 않았다면 이 메일은 무시하셔도 됩니다.</Text>
          </>
        }
        english={
          <>
            <Text style={textStyle}>
              Hello {name}, thank you for applying to T/O Camp {course} Cohort {cohortNo}.
            </Text>
            <Text style={textStyle}>
              Your application has been successfully submitted. We will send you the result to this
              email address once the review is complete.
            </Text>
            <Text style={textStyle}>If you did not apply, please ignore this email.</Text>
          </>
        }
      />
    ),
  };
};
