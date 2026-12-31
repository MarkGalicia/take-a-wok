import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-muted-foreground font-mono text-xs font-medium tracking-wider uppercase">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        The page you requested does not exist or may have moved.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href={ROUTES.home} className={cn(buttonVariants())}>
          Go home
        </Link>
        <Link href={ROUTES.dashboard} className={cn(buttonVariants({ variant: "outline" }))}>
          Open dashboard
        </Link>
      </div>
    </main>
  );
}
