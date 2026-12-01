// /animals/page/N — paginated category page. Shared renderer in lib/category-page.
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
  return categoryMetadata("animals", parsePageParam(page));
}

export default async function Page({ params, searchParams }: Props) {
  const { page: raw } = await params;
  const { open } = await searchParams;
  const page = parsePageParam(raw);
  // /animals/page/1 is the same URL as /animals — keep one canonical form.
  if (page === 1) permanentRedirect("/animals");
  return (await CategoryPageView({ slug: "animals", page, openSlug: open })) as React.ReactElement;
}
