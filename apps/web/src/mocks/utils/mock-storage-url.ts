/** presigned PUT을 흉내 내는 가짜 주소. MSW가 가로채므로 실제로 나가지 않는다 */
export const MOCK_PRESIGNED_ORIGIN = 'https://r2-presigned.mock';

/** 공개 버킷 키 → 공개 주소 (12번 publicUrl = R2_PUBLIC_URL + '/' + key) */
export const toMockPublicUrl = (key: string) => `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`;
