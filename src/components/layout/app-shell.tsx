"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";

const publicPaths = ["/", "/login", "/signup"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { loading } = useAuth();
  const isPublic = publicPaths.includes(pathname);

  if (loading && !isPublic) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#070c1a]">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <Topbar />
      <main className="min-h-screen pl-16 pt-14">{children}</main>
    </>
  );
}
