import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  // 공통 UI 스토리는 packages/ui에 컴포넌트와 같은 폴더로 둔다
  stories: ['../../../packages/ui/src/**/*.stories.@(ts|tsx)'],
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [...(viteConfig.plugins ?? []), tailwindcss()],
  }),
};

export default config;
