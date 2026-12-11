import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocSheet — Obyektivka, Rezyume/CV, Ariza va Excel/CSV eksport',
  description:
    'O‘zbekiston standarti bo‘yicha obyektivka, rezyume/CV va rasmiy arizalarni tez tayyorlash hamda PDF, Word (.docx), Excel/CSV formatida yuklab olish veb-ilovasi.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body className="min-h-screen antialiased transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
