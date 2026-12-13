import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast-provider";
import "../styles/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Shishir Kumar Chaudhary — Full-Stack Developer & Designer",
  description:
    "Portfolio of Shishir Kumar Chaudhary — building fast, secure Next.js applications, Tailwind CSS interfaces, and expressive web experiences.",
  openGraph: {
    title: "Shishir Kumar Chaudhary — Portfolio",
    description:
      "Full-stack web products, interfaces, and engineering by Shishir Kumar Chaudhary.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shishir Kumar Chaudhary — Portfolio",
    description:
      "Full-stack web products, interfaces, and engineering by Shishir Kumar Chaudhary.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
