import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'PEI — Personal Education Infrastructure',
  description: 'AI-powered SAT & IB Math preparation platform',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${inter.variable} font-sans bg-gray-50 text-gray-900`}>
        {children}
      </body>
    </html>
  )
}
