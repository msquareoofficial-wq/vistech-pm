"use client";
// Powered By Vistech Force
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, Sun, Moon, Search, X, FolderKanban, Users, CheckSquare } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
}

type SearchResult = {
  id: string;
  type: "project" | "task" | "member";
  title: string;
  sub: string;
  href: string;
};

type Notif = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export function Header({ title }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Notifications
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Close notif dropdown on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Focus search input when modal opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchRef.current?.focus(), 50);
      setQuery("");
      setResults([]);
    }
  }, [searchOpen]);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  // Search debounce
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) setResults(await res.json());
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  // Load notifications
  async function loadNotifs() {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const data: Notif[] = await res.json();
      setNotifs(data);
      setUnread(data.filter((n) => !n.is_read).length);
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
  }

  function openNotifs() {
    setNotifOpen((v) => {
      if (!v) loadNotifs();
      return !v;
    });
  }

  function goTo(href: string) {
    setSearchOpen(false);
    router.push(href);
  }

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-950">
        <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h1>

        <div className="flex items-center gap-1">
          {/* Search */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg"
            onClick={() => setSearchOpen(true)}
            title="Search (Ctrl+K)"
          >
            <Search className="h-4 w-4 text-slate-500" />
          </Button>

          {/* Theme */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-lg"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="h-4 w-4 text-slate-500" />
            ) : (
              <Moon className="h-4 w-4 text-slate-500" />
            )}
          </Button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              className="relative h-8 w-8 rounded-lg"
              onClick={openNotifs}
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4 text-slate-500" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Button>

            {notifOpen && (
              <div className="absolute right-0 top-10 z-50 w-80 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
                  {unread > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <div className="py-8 text-center">
                      <Bell className="mx-auto mb-2 h-6 w-6 text-slate-300" />
                      <p className="text-sm text-slate-400">No notifications</p>
                    </div>
                  ) : (
                    notifs.map((n) => (
                      <div
                        key={n.id}
                        className={`border-b border-slate-50 px-4 py-3 dark:border-slate-800 ${
                          !n.is_read ? "bg-indigo-50/50 dark:bg-indigo-900/10" : ""
                        }`}
                      >
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{n.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {new Date(n.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-24 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-800">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search projects, tasks, team..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent py-4 text-sm text-slate-900 placeholder-slate-400 outline-none dark:text-white"
              />
              {query && (
                <button onClick={() => setQuery("")}>
                  <X className="h-4 w-4 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>

            {/* Results */}
            <div className="max-h-72 overflow-y-auto">
              {!query && (
                <p className="py-6 text-center text-sm text-slate-400">Start typing to search...</p>
              )}
              {searching && (
                <p className="py-6 text-center text-sm text-slate-400">Searching...</p>
              )}
              {!searching && query && results.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">No results for &quot;{query}&quot;</p>
              )}
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => goTo(r.href)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30">
                    {r.type === "project" && <FolderKanban className="h-4 w-4 text-indigo-600" />}
                    {r.type === "task" && <CheckSquare className="h-4 w-4 text-green-600" />}
                    {r.type === "member" && <Users className="h-4 w-4 text-blue-600" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.sub}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 px-4 py-2 dark:border-slate-800">
              <p className="text-[10px] text-slate-400">ESC to close · Ctrl+K to open</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
