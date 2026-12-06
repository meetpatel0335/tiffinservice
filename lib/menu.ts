import type { MenuItem, TiffinProvider } from "@/types";
import { slugify } from "@/lib/utils";
import type { FoodItem } from "@/types";

/** Convert a provider menu item into a FoodItem suitable for cart/food pages. */
export function menuItemToFood(provider: TiffinProvider, item: MenuItem): FoodItem {
  return {
    id: `menu-${provider.id}-${item.id}`,
    slug: `${provider.slug}-${slugify(item.name)}`,
    providerId: provider.id,
    providerSlug: provider.slug,
    providerName: provider.name,
    name: item.name,
    description: item.description,
    price: item.price,
    vegType: item.vegType,
    category: provider.foodTypes[0],
    image: item.image,
    ingredients: [],
  };
}
