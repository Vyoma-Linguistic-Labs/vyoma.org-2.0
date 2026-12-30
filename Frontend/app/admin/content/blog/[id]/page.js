'use client';

import { useParams } from 'next/navigation';
import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { BlogBuilderStudio } from '@/components/admin/cms/blog/BlogBuilderStudio';

export default function BlogEditorPage() {
  const { id } = useParams();
  return (
    <RequireAdminAuth>
      <BlogBuilderStudio postId={id} />
    </RequireAdminAuth>
  );
}
