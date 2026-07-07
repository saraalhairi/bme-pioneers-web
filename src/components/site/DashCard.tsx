import type { ComponentType, ReactNode } from "react";

export function DashCard({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string;
  icon: ComponentType<{ className?: string }>;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--brand-soft)] text-brand">
            <Icon className="h-5 w-5" />
          </div>
          <h2 className="text-base font-extrabold">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed bg-background/60 p-4 text-center text-xs text-muted-foreground">
      {children}
    </p>
  );
}
