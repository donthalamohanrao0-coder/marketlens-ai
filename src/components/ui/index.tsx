// Small shadcn/ui-style primitives (copy-in components, no runtime dependency).
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none", {
  variants: {
    variant: { primary: "bg-accent text-white hover:bg-accent-hover", outline: "border border-line bg-surface hover:bg-bg", ghost: "hover:bg-bg text-muted hover:text-ink" },
    size: { sm: "h-8 px-3", md: "h-9 px-4" },
  },
  defaultVariants: { variant: "outline", size: "sm" },
});

export function Button({ className, variant, size, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button type="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function Card({ className, title, action, children, id }: { className?: string; title?: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("card min-w-0 rounded-lg border border-line bg-surface p-5", className)}>
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  neutral: "bg-slate-100 text-slate-700", accent: "bg-accent-soft text-accent", good: "bg-green-50 text-green-700",
  warn: "bg-amber-50 text-amber-800", bad: "bg-red-50 text-red-700",
};
export type Tone = keyof typeof tones;
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[tone])}>{children}</span>;
}
