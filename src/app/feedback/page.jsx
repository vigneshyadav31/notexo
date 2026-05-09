import FeedbackPageContent from "@/components/ui/FeedbackPageContent";

export const metadata = {
  title: "Send Feedback",
  description: "Help us make Notexo better. Report bugs, suggest features, or share your thoughts.",
  alternates: { canonical: "https://notexo.in/feedback" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Send Feedback — Notexo",
    description: "Help us make Notexo better. Report bugs, suggest features, or share your thoughts.",
    url: "https://notexo.in/feedback",
    siteName: "Notexo",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Send Feedback — Notexo",
    description: "Help us make Notexo better.",
    images: ["/og-image.png"],
  },
};

export default function FeedbackPage() {
  return <FeedbackPageContent />;
}
