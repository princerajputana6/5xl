import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { VerifyForm } from "@/components/shop/verify-form";

export const metadata: Metadata = {
  title: "Verify Your Product",
  description:
    "Instantly verify that your 5XL Nutrition product is genuine. Enter the scratch or QR code from your pack to see its batch number, manufacturing date and expiry.",
};

export default function VerifyProductPage() {
  return (
    <div className="container-5xl py-12 md:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary">
          <ShieldCheck className="size-7" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight md:text-4xl">
          Instant Verify Your Product Online
        </h1>
        <p className="mt-3 text-muted-foreground">
          Every 5XL Nutrition product carries a unique scratch or QR verification code. Enter it
          below to confirm it is genuine and see its batch number, manufacturing date and expiry.
          <span className="mt-1 block font-semibold text-foreground">#Buy_Genuine_Be_Safe</span>
        </p>
      </div>

      <div className="mt-8">
        <VerifyForm />
      </div>
    </div>
  );
}
