"use client";

import { useEffect } from "react";
import { registerKitchenWorker } from "@/lib/notifications/browser";

export function RegisterWorker() {
  useEffect(() => {
    registerKitchenWorker().catch(() => {
      // Push is optional. A missing worker must not break the kitchen.
    });
  }, []);

  return null;
}
