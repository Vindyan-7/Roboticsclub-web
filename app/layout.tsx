import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "RoboClub | Engineering the Future",
  description: "Official landing page for the university student Robotics Club. Building mechatronics, UAVs, and autonomous rovers.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-[#F8F9FA] text-[#1E293B]">
        {children}
      </body>
    </html>
  )
}
