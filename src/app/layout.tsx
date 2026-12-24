import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MotionRoot } from "@/components/MotionPrimitives";
import { BrokerProvider } from "@/context/BrokerContext";
import { ToastProvider } from "@/components/ToastProvider";
import { OfflineWatcher } from "@/components/OfflineExperience";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GEN-Z Simple Real Estate Broker Manager",
  description:
    "One broker. One simple dashboard. Manage properties, customers, leads, site visits, and commissions effortlessly.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MotionRoot>
          <ToastProvider>
            <OfflineWatcher />
            <BrokerProvider>{children}</BrokerProvider>
          </ToastProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
