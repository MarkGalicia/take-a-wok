import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { getInitials } from "@/lib/utils/format";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  fallbackText?: string | null;
  size?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function Avatar({
  src,
  alt = "User avatar",
  fallbackText,
  size = "md",
  className,
  ...props
}: AvatarProps) {
  const initials = getInitials(fallbackText ?? alt);

  return (
    <div
      className={cn(
        "border-border bg-muted text-foreground relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border font-medium",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
