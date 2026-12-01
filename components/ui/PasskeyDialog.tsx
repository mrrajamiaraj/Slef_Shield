"use client";

import { Fingerprint } from "lucide-react";
import { useState } from "react";
import Button from "./Button";
import Dialog from "./Dialog";

/** Simulated passkey re-authentication for actions above the approval limit (SR-06). */
export default function PasskeyDialog({
  open,
  onClose,
  onConfirm,
  amountLabel,
  limitLabel,
  requestId,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amountLabel: string;
  limitLabel: string;
  requestId: string;
}) {
  const [checking, setChecking] = useState(false);

  const confirm = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      onConfirm();
    }, 1100);
  };

  return (
    <Dialog
      open={open}
      onClose={checking ? () => {} : onClose}
      dismissible={!checking}
      title="Confirm with your passkey"
      description={`${amountLabel} is above your ${limitLabel} approval limit, so SelfShield needs you to confirm it's really you.`}
    >
      <div className="flex items-center gap-3 rounded-lg bg-primary-wash p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-surface text-primary">
          <Fingerprint size={26} strokeWidth={1.75} aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="body-sm-strong text-ink">{checking ? "Waiting for your passkey…" : "Use Face ID, Touch ID or your device PIN"}</p>
          <p className="caption text-ink-muted">
            Approval token bound to <span className="mono">{requestId}</span> and these exact values (SR-02).
          </p>
        </div>
      </div>
      <p className="caption text-ink-muted">Simulated accounts — no real money moves.</p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="Secondary" onClick={onClose} disabled={checking}>
          Cancel
        </Button>
        <Button onClick={confirm} loading={checking}>
          {checking ? "Checking" : "Use passkey"}
        </Button>
      </div>
    </Dialog>
  );
}
