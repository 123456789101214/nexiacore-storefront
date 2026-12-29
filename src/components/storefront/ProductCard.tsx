"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/types/storefront";
import { useCartStore } from "@/store/useCartStore";

interface ProductCardProps {
  product: Product;
  shopSlug: string;
}

export function ProductCard({ product, shopSlug }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 10;
  const isDiscounted = product.discount?.isActive;

  const handleAddToBag = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock) return;
    
    addItem({
      productSlug: product.slug,
      name: product.name,
      price: isDiscounted ? product.discount.discountedPrice : product.price,
      quantity: 1,
      image: product.image,
      unit: product.unit,
    });
  };

  return (
    <Link
      href={`/${shopSlug}/products/${product.slug}`}
      className="group relative flex flex-col bg-white border border-gray-100 rounded-[24px] p-2.5 sm:p-3 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.12)] hover:border-gray-200"
    >
      {/* Media Area */}
      <div className="relative aspect-square w-full rounded-[18px] bg-[#f4f5f8] overflow-hidden flex items-center justify-center mb-3">
        {/* Real-data Badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 items-start">
          {isOutOfStock ? (
            <span className="px-2.5 py-1.5 rounded-full text-[9px] font-extrabold tracking-wider bg-white/95 backdrop-blur-sm text-red-600 shadow-sm">
              OUT OF STOCK
            </span>
          ) : isLowStock ? (
            <span className="px-2.5 py-1.5 rounded-full text-[9px] font-extrabold tracking-wider bg-white/95 backdrop-blur-sm text-amber-600 shadow-sm">
              LOW STOCK
            </span>
          ) : isDiscounted ? (
            <span className="px-2.5 py-1.5 rounded-full text-[9px] font-extrabold tracking-wider bg-white/95 backdrop-blur-sm text-gray-900 shadow-sm">
              -{product.discount.percentage}%
            </span>
          ) : null}
        </div>

        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-gray-300">
            <ShoppingBag className="h-8 w-8 opacity-40" />
          </div>
        )}
      </div>

      {/* Info Area */}
      <div className="flex flex-col flex-grow px-1.5 pb-1">
        <span className="text-[10px] font-bold tracking-[0.15em] text-gray-500 uppercase mb-1">
          {product.category}
        </span>
        <h3 className="text-sm sm:text-[15px] font-bold text-gray-900 leading-snug line-clamp-2 mb-3">
          {product.name}
        </h3>

        {/* Footer: Price and Add to Bag locked to a single horizontal row */}
        <div className="mt-auto pt-2 flex items-end justify-between gap-2">
          <div className="flex flex-col">
            {isDiscounted ? (
              <>
                <span className="text-base sm:text-[17px] font-extrabold text-gray-900 leading-none tracking-tight">
                  Rs. {product.discount.discountedPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] font-bold text-gray-400 line-through mt-0.5">
                  Rs. {product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </>
            ) : (
              <span className="text-base sm:text-[17px] font-extrabold text-gray-900 leading-none tracking-tight">
                Rs. {product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToBag}
            disabled={isOutOfStock}
            className="shrink-0 grid place-items-center h-9 w-9 sm:h-auto sm:w-auto rounded-xl bg-gray-50 border border-gray-200/80 sm:px-3.5 sm:py-2 text-[11px] font-bold text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white hover:border-gray-900 disabled:opacity-40 disabled:pointer-events-none active:scale-95"
            aria-label="Add to bag"
          >
            <ShoppingBag className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">{isOutOfStock ? "Sold out" : "Add to bag"}</span>
          </button>
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col bg-white border border-gray-100 rounded-[24px] p-2.5 sm:p-3 h-full">
      <div className="aspect-square w-full rounded-[18px] bg-gray-100 mb-3 animate-pulse" />
      <div className="flex flex-col flex-grow px-1.5 pb-1">
        <div className="h-2 w-16 bg-gray-100 rounded-full mb-2 animate-pulse" />
        <div className="h-4 w-3/4 bg-gray-100 rounded-full mb-4 animate-pulse" />
        <div className="mt-auto pt-2 flex justify-between items-end">
          <div className="h-5 w-20 bg-gray-100 rounded-full animate-pulse" />
          <div className="h-9 w-9 sm:h-9 sm:w-24 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}