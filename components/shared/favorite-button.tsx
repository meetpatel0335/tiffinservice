"use client";

import { Heart } from "lucide-react";
import { providers } from "@/lib/mock-data";
import { useFavorites, useToast } from "@/lib/store";
import { Button } from "@/components/ui/button";

export function FavoriteButton({ providerId, className }: { providerId: string; className?: string }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { toast } = useToast();
  const active = isFavorite(providerId);
  const provider = providers.find((p) => p.id === providerId);

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(providerId);
        toast(active ? "Removed from favorites" : `Saved ${provider?.name ?? "provider"}`, active ? "info" : "success");
      }}
    >
      <Heart className={active ? "h-4 w-4 fill-red-500 text-red-500" : "h-4 w-4"} />
    </Button>
  );
}
