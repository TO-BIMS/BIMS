import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 워크스페이스 패키지는 TS 소스 그대로 export하므로 Next가 함께 컴파일한다.
  transpilePackages: ['@repo/auth', '@repo/db', '@repo/ui'],
  // next dev가 앱 폴더에 AGENTS.md를 만들지 않게 한다. 에이전트 지침은 루트 AGENTS.md 하나만 쓴다.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
