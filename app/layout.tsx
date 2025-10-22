import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'EasyChat - Professional Chatbot Platform',
  description: 'Create and sell customizable chatbots with transactional and conversational capabilities',
  keywords: 'chatbot, AI, automation, customer service, sales, booking, payments',
  authors: [{ name: 'EasyChat Team' }],
  creator: 'EasyChat',
  publisher: 'EasyChat',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://easychat.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'EasyChat - Professional Chatbot Platform',
    description: 'Create and sell customizable chatbots with transactional and conversational capabilities',
    url: 'https://easychat.com',
    siteName: 'EasyChat',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'EasyChat Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EasyChat - Professional Chatbot Platform',
    description: 'Create and sell customizable chatbots with transactional and conversational capabilities',
    images: ['/og-image.png'],
  },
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
    google: 'verification_token',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-background font-sans antialiased">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  )
} 