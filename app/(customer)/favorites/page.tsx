"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { providers } from "@/lib/mock-data";
import { useFavorites, useToast } from "@/lib/store";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ProviderCard } from "@/components/providers/provider-card";
import { Button } from "@/components/ui/button";

export default function FavoritesPage() {
  const { favorites, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const favProviders = providers.filter((p) => favorites.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">Favorites</h1>
      <p className="mt-1 text-sm text-zinc-500">Your saved tiffin providers.</p>

      {favProviders.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<Heart className="h-14 w-14" />}
          title="No favorites yet"
          description="Tap the heart on any provider to save it here for quick access."
          action={<Link href="/explore" className={buttonClasses()}>Explore providers</Link>}
        />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favProviders.map((p) => (
            <div key={p.id} className="relative">
              <ProviderCard provider={p} />
              <Button
                size="sm"
                variant="outline"
                className="absolute bottom-4 right-4 bg-white/95 shadow-sm"
                onClick={() => {
                  toggleFavorite(p.id);
                  toast(`Removed ${p.name} from favorites`, "info");
                }}
              >
                <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" /> Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
