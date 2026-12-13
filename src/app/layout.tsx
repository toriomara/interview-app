//https://github.com/YauhenKavalchuk/interview-questions/tree/main/questions

import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview Prep — вопросы для собеседования",
  description: "Frontend вопросы с краткими и подробными ответами, отслеживание прогресса",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
