"use client"; // error pages must run in the browser

import { useEffect, useState, useTransition } from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";

// The page tries again by itself for about two minutes: a sleeping server needs about one minute to wake up.
// The waits get longer, and then it stops, so a real failure is never made worse by many open pages.
const WAIT_SECONDS = [4, 6, 8, 10, 12, 15, 15, 20, 20, 20];
const FORGET_AFTER_MS = 3 * 60 * 1000;

// Kept outside the page part, because a new failure draws that part again from the start.
const tries = { count: 0, lastAt: 0 };

/** For a short problem, such as the server restarting. A shop that does not exist goes to not-found.tsx. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [isAutomatic, setIsAutomatic] = useState(true);

  useEffect(() => {
    if (isPending) return;
    if (Date.now() - tries.lastAt > FORGET_AFTER_MS) tries.count = 0;

    const seconds = WAIT_SECONDS[tries.count];
    if (seconds === undefined) {
      const stop = setTimeout(() => setIsAutomatic(false), 0);
      return () => clearTimeout(stop);
    }

    // Not while the tab is hidden or the phone has no internet: it goes on when both are back
    const tryNow = () => {
      if (document.hidden || !navigator.onLine) return;
      stopListening();
      tries.count += 1;
      tries.lastAt = Date.now();
      startTransition(() => retry());
    };
    const stopListening = () => {
      document.removeEventListener("visibilitychange", tryNow);
      window.removeEventListener("online", tryNow);
    };
    // Up to 2 seconds extra, so that many open pages do not ask in the same moment
    const timer = setTimeout(() => {
      document.addEventListener("visibilitychange", tryNow);
      window.addEventListener("online", tryNow);
      tryNow();
    }, seconds * 1000 + Math.random() * 2000);

    return () => {
      clearTimeout(timer);
      stopListening();
    };
  }, [isPending, isAutomatic, retry]);

  const tryAgain = () => {
    tries.count = 0;
    tries.lastAt = Date.now();
    setIsAutomatic(true);
    startTransition(() => retry());
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-gray-700">
      <ShoppingBag className="h-12 w-12 text-blue-600" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">The store is busy right now</h1>
      <p className="mt-4 text-lg leading-relaxed" role="status">
        {isAutomatic
          ? "Please keep this page open. It will try again by itself, usually within a minute."
          : "This page could not be opened. Please wait a few minutes and try again."}
      </p>
      <button
        type="button"
        onClick={tryAgain}
        disabled={isPending}
        className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
      >
        <RefreshCw className={`h-5 w-5 ${isPending ? "animate-spin" : ""}`} aria-hidden="true" />
        {isPending ? "Trying again..." : "Try again now"}
      </button>
    </main>
  );
}
