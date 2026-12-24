"use client";

import { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon,
  MoreHorizontal,
  Pause,
  Play,
  Trash2,
  Video,
  Volume2,
  X,
} from "lucide-react";
import type { PortfolioItem } from "@/lib/types/database";
import { formatDuration, getVideoEmbedUrl } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface PortfolioCardProps {
  item: PortfolioItem;
  isOwner: boolean;
  onDeleted?: (id: string) => void;
}

/**
 * Portfolio media card modeled directly after the muted sage-green (#64776B)
 * media card with light-grey pill player bar in Initial reference.png.
 */
export function PortfolioCard({ item, isOwner, onDeleted }: PortfolioCardProps) {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(item.duration_seconds ?? 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);

  const embedUrl = item.media_type === "video" ? getVideoEmbedUrl(item.media_url) : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onLoaded = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) audioRef.current.currentTime = val;
  };

  const handleDelete = async () => {
    if (!confirm("Delete this portfolio item?")) return;
    setDeleting(true);
    try {
      const supabase = createClient();
      if (item.storage_path) {
        await supabase.storage
          .from("portfolio-media")
          .remove([item.storage_path]);
      }
      const { error } = await supabase
        .from("portfolio_items")
        .delete()
        .eq("id", item.id);
      if (!error) {
        onDeleted?.(item.id);
        router.refresh();
      }
    } finally {
      setDeleting(false);
      setMenuOpen(false);
    }
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl bg-[#64776B] p-4 shadow-lg transition-transform hover:scale-[1.01] sm:p-5">
        {/* Background preview for photo or video */}
        {item.media_type === "photo" && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="mb-3 block h-48 w-full overflow-hidden rounded-xl bg-[#4E5E54] cursor-pointer"
          >
            <img
              src={item.media_url}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          </button>
        )}

        {item.media_type === "video" && (
          <div className="mb-3 overflow-hidden rounded-xl bg-[#0C100E]">
            {embedUrl ? (
              <div className="aspect-video w-full">
                <iframe
                  src={embedUrl}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                src={item.media_url}
                poster={item.thumbnail_url ?? undefined}
                controls
                preload="metadata"
                className="aspect-video w-full bg-black object-cover"
              />
            )}
          </div>
        )}

        {/* Top row: metadata & owner menu */}
        <div className="flex items-start justify-between gap-3 text-[#0C100E]">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0C100E]/75">
              {item.media_type === "audio" && <Volume2 className="h-3 w-3" />}
              {item.media_type === "video" && <Video className="h-3 w-3" />}
              {item.media_type === "photo" && <ImageIcon className="h-3 w-3" />}
              <span>{item.media_type}</span>
              {item.genre && <span>• {item.genre}</span>}
            </div>
            <h3 className="mt-1 truncate text-base font-bold text-[#F3F6F4]">
              {item.title}
            </h3>
            {item.description && (
              <p className="mt-1 line-clamp-2 text-xs text-[#E3ECE6]/85">
                {item.description}
              </p>
            )}
          </div>

          {isOwner && (
            <div className="relative">
              <button
                type="button"
                aria-label="Manage portfolio item"
                onClick={() => setMenuOpen((o) => !o)}
                className="rounded-lg p-1.5 text-[#F3F6F4]/80 hover:bg-black/15 hover:text-white cursor-pointer"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-8 z-20 w-36 rounded-lg border border-[#253028] bg-[#111713] p-1 shadow-xl">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Signature light-grey pill player bar (reference fidelity!) */}
        {item.media_type === "audio" && (
          <div className="mt-5">
            <audio ref={audioRef} src={item.media_url} preload="metadata" />
            <div className="flex h-10 items-center gap-3 rounded-full bg-[#E3E5E4] px-2.5 text-[#0C100E] shadow-inner">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isPlaying ? "Pause audio" : "Play audio"}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#0C100E] text-[#0C100E] hover:bg-[#0C100E] hover:text-[#E3E5E4] transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Audio playback progress"
                className="audio-scrub flex-1"
              />
              <span className="font-mono text-[10px] font-semibold tabular-nums text-[#0C100E]/80 pr-1.5">
                {formatDuration(currentTime)} / {formatDuration(duration)}
              </span>
            </div>
          </div>
        )}

        {item.media_type === "video" && (
          <button
            type="button"
            onClick={() => setVideoOpen(true)}
            className="mt-3 flex h-9 w-full items-center justify-between rounded-full bg-[#E3E5E4] px-3 text-xs font-semibold text-[#0C100E] hover:bg-white transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#0C100E]">
                <Play className="h-3 w-3 fill-current ml-0.5" />
              </span>
              Open full view
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
              Video
            </span>
          </button>
        )}

        {item.media_type === "photo" && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="mt-3 flex h-9 w-full items-center justify-between rounded-full bg-[#E3E5E4] px-3 text-xs font-semibold text-[#0C100E] hover:bg-white transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <ImageIcon className="h-3.5 w-3.5" />
              View photo
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider opacity-70">
              Gallery
            </span>
          </button>
        )}
      </div>

      {/* Photo Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={item.media_url}
            alt={item.title}
            className="max-h-[85vh] max-w-[92vw] rounded-xl object-contain"
          />
        </div>
      )}

      {/* Video Full Modal */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[#253028] bg-[#0C100E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#222B25] px-4 py-3">
              <span className="text-sm font-semibold text-[#F3F6F4]">{item.title}</span>
              <button
                type="button"
                aria-label="Close video"
                onClick={() => setVideoOpen(false)}
                className="rounded-lg p-1 text-[#98A59C] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {embedUrl ? (
              <div className="aspect-video w-full">
                <iframe
                  src={embedUrl}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                src={item.media_url}
                controls
                autoPlay
                className="aspect-video w-full bg-black"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
