// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from "@/contexts/CartContext";

export const metadata: Metadata = {
  title: 'Great Fly Company - Premium Fishing Flies',
  description: 'Expert-tied fishing flies for passionate anglers. Shop dry flies, nymphs, streamers, and more.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  )
}
