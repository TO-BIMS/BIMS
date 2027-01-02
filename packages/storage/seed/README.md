# 시드 이미지

데모의 과정, 강사, 배너, 뉴스, 인터뷰에 쓰는 예시 이미지 41장의 원본입니다. 이 폴더의 파일을 기준으로 관리합니다. (2027-01-03 PM 결정)

- 폴더 아래 경로가 R2 공개 버킷의 키와 같습니다. 예: `banners/1.webp` → `seed/banners/1.webp`
- 인물은 모두 AI로 만든 가상 인물입니다.
- 어떤 이미지를 어디에 쓰는지는 `packages/db/src/seed/build-seed.ts`에 있습니다.
- 배너, 과정, 강사 이미지를 만든 방법은 [image-guide.md](image-guide.md), 뉴스와 인터뷰는 [thumbnail-prompts.md](thumbnail-prompts.md)에 있습니다.

## 이미지를 바꿀 때

`pnpm seed`와 데모 초기화는 이 이미지를 올리지 않습니다. 파일을 바꾸면 R2에 직접 올려야 화면에 보입니다.

1. 같은 이름으로 파일을 바꾸고 PR을 만듭니다.
2. 개발 버킷에 올리고 화면을 확인합니다. Cloudflare 로그인이 필요합니다.

   ```bash
   npx wrangler r2 object put bims-dev-public/seed/banners/1.webp --file packages/storage/seed/banners/1.webp --content-type image/webp --remote
   ```

3. PM 확인 뒤 운영 버킷 `bims-prod-public`에도 같은 방법으로 올립니다.
