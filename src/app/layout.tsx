import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roamance · Find your way, make it yours.",
  description:
    "Roamance — Find your way, make it yours. Trilingual (ZH/EN/DE) AI travel planner covering iconic city landmarks with realistic photography, custom budget control, interactive maps, and AI co-pilot refinement.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Roamance",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head />
      <body className="min-h-screen bg-[#FAF7F2] text-[#1C1917] antialiased selection:bg-[#C86D51]/20 selection:text-[#1C1917]">
        {children}
      </body>
    </html>
  );
}
