// /background-wallpapers/page/N — paginated category page. Shared renderer in lib/category-page.
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import CategoryPageView, { categoryMetadata, parsePageParam } from "@/lib/category-page";

export const revalidate = 900;

interface Props {
  params: Promise<{ page: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { page } = await params;
  const sp = await searchParams;
  return categoryMetadata("background-wallpapers", parsePageParam(page), Object.keys(sp).length > 0);
}

export default async function Page({ params, searchParams }: Props) {
  const { page: raw } = await params;
  const { open } = await searchParams;
  const page = parsePageParam(raw);
  // /background-wallpapers/page/1 is the same URL as /background-wallpapers — keep one canonical form.
  if (page === 1) permanentRedirect("/background-wallpapers");
  return (await CategoryPageView({ slug: "background-wallpapers", page })) as React.ReactElement;
}
