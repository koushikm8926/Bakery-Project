"use client";

import React, { useLayoutEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { ADMIN_EMAIL } from "@/lib/roles";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Next.js (Activity) and the browser's back/forward cache can both bring this
  // page back with its old state. Never return with a spinner.
  useLayoutEffect(() => {
    const reset = () => {
      setError("");
      setLoading(false);
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) reset();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      reset();
    };
  }, []);

  const signIn = async () => {
    setError("");
    setLoading(true);
    const { data, error } = await authClient.signIn.google({ loginHint: ADMIN_EMAIL });
    if (data?.user.role === "admin") {
      // Full page load so the portal always starts with the new session.
      window.location.assign("/admin");
      return;
    }
    if (data) {
      await authClient.signOut();
      setError("This Google account doesn't have admin access.");
    } else if (error?.status) {
      // status 0: the Google window was closed
      setError(error.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-dvh bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative h-36 sm:h-48 lg:h-auto bg-[#2A0F06]">
        <Image
          src="/images/products/cinnamon-roll.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <main className="flex flex-col px-6 sm:px-12 lg:px-16 pb-8 lg:min-h-dvh">
        <div className="w-full max-w-md mx-auto my-auto py-8 lg:py-12">
          <Image
            src="/images/logo.png"
            alt="Sandton Bakery"
            width={112}
            height={112}
            priority
            className="relative -mt-20 lg:mt-0 -ml-2 w-28 h-28 rounded-full bg-white"
          />
          <h1 className="mt-6 font-serif text-3xl sm:text-4xl font-bold text-[#2B170B] text-balance">
            Sign in to manage the bakery
          </h1>
          <p className="mt-3 text-base text-[#6B5646]">For the Sandton Bakery admin account.</p>

          <div className="mt-8 space-y-5">
            {error && (
              <p role="alert" className="flex gap-2.5 text-sm font-medium text-[#8B1E2D] bg-[#FBEDEE] rounded-lg px-4 py-3">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden />
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={signIn}
              disabled={loading}
              className="w-full h-12 inline-flex items-center justify-center gap-3 rounded-lg bg-white border border-[#CDBBA9] hover:bg-[#FAF6EE] text-[#2B170B] text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E2D] disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden />
              ) : (
                <svg className="w-5 h-5" aria-hidden viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
              )}
              {loading ? "Signing in…" : "Sign in with Google"}
            </button>
          </div>

          <Link
            href="/shop"
            prefetch={false}
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#6B5646] hover:text-[#8B1E2D]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden />
            Back to the shop
          </Link>
        </div>
      </main>
    </div>
  );
}
