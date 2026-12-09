import type { Metadata } from 'next';
import './globals.css';
import { SiteShell } from '@/components';

export const metadata: Metadata = {
  title: { default: 'AUREL — Photography & Visual Stories', template: '%s — AUREL' },
  description: 'AUREL is an independent photography studio documenting meaningful celebrations, people and places around the world.',
  openGraph: { title: 'AUREL — Stories Worth Remembering', description: 'Photography & visual stories, gathered with intention.', type: 'website' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteShell>{children}</SiteShell></body></html>;
}
