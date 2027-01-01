"use client"; // error pages must run in the browser

import { useTransition } from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";

/** For a short problem, such as the server restarting. A shop that does not exist goes to not-found.tsx. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const [isPending, startTransition] = useTransition();

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-gray-700">
      <ShoppingBag className="h-12 w-12 text-blue-600" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">The store is busy right now</h1>
      <p className="mt-4 text-lg leading-relaxed" role="alert">
        This page could not be opened. Please wait a moment and try again.
      </p>
      <button
        type="button"
        onClick={() => startTransition(() => retry())}
        disabled={isPending}
        className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
      >
        <RefreshCw className={`h-5 w-5 ${isPending ? "animate-spin" : ""}`} aria-hidden="true" />
        {isPending ? "Trying again..." : "Try again"}
      </button>
    </main>
  );
}
