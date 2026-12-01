"use client";

import { useState } from "react";
import Button from "./Button";
import StatusPill from "./StatusPill";
import { useToast } from "./Toast";

/** Accept / Change / Reject for Tier 1 advice. Reject is always as visible as Accept. */
export default function RecommendationActions({ name }: { name: string }) {
  const toast = useToast();
  const [state, setState] = useState<"open" | "accepted" | "rejected">("open");

  if (state !== "open") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill status={state === "accepted" ? "Safe" : "Info"} label={state === "accepted" ? "Accepted · added to plan" : "Rejected · recorded"} />
        <Button size="Small" variant="Ghost" onClick={() => setState("open")}>
          Undo
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        size="Small"
        onClick={() => {
          setState("accepted");
          toast(`${name} accepted`);
        }}
      >
        Accept
      </Button>
      <Button size="Small" variant="Secondary" onClick={() => toast(`Opening ${name.toLowerCase()} editor`, "info")}>
        Change
      </Button>
      <Button
        size="Small"
        variant="Secondary"
        onClick={() => {
          setState("rejected");
          toast(`${name} rejected · recorded`, "info");
        }}
      >
        Reject
      </Button>
    </div>
  );
}
