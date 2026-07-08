"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Library,
  FileText,
  BarChart3,
  Calendar,
  Settings,
  LogOut,
  GraduationCap,
  Users,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/notebooks", label: "Notebooks", icon: BookOpen },
  { href: "/library", label: "Library", icon: Library },
  { href: "/past-papers", label: "Past Papers", icon: FileText },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/planner", label: "Planner", icon: Calendar },
  { href: "/teacher", label: "Teacher", icon: Users },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { toast } = useToast();
  const [showSignOut, setShowSignOut] = useState(false);

  return (
    <TooltipProvider delay={0}>
      <aside className="fixed left-0 top-0 z-40 flex h-full w-16 flex-col items-center border-r border-white/5 bg-[#0c1425] py-3">
        <Link
          href="/dashboard"
          className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff7a1a]"
        >
          <GraduationCap className="h-5 w-5 text-white" />
        </Link>

        <nav className="flex flex-1 flex-col items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Tooltip key={item.href}>
                <TooltipTrigger className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                  isActive
                    ? "bg-[#ff7a1a]/15 text-[#ff7a1a]"
                    : "text-white/40 hover:bg-white/5 hover:text-white/80"
                )}>
                  <Link href={item.href} className="flex h-full w-full items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="ml-2 border-white/5 bg-[#1a2332] text-white">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2">
          <Tooltip>
            <TooltipTrigger className="flex h-10 w-10 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-white/80">
              <Link href="/settings" className="flex h-full w-full items-center justify-center">
                <Settings className="h-5 w-5" />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-2 border-white/5 bg-[#1a2332] text-white">
              Settings
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              onClick={() => setShowSignOut(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-red-400"
            >
              <LogOut className="h-5 w-5" />
            </TooltipTrigger>
            <TooltipContent side="right" className="ml-2 border-white/5 bg-[#1a2332] text-white">
              Sign out
            </TooltipContent>
          </Tooltip>
        </div>
      </aside>

      <Dialog open={showSignOut} onOpenChange={setShowSignOut}>
        <DialogContent className="border-white/5 bg-[#111827] sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Sign out</DialogTitle>
            <DialogDescription className="text-white/50">
              Are you sure you want to sign out? You&apos;ll need to sign back in to access your study materials.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 h-10 border-white/10 text-white/70 hover:text-white hover:bg-white/5"
              onClick={() => setShowSignOut(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 h-10 bg-red-500/80 hover:bg-red-500"
              onClick={() => { setShowSignOut(false); toast("info", "Signed out", "Come back soon!"); logout(); }}
            >
              Sign Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  );
}
