import { Text } from '@react-email/components';

import type { CohortRef } from './application-received-email';
import { EmailLayout, textStyle } from './email-layout';

type Props = { name: string; cohort: CohortRef };

// 콘텐츠 기획서 7.4 ⑤ 합격 취소. 구분(본인 거절·연락 없음)과 메모는 넣지 않는다
export const acceptanceCanceledEmail = ({ name, cohort }: Props) => {
  const { courseCode: course, number: cohortNo } = cohort;
  return {
    subject: `[T/O Camp] ${course} ${cohortNo}기 합격 취소 안내 / Your acceptance has been canceled`,
    body: (
      <EmailLayout
        korean={
          <>
            <Text style={textStyle}>
              {name}님 안녕하세요, T/O Camp {course} {cohortNo}기에 지원해 주셔서 감사합니다.
            </Text>
            <Text style={textStyle}>
              수강 확정이 이루어지지 않아 {course} {cohortNo}기 합격이 취소되었음을 안내드립니다.
            </Text>
            <Text style={textStyle}>
              이전에 받으신 초대 링크는 더 이상 사용할 수 없습니다. 궁금한 점은 홈페이지의
              문의하기로 알려 주세요.
            </Text>
          </>
        }
        english={
          <>
            <Text style={textStyle}>
              Hello {name}, thank you for applying to T/O Camp {course} Cohort {cohortNo}.
            </Text>
            <Text style={textStyle}>
              We are writing to let you know that your acceptance to {course} Cohort {cohortNo} has
              been canceled because your enrollment was not confirmed.
            </Text>
            <Text style={textStyle}>
              The invitation link you received can no longer be used. If you have any questions,
              please contact us through our website.
            </Text>
          </>
        }
      />
    ),
  };
};
