"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { TradeModal } from "@/components/trade-modal";

export function LogTradeButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" className="gap-1.5" onClick={() => setOpen(true)}>
        <Plus size={15} /> Log trade
      </Button>
      <TradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
