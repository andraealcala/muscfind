"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Mic2,
  Users,
} from "lucide-react";
import { siteConfig, type AccountType } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signupSchema } from "@/lib/validation/schemas";
import { usernameToAuthEmail } from "@/lib/utils";
import { Button, Input, Label } from "@/components/ui/primitives";
import { GoogleIcon } from "./GoogleIcon";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role");
  const urlRole: AccountType =
    initialRole === "musician" || initialRole === "band"
      ? initialRole
      : "customer";

  const [accountType, setAccountType] = useState<AccountType>(urlRole);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [showOptionalEmail, setShowOptionalEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const isPerformer = accountType === "musician" || accountType === "band";

  const selectRole = (role: AccountType) => {
    setAccountType(role);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured yet. Connect your project in .env.local first."
      );
      return;
    }

    const parsed = signupSchema.safeParse({
      username,
      password,
      accountType,
      displayName: displayName.trim() || undefined,
      email: email.trim() || "",
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your signup details.");
      return;
    }

    const cleanUsername = parsed.data.username;
    const authEmail = parsed.data.email
      ? parsed.data.email
      : usernameToAuthEmail(cleanUsername);
    const resolvedDisplayName = parsed.data.displayName || cleanUsername;

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: authEmail,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/settings%3Fwelcome%3D1`,
          data: {
            display_name: resolvedDisplayName,
            username: cleanUsername,
            account_type: parsed.data.accountType,
          },
        },
      });

      if (authError) {
        if (
          authError.message.toLowerCase().includes("already registered") ||
          authError.message.toLowerCase().includes("already exists")
        ) {
          setError("That username or email is already taken. Try another one.");
        } else {
          setError(authError.message);
        }
        return;
      }

      if (data.session) {
        router.push("/settings?welcome=1");
        router.refresh();
      } else if (parsed.data.email) {
        setSuccess(
          "Account created! Check your email inbox to confirm your address before logging in."
        );
      } else {
        setSuccess(
          "Account created! You can now log in with your username and password. (If email confirmation is enabled in Supabase, turn it off for instant username-only sign-in or add an email address.)"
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
      setError(
        "Supabase is not configured yet. Connect your project in .env.local first."
      );
      return;
    }
    setGoogleLoading(true);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/settings%3Fwelcome%3D1`,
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
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#DFB6B2] hover:text-[#FBE4D8] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {siteConfig.name}
      </Link>

      {isPerformer ? (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => selectRole("customer")}
            className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#522B5B] bg-[#2B124C] px-3 py-1 font-mono text-[11px] text-[#DFB6B2] hover:border-[#DFB6B2] hover:text-[#FBE4D8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3" />
            Switch to basic sign-up
          </button>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFB6B2]/40 bg-[#522B5B]/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FBE4D8] ml-2">
            {accountType === "band" ? (
              <Users className="h-3.5 w-3.5 text-[#DFB6B2]" />
            ) : (
              <Mic2 className="h-3.5 w-3.5 text-[#DFB6B2]" />
            )}
            {accountType === "band" ? "Band registration" : "Musician registration"}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#FBE4D8]">
            {accountType === "band" ? "Register a Band" : "Register as a Musician"}
          </h1>
          <p className="mt-1.5 text-sm text-[#DFB6B2]">
            {accountType === "band"
              ? "Create your account now and add your lineup, demos, and open subbing gigs after sign-up."
              : "Create your account now and showcase your portfolio, rates, and availability anytime."}
          </p>
        </div>
      ) : (
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#FBE4D8]">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[#DFB6B2]">
            Just pick a username and password to get started.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg border border-[#DFB6B2]/45 bg-[#522B5B]/70 px-3.5 py-2.5 text-xs text-[#FBE4D8]">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div>
          <Label htmlFor="signup-username">Username</Label>
          <Input
            id="signup-username"
            type="text"
            autoComplete="username"
            placeholder="e.g. alex_santos"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value.toLowerCase().replace(/\s+/g, "_"))
            }
            required
          />
          <p className="mt-1 font-mono text-[10px] text-[#DFB6B2]/75">
            3–40 chars: letters, numbers, hyphens, or underscores.
          </p>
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

        {isPerformer && (
          <div>
            <Label htmlFor="signup-display-name">
              {accountType === "band" ? "Band name" : "Artist / stage name"}{" "}
              <span className="font-normal text-[#DFB6B2]/70">(optional)</span>
            </Label>
            <Input
              id="signup-display-name"
              type="text"
              placeholder={
                accountType === "band"
                  ? "Can be added later in settings"
                  : "Can be added later in settings"
              }
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => setShowOptionalEmail((s) => !s)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#DFB6B2] hover:text-[#FBE4D8] transition-colors cursor-pointer"
          >
            {showOptionalEmail ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            Add email for recovery &amp; verification (optional)
          </button>

          {showOptionalEmail && (
            <div className="mt-2">
              <Label htmlFor="signup-email">Email (optional)</Label>
              <Input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          )}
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
          ) : isPerformer ? (
            accountType === "band" ? (
              "Create band account"
            ) : (
              "Create musician account"
            )
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#522B5B]" />
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#DFB6B2]/80">
          OR
        </span>
        <div className="h-px flex-1 bg-[#522B5B]" />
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

      {/* Separate, optional performer registration paths */}
      {!isPerformer && (
        <div className="mt-6 rounded-2xl border border-[#522B5B] bg-[#2B124C] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFB6B2]">
            Performing live? (Optional)
          </p>
          <p className="mt-1 text-xs text-[#FBE4D8]/85">
            You can also register now or upgrade anytime after sign-up:
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => selectRole("musician")}
              className="group flex items-center justify-between gap-2 rounded-xl border border-[#522B5B] bg-[#190019]/50 px-3 py-2.5 text-left transition-colors hover:border-[#DFB6B2] hover:bg-[#522B5B]/60 cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Mic2 className="h-4 w-4 shrink-0 text-[#DFB6B2]" />
                <span className="truncate text-xs font-semibold text-[#FBE4D8]">
                  Register as a Musician
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#854F6C] group-hover:text-[#FBE4D8]" />
            </button>
            <button
              type="button"
              onClick={() => selectRole("band")}
              className="group flex items-center justify-between gap-2 rounded-xl border border-[#522B5B] bg-[#190019]/50 px-3 py-2.5 text-left transition-colors hover:border-[#DFB6B2] hover:bg-[#522B5B]/60 cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Users className="h-4 w-4 shrink-0 text-[#DFB6B2]" />
                <span className="truncate text-xs font-semibold text-[#FBE4D8]">
                  Register a Band
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#854F6C] group-hover:text-[#FBE4D8]" />
            </button>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-[#DFB6B2]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#FBE4D8] underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
