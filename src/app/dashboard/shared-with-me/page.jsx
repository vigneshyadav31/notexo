import SharedWithMeClient from "./SharedWithMeClient";

export const metadata = {
  title: "Shared With Me — Notexo",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default function SharedWithMePage() {
  return <SharedWithMeClient />;
}
