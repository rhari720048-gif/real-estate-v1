"use client";

import { useRouter } from "next/navigation";
import { OfflineExperience } from "@/components/OfflineExperience";

export default function OfflinePage() {
  const router = useRouter();
  return <OfflineExperience onReconnect={() => router.push("/")} />;
}
