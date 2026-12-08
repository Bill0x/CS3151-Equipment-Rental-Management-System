"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Banner } from "@/components/ui";

export function Flash({ message }: { message?: string }) {
  const shown = useRef(false);
  useEffect(() => {
    if (!message || shown.current) return;
    shown.current = true;
    toast.success(message);
  }, [message]);
  if (!message) return null;
  return <Banner>{message}</Banner>;
}
