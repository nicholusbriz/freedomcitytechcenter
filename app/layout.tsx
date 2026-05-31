import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { QueryProvider } from '@/lib/react-query/provider';
import ServiceWorkerRegistration from '@/components/ServiceWorkerRegistration';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: 'https://freedom-tech-center.vercel.app',
  title: {
    default: 'Freedom Tech Center - Professional Registration System',
    template: '%s | Freedom Tech Center'
  },
  description: 'Professional cleaning and course registration system for Freedom Tech Center. Developed by Atbriz Nicholus Software Developer in Kampala, Uganda. Streamline student registrations, track cleaning schedules, and manage course credits efficiently.',
  keywords: [
    'Freedom Tech Center',
    'cleaning registration',
    'course registration',
    'student management',
    'Atbriz Nicholus',
    'software developer Kampala Uganda',
    'tech center management',
    'education management system',
    'student tracking',
    'course credits',
    'cleaning schedule',
    'Nicholus Turyamureba',
    'professional registration system'
  ] as string[],
  authors: [{ name: 'Atbriz Nicholus', url: 'https://freedom-tech-center.vercel.app' }],
  creator: 'Atbriz Nicholus Software Developer',
  publisher: 'Freedom Tech Center',
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icons/icon-192x192.png',
    apple: [
      { url: '/icons/icon-152x152.png', sizes: '152x152', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'CWp1CoMCJwY7mM1h2Ds4IjRT6rRLqmNL3hy8-mU_MLQ',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Freedom Tech Center',
    startupImage: [
      {
        url: '/selfless.png',
        media: '(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2)'
      }
    ]
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'Freedom Tech Center',
    title: 'Freedom Tech Center - Professional Registration System',
    description: 'Professional cleaning and course registration system developed by Atbriz Nicholus Software Developer in Kampala, Uganda. Streamline student registrations and management.',
    url: 'https://freedom-tech-center.vercel.app',
    locale: 'en_US',
    images: [
      {
        url: '/selfless.png',
        width: 1200,
        height: 630,
        alt: 'Freedom Tech Center - Professional Registration System',
        type: 'image/png',
      },
      {
        url: '/selfless.png',
        width: 512,
        height: 512,
        alt: 'Freedom Tech Center Logo',
        type: 'image/png',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Freedom Tech Center - Professional Registration System',
    description: 'Professional cleaning and course registration system by Atbriz Nicholus Software Developer Kampala Uganda',
    site: '@freedomtech',
    creator: '@atbrizdev',
    images: [
      {
        url: '/selfless.png',
        width: 1200,
        height: 630,
        alt: 'Freedom Tech Center',
      }
    ],
  },
  other: {
    'author': 'Atbriz Nicholus Software Developer',
    'developer': 'Atbriz Nicholus',
    'developer-email': 'atbriz256@gmail.com',
    'developer-location': 'Kampala, Uganda',
    'developer-website': 'https://freedom-tech-center.vercel.app',
    'contact-email': 'atbriz256@gmail.com',
    'organization': 'Freedom Tech Center',
    'category': 'Education, Technology, Software Development'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/icons/icon-192x192.png" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/icon-152x152.png" />
        <meta name="theme-color" content="#2563EB" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
          <ServiceWorkerRegistration />
        </QueryProvider>
      </body>
    </html>
  );
}
