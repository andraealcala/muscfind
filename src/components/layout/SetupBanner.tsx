import { AlertTriangle } from "lucide-react";

interface SetupBannerProps {
  supabaseConfigured: boolean;
}

export function SetupBanner({ supabaseConfigured }: SetupBannerProps) {
  if (supabaseConfigured) return null;

  return (
    <div className="border-b border-amber-400/25 bg-amber-400/10 px-4 py-2.5 text-center text-xs text-amber-200">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
        <span>
          <strong>Supabase not connected yet:</strong> Add{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5 font-mono">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          to <code className="font-mono">.env.local</code> and run the migration in{" "}
          <code className="font-mono">supabase/migrations/</code> to enable live accounts,
          uploads, and bookings.
        </span>
      </div>
    </div>
  );
}
