"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link as LinkIcon, Loader2, Upload } from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { portfolioExternalSchema } from "@/lib/validation/schemas";
import type { MediaType, PortfolioItem } from "@/lib/types/database";
import { cn } from "@/lib/utils";
import {
  Button,
  Input,
  Label,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

interface PortfolioUploadModalProps {
  open: boolean;
  onClose: () => void;
  profileId: string;
  onUploaded?: (item: PortfolioItem) => void;
}

export function PortfolioUploadModal({
  open,
  onClose,
  profileId,
  onUploaded,
}: PortfolioUploadModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"file" | "link">("file");
  const [mediaType, setMediaType] = useState<MediaType>("audio");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setTitle("");
    setDescription("");
    setGenre("");
    setMediaUrl("");
    setFile(null);
    setError(null);
  };

  const acceptTypes =
    mediaType === "audio"
      ? "audio/*"
      : mediaType === "video"
      ? "video/mp4,video/webm,video/quicktime"
      : "image/jpeg,image/png,image/webp,image/gif";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 2) {
      setError("Enter a title for this portfolio item.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      let finalUrl = mediaUrl.trim();
      let storagePath: string | null = null;

      if (mode === "file") {
        if (!file) {
          setError("Choose a file to upload.");
          return;
        }
        if (file.size > 50 * 1024 * 1024) {
          setError("File must be 50 MB or smaller.");
          return;
        }

        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        storagePath = `${profileId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("portfolio-media")
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) {
          setError(`Upload failed: ${uploadError.message}`);
          return;
        }

        const { data: pub } = supabase.storage
          .from("portfolio-media")
          .getPublicUrl(storagePath);
        finalUrl = pub.publicUrl;
      } else {
        const parsed = portfolioExternalSchema.safeParse({
          title,
          description: description || null,
          media_type: mediaType,
          media_url: finalUrl,
          genre: genre || null,
        });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? "Enter a valid URL.");
          return;
        }
      }

      const { data: inserted, error: dbError } = await supabase
        .from("portfolio_items")
        .insert({
          profile_id: profileId,
          title: title.trim(),
          description: description.trim() || null,
          media_type: mediaType,
          media_url: finalUrl,
          storage_path: storagePath,
          genre: genre || null,
        })
        .select("*")
        .single();

      if (dbError) {
        if (storagePath) {
          await supabase.storage.from("portfolio-media").remove([storagePath]);
        }
        setError(dbError.message);
        return;
      }

      onUploaded?.(inserted as PortfolioItem);
      reset();
      onClose();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save media.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add portfolio item"
      subtitle="Upload audio demos, performance videos, or photos directly to cloud storage."
    >
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode("file")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold cursor-pointer",
            mode === "file"
              ? "border-[#DFB6B2] bg-[#522B5B] text-[#FBE4D8]"
              : "border-[#522B5B] text-[#DFB6B2] hover:bg-[#522B5B]/40"
          )}
        >
          <Upload className="h-3.5 w-3.5" /> Upload file
        </button>
        <button
          type="button"
          onClick={() => setMode("link")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-semibold cursor-pointer",
            mode === "link"
              ? "border-[#DFB6B2] bg-[#522B5B] text-[#FBE4D8]"
              : "border-[#522B5B] text-[#DFB6B2] hover:bg-[#522B5B]/40"
          )}
        >
          <LinkIcon className="h-3.5 w-3.5" /> External URL (YouTube/Vimeo)
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pf-type">Media type</Label>
            <Select
              id="pf-type"
              value={mediaType}
              onChange={(e) => {
                setMediaType(e.target.value as MediaType);
                setFile(null);
              }}
            >
              <option value="audio">Audio Demo (MP3/WAV/M4A)</option>
              <option value="video">Performance Video</option>
              <option value="photo">Photo</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="pf-genre">Genre (optional)</Label>
            <Select
              id="pf-genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              <option value="">Select genre</option>
              {siteConfig.genres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="pf-title">Title</Label>
          <Input
            id="pf-title"
            placeholder="e.g. Live at Makati Courtyard (Acoustic Set)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {mode === "file" ? (
          <div>
            <Label htmlFor="pf-file">Choose file (max 50 MB)</Label>
            <input
              id="pf-file"
              type="file"
              accept={acceptTypes}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full cursor-pointer rounded-md border border-dashed border-[#854F6C] bg-[#190019]/70 p-4 text-xs text-[#DFB6B2] file:mr-4 file:rounded-md file:border-0 file:bg-[#DFB6B2] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#190019] hover:border-[#DFB6B2]"
            />
          </div>
        ) : (
          <div>
            <Label htmlFor="pf-url">Media URL</Label>
            <Input
              id="pf-url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <Label htmlFor="pf-desc">Description (optional)</Label>
          <Textarea
            id="pf-desc"
            rows={3}
            placeholder="Share the venue, arrangement, or notes about this performance."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              "Add to portfolio"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
