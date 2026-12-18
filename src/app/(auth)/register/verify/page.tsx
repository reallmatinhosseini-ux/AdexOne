import { redirect } from "next/navigation";
import { VerifyOtpForm } from "@/components/auth-form";

export const metadata = { title: "Verify email · Adex ONE" };

export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  if (!email) redirect("/register");
  return <VerifyOtpForm email={email} />;
}
