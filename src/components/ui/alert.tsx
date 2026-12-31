import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const alertVariants = cva("flex gap-3 rounded-md border p-3.5 text-sm", {
  variants: {
    variant: {
      default: "border-border bg-surface text-foreground",
      info: "border-sky-500/30 bg-sky-500/10 text-sky-900 dark:text-sky-200",
      success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200",
      warning: "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200",
      destructive: "border-destructive/40 bg-destructive/10 text-destructive",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
  title?: string;
}

export function Alert({ className, variant = "default", title, children, ...props }: AlertProps) {
  const Icon =
    variant === "destructive"
      ? AlertCircle
      : variant === "success"
        ? CheckCircle2
        : variant === "warning"
          ? TriangleAlert
          : Info;

  return (
    <div
      role={variant === "destructive" || variant === "warning" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title ? <p className="leading-tight font-medium">{title}</p> : null}
        <div className="text-sm leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}
