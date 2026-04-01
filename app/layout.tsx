import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { LanguageProvider } from '../lib/LanguageContext';

export const metadata: Metadata = {
  title: 'Neon Strike & Leap',
  description: 'Adaptive Fighting Game and Neon Platformer',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
