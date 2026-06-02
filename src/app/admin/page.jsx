import AdminPanel from "./AdminPanel";
import { getAdminSession } from "@/lib/utils/admin";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Panel — Notexo",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/");
  return <AdminPanel />;
}
