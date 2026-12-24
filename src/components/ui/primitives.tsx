"use client";

import { cn, getInitials } from "@/lib/utils";
import { X } from "lucide-react";
import React, { useEffect } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-[#1DB954] text-[#0C100E] font-semibold hover:bg-[#22CF60] active:bg-[#19A249] disabled:opacity-50",
    secondary:
      "bg-[#171D19] text-[#F3F6F4] border border-[#253028] hover:border-[#1DB954]/50 hover:bg-[#1D2520] disabled:opacity-50",
    outline:
      "bg-transparent text-[#F3F6F4] border border-[#2C3A30] hover:border-[#1DB954] hover:text-[#1DB954] disabled:opacity-50",
    ghost:
      "bg-transparent text-[#98A59C] hover:text-[#F3F6F4] hover:bg-white/5 disabled:opacity-50",
    danger:
      "bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 disabled:opacity-50",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs rounded-md",
    md: "h-10 px-4 text-sm rounded-lg",
    lg: "h-12 px-6 text-sm rounded-lg",
    icon: "h-10 w-10 rounded-lg",
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954]/60 cursor-pointer disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full h-10 rounded-md border border-[#253028] bg-[#121814] px-3.5 text-sm text-[#F3F6F4] placeholder:text-[#66746B] transition-colors focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/40",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-[#253028] bg-[#121814] px-3.5 py-2.5 text-sm text-[#F3F6F4] placeholder:text-[#66746B] transition-colors focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/40",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full h-10 rounded-md border border-[#253028] bg-[#121814] px-3 text-sm text-[#F3F6F4] transition-colors focus:border-[#1DB954] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/40",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({
  className,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block text-xs font-medium tracking-wide text-[#C4CFC7] mb-1.5",
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
}

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-lg",
    xl: "h-28 w-28 sm:h-32 sm:w-32 text-3xl",
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? "Profile avatar"}
        className={cn(
          "rounded-full object-cover bg-[#2B2B2B] ring-2 ring-[#0C100E]/30 shrink-0",
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-[#2B2B2B] font-mono font-semibold text-[#D6DDD8] ring-2 ring-[#0C100E]/30 shrink-0 select-none",
        sizes[size],
        className
      )}
      aria-label={name ?? "Avatar"}
    >
      {getInitials(name)}
    </div>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = "max-w-xl",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "relative w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-[#253028] bg-[#111713] p-6 shadow-2xl",
          maxWidth
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#222B25] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#F3F6F4]">{title}</h2>
            {subtitle && (
              <p className="mt-1 text-xs text-[#98A59C]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#98A59C] hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
