import type { Metadata } from 'next';
import { Inter, Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/ToastProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Deoghar Chamber of Commerce & Industries (DCCI) | DAF-99',
    template: '%s | DCCI Deoghar',
  },
  description:
    'Official web portal of Deoghar Chamber of Commerce & Industries (DCCI), affiliated to Federation of Jharkhand Chamber of Commerce & Industries (FJCCI), Ranchi (Membership No.: DAF-99).',
  keywords: [
    'Deoghar Chamber of Commerce',
    'DCCI',
    'FJCCI',
    'DAF-99',
    'Deoghar Trade',
    'Santhal Pargana Business',
    'Jharkhand Industry',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${notoDevanagari.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8FAFC] text-[#475569] antialiased selection:bg-[#D97706]/20 selection:text-[#0F2942]"
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
