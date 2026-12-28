import { Text } from '@react-email/components';

import { EmailLayout, textStyle } from './email-layout';

const codeStyle = { fontSize: '28px', lineHeight: '40px', margin: '0 0 8px', fontWeight: 700 };

// 13번 "이메일 인증번호"
export const emailCodeEmail = (code: string) => ({
  subject: '[T/O Camp] 이메일 인증번호 안내',
  body: (
    <EmailLayout>
      <Text style={textStyle}>T/O Camp 홈페이지에서 아래 인증번호를 입력해 주세요.</Text>
      <Text style={codeStyle}>{code}</Text>
      <Text style={textStyle}>
        인증번호는 10분 동안 쓸 수 있습니다. 직접 요청하지 않으셨다면 이 메일을 무시해 주세요.
      </Text>
    </EmailLayout>
  ),
});
