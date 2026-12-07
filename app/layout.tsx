import type { Metadata, Viewport } from "next";
import {
  Big_Shoulders_Display,
  JetBrains_Mono,
  Source_Code_Pro,
  Source_Sans_3,
  Source_Serif_4,
} from "next/font/google";
import DesignPreview from "@/components/preview/DesignPreview";
import { AssistantProvider } from "@/components/assistant/AssistantContext";
import AssistantPanel from "@/components/assistant/AssistantPanel";
import { ToastProvider } from "@/components/ui/Toast";
import { themeInitScript } from "@/components/ui/ThemeToggle";
import "./globals.css";

const serif = Source_Serif_4({ subsets: ["latin"], weight: ["600"], variable: "--font-serif", display: "swap" });
const sans = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-sans", display: "swap" });
const code = Source_Code_Pro({ subsets: ["latin"], weight: ["400"], variable: "--font-code", display: "swap" });
const board = Big_Shoulders_Display({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-board", display: "swap" });
const boardMono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-board-mono", display: "swap" });

export const metadata: Metadata = {
  title: "SelfShield",
  description: "Financial continuity for international students — simulated accounts only.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${serif.variable} ${sans.variable} ${code.variable} ${board.variable} ${boardMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="body bg-bg text-ink">
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-2 body-sm-strong text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to main content
        </a>
        {process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "off" && <DesignPreview />}
        <ToastProvider>
          <AssistantProvider>
            {children}
            <AssistantPanel />
          </AssistantProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
