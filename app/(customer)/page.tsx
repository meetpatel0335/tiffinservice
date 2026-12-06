import Link from "next/link";
import { Bike, CalendarDays, ChefHat, Clock3, ShieldCheck, UtensilsCrossed } from "lucide-react";
import { categories, foodItems, providers, testimonials } from "@/lib/mock-data";
import { ProviderCard } from "@/components/providers/provider-card";
import { FoodCard } from "@/components/food/food-card";
import { FoodImage } from "@/components/shared/food-image";
import { RatingStars } from "@/components/shared/rating-stars";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader, SeeAllLink } from "@/components/shared/section-header";

const popularFoods = foodItems.filter((f) => f.isPopular || f.isBestSeller).slice(0, 6);
const nearbyProviders = providers.slice(0, 4);

const howItWorks = [
  {
    icon: UtensilsCrossed,
    title: "Browse local kitchens",
    text: "Discover home cooks and tiffin services near you with honest ratings and reviews.",
  },
  {
    icon: CalendarDays,
    title: "Pick meals or a plan",
    text: "Order a single meal or subscribe to weekly and monthly tiffin plans.",
  },
  {
    icon: Bike,
    title: "We deliver hot",
    text: "Freshly cooked food delivered to your door or ready for pickup, every day.",
  },
];

const subscriptionHighlights = [
  {
    name: "Lunch Only",
    price: "₹109",
    per: "/meal",
    desc: "One wholesome lunch, Monday to Saturday.",
    features: ["Rotli + shaak + dal", "Free delivery", "Pause anytime"],
    provider: "Aarti's Kitchen",
  },
  {
    name: "Full Day Plan",
    price: "₹229",
    per: "/day",
    desc: "Lunch, snack and dinner covered.",
    features: ["3 meals daily", "Weekend treats", "Priority delivery"],
    provider: "Aarti's Kitchen",
    popular: true,
  },
  {
    name: "Protein Plan",
    price: "₹159",
    per: "/meal",
    desc: "Nutritionist-designed high-protein meals.",
    features: ["30g+ protein", "Macros on menu", "Diet chart"],
    provider: "The Healthy Bowl",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-orange-50 to-amber-50">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <Badge className="mb-4 bg-white text-brand-700 shadow-sm">
              <ChefHat className="mr-1 h-3.5 w-3.5" /> Ahmedabad&apos;s favourite tiffin service
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              Homemade tiffin,
              <br />
              <span className="text-brand-500">delivered daily.</span>
            </h1>
            <p className="mt-4 max-w-md text-base text-zinc-600 sm:text-lg">
              Order lunch from trusted local kitchens or subscribe to a weekly meal plan.
              Fresh, homestyle food — no canteen, no compromises.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/explore" className={buttonClasses({ size: "lg" })}>
                Explore Providers
              </Link>
              <Link href="/subscriptions" className={buttonClasses({ size: "lg", variant: "outline", className: "bg-white" })}>
                View Plans
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-zinc-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified home cooks
              </span>
              <span className="flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 text-emerald-600" /> On-time delivery
              </span>
            </div>
          </div>

          <div className="relative animate-fade-up" style={{ animationDelay: "150ms" }}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl">
              <FoodImage
                src={categories[0].image}
                alt="Homestyle Gujarati thali"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            {/* Floating stat cards */}
            <Card className="absolute -left-4 top-6 hidden p-3 shadow-lg sm:block">
              <div className="flex items-center gap-2">
                <RatingStars rating={5} />
                <span className="text-xs font-semibold text-zinc-700">4.8 avg rating</span>
              </div>
            </Card>
            <Card className="absolute -bottom-4 right-6 hidden p-3 shadow-lg sm:block">
              <p className="text-xs text-zinc-500">Meals delivered</p>
              <p className="text-lg font-bold text-brand-600">12,000+</p>
            </Card>
          </div>
        </div>
      </section>

      {/* --------------------------- Categories ----------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeader title="What are you craving?" subtitle="Browse by cuisine & food type" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={`/explore?category=${encodeURIComponent(c.name)}`}
              className="group flex flex-col items-center gap-2"
            >
              <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-white shadow-md transition-transform group-hover:scale-105 sm:h-24 sm:w-24">
                <FoodImage src={c.image} alt={c.name} fill sizes="96px" className="group-hover:scale-110" />
              </div>
              <span className="text-xs font-medium text-zinc-700 sm:text-sm">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* -------------------------- Nearby providers ------------------------ */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <SectionHeader
          title="Nearby tiffin providers"
          subtitle="Home kitchens and tiffin services near Satellite & Vastrapur"
          action={<SeeAllLink href="/explore" />}
        />
        <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nearbyProviders.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      </section>

      {/* --------------------------- Popular food --------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeader
          title="Popular tiffin services"
          subtitle="Most ordered meals this week"
          action={<SeeAllLink href="/explore" label="Explore all food" />}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          {popularFoods.map((f) => (
            <FoodCard key={f.id} food={f} />
          ))}
        </div>
      </section>

      {/* ------------------------- Subscription plans ----------------------- */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SectionHeader
            title="Meal plans that just work"
            subtitle="Subscribe once, eat well all month. Pause or skip any day."
            action={<SeeAllLink href="/subscriptions" label="See all plans" />}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {subscriptionHighlights.map((plan) => (
              <Card
                key={plan.name}
                className={`relative flex flex-col p-6 ${plan.popular ? "border-brand-300 ring-1 ring-brand-200" : ""}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-6 bg-brand-500 text-white">Most Popular</Badge>
                )}
                <h3 className="text-lg font-bold text-zinc-900">{plan.name}</h3>
                <p className="mt-1 text-sm text-zinc-500">{plan.desc}</p>
                <p className="mt-4">
                  <span className="text-3xl font-extrabold text-zinc-900">{plan.price}</span>
                  <span className="text-sm text-zinc-500">{plan.per}</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400" /> {f}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-zinc-400">by {plan.provider}</p>
                <Link href="/subscriptions" className={buttonClasses({ variant: "outline", className: "mt-4 w-full" })}>
                  Choose plan
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- How it works --------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionHeader title="How TiffinWala works" />
        <div className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((step, i) => (
            <div key={step.title} className="flex gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <step.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-brand-500">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold text-zinc-900">{step.title}</h3>
                <p className="mt-1 text-sm text-zinc-500">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ----------------------------- Testimonials -------------------------- */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <SectionHeader title="Loved by Ahmedabad" subtitle="Real reviews from real customers" />
          <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.id} className="flex flex-col p-5">
                <RatingStars rating={t.rating} />
                <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-600">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {t.avatarInitials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{t.name}</p>
                    <p className="text-xs text-zinc-400">
                      {t.location} · {t.providerName}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
