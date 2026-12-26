/** 숫자만 저장한 휴대폰 번호를 010-1234-5678로 보여 준다 */
export const formatPhone = (phone: string) =>
  phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3');
