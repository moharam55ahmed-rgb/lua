import type { Metadata } from "next";
import { AdminDashboardApp } from "@/components/admin/AdminDashboardApp";

export const metadata: Metadata = {
  title: "لوحة تحكم لوا | LUA Admin Dashboard",
  description: "لوحة إدارة أسطول السيارات والحجوزات ومحتوى موقع لوا لتأجير السيارات.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardApp />;
}
