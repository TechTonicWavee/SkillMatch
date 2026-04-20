import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "CareerLens AI — Resume Intelligence Platform",
  description:
    "AI-powered resume analysis with real-time ATS scoring, skill gap analysis, and live job market data. Get hired faster.",
  keywords: ["resume", "ATS", "AI", "career", "job", "skills", "analysis"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-cl-bg text-foreground min-h-screen">
        {children}
        <Toaster
          position="top-right"
          richColors
          theme="dark"
          toastOptions={{
            style: {
              background: "#111118",
              border: "1px solid #1e1e2e",
              color: "#f8fafc",
            },
          }}
        />
      </body>
    </html>
  );
}
