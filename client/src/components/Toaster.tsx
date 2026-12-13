import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type Kind = "info" | "success" | "error";
interface ToastItem {
  id: number;
  text: string;
  kind: Kind;
}

type Listener = (items: ToastItem[]) => void;
let items: ToastItem[] = [];
let listeners: Listener[] = [];
let nextId = 1;

function publish() {
  listeners.forEach((listener) => listener([...items]));
}

export function toast(text: string, kind: Kind = "info") {
  const id = nextId++;
  items = [...items.slice(-3), { id, text, kind }];
  publish();
  window.setTimeout(() => {
    items = items.filter((item) => item.id !== id);
    publish();
  }, 4200);
}

export function Toaster() {
  const [current, setCurrent] = useState<ToastItem[]>(items);

  useEffect(() => {
    const listener: Listener = (next) => setCurrent(next);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-auto sm:top-20 sm:items-end sm:px-6">
      <AnimatePresence initial={false}>
        {current.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            role="status"
            className="card pointer-events-auto flex max-w-sm items-start gap-3 px-4 py-3 text-sm shadow-soft"
          >
            {item.kind === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
            {item.kind === "error" && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />}
            {item.kind === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" />}
            <span style={{ color: "var(--text)" }}>{item.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
