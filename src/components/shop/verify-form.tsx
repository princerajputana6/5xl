"use client";

import * as React from "react";
import { Loader2, BadgeCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Result =
  | {
      valid: true;
      productName: string | null;
      batchNumber: string | null;
      mfgDate: string | null;
      expiryDate: string | null;
    }
  | { valid: false }
  | null;

export function VerifyForm() {
  const [code, setCode] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<Result>(null);
  const [error, setError] = React.useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setPending(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not verify. Try again.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <form onSubmit={submit} className="space-y-3">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter your scratch / QR code"
          className="h-12 text-center text-lg tracking-widest"
          aria-label="Verification code"
        />
        <Button type="submit" size="lg" disabled={pending} className="h-12 w-full">
          {pending && <Loader2 className="mr-2 size-4 animate-spin" />}
          Verify
        </Button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
          {error}
        </p>
      )}

      {result?.valid === true && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-success/40 bg-success/5">
          <div className="flex items-center gap-2 border-b border-success/30 bg-success/10 px-5 py-3 text-success">
            <BadgeCheck className="size-5" />
            <p className="font-display text-lg font-bold uppercase tracking-tight">
              Genuine product
            </p>
          </div>
          <dl className="divide-y divide-border text-sm">
            {result.productName && (
              <div className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-muted-foreground">Product</dt>
                <dd className="text-right font-medium">{result.productName}</dd>
              </div>
            )}
            {result.batchNumber && (
              <div className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-muted-foreground">Batch number</dt>
                <dd className="text-right font-mono font-medium">{result.batchNumber}</dd>
              </div>
            )}
            {result.mfgDate && (
              <div className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-muted-foreground">Manufactured</dt>
                <dd className="text-right font-medium">{result.mfgDate}</dd>
              </div>
            )}
            {result.expiryDate && (
              <div className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-muted-foreground">Expiry</dt>
                <dd className="text-right font-medium">{result.expiryDate}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {result?.valid === false && (
        <div className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-center">
          <ShieldX className="mx-auto size-8 text-destructive" />
          <p className="mt-2 font-display text-lg font-bold uppercase tracking-tight text-destructive">
            Code not recognised
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            This code is not a genuine 5XL Nutrition code. Please email{" "}
            <a href="mailto:5xlnutrition@gmail.com" className="font-medium text-foreground underline">
              5xlnutrition@gmail.com
            </a>{" "}
            with your order number and photos of the packaging and we will investigate.
          </p>
        </div>
      )}
    </div>
  );
}
