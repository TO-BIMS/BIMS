import { Button, Text } from '@react-email/components';

import type { CohortRef } from './application-received-email';
import { EmailLayout, textStyle } from './email-layout';

// D-1(담당 팀원 결정): 검은 버튼
const buttonStyle = {
  backgroundColor: '#111111',
  color: '#ffffff',
  fontSize: '15px',
  padding: '12px 20px',
  borderRadius: '6px',
  margin: '8px 0 16px',
};

type Props = { name: string; cohort: CohortRef; inviteUrl: string; expiresAt: string };

// 콘텐츠 기획서 7.4 ② 합격 + 초대 링크. expiresAt은 KST 날짜 문자열
export const acceptedEmail = ({ name, cohort, inviteUrl, expiresAt }: Props) => {
  const { courseCode: course, number: cohortNo } = cohort;
  return {
    subject: `[T/O Camp] ${course} ${cohortNo}기 합격을 축하드립니다 / Congratulations on your acceptance`,
    body: (
      <EmailLayout
        korean={
          <>
            <Text style={textStyle}>
              {name}님 안녕하세요, T/O Camp {course} {cohortNo}기에 지원해 주셔서 감사합니다.
            </Text>
            <Text style={textStyle}>
              {course} {cohortNo}기에 <strong>합격</strong>하신 것을 진심으로 축하드립니다.
            </Text>
            <Text style={textStyle}>
              아래 버튼을 눌러 회원가입 또는 로그인한 뒤, 전화번호와 성별을 입력하고 &quot;수강
              확정하기&quot;를 눌러 주세요. 수강을 확정해야 수강생으로 등록됩니다.
            </Text>
            <Button href={inviteUrl} style={buttonStyle}>
              수강 확정하기
            </Button>
            <Text style={textStyle}>
              이 링크는 한 번만 사용할 수 있으며 {expiresAt}까지 유효합니다. 다른 사람과 공유하지
              마세요.
            </Text>
          </>
        }
        english={
          <>
            <Text style={textStyle}>
              Hello {name}, thank you for applying to T/O Camp {course} Cohort {cohortNo}.
            </Text>
            <Text style={textStyle}>
              Congratulations! You have been <strong>accepted</strong> to {course} Cohort {cohortNo}
              .
            </Text>
            <Text style={textStyle}>
              Click the button below, sign up or log in, enter your phone number and gender, and
              press &quot;Confirm enrollment&quot;. You will be enrolled once you confirm.
            </Text>
            <Button href={inviteUrl} style={buttonStyle}>
              Confirm my enrollment
            </Button>
            <Text style={textStyle}>
              This link can be used only once and is valid until {expiresAt}. Please do not share it
              with anyone.
            </Text>
          </>
        }
      />
    ),
  };
};
