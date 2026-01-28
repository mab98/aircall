"use client";

import { useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthProvider";

export default function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogOut = useCallback(() => {
    logout();
    router.replace("/login");
  }, [logout, router]);

  return (
    <header className="sticky top-0 z-20 flex w-full items-center justify-between bg-white px-10 py-6 shadow-sm">
      <Image
        src="/images/logo.png"
        alt="TT logo"
        width={230}
        height={30}
        priority
      />
      {user && (
        <button
          type="button"
          onClick={handleLogOut}
          className="bg-[#4f46f8] px-6 py-2 text-sm rounded-sm text-white transition hover:bg-[#1667d6] focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60 cursor-pointer"
        >
          Log out
        </button>
      )}
    </header>
  );
}
