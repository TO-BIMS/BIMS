import { Text } from '@react-email/components';

import type { CohortRef } from './application-received-email';
import { EmailLayout, textStyle } from './email-layout';

type Props = { name: string; cohort: CohortRef };

// 콘텐츠 기획서 7.4 ③ 불합격
export const rejectedEmail = ({ name, cohort }: Props) => {
  const { courseCode: course, number: cohortNo } = cohort;
  return {
    subject: `[T/O Camp] ${course} ${cohortNo}기 지원 결과 안내 / Your application result`,
    body: (
      <EmailLayout
        korean={
          <>
            <Text style={textStyle}>
              {name}님 안녕하세요, T/O Camp {course} {cohortNo}기에 지원해 주셔서 감사합니다.
            </Text>
            <Text style={textStyle}>
              신중히 검토했지만, 아쉽게도 이번 기수에서는 함께하지 못하게 되었습니다.
            </Text>
            <Text style={textStyle}>
              보내 주신 관심에 깊이 감사드리며, 다음 모집에서 다시 뵐 수 있기를 바랍니다.
            </Text>
          </>
        }
        english={
          <>
            <Text style={textStyle}>
              Hello {name}, thank you for applying to T/O Camp {course} Cohort {cohortNo}.
            </Text>
            <Text style={textStyle}>
              After careful review, we regret to inform you that we are unable to offer you a place
              in this cohort.
            </Text>
            <Text style={textStyle}>
              We truly appreciate your interest and hope to see you again in a future recruitment.
            </Text>
          </>
        }
      />
    ),
  };
};
