"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, KeyRound, CheckCircle2, ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await authClient.sendPasswordReset(email.trim());
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSentTo(email.trim());
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 md:p-8 bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F5ECE0]">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-[#F0E5D8] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* LEFT COLUMN: BRAND AMBIANCE */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#FFF8EE] to-[#FAF2E6] p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#F0E5D8]">
          <div className="space-y-6">
            <Logo size="md" />

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C2410C] bg-[#FFF0E0] px-2.5 py-1 rounded-full border border-[#E58B23]/30">
                Account Security
              </span>
              <h2 className="font-serif text-3xl font-bold text-[#2B170B]">
                Trouble Signing In?
              </h2>
              <div className="w-12 h-1 bg-[#D97706] rounded-full"></div>
            </div>

            <p className="text-xs text-[#5C4535] leading-relaxed">
              Don&apos;t worry! It happens to the best of us. We&apos;ll help you safely reset your password and get you back to enjoying freshly baked goodies.
            </p>

            <div className="p-4 bg-white rounded-2xl border border-[#EADBCE] space-y-2 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2B170B]">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Secure reset link</span>
              </div>
              <p className="text-[11px] text-[#8C7A6B]">
                We email a private link to the address on your account. It works once and expires after a short time.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#8B1E2D] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN: STEPPED FLOW */}
        <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          {sentTo ? (
            <div role="status" className="space-y-6 max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#2B170B]">Check your email</h3>
                <p className="text-xs text-[#5C4535] mt-2 leading-relaxed">
                  If <strong className="text-[#2B170B] break-all">{sentTo}</strong> has an account, a link to set a new
                  password is on its way. It can take a few minutes, so check your spam folder too.
                </p>
                <p className="text-xs text-[#8C7A6B] mt-2 leading-relaxed">
                  Did you join with Google? You don&apos;t need a password: choose Google on the sign-in page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSentTo("")}
                className="text-xs font-bold text-[#8B1E2D] hover:underline"
              >
                Didn&apos;t get it? Try again
              </button>
            </div>
          ) : (
            <div className="space-y-6 max-w-md">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF6E5] text-[#D97706] flex items-center justify-center mb-3">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#2B170B]">Reset Your Password</h3>
                <p className="text-xs text-[#8C7A6B] mt-1">
                  Enter the email address you registered with and we&apos;ll send you a link to set a new password.
                </p>
              </div>

              {error && (
                <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="reset-email" className="text-xs font-bold text-[#2B170B] block">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#9E8B7C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="name@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm rounded-xl bg-[#FFFDF9] border border-[#EADBCE] text-[#2B170B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#3A1407] hover:bg-[#250D04] disabled:opacity-60 text-white font-bold text-xs sm:text-sm py-3.5 rounded-xl shadow-md transition-all active:scale-98 flex items-center justify-center gap-2"
                >
                  <span>{loading ? "Sending..." : "Email Me a Reset Link"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
