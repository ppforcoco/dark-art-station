// /background-wallpapers — clean top-level category URL (page 1). Shared renderer in lib/category-page.
import type { Metadata } from "next";
import CategoryPageView, { categoryMetadata, parsePageParam } from "@/lib/category-page";

export const revalidate = 900;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  return categoryMetadata("background-wallpapers", 1, Object.keys(sp).length > 0);
}

export default async function Page() {
  return (await CategoryPageView({ slug: "background-wallpapers", page: 1, })) as React.ReactElement;
}
