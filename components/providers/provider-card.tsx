import Link from "next/link";
import { Bike, Clock, MapPin, Star, UtensilsCrossed } from "lucide-react";
import type { TiffinProvider } from "@/types";
import { formatINR } from "@/lib/utils";
import { FoodImage } from "@/components/shared/food-image";
import { RatingStars } from "@/components/shared/rating-stars";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/shared/favorite-button";

export function ProviderCard({ provider }: { provider: TiffinProvider }) {
  const minPrice = Math.min(...provider.plans.map((p) => p.pricePerMeal * p.mealsPerDay));

  return (
    <Link
      href={`/providers/${provider.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-white transition-shadow hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <FoodImage
          src={provider.coverImage}
          alt={provider.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          {provider.homeCook && (
            <Badge className="bg-white/95 text-xs font-semibold text-emerald-700">
              <UtensilsCrossed className="mr-1 h-3 w-3" /> Home Cook
            </Badge>
          )}
          <Badge
            className={
              provider.isOpen
                ? "bg-white/95 text-xs font-semibold text-emerald-700"
                : "bg-white/95 text-xs font-semibold text-zinc-500"
            }
          >
            {provider.isOpen ? "Open" : "Closed"}
          </Badge>
        </div>
        <div className="absolute right-3 top-3">
          <FavoriteButton providerId={provider.id} className="h-8 w-8 bg-white/95 shadow-sm hover:bg-white" />
        </div>
        <div className="absolute bottom-3 left-3 rounded-lg bg-zinc-900/80 px-2 py-1 text-xs font-semibold text-white backdrop-blur">
          {provider.cuisines[0]}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-zinc-900 group-hover:text-brand-600">
              {provider.name}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-sm text-zinc-500">{provider.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1">
            <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
            <span className="text-sm font-bold text-emerald-700">{provider.rating}</span>
            <span className="text-xs text-zinc-400">({provider.totalReviews})</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {provider.location}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {provider.deliveryTimeMinutes} min
          </span>
          {provider.deliveryMode !== "pickup" && (
            <span className="flex items-center gap-1">
              <Bike className="h-3.5 w-3.5" /> Delivery {provider.deliveryFee === 0 ? "Free" : formatINR(provider.deliveryFee)}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-1.5">
            <RatingStars rating={provider.rating} />
            <span className="text-xs text-zinc-400">{provider.totalReviews} reviews</span>
          </div>
          <span className="text-sm font-bold text-brand-600">
            from {formatINR(minPrice)}
            <span className="ml-1 text-xs font-normal text-zinc-400">/meal</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
