"use client";

import { useState } from "react";
import CreditStatus from "@/components/sections/CreditStatus";
import Button, { buttonClasses } from "@/components/ui/Button";
import CardHeader from "@/components/ui/CardHeader";
import Icon from "@/components/ui/Icon";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { credit } from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";

export default function CreditPage() {
  const toast = useToast();
  const [rentApproved, setRentApproved] = useState<"open" | "approved" | "rejected">("open");

  return (
    <>
      <div className="-mt-2 grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_400px]">
        <CreditStatus />

        <section aria-labelledby="how-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
          <h2 id="how-h" className="flex items-center gap-2 title text-ink">
            <Icon name="globe" size={20} className="text-primary" />
            How credit works in Canada
          </h2>
          <ol className="flex flex-col gap-4">
            {credit.howItWorks.map((t, i) => (
              <li key={t} className="flex items-start gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-primary-wash caption-strong text-primary">{i + 1}</span>
                <span className="body-sm text-ink">{t}</span>
              </li>
            ))}
          </ol>
          <span className="flex-1" />
          <p className="caption text-ink-muted">{credit.howSource}</p>
        </section>
      </div>

      <section aria-labelledby="prod-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="prod-h" className="title text-ink">Cards that fit your budget</h2>
            <p className="caption text-ink-muted">Each one is checked against your income and essential costs.</p>
          </div>
          <TierBadge tier={1} />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {credit.products.map((p) => (
            <a
              key={p.name}
              href={`https://example.com/compare/${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="card-interactive group flex flex-col gap-3 rounded-lg border border-rule bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <Icon name="credit" size={20} className="text-ink-soft" />
                <StatusPill status={p.status} label={p.label} />
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="title text-ink">{p.name}</h3>
                <p className="caption text-ink-muted">{p.kind}</p>
              </div>
              <p className="mono text-ink">{p.terms}</p>
              <p className="caption flex-1 text-ink-soft">{p.note}</p>
              <span className={buttonClasses("Secondary", "Small", "self-start gap-1.5 group-hover:bg-surface-alt")}>
                Compare on the provider’s site
                <Icon name="external" size={16} />
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          ))}
        </div>
        <p className="flex items-center gap-2 rounded-md bg-prohibited-tint px-4 py-3 caption text-ink-soft">
          <Icon name="lock" size={16} className="shrink-0 text-prohibited" />
          SelfShield never applies for credit for you. Applications are always yours to make, on the provider’s own site.
        </p>
      </section>

      <section aria-labelledby="sch-h" className={cn(card, "flex flex-col gap-2 p-5 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1">
            <CardHeader title="Upcoming payments" caption="Bills that build your credit, paid 3 days early once you approve." className="flex-1" />
          </div>
          <TierBadge tier={2} />
        </div>
        <span id="sch-h" className="sr-only">Upcoming payments</span>
        <ul className="flex flex-col">
          {credit.schedule.map((s) => {
            const isRent = s.label === "Needs approval";
            const needs = isRent && rentApproved === "open";
            return (
              <li key={s.title} className="flex flex-wrap items-center gap-3 border-b border-rule py-4 last:border-b-0 sm:gap-4">
                <span className="rounded-md bg-bg px-2 py-1 mono text-ink-soft">{s.date}</span>
                <span className="min-w-0 flex-1 body-sm-strong text-ink">{s.title}</span>
                <span className="figure-m text-ink">{s.amount}</span>
                {needs ? (
                  <span className="flex gap-2">
                    <Button
                      size="Small"
                      variant="Secondary"
                      onClick={() => {
                        setRentApproved("rejected");
                        toast("Rent reporting rejected.", "info", { undo: () => setRentApproved("open") });
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      size="Small"
                      onClick={() => {
                        setRentApproved("approved");
                        toast("Rent reporting approved. It’s paid monthly.", "success", { undo: () => setRentApproved("open") });
                      }}
                    >
                      Approve
                    </Button>
                  </span>
                ) : (
                  <StatusPill
                    status={isRent ? (rentApproved === "approved" ? "Safe" : "Info") : s.status}
                    label={isRent ? (rentApproved === "approved" ? "Approved, monthly" : "Rejected") : s.label}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
