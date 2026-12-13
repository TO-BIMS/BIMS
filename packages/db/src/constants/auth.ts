// 회원 인증 규칙 (02번). 회원 인스턴스의 hook(@repo/auth)과 web 화면이 같은 값을 쓴다.
export const MEMBER_PASSWORD_MIN = 8;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;

export const MEMBER_PASSWORD_HINT = '8자 이상, 영문과 숫자를 모두 포함해 주세요.';
export const NICKNAME_TAKEN_MESSAGE = '이미 사용 중인 닉네임입니다.';

// 02번: 닉네임은 대소문자를 구분하지 않는다. user.name unique 인덱스와 중복 조회가 같은 collation을 쓴다
export const NICKNAME_COLLATION = { locale: 'en', strength: 2 };
