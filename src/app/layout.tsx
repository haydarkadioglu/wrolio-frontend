import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { LangProvider } from "@/lib/LangContext";

export const metadata: Metadata = {
  title: "Wrolio — AI Job Application Assistant",
  description: "Wrolio uses Gemini AI to analyze your CV, find matching jobs, generate cover letters, and apply automatically.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <LangProvider>
          <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar />
            <main style={{ flex: 1, padding: "32px", overflowY: "auto", maxWidth: "calc(100vw - 240px)" }}>
              {children}
            </main>
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
