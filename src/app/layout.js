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
    "NoteXO is a free, simple, and private online notepad with no login or signup required. Create, edit, and share notes instantly in your browser. Your notes stay secure and never leave your device.",
  keywords: [
    "online notepad",
    "free notepad",
    "no login notepad",
    "no signup notepad",
    "private online notepad",
    "simple notepad",
    "sharable notepad",
    "note taking app",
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
      "Use NoteXO to write and share notes online instantly — no login, no signup, completely private. Lightweight, fast, and secure notepad in your browser.",
    url: "https://notexo.com",
    siteName: "NoteXO",
    images: [
      {
        url: "https://notexo.com/NXO.png",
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
      "A simple, private, and sharable online notepad. Write notes instantly — no account required.",
    images: ["https://notexo.com/NXO.png"],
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
