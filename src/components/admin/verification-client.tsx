"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import type { VerificationCodeRowDTO } from "@/server/services/verification.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMPTY = { code: "", productName: "", batchNumber: "", mfgDate: "", expiryDate: "" };

export function VerificationClient({ rows }: { rows: VerificationCodeRowDTO[] }) {
  const router = useRouter();
  const [form, setForm] = React.useState(EMPTY);
  const [bulk, setBulk] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);

  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function addOne() {
    if (!form.code.trim()) return toast.error("Enter a code.");
    setPending(true);
    const res = await fetch("/api/admin/verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setPending(false);
    if (!res.ok) return toast.error(data.error ?? "Could not save code.");
    toast.success(data.outcome === "updated" ? "Code updated." : "Code added.");
    setForm(EMPTY);
    router.refresh();
  }

  async function importBulk() {
    if (!bulk.trim()) return toast.error("Paste some codes first.");
    setPending(true);
    const res = await fetch("/api/admin/verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bulk }),
    });
    const data = await res.json().catch(() => ({}));
    setPending(false);
    if (!res.ok) return toast.error(data.error ?? "Import failed.");
    toast.success(`Imported ${data.count} code${data.count === 1 ? "" : "s"}.`);
    setBulk("");
    router.refresh();
  }

  async function remove(id: string, code: string) {
    if (!confirm(`Delete code ${code}?`)) return;
    setDeleting(id);
    const res = await fetch(`/api/admin/verification/${id}`, { method: "DELETE" });
    setDeleting(null);
    if (!res.ok) return toast.error("Could not delete.");
    toast.success("Code deleted.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight">
          Product Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage the scratch / QR authenticity codes checked on the public <code>/verify</code> page.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add single */}
        <section className="space-y-4 rounded-xl border border-border p-6">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight">Add a code</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Code</Label>
              <Input value={form.code} onChange={(e) => set("code", e.target.value)} placeholder="5XL-ABCD-1234" className="font-mono" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Product name</Label>
              <Input value={form.productName} onChange={(e) => set("productName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Batch number</Label>
              <Input value={form.batchNumber} onChange={(e) => set("batchNumber", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Mfg date</Label>
              <Input value={form.mfgDate} onChange={(e) => set("mfgDate", e.target.value)} placeholder="Aug 2025" />
            </div>
            <div className="space-y-1.5">
              <Label>Expiry date</Label>
              <Input value={form.expiryDate} onChange={(e) => set("expiryDate", e.target.value)} placeholder="Aug 2027" />
            </div>
          </div>
          <Button onClick={addOne} disabled={pending}>
            {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Plus className="mr-1 size-4" />}
            Add code
          </Button>
        </section>

        {/* Bulk import */}
        <section className="space-y-4 rounded-xl border border-border p-6">
          <h2 className="font-display text-lg font-bold uppercase tracking-tight">Bulk import</h2>
          <p className="text-sm text-muted-foreground">
            One per line: <code>code,product,batch,mfg,expiry</code> (only the code is required).
          </p>
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            rows={6}
            className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm"
            placeholder={"5XL-AAAA-1111,Whey Isolate,B-2025-01,Aug 2025,Aug 2027\n5XL-BBBB-2222"}
          />
          <Button variant="outline" onClick={importBulk} disabled={pending}>
            <Upload className="mr-1 size-4" /> Import
          </Button>
        </section>
      </div>

      {/* List */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold uppercase tracking-tight">
          Codes ({rows.length})
        </h2>
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            No codes yet. Add or import some above.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Mfg / Expiry</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-mono">{r.code}</td>
                    <td className="px-4 py-3">{r.productName || "—"}</td>
                    <td className="px-4 py-3">{r.batchNumber || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.mfgDate || "—"} / {r.expiryDate || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => remove(r.id, r.code)}
                        disabled={deleting === r.id}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-destructive/80 hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete ${r.code}`}
                      >
                        {deleting === r.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
