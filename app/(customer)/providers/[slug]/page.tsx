import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProviderBySlug, providers } from "@/lib/mock-data";
import { ProviderDetail } from "@/components/providers/provider-detail";

export function generateStaticParams() {
  return providers.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/providers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const provider = getProviderBySlug(slug);
  if (!provider) return { title: "Provider not found" };
  return {
    title: provider.name,
    description: provider.tagline,
  };
}

export default async function ProviderPage({ params }: PageProps<"/providers/[slug]">) {
  const { slug } = await params;
  const provider = getProviderBySlug(slug);
  if (!provider) notFound();
  return <ProviderDetail provider={provider} />;
}
