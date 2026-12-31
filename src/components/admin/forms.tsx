"use client";

import React, { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import type { ActionResult } from "@/lib/admin/result";
import { btnDanger, btnPrimary, btnSecondary } from "@/components/admin/ui";

type FormAction = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

/** Form bound to a server action, with a pending state and an inline result message. */
export function ActionForm({
  action,
  children,
  className = "space-y-4",
  resetOnSuccess = false,
}: {
  action: FormAction;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const clearing = useRef(false);
  useEffect(() => {
    if (!resetOnSuccess || !state?.ok) return;
    clearing.current = true;
    ref.current?.reset();
    clearing.current = false;
  }, [state, resetOnSuccess]);
  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      // React resets a form after its action, which would put the old values back
      // on screen (and lose what was typed after an error). Only clear when asked.
      onReset={(e) => {
        if (!clearing.current) e.preventDefault();
      }}
    >
      {children}
      <FormMessage state={state} />
    </form>
  );
}

export function FormMessage({ state }: { state: ActionResult }) {
  if (!state) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`flex items-center gap-2 text-xs font-semibold rounded-xl px-3 py-2 border ${
        state.ok
          ? "text-emerald-800 bg-emerald-50 border-emerald-200"
          : "text-[#8B1E2D] bg-[#FBEDEE] border-[#E8B9BF]"
      }`}
    >
      {state.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
      {state.message}
    </p>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const cls = variant === "danger" ? btnDanger : variant === "secondary" ? btnSecondary : btnPrimary;
  return (
    <button type="submit" disabled={pending} className={`${cls} ${className}`}>
      {pending && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Button that runs a server action straight away. Bind ids with .bind(). */
export function ActionButton({
  action,
  children,
  className = btnSecondary,
  label,
}: {
  action: () => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await action();
            setError(res && !res.ok ? res.message : "");
          })
        }
      >
        {pending && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
      {error && <span role="alert" className="text-xs font-semibold text-[#8B1E2D]">{error}</span>}
    </>
  );
}

/**
 * Button that asks for confirmation in a modal dialog before running a
 * server action. `action` receives no arguments; bind ids with .bind().
 */
export function ConfirmButton({
  action,
  title,
  description,
  confirmLabel = "Confirm",
  children,
  variant = "danger",
  className,
}: {
  action: () => Promise<ActionResult>;
  title: string;
  description: string;
  confirmLabel?: string;
  children: React.ReactNode;
  variant?: "danger" | "primary" | "secondary";
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ActionResult>(null);
  const triggerCls = className ?? (variant === "danger" ? btnSecondary + " !text-[#8B1E2D]" : btnSecondary);

  const run = async () => {
    setPending(true);
    const res = await action();
    setPending(false);
    setResult(res);
    if (res?.ok) dialog.current?.close();
  };

  return (
    <>
      <button type="button" className={triggerCls} onClick={() => { setResult(null); dialog.current?.showModal(); }}>
        {children}
      </button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-[#F0E5D8] p-0 shadow-2xl backdrop:bg-[#2B170B]/40 backdrop:backdrop-blur-[2px]"
      >
        <div className="p-6 space-y-3">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${variant === "danger" ? "bg-[#FBEDEE] text-[#8B1E2D]" : "bg-[#FFF6E5] text-[#B45309]"}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold text-[#2B170B]">{title}</h2>
              <p className="text-sm text-[#5C4535]">{description}</p>
            </div>
          </div>
          {result && !result.ok && <FormMessage state={result} />}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnSecondary} onClick={() => dialog.current?.close()} disabled={pending}>
              Cancel
            </button>
            <button
              type="button"
              className={variant === "danger" ? btnDanger : btnPrimary}
              onClick={run}
              disabled={pending}
              autoFocus
            >
              {pending && <Loader2 className="w-4 h-4 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
