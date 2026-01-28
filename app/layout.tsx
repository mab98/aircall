import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import AuthProvider from "@/app/context/AuthProvider";
import Header from "@/app/Header";
import "./globals.css";

const avenirFont = localFont({
  src: [
    {
      path: "../public/font/AvenirLTStd-Book.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/font/AvenirLTStd-Roman.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/font/AvenirLTStd-Black.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-avenir",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aircall",
  description: "Monitor and update Aircall calls from the frontend.",
};

type LayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: LayoutProps) {
  return (
    <html lang="en">
      <body className={`${avenirFont.variable} antialiased`}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex flex-1 flex-col overflow-y-auto">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
