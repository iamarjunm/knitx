import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center bg-[#FFFFFF] px-5 pt-[calc(var(--kx-header-offset,60px)+3rem)] pb-20 text-center text-[#0A0A0A]">
      <div className="max-w-xl">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#666666]">
          ERROR 404 · KNITX ARCHIVE
        </p>
        <h1 className="mt-4 font-syne text-4xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl">
          Archive Record{" "}
          <span className="font-editorial font-normal italic">Not Found</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#666666]">
          This route or retired edition does not exist. Return to the flagship
          house, explore the permanent KNITX Core wardrobe, or step into Privé.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 bg-[#0A0A0A] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-85"
          >
            <span>Return Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/core"
            className="inline-flex h-11 items-center border border-[#0A0A0A] bg-white px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white"
          >
            KNITX Core
          </Link>
          <Link
            href="/prive"
            className="inline-flex h-11 items-center border border-black/20 bg-[#F4F4F5] px-6 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
          >
            KNITX Privé
          </Link>
        </div>
      </div>
    </section>
  );
}
