'use client';

import { type ReactNode } from 'react';
import { QueryProvider } from './QueryProvider';
import { Toaster } from 'sonner';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#16161F',
            border: '1px solid #1E1E2E',
            color: '#F8F8FF',
          },
        }}
      />
    </QueryProvider>
  );
}
