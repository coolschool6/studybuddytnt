"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

interface SearchCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
  query: string;
  setQuery: (v: string) => void;
  search: (q: string) => void;
}

const SearchContext = createContext<SearchCtx>({
  open: false,
  setOpen: () => {},
  query: "",
  setQuery: () => {},
  search: () => {},
});

export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function search(q: string) {
    if (!q.trim()) return;
    setOpen(false);
    setQuery("");
    router.push(`/notebooks?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <SearchContext.Provider value={{ open, setOpen, query, setQuery, search }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  return useContext(SearchContext);
}
