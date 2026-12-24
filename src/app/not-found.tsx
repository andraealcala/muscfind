import Link from "next/link";
import { Radio } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#522B5B]/60 text-[#DFB6B2]">
        <Radio className="h-7 w-7" />
      </div>
      <p className="mt-5 font-mono text-xs uppercase tracking-[0.18em] text-[#DFB6B2]">
        ERROR 404 // SIGNAL LOST
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#FBE4D8]">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-[#DFB6B2]/90">
        The musician, gig, or page you&apos;re looking for doesn&apos;t exist or may
        have been moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>Back to home</Button>
        </Link>
        <Link href="/discover">
          <Button variant="secondary">Discover talent</Button>
        </Link>
      </div>
    </div>
  );
}
