"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Bell, Settings, LogOut, User, Command, Keyboard } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useSearch } from "@/contexts/SearchContext";

export default function Topbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const searchCtx = useSearch();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (searchCtx.open) {
      setSearchOpen(true);
      setSearchQuery("");
    } else {
      setSearchOpen(false);
    }
  }, [searchCtx.open]);

  const initials = user?.name
    ? user.name.split(" ").map((s) => s[0]).join("").toUpperCase().slice(0, 2)
    : "AS";

  const examLabel = user?.exam
    ? `${user.exam} Candidate`
    : "Student";

  function handleSearch(e: React.KeyboardEvent) {
    if (e.key === "Enter" && searchQuery.trim()) {
      setSearchOpen(false);
      searchCtx.setQuery("");
      router.push(`/notebooks?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  function closeSearch() {
    setSearchOpen(false);
    searchCtx.setOpen(false);
  }

  return (
    <header className="fixed right-0 top-0 z-30 flex h-14 items-center gap-4 border-b border-white/5 bg-[#070c1a]/80 backdrop-blur-sm pl-16 pr-6">
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
        <Input
          placeholder="Search notes, quizzes, podcasts..."
          className="h-9 border-white/5 bg-white/5 pl-9 pr-9 text-sm text-white placeholder:text-white/30 cursor-pointer"
          onFocus={() => { setSearchOpen(true); searchCtx.setOpen(true); }}
          readOnly
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-0.5 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setSearchOpen(true)}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-white/80"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#ff7a1a]" />
        </button>

        <button
          onClick={() => setProfileOpen(!profileOpen)}
          className="flex items-center gap-2 pl-2 border-l border-white/10 hover:opacity-80 transition-opacity"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-[#ff7a1a]/15 text-[#ff7a1a] text-xs">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden sm:block text-sm text-left">
            <p className="font-medium leading-none text-white">{user?.name || "Student"}</p>
            <p className="text-xs text-white/40 mt-0.5">{examLabel}</p>
          </div>
        </button>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={(o) => { setSearchOpen(o); if (!o) searchCtx.setOpen(false); }}>
        <DialogContent className="border-white/5 bg-[#111827] sm:max-w-lg top-[20%] translate-y-0">
          <DialogHeader>
            <DialogTitle className="text-white">Search</DialogTitle>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <Input
              placeholder="Search notebooks, subjects, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="h-11 border-white/10 bg-white/5 pl-9 text-sm text-white placeholder:text-white/30"
              autoFocus
            />
          </div>
          {searchQuery.trim() && (
            <div className="space-y-1 pt-2">
              <p className="text-xs text-white/40 px-1">
                Press Enter to search notebooks for &quot;{searchQuery.trim()}&quot;
              </p>
            </div>
          )}
          <div className="space-y-1 pt-1">
            <p className="text-xs text-white/40 px-1">Quick links</p>
            <button
              onClick={() => { setSearchOpen(false); router.push("/notebooks"); }}
              className="w-full text-left px-3 py-2 text-sm text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              Browse all notebooks
            </button>
            <button
              onClick={() => { setSearchOpen(false); router.push("/library"); }}
              className="w-full text-left px-3 py-2 text-sm text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              Browse library
            </button>
            <button
              onClick={() => { setSearchOpen(false); router.push("/past-papers"); }}
              className="w-full text-left px-3 py-2 text-sm text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              Browse past papers
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Profile dropdown */}
      {profileOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
          <div className="absolute right-6 top-full mt-2 z-50 w-56 rounded-xl border border-white/5 bg-[#111827] p-2 shadow-lg">
            <div className="px-3 py-2 border-b border-white/5 mb-1">
              <p className="text-sm font-medium text-white">{user?.name || "Student"}</p>
              <p className="text-xs text-white/40">{user?.email || ""}</p>
            </div>
            <Link
              href="/settings"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/5 transition-colors"
            >
              <User className="h-4 w-4" />
              Profile Settings
            </Link>
            <Link
              href="/settings"
              onClick={() => setProfileOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-white/5 transition-colors"
            >
              <Settings className="h-4 w-4" />
              Settings
            </Link>
            <button
              onClick={() => { setProfileOpen(false); logout(); }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </>
      )}
    </header>
  );
}
