"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CallList from "@/app/call-list/components/CallList";
import { useAuth } from "@/app/context/AuthProvider";

export default function CallListPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  return <CallList />;
}
