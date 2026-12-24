"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { gigApplicationSchema } from "@/lib/validation/schemas";
import type { ApplicationWithDetails, ReplacementGig } from "@/lib/types/database";
import {
  cn,
  formatCurrency,
  getStatusBadgeStyle,
  isValidHttpUrl,
} from "@/lib/utils";
import {
  Avatar,
  Button,
  Input,
  Label,
  Textarea,
} from "@/components/ui/primitives";
import Link from "next/link";

interface GigDetailActionsProps {
  gig: ReplacementGig;
  currentUserId: string | null;
  isBandOwner: boolean;
  existingApplication: ApplicationWithDetails | null;
  applications: ApplicationWithDetails[];
}

export function GigDetailActions({
  gig,
  currentUserId,
  isBandOwner,
  existingApplication,
  applications,
}: GigDetailActionsProps) {
  const router = useRouter();
  const [coverMessage, setCoverMessage] = useState("");
  const [proposedRate, setProposedRate] = useState(String(gig.compensation));
  const [portfolioLink, setPortfolioLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentUserId) {
      router.push(`/login?next=/gigs/${gig.id}`);
      return;
    }

    const parsed = gigApplicationSchema.safeParse({
      gig_id: gig.id,
      cover_message: coverMessage,
      proposed_rate: proposedRate ? Number(proposedRate) : null,
      portfolio_link: portfolioLink || null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your application.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("gig_applications").insert({
        gig_id: parsed.data.gig_id,
        applicant_id: currentUserId,
        cover_message: parsed.data.cover_message,
        proposed_rate: parsed.data.proposed_rate ?? null,
        portfolio_link: parsed.data.portfolio_link || null,
        status: "pending",
      });
      if (dbError) {
        setError(dbError.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!existingApplication) return;
    setBusyId(existingApplication.id);
    try {
      const supabase = createClient();
      await supabase
        .from("gig_applications")
        .update({ status: "withdrawn" })
        .eq("id", existingApplication.id);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleAccept = async (applicationId: string) => {
    setBusyId(applicationId);
    try {
      const supabase = createClient();
      const { error: rpcError } = await supabase.rpc("accept_gig_application", {
        p_application_id: applicationId,
        p_note: "Accepted via gig board",
      });
      if (rpcError) {
        setError(rpcError.message);
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (applicationId: string) => {
    setBusyId(applicationId);
    try {
      const supabase = createClient();
      await supabase
        .from("gig_applications")
        .update({ status: "declined" })
        .eq("id", applicationId);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleGigStatus = async (status: "open" | "filled" | "closed") => {
    setBusyId("gig-status");
    try {
      const supabase = createClient();
      await supabase
        .from("replacement_gigs")
        .update({ status })
        .eq("id", gig.id);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  // Band Owner View: Manage gig & applications
  if (isBandOwner) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#98A59C]">
            Manage gig status
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["open", "filled", "closed"] as const).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={gig.status === s ? "primary" : "secondary"}
                disabled={busyId === "gig-status"}
                onClick={() => handleGigStatus(s)}
                className="capitalize"
              >
                {s}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#F3F6F4]">
            Applications ({applications.length})
          </h2>
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-8 text-center text-sm text-[#8D9B91]">
              No applications received yet. Share this gig link with local musicians.
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-[#222C25] bg-[#121814] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={app.applicant?.avatar_url}
                        name={app.applicant?.display_name}
                        size="md"
                      />
                      <div>
                        <Link
                          href={
                            app.applicant?.username
                              ? `/artists/${app.applicant.username}`
                              : "#"
                          }
                          className="font-bold text-[#F3F6F4] hover:text-[#1DB954]"
                        >
                          {app.applicant?.display_name ?? "Musician"}
                        </Link>
                        <p className="font-mono text-[11px] text-[#98A59C]">
                          {app.applicant?.city ?? "Philippines"} •{" "}
                          {app.applicant?.experience_years ?? 0} yrs exp
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {app.proposed_rate != null && (
                        <span className="rounded-full bg-[#171D19] px-3 py-1 font-mono text-xs text-[#F3F6F4]">
                          {formatCurrency(app.proposed_rate)}
                        </span>
                      )}
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                          getStatusBadgeStyle(app.status)
                        )}
                      >
                        {app.status}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-[#C4CFC7] whitespace-pre-line">
                    {app.cover_message}
                  </p>

                  {isValidHttpUrl(app.portfolio_link) && (
                    <a
                      href={app.portfolio_link!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-xs text-[#1DB954] hover:underline"
                    >
                      View attached portfolio link →
                    </a>
                  )}

                  {app.status === "pending" && gig.status === "open" && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#1E2721] pt-4">
                      <Button
                        size="sm"
                        disabled={busyId === app.id}
                        onClick={() => handleAccept(app.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accept &amp; fill gig
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busyId === app.id}
                        onClick={() => handleDecline(app.id)}
                      >
                        <XCircle className="h-3.5 w-3.5" /> Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Applicant View
  if (existingApplication) {
    return (
      <div className="rounded-2xl border border-[#1DB954]/30 bg-[#121814] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#1DB954]">
              Your application
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#F3F6F4]">
              Application submitted
            </h3>
          </div>
          <span
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-xs uppercase",
              getStatusBadgeStyle(existingApplication.status)
            )}
          >
            {existingApplication.status}
          </span>
        </div>
        <p className="mt-3 text-sm text-[#C4CFC7]">
          {existingApplication.cover_message}
        </p>
        {existingApplication.status === "pending" && (
          <Button
            variant="danger"
            size="sm"
            className="mt-4"
            disabled={busyId === existingApplication.id}
            onClick={handleWithdraw}
          >
            Withdraw application
          </Button>
        )}
      </div>
    );
  }

  if (gig.status !== "open") {
    return (
      <div className="rounded-2xl border border-[#253028] bg-[#121814] p-6 text-center text-sm text-[#98A59C]">
        This gig is currently <span className="font-semibold text-[#F3F6F4]">{gig.status}</span> and no longer accepting applications.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-6">
      <h2 className="text-xl font-bold text-[#F3F6F4]">Apply for this gig</h2>
      <p className="mt-1 text-xs text-[#98A59C]">
        Let the band know your availability, experience, and gear setup.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      {!currentUserId ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={`/login?next=/gigs/${gig.id}`}>
            <Button>Log in to apply</Button>
          </Link>
          <Link href="/signup?role=musician">
            <Button variant="secondary">Create musician account</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleApply} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="app-rate">
                Proposed rate ({siteConfig.currency.symbol})
              </Label>
              <Input
                id="app-rate"
                type="number"
                min={0}
                step={250}
                value={proposedRate}
                onChange={(e) => setProposedRate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="app-link">Demo / portfolio link (optional)</Label>
              <Input
                id="app-link"
                type="url"
                placeholder="https://youtube.com/..."
                value={portfolioLink}
                onChange={(e) => setPortfolioLink(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="app-msg">Message to the band</Label>
            <Textarea
              id="app-msg"
              rows={4}
              placeholder="Mention your subbing experience, instruments/gear you bring, and how quickly you can learn the setlist."
              value={coverMessage}
              onChange={(e) => setCoverMessage(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit application
          </Button>
        </form>
      )}
    </div>
  );
}
