import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
// import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "NoteXO – Online Notepad",
  description:
    "NoteXO lets you create instant notepads using custom URLs like notexo.in/yourname. Write, save, and access your notes anywhere — no login or signup needed. Protect your notepads with passwords or set them as read-only for complete privacy.",
  keywords: [
    "slug based notepad",
    "online notepad",
    "free notepad",
    "no login notepad",
    "no signup notepad",
    "private online notepad",
    "custom URL notepad",
    "simple notepad",
    "sharable notepad",
    "browser notes",
    "minimal notepad",
  ],
  authors: [{ name: "NoteXO" }],
  metadataBase: new URL("https://notexo.in"),

  alternates: {
    canonical: "https://notexo.in",
  },

  manifest: "/manifest.webmanifest",

  openGraph: {
    title:
      "NoteXO – Free Online Notepad (No Login, No Signup, Private & Sharable)",
    description:
      "Create secure, shareable notepads instantly using URLs like notexo.in/yourname. Your notes stay private, with optional password protection and read-only mode — no account required.",
    url: "https://notexo.in",
    siteName: "NoteXO",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "NoteXO Online Notepad Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "NoteXO – Free Online Notepad (No Login or Signup Needed)",
    description:
      "Create, edit, and share notes instantly using unique URLs like notexo.in/yourname. No signup, no login — just your private online notepad.",
    images: ["/og-image.png"],
  },

  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-64x64.png", sizes: "64x64", type: "image/png" },
      { url: "/favicon-128x128.png", sizes: "128x128", type: "image/png" },
      { url: "/favicon-180x180.png", sizes: "180x180", type: "image/png" },
      { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon-256x256.png", sizes: "256x256", type: "image/png" },
      { url: "/favicon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/favicon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
        <Footer />
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 3000,
            style: { fontSize: "14px" },
          }}
        />
        {/* <Script
          src="https://pl28708359.effectivegatecpm.com/c0/2e/10/c02e107011f2e21e8fbfe60f0f2caa9c.js"
          strategy="afterInteractive"
        /> */}
      </body>
    </html>
  );
}
