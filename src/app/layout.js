import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Providers from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata = {
  metadataBase: new URL("https://notexo.in"),

  title: {
    default: "Notexo — Free Online Notepad | No Login, Instant Notes",
    template: "%s — Notexo",
  },

  description:
    "Create instant notes using any URL like notexo.in/yourname. No login, no signup. Rich text editor, password protection, sharing, and collaboration — all free. The URL-first online notepad.",

  keywords: [
    "online notepad",
    "free notepad",
    "no login notepad",
    "no signup notepad",
    "instant notepad",
    "url notepad",
    "shared notepad",
    "collaborative notepad",
    "private online notepad",
    "password protected notepad",
    "rich text notepad",
    "notexo",
    "browser notepad",
    "custom url notes",
    "online notes",
    "free note taking",
    "simple notepad online",
    "pastebin alternative",
    "notion alternative free",
    "online text editor",
    "sharable notes",
    "auto save notepad",
    "read only notepad",
    "encrypted notepad",
  ],

  authors: [
    {
      name: "Vignesh Yadav",
      url: "https://github.com/vigneshyadav31",
    },
  ],

  creator: "Vignesh Yadav",
  publisher: "Notexo",

  alternates: {
    canonical: "https://notexo.in",
  },

  openGraph: {
    title: "Notexo — Free Online Notepad | No Login, Instant Notes",
    description:
      "Create secure, shareable notes instantly using URLs like notexo.in/yourname. Rich text editor, password protection, collaboration — no account required.",
    url: "https://notexo.in",
    siteName: "Notexo",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Notexo — Free Online Notepad",
      },
    ],
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Notexo — Free Online Notepad | No Login Needed",
    description:
      "Create, edit, and share notes instantly using unique URLs. No signup, no login — just your private online notepad.",
    images: ["/og-image.png"],
    creator: "@vigneshyadav31",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  manifest: "/manifest.webmanifest",

  icons: {
    icon: [
      {
        url: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        url: "/favicon-64x64.png",
        sizes: "64x64",
        type: "image/png",
      },
      {
        url: "/favicon-128x128.png",
        sizes: "128x128",
        type: "image/png",
      },
      {
        url: "/favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/favicon-256x256.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        url: "/favicon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/favicon-180x180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],

    shortcut: "/favicon.ico",
  },

  ...(googleSiteVerification
    ? {
        verification: {
          google: googleSiteVerification,
        },
      }
    : {}),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Notexo",
  url: "https://notexo.in",
  description: "Free online notepad. Every URL is a note. No login required.",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: {
    "@type": "Person",
    name: "Vignesh Yadav",
    url: "https://github.com/vigneshyadav31",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>

      <body
        className="min-h-screen flex flex-col bg-page text-text-primary font-sans antialiased"
        suppressHydrationWarning
      >
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Q4RDPSBD8J"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-Q4RDPSBD8J');
          `}
        </Script>

        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary-btn focus:text-text-inverted focus:text-sm focus:font-medium focus:shadow-lg"
          >
            Skip to content
          </a>

          <Header />

          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 pt-14 outline-none"
          >
            {children}
          </main>

          <Footer />

          <Toaster
            position="bottom-center"
            toastOptions={{
              duration: 3000,
              className:
                "!bg-surface !text-text-primary !border !border-border-default !shadow-md !rounded-lg !text-sm",
            }}
          />
        </Providers>

        {/* Portal root — all modals, tooltips, and dropdowns render here */}
        <div id="modal-root" />
      </body>
    </html>
  );
}
