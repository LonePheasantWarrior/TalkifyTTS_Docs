'use client';

import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
} from 'fumadocs-ui/components/dialog/search';
import type { SharedProps } from 'fumadocs-ui/contexts/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { basePath } from '@/lib/shared';

export default function StaticSearchDialog(props: SharedProps) {
  const search = useStaticSearch({
    from: `${basePath}/api/search`,
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent className="rounded-2xl">
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput placeholder="搜索功能、供应商或问题…" />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList
          Empty={() => (
            <div className="py-10 text-center text-sm text-fd-muted-foreground">
              没有找到相关内容，换个关键词试试
            </div>
          )}
        />
      </SearchDialogContent>
    </SearchDialog>
  );
}
