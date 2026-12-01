import type { PassEnd, PassField } from "@/components/ui/BoardingPass";
import { accounts, approvalLimitCad, pendingTransfer as t, student } from "./mock-data";

/** BoardingPass props for the pending REQ-7F3A21 transfer, derived from mock data. */
export const transferPassProps = {
  from: { code: "BDT", account: `${accounts.savings.name} (sim)`, place: `${accounts.savings.city} · ••${accounts.savings.last4}`, tone: "home", shortAccount: accounts.savings.name, shortPlace: "DAC · sim" } as PassEnd,
  to: { code: "CAD", account: `${accounts.chequing.name} (sim)`, place: `${accounts.chequing.city} · ••${accounts.chequing.last4}`, tone: "host", shortAccount: "Lakeshore Chq.", shortPlace: "YYZ · sim" } as PassEnd,
  fields: [
    { label: "Send", value: `BDT ${t.sendBdt.toLocaleString("en-CA")}` },
    { label: "Receive", value: `CAD ${t.receiveCad.toLocaleString("en-CA", { minimumFractionDigits: 2 })}` },
    { label: "Rate", value: "88.40 BDT / CAD" },
    { label: "Fee", value: `CAD ${t.feeCad.toFixed(2)}` },
    { label: "Arrives", value: t.arrives },
    { label: "Tuition due", value: "15 Jan" },
    { label: "Runway", value: `+${t.runwayGain} mo → ${t.runwayAfter}`, tone: "secure" },
    { label: "Leg", value: t.leg },
  ] as PassField[],
  reason: "three smaller transfers cost CAD 18 more in fees than one, but cut your exposure to a further fall in the taka by two-thirds.",
  checks: t.checks.map((c) => ({ label: c.label, rule: c.rule })),
  tier: t.tier,
  expiry: t.expiresIn,
  passenger: student.name,
  requestId: t.requestId,
  amountCad: t.receiveCad,
  limitCad: approvalLimitCad,
  amountLabel: `CAD ${t.receiveCad.toLocaleString("en-CA")}`,
};
