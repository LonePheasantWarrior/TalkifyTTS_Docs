'use client';

import type { ReactNode } from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { i18nProvider } from 'fumadocs-ui/i18n';
import SearchDialog from '@/components/search';
import { translations } from '@/lib/i18n';

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      i18n={i18nProvider(translations)}
      search={{ SearchDialog }}
      theme={{ defaultTheme: 'system', enableSystem: true, attribute: 'class' }}
    >
      {children}
    </RootProvider>
  );
}
