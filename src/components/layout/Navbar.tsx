"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  Settings,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Avatar, Button } from "@/components/ui/primitives";
import type { Profile } from "@/lib/types/database";

interface NavbarProps {
  profile: Profile | null;
  supabaseConfigured: boolean;
}

const NAV_LINKS = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/gigs", label: "Replacement Gigs", icon: Radio },
];

export function Navbar({ profile, supabaseConfigured }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Keep auth pages strictly split-screen matching Initial reference.png
  if (pathname === "/login" || pathname === "/signup") {
    return null;
  }

  const handleSignOut = async () => {
    if (!supabaseConfigured) return;
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E2721] bg-[#0C100E]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand lockup */}
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#1DB954] font-mono text-xs font-extrabold text-[#0C100E] transition-transform group-hover:scale-105">
            {siteConfig.wordmark.slice(0, 2)}
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-[-0.04em] text-[#F3F6F4]">
              {siteConfig.wordmark}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#98A59C]">
              {siteConfig.name}
            </span>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#1DB954]/12 text-[#1DB954]"
                    : "text-[#B4C0B8] hover:bg-white/5 hover:text-[#F3F6F4]"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          {profile && (
            <Link
              href="/dashboard"
              className={cn(
                "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                pathname === "/dashboard"
                  ? "bg-[#1DB954]/12 text-[#1DB954]"
                  : "text-[#B4C0B8] hover:bg-white/5 hover:text-[#F3F6F4]"
              )}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {profile ? (
            <>
              <Link
                href={`/artists/${profile.username}`}
                className="flex items-center gap-2.5 rounded-full border border-[#253028] bg-[#121814] py-1 pl-1 pr-3 text-sm hover:border-[#1DB954]/50 transition-colors"
              >
                <Avatar
                  src={profile.avatar_url}
                  name={profile.display_name}
                  size="sm"
                  className="h-7 w-7 text-[10px]"
                />
                <span className="max-w-[140px] truncate font-medium text-[#F3F6F4]">
                  {profile.display_name}
                </span>
              </Link>
              <Link href="/settings" title="Settings">
                <Button variant="ghost" size="icon" aria-label="Settings">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Log out"
                title="Log out"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="primary" size="sm">
                  Join {siteConfig.name}
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-[#B4C0B8] hover:bg-white/5 hover:text-white cursor-pointer"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#1E2721] bg-[#0C100E] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D5DDD7] hover:bg-white/5"
                >
                  <Icon className="h-4 w-4 text-[#1DB954]" />
                  {item.label}
                </Link>
              );
            })}
            {profile ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D5DDD7] hover:bg-white/5"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#1DB954]" />
                  Dashboard
                </Link>
                <Link
                  href={`/artists/${profile.username}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D5DDD7] hover:bg-white/5"
                >
                  <Avatar
                    src={profile.avatar_url}
                    name={profile.display_name}
                    size="sm"
                    className="h-5 w-5 text-[9px]"
                  />
                  My Profile
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D5DDD7] hover:bg-white/5"
                >
                  <Settings className="h-4 w-4 text-[#1DB954]" />
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-2 flex items-center gap-3 rounded-lg border border-[#253028] px-3 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  <Button variant="secondary" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Sign up
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
