// 이미지 import 타입. Next.js 앱은 { src, width, height } 객체를, Storybook(Vite)·Vitest는 URL 문자열을 준다
declare module '*.png' {
  const image: string | { src: string };
  export default image;
}

declare module '*.svg' {
  const image: string | { src: string };
  export default image;
}
