import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { RichTextEditor, type RichTextEditorProps } from './rich-text-editor';

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const ControlledEditor = (args: RichTextEditorProps) => {
  const [value, setValue] = useState(args.value);
  return (
    <div className="flex w-640 flex-col gap-12">
      <RichTextEditor {...args} value={value} onChange={setValue} />
      <pre className="text-12 whitespace-pre-wrap text-text-secondary">{value}</pre>
    </div>
  );
};

const meta = {
  title: 'Components/RichTextEditor',
  component: RichTextEditor,
  render: (args) => <ControlledEditor {...args} />,
  args: {
    value: '<p>안녕하세요. <strong>굵게</strong>와 <em>기울임</em>을 써 보세요.</p>',
    onChange: () => {},
    ariaLabel: '본문',
  },
} satisfies Meta<typeof RichTextEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * 게시판: 글자 꾸미기 · 글자 모양 · 문단 · 삽입.
 * 직접 올린 이미지(data URL)만 받고, 붙여넣은 다른 사이트 이미지는 빼고 알린다.
 */
export const Board: Story = {
  args: {
    maxLength: 2000,
    maxImages: 5,
    onPickImage: readAsDataUrl,
    isImageSrcAllowed: (src) => src.startsWith('data:image/'),
    onImageRejected: () => window.alert('다른 사이트의 이미지는 붙여넣을 수 없습니다.'),
    features: {
      fontFamily: true,
      fontSize: true,
      color: true,
      backgroundColor: true,
      align: true,
    },
  },
};

/** CMS(뉴스·인터뷰): 게시판 기능에 제목(H2·H3)·인용을 더한다 */
export const Cms: Story = {
  args: {
    ...Board.args,
    value: '<h2>지원 방법</h2><p>홈페이지에서 신청해 주세요.</p>',
    features: { ...Board.args?.features, heading: true, blockquote: true },
  },
};

/** 기본 기능만: 굵게·기울임·목록·링크·이미지 */
export const Basic: Story = {
  args: { maxImages: 5, onPickImage: readAsDataUrl },
};

export const TextOnly: Story = {
  args: { features: { list: false, link: false, image: false } },
};

export const Invalid: Story = {
  args: { ariaInvalid: true, value: '' },
};

const BlurValidatedEditor = (args: RichTextEditorProps) => {
  const [value, setValue] = useState(args.value);
  const [blurredEmpty, setBlurredEmpty] = useState(false);
  return (
    <div className="flex w-640 flex-col gap-12">
      <RichTextEditor
        {...args}
        value={value}
        onChange={setValue}
        onBlur={() => setBlurredEmpty(value === '')}
        ariaInvalid={blurredEmpty}
      />
      {blurredEmpty && <p className="text-14 text-status-error-fg">본문을 입력해 주세요.</p>}
    </div>
  );
};

/** 폼 onBlur 검증: 비운 채 에디터 밖을 누르면 오류가 보인다. 툴바를 누를 때는 불리지 않는다 */
export const ValidateOnBlur: Story = {
  args: { value: '' },
  render: (args) => <BlurValidatedEditor {...args} />,
};
