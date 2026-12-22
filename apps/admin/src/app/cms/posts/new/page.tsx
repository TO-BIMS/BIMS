import { PageContainer } from '@repo/ui';

import { CmsPostEditor } from '@/components/pages/cms';

const Page = async ({ searchParams }: PageProps<'/cms/posts/new'>) => {
  const { type } = await searchParams;

  return (
    <PageContainer variant="admin">
      <CmsPostEditor type={type === 'INTERVIEW' ? 'INTERVIEW' : 'NEWS'} />
    </PageContainer>
  );
};

export default Page;
