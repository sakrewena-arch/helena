import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Providers } from '@/lib/providers';
import { websiteJsonLd, personJsonLd } from './json-ld';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Helena Mimi - 100% FREE Content',
    template: '%s | Helena Mimi',
  },
  description:
    "Discover Helena Mimi's exclusive content. 100% free. Create an account with our partners using promo code H3L3NA to access it.",
  keywords: ['Helena Mimi', 'free content', 'influencer', 'promo code H3L3NA'],
  openGraph: {
    title: 'Helena Mimi - 100% FREE Content',
    description: "Discover Helena Mimi's exclusive content. 100% free.",
    siteName: 'Helena Mimi',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Helena Mimi - 100% FREE Content',
    description: "Discover Helena Mimi's exclusive content. 100% free.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [websiteJsonLd(), personJsonLd()],
  };

  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col bg-deep-black">
        <Providers>
          {children}
        </Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}