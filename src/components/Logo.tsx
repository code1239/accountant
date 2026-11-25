import { Wallet } from "lucide-react";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-600 text-white shadow-md">
        <Wallet size={18} />
      </span>
      <span className={"text-lg font-bold tracking-tight " + (onDark ? "text-white" : "text-foreground")}>
        Accountant
      </span>
    </span>
  );
}
