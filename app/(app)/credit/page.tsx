"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import CardHeader from "@/components/ui/CardHeader";
import Icon from "@/components/ui/Icon";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { credit } from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";

/** Semicircle gauge on a 300–900 scale. */
function ScoreGauge({ score }: { score: number }) {
  const frac = Math.min(1, Math.max(0, (score - 300) / 600));
  const r = 80;
  const len = Math.PI * r;
  return (
    <div className="relative h-[110px] w-[200px] shrink-0" role="img" aria-label={`Simulated credit score ${score} out of 900`}>
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden>
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--primary-tint)" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${len * frac} ${len}`}
        />
      </svg>
      <span className="absolute inset-x-0 bottom-0 text-center font-serif text-[52px] font-semibold leading-[56px] text-ink">{score}</span>
    </div>
  );
}

export default function CreditPage() {
  const toast = useToast();
  const [asTable, setAsTable] = useState(false);
  const [rentApproved, setRentApproved] = useState(false);
  const historySummary = `Payment history, last 12 months (${credit.months[0]} to ${credit.months[11]}): ${credit.history
    .map((h) => `${h.account} paid on time for ${12 - h.paidFrom} months, from ${credit.months[h.paidFrom]}`)
    .join("; ")}. No missed payments.`;

  return (
    <>
      <div className="-mt-2 grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="file-h" className={cn(card, "flex flex-col gap-5 p-5 sm:p-8")}>
          <div className="flex items-center gap-2">
            <h2 id="file-h" className="flex-1 overline text-ink-soft">Simulated credit file</h2>
            <TierBadge tier={0} />
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <ScoreGauge score={credit.score} />
            <div className="flex flex-col gap-2">
              <p className="flex flex-wrap items-center gap-2">
                <StatusPill status="Safe" label={credit.band} />
                <span className="mono text-secure">{credit.change}</span>
              </p>
              <p className="body-sm text-ink">{credit.explanation}</p>
              <p className="caption text-ink-muted">{credit.source}</p>
            </div>
          </div>

          <figure className="flex flex-col gap-3" aria-label="Payment history">
            <figcaption className="flex items-center gap-2">
              <span className="flex-1 overline text-ink-soft">Payment history · last 12 months</span>
              <Button size="Small" variant="Ghost" icon={asTable ? "scenarios" : "document"} aria-expanded={asTable} onClick={() => setAsTable((v) => !v)}>
                {asTable ? "View as chart" : "View as table"}
              </Button>
              <span className="sr-only">{historySummary}</span>
            </figcaption>
            {asTable ? (
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[560px] text-left">
                  <caption className="sr-only">{historySummary}</caption>
                  <thead>
                    <tr className="border-b border-rule">
                      <th scope="col" className="py-2 overline text-ink-muted">Account</th>
                      {credit.months.map((m) => (
                        <th key={m} scope="col" className="py-2 text-center mono text-ink-muted">{m}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {credit.history.map((h) => (
                      <tr key={h.account} className="border-b border-rule">
                        <th scope="row" className="py-2 caption text-ink">{h.account}</th>
                        {credit.months.map((m, i) => (
                          <td key={m} className={cn("py-2 text-center caption", i >= h.paidFrom ? "text-secure" : "text-ink-faint")}>
                            {i >= h.paidFrom ? "✓ On time" : "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="relative overflow-x-auto" aria-hidden>
                <div className="grid min-w-[520px] grid-cols-[150px_repeat(12,minmax(0,1fr))] items-center gap-x-1.5 gap-y-2">
                  {credit.history.map((h) => (
                    <div key={h.account} className="contents">
                      <span className="caption text-ink">{h.account}</span>
                      {credit.months.map((m, i) => (
                        <span key={m} className={cn("h-5 rounded-[3px]", i >= h.paidFrom ? "bg-primary-soft" : "bg-surface-alt")} />
                      ))}
                    </div>
                  ))}
                  <span />
                  {credit.months.map((m) => (
                    <span key={m} className="text-center mono text-ink-muted">{m}</span>
                  ))}
                </div>
              </div>
            )}
            <ul className="flex gap-5" aria-label="Legend">
              <li className="flex items-center gap-2 caption text-ink-soft">
                <span className="size-3 rounded-[3px] bg-primary-soft" aria-hidden />
                Paid on time
              </li>
              <li className="flex items-center gap-2 caption text-ink-soft">
                <span className="size-3 rounded-[3px] bg-surface-alt" aria-hidden />
                No account yet
              </li>
            </ul>
          </figure>
        </section>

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
            <h2 id="prod-h" className="title text-ink">Starter products that fit your budget</h2>
            <p className="caption text-ink-muted">Curated list · each checked against your income and essential costs (FR-CRD-02)</p>
          </div>
          <TierBadge tier={1} />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {credit.products.map((p) => (
            <article key={p.name} className="flex flex-col gap-3 rounded-lg border border-rule p-5">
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
              <Button
                size="Small"
                variant="Secondary"
                iconRight="arrow-right"
                className="self-start"
                onClick={() => toast("Opening the provider’s own site · SelfShield never applies for you", "info")}
              >
                Compare on provider’s site
              </Button>
            </article>
          ))}
        </div>
        <p className="flex items-center gap-2 rounded-md bg-prohibited-tint px-4 py-3 caption text-ink-soft">
          <Icon name="lock" size={16} className="shrink-0 text-prohibited" />
          SelfShield never applies for credit on your behalf (FR-CRD-05). Applications are always yours to make, on the provider’s own site.
        </p>
      </section>

      <section aria-labelledby="sch-h" className={cn(card, "flex flex-col gap-2 p-5 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1">
            <CardHeader title="On-time payment schedule" caption="Credit-reporting bills paid 3 days early, after your approval (FR-CRD-03)" className="flex-1" />
          </div>
          <TierBadge tier={2} />
        </div>
        <span id="sch-h" className="sr-only">On-time payment schedule</span>
        <ul className="flex flex-col">
          {credit.schedule.map((s) => {
            const needs = s.label === "Needs approval" && !rentApproved;
            return (
              <li key={s.title} className="flex flex-wrap items-center gap-3 border-b border-rule py-4 last:border-b-0 sm:gap-4">
                <span className="rounded-md bg-bg px-2 py-1 mono text-ink-soft">{s.date}</span>
                <span className="min-w-0 flex-1 body-sm-strong text-ink">{s.title}</span>
                <span className="figure-m text-ink">{s.amount}</span>
                {needs ? (
                  <span className="flex gap-2">
                    <Button size="Small" variant="Secondary" onClick={() => toast("Rejected · recorded", "info")}>
                      Reject
                    </Button>
                    <Button
                      size="Small"
                      onClick={() => {
                        setRentApproved(true);
                        toast("Rent reporting fee approved · monthly");
                      }}
                    >
                      Approve
                    </Button>
                  </span>
                ) : (
                  <StatusPill status={rentApproved && s.label === "Needs approval" ? "Safe" : s.status} label={rentApproved && s.label === "Needs approval" ? "Approved · monthly" : s.label} />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
