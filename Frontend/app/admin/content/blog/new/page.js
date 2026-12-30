'use client';

import { RequireAdminAuth } from '@/components/admin/RequireAdminAuth';
import { BlogBuilderStudio } from '@/components/admin/cms/blog/BlogBuilderStudio';

export default function NewBlogPostPage() {
  return (
    <RequireAdminAuth>
      <BlogBuilderStudio />
    </RequireAdminAuth>
  );
}
