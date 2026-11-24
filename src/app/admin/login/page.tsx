"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Cake, Loader2, Lock, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { inputCls } from "@/components/admin/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
    if (error) {
      setLoading(false);
      setError(error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Incorrect email or password.");
      return;
    }
    if (!data?.user || data.user.role === "customer") {
      await authClient.signOut();
      setLoading(false);
      setError("This account doesn't have admin access. Ask an admin to grant you a staff role.");
      return;
    }
    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,#3A1407,#1A0A04)]">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-[#F0E5D8] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#E58B23] to-[#8B1E2D] flex items-center justify-center shadow-md">
            <Cake className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#2B170B]">Admin sign in</h1>
          <p className="text-sm text-[#8C7A6B]">Sandton Bakery management portal</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#5C4535]">Email</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A8978A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} pl-9`} />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#5C4535]">Password</span>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A8978A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pl-9`} />
            </div>
          </label>
          {error && (
            <p role="alert" className="text-xs font-semibold text-[#8B1E2D] bg-[#FBEDEE] border border-[#E8B9BF] rounded-xl px-3 py-2">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3A1407] hover:bg-[#250D04] text-white text-sm font-semibold py-2.5 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
