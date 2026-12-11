// 요청·응답 Zod 스키마 진입점(`@repo/db/schemas`). 00번 "API 스키마".
// mongoose·server-only를 import하지 않아 "use client" 컴포넌트에서도 쓸 수 있다.
// 기능별 스키마는 `<관심사>/<이름>-schema.ts`로 만들고 여기서 다시 export한다.
export * from './core';
