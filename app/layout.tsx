import type { Metadata } from "next"
import { Cormorant_Garamond, Geist, Geist_Mono, Inter_Tight } from "next/font/google"
import "./globals.css"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/toast"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-display",
})

export const metadata: Metadata = {
  title: "WedPlan — Find the people behind your perfect day",
  description:
    "Discover trusted wedding photographers, venues, florists, caterers, and stylists. Compare services and bring your celebration together with WedPlan.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("antialiased", fontMono.variable, "font-sans", geist.variable, cormorant.variable, interTight.variable)}>
      <body>
        <ThemeProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
