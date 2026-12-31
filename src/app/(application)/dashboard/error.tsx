"use client";

import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("Dashboard error:", error);
    }
  }, [error]);

  return (
    <div className="space-y-4">
      <Alert variant="destructive" title="Unable to load this dashboard view">
        An error occurred while fetching your workspace data. Try reloading this section.
        {error.digest ? (
          <span className="mt-1 block font-mono text-xs">Reference: {error.digest}</span>
        ) : null}
      </Alert>
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
