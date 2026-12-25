"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    void error;
  }, [error]);

  return (
    <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center bg-[#FFFFFF] px-5 pt-[calc(var(--kx-header-offset,60px)+3rem)] pb-20 text-center text-[#0A0A0A]">
      <div className="max-w-lg">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#666666]">
          TEMPORARY INTERRUPTION · KNITX
        </p>
        <h1 className="mt-4 font-syne text-3xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] sm:text-5xl">
          Something Went Off{" "}
          <span className="font-editorial font-normal italic">Pattern</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#666666]">
          We hit an unexpected issue loading this view. Retry to reload the
          latest state or head back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => reset()}
            className="inline-flex h-11 cursor-pointer items-center gap-2 bg-[#0A0A0A] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-85"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center border border-[#0A0A0A] bg-white px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
