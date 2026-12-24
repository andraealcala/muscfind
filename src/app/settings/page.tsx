import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/lib/supabase/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ProfileSettingsForm } from "@/components/settings/ProfileSettingsForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profile Settings",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#F3F6F4]">
          Connect Supabase to edit profiles
        </h1>
        <p className="mt-2 text-sm text-[#98A59C]">
          Add your Supabase URL and anon key to <code className="font-mono">.env.local</code>{" "}
          to enable authentication and profile management.
        </p>
      </div>
    );
  }

  const [{ profile }, sp] = await Promise.all([
    getCurrentUserProfile(),
    searchParams,
  ]);
  if (!profile) redirect("/login?next=/settings");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#1E2721] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1DB954]">
          Account settings
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#F3F6F4]">
          Edit profile
        </h1>
      </div>

      <ProfileSettingsForm profile={profile} welcome={sp.welcome === "1"} />
    </div>
  );
}
