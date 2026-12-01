// /brawl-stars/page/N — paginated category page. Shared renderer in lib/category-page.
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import CategoryPageView, { categoryMetadata, parsePageParam } from "@/lib/category-page";

export const revalidate = 900;

interface Props {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ open?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return categoryMetadata("brawl-stars", parsePageParam(page));
}

export default async function Page({ params, searchParams }: Props) {
  const { page: raw } = await params;
  const { open } = await searchParams;
  const page = parsePageParam(raw);
  // /brawl-stars/page/1 is the same URL as /brawl-stars — keep one canonical form.
  if (page === 1) permanentRedirect("/brawl-stars");
  return (await CategoryPageView({ slug: "brawl-stars", page, openSlug: open })) as React.ReactElement;
}
