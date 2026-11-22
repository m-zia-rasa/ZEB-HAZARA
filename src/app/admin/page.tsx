import React from "react";
import type { Metadata } from "next";
import AdminClient from "@/components/admin/AdminClient";

export const metadata: Metadata = { title: "پنل مدیریت · زیب هزارگی", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminClient />;
}
