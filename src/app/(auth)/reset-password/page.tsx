import { redirect } from "next/navigation";
import { ResetForm } from "@/components/auth-form";

export const metadata = { title: "Set new password · Adex ONE" };

export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) redirect("/forgot-password");
  return <ResetForm token={token} />;
}
