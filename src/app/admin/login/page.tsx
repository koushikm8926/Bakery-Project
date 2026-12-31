"use client";

import React, { useLayoutEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const fieldCls =
  "w-full h-12 px-4 text-base rounded-lg bg-white border border-[#CDBBA9] text-[#2B170B] transition-colors hover:border-[#8C7A6B] focus:outline-none focus:border-[#8B1E2D] focus:ring-3 focus:ring-[#8B1E2D]/15 autofill:shadow-[inset_0_0_0_1000px_#fff]";
const fieldLabelCls = "block text-sm font-semibold text-[#3A1407]";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Next.js (Activity) and the browser's back/forward cache can both bring this
  // page back with its old state. Never return with a password or a spinner.
  useLayoutEffect(() => {
    const reset = () => {
      setPassword("");
      setShowPassword(false);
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) {
        setError(
          error.status === 429
            ? "Too many attempts. Wait a minute and try again."
            : error.status === 401
              ? "Incorrect email or password."
              : "Sign-in isn't working right now. Try again in a moment."
        );
        setLoading(false);
        return;
      }
      if (!data?.user || data.user.role === "customer") {
        await authClient.signOut();
        setError("This account doesn't have admin access. Ask an admin to give you a staff role.");
        setLoading(false);
        return;
      }
      // Full page load so the portal always starts with the new session.
      window.location.assign("/admin");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setLoading(false);
    }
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
          <p className="mt-3 text-base text-[#6B5646]">For Sandton Bakery staff, managers and admins.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <label htmlFor="admin-email" className={fieldLabelCls}>Email</label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldCls}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="admin-password" className={fieldLabelCls}>Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${fieldCls} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 w-12 flex items-center justify-center rounded-lg text-[#6B5646] hover:text-[#2B170B] focus-visible:outline-2 focus-visible:outline-[#8B1E2D]"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex gap-2.5 text-sm font-medium text-[#8B1E2D] bg-[#FBEDEE] rounded-lg px-4 py-3">
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B1E2D] hover:bg-[#6E1422] text-white text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E2D] disabled:opacity-70"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" aria-hidden />}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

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
