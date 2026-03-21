import type { Metadata, Viewport } from "next";
import { Montserrat, DM_Sans, JetBrains_Mono } from "next/font/google";
import {
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_URL,
  SITE_KEYWORDS,
  AUTHOR,
  THEME_COLOR,
} from "@/constants/site";
import "./globals.scss";

const montserrat = Montserrat({ subsets: ["latin", "cyrillic"], variable: "--font-montserrat" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });

const fontVariables = [montserrat.variable, dmSans.variable, jetbrainsMono.variable].join(" ");

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [AUTHOR],
  creator: AUTHOR.name,
  publisher: AUTHOR.name,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-svh flex flex-col text-text bg-bg relative overflow-x-clip">
        <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
          <div className="absolute -top-[40%] -left-[15%] w-[70vw] h-[70vw] rounded-full bg-[#ff5500]/[0.035] blur-[150px]" />
          <div className="absolute -bottom-[30%] -right-[15%] w-[60vw] h-[60vw] rounded-full bg-[#3b82f6]/[0.02] blur-[150px]" />
        </div>
        {children}
      </body>
    </html>
  );
}
