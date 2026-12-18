"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { TradeModal } from "@/components/trade-modal";

export function LogTradeButton() {
  const [open, setOpen] = useState(false);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Auto-open when arriving with ?new=1 (e.g. from the dashboard empty state).
  useEffect(() => {
    if (params.get("new") === "1") {
      setOpen(true);
      router.replace(pathname, { scroll: false });
    }
  }, [params, router, pathname]);

  return (
    <>
      <Button variant="primary" className="gap-1.5" onClick={() => setOpen(true)}>
        <Plus size={15} /> Log trade
      </Button>
      <TradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
