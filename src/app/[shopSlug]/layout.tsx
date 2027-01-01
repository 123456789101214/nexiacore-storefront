import { ReactNode } from "react";
import { notFound } from 'next/navigation';
import { QueryClient, dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { StoreFrontHeader } from "@/components/storefront/StoreFrontHeader";
import { CartDrawerProvider } from "@/components/storefront/CartDrawerProvider";
import { storefrontKeys } from "@/hooks/useStorefront";
import { ApiError, apiClient } from "@/lib/api/client";
import type { Shop, SingleEnvelope } from "@/types/storefront";

/**
 * Gives null only when our own server says that this shop does not exist.
 * Any other problem (server restarting, error 500 or 502, no connection) is thrown,
 * so app/error.tsx can say "try again" and a real shop is never shown as missing.
 */
async function getShopData(shopSlug: string): Promise<Shop | null> {
  try {
    const res = await apiClient.get<SingleEnvelope<Shop>>(`/api/storefront/${shopSlug}`);
    return res.data;
  } catch (error) {
    const answer = error instanceof ApiError ? (error.info as { success?: boolean } | undefined) : undefined;
    if (error instanceof ApiError && error.status === 404 && answer?.success === false) return null;
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shopSlug: string }>;
}): Promise<Metadata> {
  const { shopSlug } = await params;

  let shop: Shop | null;
  try {
    shop = await getShopData(shopSlug);
  } catch {
    return { title: "Please Try Again | NexiaCore" };
  }

  if (!shop) {
    return {
      title: "Store Not Found | NexiaCore",
    };
  }

  return {
    title: `${shop.name} | Official Store`,
    description: `Shop online at ${shop.name}.`,
  };
}

export default async function ShopLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ shopSlug: string }>;
}) {
  // 1. Await params for Next.js 16 compatibility
  const { shopSlug } = await params;
  const shop = await getShopData(shopSlug);

  // Data Integrity Gate
  if (!shop) {
    notFound();
  }

  // Hydrate query client using the unwrapped `shopSlug`
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({
    queryKey: storefrontKeys.shop(shopSlug),
    queryFn: () => getShopData(shopSlug),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="min-h-screen bg-white font-sans flex flex-col">
        <StoreFrontHeader />
        <main className="flex-1 flex flex-col">{children}</main>
      </div>
    </HydrationBoundary>
  );
}