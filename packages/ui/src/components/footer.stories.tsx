import type { Meta, StoryObj } from '@storybook/react-vite';

import { Footer } from './footer';

const meta = {
  title: 'Components/Footer',
  component: Footer,
} satisfies Meta<typeof Footer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** web: 같은 앱의 /terms, /privacy로 링크 */
export const Default: Story = {};

/** qr: web 주소(APP_BASE_URL)를 넘겨 web의 약관 페이지로 링크 */
export const WithWebBaseUrl: Story = { args: { webBaseUrl: 'https://bims.kr' } };
