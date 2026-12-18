import { Sidebar, MobileNav } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";
import { PageTransition } from "@/components/motion";
import { Tour } from "@/components/tour";
import { getSession } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const u = session?.user;
  const viewer = u
    ? { name: u.name, handle: u.handle, email: u.email, avatarUrl: u.avatarUrl ?? null, role: u.role }
    : { name: "Guest", handle: "guest", email: "", avatarUrl: null, role: "USER" as const };

  return (
    <div className="relative flex min-h-screen bg-bg">
      <Sidebar viewer={viewer} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="aura h-[360px] w-[520px] bg-white/[0.025]" style={{ top: -160, right: 40 }} />
        <Topbar viewer={viewer} />
        <main className="relative z-[1] flex-1 px-5 pt-5 pb-24 md:pb-10 lg:px-7">
          <div className="mx-auto w-full max-w-[1420px]">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
      <MobileNav />
      <Tour />
    </div>
  );
}
