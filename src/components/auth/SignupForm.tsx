"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarCheck, Loader2, Mic2, Users } from "lucide-react";
import { siteConfig, type AccountType } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signupSchema } from "@/lib/validation/schemas";
import { cn, sanitizeUsername } from "@/lib/utils";
import { Button, Input, Label } from "@/components/ui/primitives";
import { GoogleIcon } from "./GoogleIcon";

const ROLE_OPTIONS: Array<{
  value: AccountType;
  label: string;
  desc: string;
  icon: typeof Mic2;
}> = [
  { value: "customer", label: "Customer", desc: "Book talent", icon: CalendarCheck },
  { value: "musician", label: "Musician", desc: "Solo / sub gigs", icon: Mic2 },
  { value: "band", label: "Band", desc: "Showcase & subs", icon: Users },
];

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role");
  const defaultRole: AccountType =
    initialRole === "musician" || initialRole === "band" || initialRole === "customer"
      ? initialRole
      : "musician";

  const [accountType, setAccountType] = useState<AccountType>(defaultRole);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured yet. Connect your project in .env.local first.");
      return;
    }

    const parsed = signupSchema.safeParse({
      displayName,
      email,
      password,
      accountType,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your signup details.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/settings`,
          data: {
            display_name: parsed.data.displayName,
            username: sanitizeUsername(parsed.data.displayName),
            account_type: parsed.data.accountType,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        router.push("/settings?welcome=1");
        router.refresh();
      } else {
        setSuccess(
          "Account created! Check your email inbox to confirm your address before logging in."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured yet. Connect your project in .env.local first.");
      return;
    }
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
        },
      });
      if (oauthError) setError(oauthError.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#98A59C] hover:text-[#1DB954] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {siteConfig.name}
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-[#F3F6F4]">
        Create your account
      </h1>
      <p className="mt-1.5 text-sm text-[#98A59C]">
        Choose your role and join {siteConfig.name}.
      </p>

      {/* Account Type Selector */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {ROLE_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = accountType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setAccountType(opt.value)}
              className={cn(
                "flex flex-col items-center rounded-lg border px-2 py-2.5 text-center transition-colors cursor-pointer",
                active
                  ? "border-[#1DB954] bg-[#1DB954]/12 text-[#F3F6F4]"
                  : "border-[#253028] bg-[#121814] text-[#98A59C] hover:border-[#394A3E]"
              )}
            >
              <Icon
                className={cn("h-4 w-4 mb-1", active ? "text-[#1DB954]" : "text-[#7D8B81]")}
              />
              <span className="text-xs font-semibold">{opt.label}</span>
              <span className="text-[10px] text-[#7D8B81]">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg border border-[#1DB954]/30 bg-[#1DB954]/10 px-3.5 py-2.5 text-xs text-[#9DF0B8]">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div>
          <Label htmlFor="signup-name">
            {accountType === "band"
              ? "Band name"
              : accountType === "musician"
              ? "Artist name"
              : "Full name"}
          </Label>
          <Input
            id="signup-name"
            type="text"
            placeholder={
              accountType === "band"
                ? "Your band name"
                : accountType === "musician"
                ? "Your artist or stage name"
                : "Your full name"
            }
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="example@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="signup-password">Password</Label>
          <Input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password (min. 8 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#253028]" />
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#7D8B81]">
          OR
        </span>
        <div className="h-px flex-1 bg-[#253028]" />
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={handleGoogle}
        disabled={googleLoading}
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-xs text-[#98A59C]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#1DB954] hover:text-[#22CF60]"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
