"use client";

import { useId, useState } from "react";
import Button from "./Button";
import Dialog from "./Dialog";
import StatusPill from "./StatusPill";
import { useToast } from "./Toast";

export type ChangeField = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Shown before the number, e.g. "CAD". */
  prefix?: string;
  /** Shown after the number, e.g. "transfers". */
  suffix?: string;
};

type State = { kind: "open" } | { kind: "accepted"; value?: number } | { kind: "rejected" };

/**
 * Accept / Change / Reject for advice. Reject is always as visible as Accept.
 * Accept and Reject toast with Undo; Change opens a dialog to adjust the number, then saves it.
 */
export default function RecommendationActions({ name, change }: { name: string; change?: ChangeField }) {
  const toast = useToast();
  const [state, setState] = useState<State>({ kind: "open" });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(change?.value ?? 0);
  const inputId = useId();

  const reopen = () => setState({ kind: "open" });
  const fmtValue = (v: number) => `${change?.prefix ? `${change.prefix} ` : ""}${v.toLocaleString("en-CA")}${change?.suffix ? ` ${change.suffix}` : ""}`;

  const accept = (value?: number) => {
    setState({ kind: "accepted", value });
    toast("Saved to your plan", "success", { undo: reopen });
  };

  if (state.kind !== "open") {
    const changed = state.kind === "accepted" && state.value !== undefined && state.value !== change?.value;
    return (
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill
          status={state.kind === "accepted" ? "Safe" : "Info"}
          label={state.kind === "accepted" ? (changed ? `Saved at ${fmtValue(state.value!)}` : "Saved to your plan") : "Rejected"}
        />
        <Button size="Small" variant="Ghost" onClick={reopen}>
          Undo
        </Button>
      </div>
    );
  }

  const valid = change ? draft >= change.min && draft <= change.max : true;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="Small" onClick={() => accept(change?.value)}>
          Accept
        </Button>
        <Button
          size="Small"
          variant="Secondary"
          onClick={() => {
            setDraft(change?.value ?? 0);
            setEditing(true);
          }}
        >
          Change
        </Button>
        <Button
          size="Small"
          variant="Secondary"
          onClick={() => {
            setState({ kind: "rejected" });
            toast(`${name} rejected`, "info", { undo: reopen });
          }}
        >
          Reject
        </Button>
      </div>

      <Dialog open={editing} onClose={() => setEditing(false)} title={`Change ${name.toLowerCase()}`}>
        {change ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!valid) return;
              setEditing(false);
              accept(draft);
            }}
          >
            <label htmlFor={inputId} className="flex flex-col gap-1.5">
              <span className="body-sm-strong text-ink">{change.label}</span>
              <span className="flex items-center gap-2 rounded-md border border-border-strong bg-surface px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
                {change.prefix && <span className="body-sm text-ink-muted">{change.prefix}</span>}
                <input
                  id={inputId}
                  type="number"
                  inputMode="numeric"
                  data-autofocus
                  min={change.min}
                  max={change.max}
                  step={change.step ?? 1}
                  value={Number.isNaN(draft) ? "" : draft}
                  onChange={(e) => setDraft(e.target.valueAsNumber)}
                  aria-invalid={!valid}
                  className="h-11 min-w-0 flex-1 bg-transparent body text-ink outline-none"
                />
                {change.suffix && <span className="body-sm text-ink-muted">{change.suffix}</span>}
              </span>
              <span className={valid ? "caption text-ink-muted" : "caption text-critical"}>
                Between {fmtValue(change.min)} and {fmtValue(change.max)}.
              </span>
            </label>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="Secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!valid}>
                Save
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex justify-end">
            <Button variant="Secondary" onClick={() => setEditing(false)}>
              Close
            </Button>
          </div>
        )}
      </Dialog>
    </>
  );
}
