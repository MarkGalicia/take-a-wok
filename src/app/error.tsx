"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("Unhandled route error:", error);
    }
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">Error</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        An unexpected error occurred while rendering this page. You can retry the request or return
        to the home page.
      </p>
      {error.digest ? (
        <p className="text-muted-foreground mt-3 font-mono text-xs">Reference: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex items-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link href={ROUTES.home} className={cn(buttonVariants({ variant: "outline" }))}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
