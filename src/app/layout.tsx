import type { Metadata, Viewport } from 'next';
import { LanguageProvider } from '../lib/i18n';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mina — дневник кожи и ежедневный уход',
  description: 'Фото кожи, локальная подсветка с ручной проверкой и дневник ощущений. Сохранение снимков на устройстве — по твоему решению.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Mina' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F8F7FA' };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="h-full">
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
