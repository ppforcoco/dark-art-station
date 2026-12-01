// /brawl-stars — clean top-level category URL (page 1). Shared renderer in lib/category-page.
import type { Metadata } from "next";
import CategoryPageView, { categoryMetadata, parsePageParam } from "@/lib/category-page";

export const revalidate = 900;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  return categoryMetadata("brawl-stars", 1, Object.keys(sp).length > 0);
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ open?: string }>;
}) {
  const { open } = await searchParams;
  return (await CategoryPageView({ slug: "brawl-stars", page: 1, openSlug: open })) as React.ReactElement;
}
