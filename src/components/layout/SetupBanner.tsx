import { AlertTriangle } from "lucide-react";

interface SetupBannerProps {
  supabaseConfigured: boolean;
}

export function SetupBanner({ supabaseConfigured }: SetupBannerProps) {
  if (supabaseConfigured) return null;

  return (
    <div className="border-b border-[#854F6C] bg-[#2B124C] px-4 py-2.5 text-center text-xs text-[#FBE4D8]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-[#DFB6B2]" />
        <span>
          <strong>Supabase not connected yet:</strong> Add{" "}
          <code className="rounded bg-[#190019]/70 px-1.5 py-0.5 font-mono text-[#DFB6B2]">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-[#190019]/70 px-1.5 py-0.5 font-mono text-[#DFB6B2]">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          to <code className="font-mono text-[#DFB6B2]">.env.local</code> and run the migration in{" "}
          <code className="font-mono text-[#DFB6B2]">supabase/migrations/</code> to enable live accounts,
          uploads, and bookings.
        </span>
      </div>
    </div>
  );
}
