import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Vendor Sign In — Tumssoles",
  description: "Sign in to the Tumssoles Vendor CMS.",
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
