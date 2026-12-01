"use client";

import { useState } from "react";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Week = { week: string; hours: number; kind: "term" | "flag" | "break" };

const fill = { term: "var(--primary)", flag: "var(--caution)", break: "var(--ink-faint)" } as const;
const kindLabel = { term: "Term · within limits", flag: "Flagged · above study protection", break: "Scheduled break" } as const;

/** Planned shifts vs visa limit and study-protection threshold, with aria summary and table toggle. */
export default function WorkHoursChart({
  weeks,
  limit,
  protection,
  className,
}: {
  weeks: Week[];
  limit: number;
  protection: number;
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const flagged = weeks.filter((w) => w.kind === "flag").map((w) => w.week);
  const summary = `Planned work hours for ${weeks.length} weeks from ${weeks[0].week}. Visa limit ${limit} hours a week in term; study protection ${protection} hours. ${
    flagged.length ? `Flagged: week of ${flagged.join(", ")}.` : "No weeks flagged."
  } Break weeks allow full-time work.`;

  return (
    <figure className={cn("flex flex-col gap-3", className)} aria-label="Working-hours check">
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="flex justify-end">
        <Button size="Small" variant="Ghost" icon={asTable ? "scenarios" : "document"} aria-expanded={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </div>
      {asTable ? (
        <table className="w-full text-left">
          <caption className="sr-only">{summary}</caption>
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="py-2 overline text-ink-muted">Week of</th>
              <th scope="col" className="py-2 text-right overline text-ink-muted">Hours</th>
              <th scope="col" className="py-2 pl-4 overline text-ink-muted">Check</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.week} className="border-b border-rule">
                <th scope="row" className="py-2 body-sm-strong text-ink">{w.week}</th>
                <td className="py-2 text-right mono text-ink-soft">{w.hours} h</td>
                <td className={cn("py-2 pl-4 caption-strong", w.kind === "flag" ? "text-caution" : "text-ink-soft")}>
                  {w.kind === "flag" ? "⚑ " : ""}
                  {kindLabel[w.kind]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="h-[150px] w-full" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeks} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} barCategoryGap="38%">
              <XAxis
                dataKey="week"
                tickLine={false}
                axisLine={false}
                interval={0}
                tick={{ fill: "var(--ink-muted)", fontSize: 11, fontFamily: "var(--font-code)" }}
              />
              <YAxis hide domain={[0, 30]} />
              <ReferenceLine y={limit} stroke="var(--critical)" strokeWidth={1.5} />
              <ReferenceLine y={protection} stroke="var(--ink-faint)" strokeDasharray="4 4" />
              <Bar dataKey="hours" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                {weeks.map((w) => (
                  <Cell key={w.week} fill={fill[w.kind]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <ul className="flex flex-col gap-1.5" aria-label="Legend">
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="size-2.5 bg-critical" />
          Visa limit · {limit} h/week in term · Canada study permit, off-campus (IRCC, rules v3, Oct 2026)
        </li>
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="size-2.5 bg-caution" />
          Study protection · {protection} h/week in term · flagged, not blocked
        </li>
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="size-2.5 bg-ink-faint" />
          Scheduled break · full-time work allowed
        </li>
      </ul>
    </figure>
  );
}
