import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="inline-flex items-center gap-2">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className={cn(
            "border-input accent-primary focus-visible:outline-ring h-4 w-4 rounded border focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
            className
          )}
          {...props}
        />
        {label ? (
          <label htmlFor={inputId} className="text-foreground text-sm select-none">
            {label}
          </label>
        ) : null}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";
