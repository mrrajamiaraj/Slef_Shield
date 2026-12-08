"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** The app starts on the dashboard. Client-side, so it also works on a static host. */
export default function Home() {
  const router = useRouter();
  useEffect(() => router.replace("/dashboard"), [router]);
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6">
      <Link href="/dashboard" className="body-sm-strong text-primary underline">
        Open SelfShield
      </Link>
    </main>
  );
}
