"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 font-sans text-slate-900">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-xl font-semibold">Application error</h1>
          <p className="text-sm text-slate-600">
            A critical error interrupted this request. Please retry or reload the page.
          </p>
          {error.digest ? (
            <p className="font-mono text-xs text-slate-500">Reference: {error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
