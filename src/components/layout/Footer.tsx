"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/login" || pathname === "/signup") {
    return null;
  }

  return (
    <footer className="border-t border-[#1E2721] bg-[#0A0E0C]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1DB954] font-mono text-xs font-extrabold text-[#0C100E]">
                {siteConfig.wordmark.slice(0, 2)}
              </span>
              <span className="text-xl font-bold tracking-[-0.04em] text-[#F3F6F4]">
                {siteConfig.wordmark}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm text-[#98A59C]">
              {siteConfig.name} — {siteConfig.tagline}
            </p>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#1DB954]/80">
              {siteConfig.posterFooter}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#C4CFC7]">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#98A59C]">
              <li>
                <Link href="/discover" className="hover:text-[#1DB954] transition-colors">
                  Discover Musicians
                </Link>
              </li>
              <li>
                <Link
                  href="/discover?type=band"
                  className="hover:text-[#1DB954] transition-colors"
                >
                  Browse Local Bands
                </Link>
              </li>
              <li>
                <Link href="/gigs" className="hover:text-[#1DB954] transition-colors">
                  Replacement Gigs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#C4CFC7]">
              Accounts
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#98A59C]">
              <li>
                <Link
                  href="/signup?role=customer"
                  className="hover:text-[#1DB954] transition-colors"
                >
                  Book Talent
                </Link>
              </li>
              <li>
                <Link
                  href="/signup?role=musician"
                  className="hover:text-[#1DB954] transition-colors"
                >
                  Join as Musician
                </Link>
              </li>
              <li>
                <Link
                  href="/signup?role=band"
                  className="hover:text-[#1DB954] transition-colors"
                >
                  Register a Band
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#1E2721] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#6E7C73]">
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E7C73]">
            {siteConfig.signalCode} // READY
          </p>
        </div>
      </div>
    </footer>
  );
}
