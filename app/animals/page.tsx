// /animals — clean top-level category URL (page 1). Shared renderer in lib/category-page.
import type { Metadata } from "next";
import CategoryPageView, { categoryMetadata, parsePageParam } from "@/lib/category-page";

export const revalidate = 900;

export async function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("animals");
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ open?: string }>;
}) {
  const { open } = await searchParams;
  return (await CategoryPageView({ slug: "animals", page: 1, openSlug: open })) as React.ReactElement;
}
