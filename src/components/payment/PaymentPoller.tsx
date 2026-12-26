"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Re-checks the payment status every few seconds, for about a minute. */
export function PaymentPoller() {
  const router = useRouter();
  useEffect(() => {
    let checks = 0;
    const timer = setInterval(() => {
      router.refresh();
      if (++checks >= 15) clearInterval(timer);
    }, 4000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
