import { Suspense } from "react";
import { BrandPoster } from "@/components/brand/BrandPoster";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0C100E] p-4 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="grid w-full max-w-6xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="hidden lg:block lg:col-span-5">
          <BrandPoster />
        </div>
        <div className="flex flex-col justify-center py-8 lg:col-span-7">
          <Suspense fallback={<div className="text-center text-sm text-[#98A59C]">Loading...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
