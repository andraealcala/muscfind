import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUserProfile } from "@/lib/supabase/queries";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SetupBanner } from "@/components/layout/SetupBanner";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Book Local Bands & Independent Musicians`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.tagline,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabaseConfigured = isSupabaseConfigured();
  const { profile } = supabaseConfigured
    ? await getCurrentUserProfile()
    : { profile: null };

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased bg-[#190019] text-[#FBE4D8]">
        <SetupBanner supabaseConfigured={supabaseConfigured} />
        <Navbar profile={profile} supabaseConfigured={supabaseConfigured} />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
