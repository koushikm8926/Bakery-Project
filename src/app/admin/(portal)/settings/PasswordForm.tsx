"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { FormMessage } from "@/components/admin/forms";
import { btnSecondary, inputCls, labelCls } from "@/components/admin/ui";
import type { ActionResult } from "@/lib/admin/result";

export function PasswordForm({ email }: { email: string }) {
  const [state, setState] = useState<ActionResult>(null);
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next = String(data.get("new"));
    if (next.length < 8) return setState({ ok: false, message: "Use at least 8 characters." });
    if (next !== data.get("confirm")) return setState({ ok: false, message: "The new passwords don't match." });
    setPending(true);
    const { error } = await authClient.changePassword({
      email,
      currentPassword: String(data.get("current")),
      newPassword: next,
    });
    setPending(false);
    if (error) return setState({ ok: false, message: error.status === 401 ? "Your current password is incorrect." : error.message });
    form.reset();
    setState({ ok: true, message: "Password changed. Other devices have been signed out." });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      {(["current", "new", "confirm"] as const).map((n) => (
        <label key={n} className="block space-y-1">
          <span className={labelCls}>{n === "current" ? "Current password" : n === "new" ? "New password" : "Confirm new password"}</span>
          <input type="password" name={n} required autoComplete={n === "current" ? "current-password" : "new-password"} className={inputCls} />
        </label>
      ))}
      <button type="submit" disabled={pending} className={btnSecondary}>Change password</button>
      <FormMessage state={state} />
    </form>
  );
}
