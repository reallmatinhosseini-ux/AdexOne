import { Sidebar, MobileNav } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";
import { PageTransition } from "@/components/motion";
import { Tour } from "@/components/tour";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen bg-bg">
      <Sidebar />
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Ambient depth */}
        <div className="aura h-[360px] w-[520px] bg-white/[0.025]" style={{ top: -160, right: 40 }} />
        <Topbar />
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
