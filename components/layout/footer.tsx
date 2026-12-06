import Link from "next/link";
import { cacheLife } from "next/cache";
import { AtSign, ChefHat, Globe, Share2 } from "lucide-react";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

const columns = [
  {
    title: "For Customers",
    links: [
      { href: "/explore", label: "Explore Providers" },
      { href: "/subscriptions", label: "Subscriptions" },
      { href: "/orders", label: "My Orders" },
      { href: "/favorites", label: "Favorites" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/", label: "About Us" },
      { href: "/", label: "Careers" },
      { href: "/", label: "Blog" },
      { href: "/", label: "Contact" },
    ],
  },
  {
    title: "For Providers",
    links: [
      { href: "/", label: "Become a Provider" },
      { href: "/", label: "Provider Guidelines" },
      { href: "/", label: "Earnings Calculator" },
    ],
  },
];

export async function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <ChefHat className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Tiffin<span className="text-brand-500">Wala</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-zinc-500">
              Homemade tiffin from local kitchens, delivered daily across Ahmedabad.
            </p>
            <div className="mt-4 flex gap-2">
              {[AtSign, Globe, Share2].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-zinc-500 hover:bg-muted hover:text-zinc-800"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-zinc-900">{col.title}</h4>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-zinc-500 hover:text-brand-600">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-zinc-400 sm:flex-row">
          <p>© {await getCurrentYear()} TiffinWala. Made with love in Ahmedabad.</p>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-zinc-600">Privacy Policy</Link>
            <Link href="/" className="hover:text-zinc-600">Terms of Service</Link>
            <Link href="/" className="hover:text-zinc-600">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
