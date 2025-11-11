import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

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
  openGraph: {
    title: "NoteXO – Free Online Notepad (No Login, No Signup, Private & Sharable)",
    description:
      "Create secure, shareable notepads instantly using URLs like notexo.in/yourname. Your notes stay private, with optional password protection and read-only mode — no account required.",
    url: "https://notexo.in",
    siteName: "NoteXO",
    images: [
      {
        url: "/NXO.png",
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
    images: ["/NXO.png"],
  },
  icons: {
    icon: "/fav.png",
  },
};


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header/>
        {children}
        <Footer/>
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 3000,
            style: { fontSize: "14px" },
          }}
        />
      </body>
    </html>
  );
}
