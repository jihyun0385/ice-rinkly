import type { Metadata } from "next";
import { HockeyProvider } from "@/components/providers/hockey-store";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "RINKLY — YOUR HOCKEY, YOUR RECORD.",
  description:
    "아이스하키팀 운영, 다중 팀 통합 일정, 경기 결과 및 개인 골·어시스트 기록을 한곳에서 관리하는 통합 플랫폼",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('ice-rinkly-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <HockeyProvider>{children}</HockeyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
