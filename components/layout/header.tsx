"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChefHat,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { DEFAULT_LOCATION } from "@/lib/mock-data";
import { useCart, useNotifications } from "@/lib/store";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/subscriptions", label: "Subscriptions" },
  { href: "/orders", label: "Orders" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { itemCount } = useCart();
  const { unreadCount } = useNotifications();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
            <ChefHat className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-zinc-900">
            Tiffin<span className="text-brand-500">Wala</span>
          </span>
        </Link>

        {/* Location */}
        <button
          type="button"
          className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-zinc-700 hover:bg-muted md:flex"
          aria-label="Change location"
        >
          <MapPin className="h-4 w-4 text-brand-500" />
          <span className="max-w-[140px] truncate">{DEFAULT_LOCATION}</span>
        </button>

        {/* Search */}
        <form onSubmit={submitSearch} className="mx-auto hidden w-full max-w-md flex-1 sm:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tiffin, thali, biryani..."
              className="h-10 w-full rounded-full border border-border bg-muted/60 pl-9 pr-4 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-brand-400 focus:bg-white"
              aria-label="Search providers and food"
            />
          </div>
        </form>

        {/* Desktop nav */}
        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === l.href
                  ? "bg-brand-50 text-brand-700"
                  : "text-zinc-600 hover:bg-muted hover:text-zinc-900"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <Link
            href="/favorites"
            className="hidden rounded-lg p-2 text-zinc-600 hover:bg-muted sm:block"
            aria-label="Favorites"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            href="/notifications"
            className="relative rounded-lg p-2 text-zinc-600 hover:bg-muted"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative rounded-lg p-2 text-zinc-600 hover:bg-muted"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
          <Link
            href="/profile"
            className="ml-1 hidden items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-muted sm:flex"
          >
            <User className="h-4 w-4" />
            <span className="hidden md:inline">Login / Sign up</span>
            <span className="md:hidden">Login</span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-zinc-600 hover:bg-muted lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile search */}
      <div className="border-t border-border px-4 pb-3 pt-2 sm:hidden">
        <form onSubmit={submitSearch} className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tiffin, thali, biryani..."
            className="h-10 w-full rounded-full border border-border bg-muted/60 pl-9 pr-4 text-sm outline-none focus:border-brand-400 focus:bg-white"
            aria-label="Search providers and food"
          />
        </form>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="border-t border-border bg-white px-4 py-3 lg:hidden">
          <Link
            href="/profile"
            className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-muted"
            onClick={() => setMobileOpen(false)}
          >
            <User className="h-4 w-4" /> Login / Sign up
          </Link>
          <Link
            href="/favorites"
            className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-muted"
            onClick={() => setMobileOpen(false)}
          >
            <Heart className="h-4 w-4" /> Favorites
          </Link>
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "mb-1 block rounded-lg px-3 py-2.5 text-sm font-medium",
                pathname === l.href ? "bg-brand-50 text-brand-700" : "text-zinc-700 hover:bg-muted"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
