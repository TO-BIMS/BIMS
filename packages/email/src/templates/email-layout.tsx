import { Body, Container, Head, Hr, Html, Section, Text } from '@react-email/components';
import type { ReactNode } from 'react';

// D-1(담당 팀원 결정): 흰 배경, 가로 600px, 이미지 없음
const bodyStyle = { backgroundColor: '#ffffff', margin: 0, padding: '24px 0' };
const containerStyle = { maxWidth: '600px', padding: '0 24px', color: '#111111' };
export const textStyle = { fontSize: '15px', lineHeight: '24px', margin: '0 0 8px' };
const smallStyle = { fontSize: '13px', lineHeight: '20px', margin: '0 0 6px', color: '#666666' };

type EmailLayoutProps = { korean: ReactNode; english: ReactNode };

// 콘텐츠 기획서 7.4: 공통 안내문 → 본문(한) → 본문(영) → 공통 바닥글
export const EmailLayout = ({ korean, english }: EmailLayoutProps) => (
  <Html lang="ko">
    <Head />
    <Body style={bodyStyle}>
      <Container style={containerStyle}>
        <Text style={smallStyle}>
          본 메시지는 이스트캠프 FE 16기 팀 프로젝트에서 발송된 메시지입니다. 혹시라도 이메일 입력
          실수로 잘못 발송되었다면 깊이 사과의 말씀을 드립니다.
        </Text>
        <Text style={smallStyle}>
          This message was sent from a team project of EST Camp Frontend Cohort 16. If you received
          this email by mistake because of an incorrectly entered address, we sincerely apologize.
        </Text>
        <Hr />
        <Section>{korean}</Section>
        <Hr />
        <Section>{english}</Section>
        <Hr />
        <Text style={smallStyle}>
          T/O Camp는 팀 프로젝트용 가상 부트캠프이며, 이 서비스의 모든 데이터는 24시간마다 자동으로
          초기화됩니다. 이 메일은 발신 전용입니다.
        </Text>
        <Text style={smallStyle}>
          T/O Camp is a fictional bootcamp created for a team project. All data in this service is
          automatically reset every 24 hours. This is a send-only address.
        </Text>
      </Container>
    </Body>
  </Html>
);
