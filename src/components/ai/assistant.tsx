"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ChatPanel } from "./chat-panel";

const buttonClass =
  "fixed right-4 bottom-20 z-40 size-12 rounded-full shadow-lg sm:right-6 sm:bottom-6";

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const trigger = (
    <Button type="button" size="icon-lg" className={buttonClass} aria-label="Open grocery assistant">
      <MessageCircle />
    </Button>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={trigger} />
        <SheetContent side="right" showCloseButton={false} className="w-full gap-0 p-0 sm:max-w-sm">
          <SheetTitle className="sr-only">Grocery assistant</SheetTitle>
          <ChatPanel onClose={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side="top"
        align="end"
        sideOffset={12}
        className="flex h-[560px] w-[380px] max-h-[75vh] gap-0 p-0"
      >
        <PopoverTitle className="sr-only">Grocery assistant</PopoverTitle>
        <ChatPanel onClose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
