import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { foodItems } from "@/lib/mock-data";
import { FoodDetail } from "@/components/food/food-detail";

export function generateStaticParams() {
  return foodItems.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/food/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const food = foodItems.find((f) => f.slug === slug);
  if (!food) return { title: "Food not found" };
  return { title: food.name, description: food.description };
}

export default async function FoodPage({ params }: PageProps<"/food/[slug]">) {
  const { slug } = await params;
  const food = foodItems.find((f) => f.slug === slug);
  if (!food) notFound();
  return <FoodDetail food={food} />;
}
