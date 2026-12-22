"use client";

import { useId, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export type ProjectionPoint = { month: string; base: number; worst: number };

const kFmt = (v: number) => (v === 0 ? "0" : `${v < 0 ? "−" : ""}${Math.abs(v) / 1000}k`);
const cadFmt = (v: number) => `${v < 0 ? "−" : ""}CAD ${Math.abs(v).toLocaleString("en-CA")}`;

/**
 * 12-month cash projection: base line (filled), worst-case dashed line, essential-spending
 * dashed line, shortfall band and dot. Has an aria summary and a "View as table" toggle.
 */
export default function ProjectionChart({
  data,
  essentials,
  shortfallIndex,
  yDomain = [-4000, 14000],
  className,
}: {
  data: ProjectionPoint[];
  essentials: number;
  /** Index into `data` of the first month the worst case falls below essentials. */
  shortfallIndex: number;
  yDomain?: [number, number];
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const tableId = useId();
  const rows = data.map((d, i) => ({ ...d, i }));
  const shortIdx = shortfallIndex;
  const short = rows[shortIdx];
  const shortfallMonth = short?.month ?? "";
  const yTicks: number[] = [];
  for (let v = yDomain[0]; v <= yDomain[1]; v += 2000) yTicks.push(v);
  const lowestWorst = rows.reduce((a, b) => (b.worst < a.worst ? b : a));
  const summary = `Cash projection, ${data[0].month} to ${data[data.length - 1].month}. Base plan ranges from ${cadFmt(
    Math.min(...data.map((d) => d.base)),
  )} to ${cadFmt(Math.max(...data.map((d) => d.base)))}. In the worst case cash falls below essential spending of ${cadFmt(
    essentials,
  )} a month, first in ${shortfallMonth} (${cadFmt(short?.worst ?? 0)}), lowest in ${lowestWorst.month} (${cadFmt(lowestWorst.worst)}).`;

  return (
    <figure className={cn("flex flex-col gap-4", className)} aria-label="Next 12 months">
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="flex justify-end">
        <Button
          size="Small"
          variant="Ghost"
          icon={asTable ? "scenarios" : "document"}
          aria-expanded={asTable}
          aria-controls={tableId}
          onClick={() => setAsTable((v) => !v)}
        >
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </div>

      {asTable ? (
        <div id={tableId} className="relative overflow-x-auto">
          <table className="w-full min-w-[420px] text-left">
            <caption className="sr-only">{summary}</caption>
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-2 pr-4 overline text-ink-muted">Month</th>
                <th scope="col" className="py-2 pr-4 text-right overline text-ink-muted">Base plan</th>
                <th scope="col" className="py-2 pr-4 text-right overline text-ink-muted">Worst case</th>
                <th scope="col" className="py-2 text-right overline text-ink-muted">Vs essentials</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const below = d.worst < essentials;
                return (
                  <tr key={d.month} className={cn("border-b border-rule", d.month === shortfallMonth && "bg-critical-tint")}>
                    <th scope="row" className="py-2 pr-4 body-sm-strong text-ink">{d.month}</th>
                    <td className="py-2 pr-4 text-right body-sm tabular-nums text-ink-soft">{cadFmt(d.base)}</td>
                    <td className="py-2 pr-4 text-right body-sm tabular-nums text-ink-soft">{cadFmt(d.worst)}</td>
                    <td className={cn("py-2 text-right caption-strong", below ? "text-critical" : "text-secure")}>
                      {below ? "Below" : "Above"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div id={tableId} className="h-[260px] w-full sm:h-[300px] [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-primary [&_.recharts-wrapper:focus-visible]:outline-none">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={rows}
              margin={{ top: 12, right: 12, bottom: 0, left: -12 }}
              accessibilityLayer
              title="Next 12 months. Use the left and right arrow keys to read each month."
            >
              <CartesianGrid vertical={false} stroke="var(--rule)" />
              <XAxis
                dataKey="i"
                type="number"
                domain={[-0.4, rows.length - 0.6]}
                ticks={rows.map((r) => r.i)}
                tickFormatter={(i: number) => rows[i]?.month ?? ""}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--ink-muted)", fontSize: 12, fontFamily: "var(--font-sans)", style: { fontVariantNumeric: "tabular-nums" } }}
                interval={0}
                dy={8}
              />
              <YAxis
                domain={yDomain}
                ticks={yTicks}
                interval={0}
                tickFormatter={kFmt}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--ink-muted)", fontSize: 12, fontFamily: "var(--font-sans)", style: { fontVariantNumeric: "tabular-nums" } }}
              />
              {shortIdx >= 0 && (
                <ReferenceArea x1={shortIdx - 0.5} x2={shortIdx + 0.5} fill="var(--critical-tint)" fillOpacity={1} stroke="none" />
              )}
              <ReferenceLine y={0} stroke="var(--border-strong)" />
              <Area
                type="linear"
                dataKey="base"
                baseValue={yDomain[0]}
                stroke="var(--primary)"
                strokeWidth={2}
                fill="var(--primary-tint)"
                fillOpacity={0.7}
                isAnimationActive={false}
                dot={false}
              />
              <ReferenceLine y={essentials} stroke="var(--brass)" strokeDasharray="4 4" strokeWidth={1.5} />
              <Line
                type="linear"
                dataKey="worst"
                stroke="var(--ink)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                dot={{ r: 3, fill: "var(--surface)", stroke: "var(--ink)", strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
              <Tooltip
                cursor={{ stroke: "var(--border-strong)", strokeDasharray: "2 3" }}
                isAnimationActive={false}
                content={({ active, payload }) => {
                  const d = active && payload?.[0] ? (payload[0].payload as (typeof rows)[number]) : null;
                  if (!d) return null;
                  return (
                    <div className="rounded-md border border-rule bg-surface px-3 py-2 shadow-level-2">
                      <p className="caption-strong text-ink">{d.month}</p>
                      <p className="caption tabular-nums text-ink-soft">Base plan {cadFmt(d.base)}</p>
                      <p className={cn("caption tabular-nums", d.worst < essentials ? "text-critical" : "text-ink-soft")}>Worst case {cadFmt(d.worst)}</p>
                    </div>
                  );
                }}
              />
              {short && (
                <ReferenceDot x={shortIdx} y={short.worst} r={6} fill="var(--critical)" stroke="var(--surface)" strokeWidth={2} />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Legend">
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="h-0.5 w-4 bg-primary" />
          Base plan, confirmed money only
        </li>
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="w-4 border-t-2 border-dashed border-ink" />
          Worst case, money from home 60 days late
        </li>
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="w-4 border-t-2 border-dotted border-brass" />
          Essentials, CAD {essentials.toLocaleString("en-CA")} a month
        </li>
        <li className="flex items-center gap-2 caption text-ink-soft">
          <span aria-hidden className="size-2.5 rounded-pill bg-critical" />
          First shortfall in {shortfallMonth}
        </li>
      </ul>
    </figure>
  );
}
