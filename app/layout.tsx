import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Nova AI Assistant',
  description: 'Multi-threaded AI assistant with offline and online capabilities',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
