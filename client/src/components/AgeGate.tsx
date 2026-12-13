import { useState } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { Modal } from "./Modal";

interface AgeGateProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function AgeGate({ open, onClose, onConfirm }: AgeGateProps) {
  const [age, setAge] = useState(false);
  const [consent, setConsent] = useState(false);

  return (
    <Modal open={open} onClose={onClose} title="Adults only" maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
          <p className="text-sm leading-relaxed text-muted">
            This section has flirty and adult-oriented prompts for people aged 18 and over. Every activity can be
            skipped, stopped or left at any time, and both players must agree before a game starts.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[color:var(--border)] p-4 text-sm">
          <input
            type="checkbox"
            checked={age}
            onChange={(event) => setAge(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>I confirm that I am 18 years or older.</span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[color:var(--border)] p-4 text-sm">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
          />
          <span>I understand that I can skip any prompt, and that my partner must also consent.</span>
        </label>

        <p className="text-xs leading-relaxed text-muted">
          This is an honesty check, not reliable age verification. Do not continue if you are under 18. Answers are
          never saved to a database.
        </p>

        <div className="flex gap-2">
          <button className="btn btn-secondary flex-1" onClick={onClose}>
            Go back
          </button>
          <button
            className="btn btn-primary flex-1"
            disabled={!age || !consent}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            <Lock className="h-4 w-4" /> Enter 18+ area
          </button>
        </div>
      </div>
    </Modal>
  );
}
