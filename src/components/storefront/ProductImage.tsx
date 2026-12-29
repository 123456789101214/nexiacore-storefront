"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";

// Product photos are kept here. next.config.ts allows no other site, and next/image
// stops the whole page when it is given one. The server also saves a dummy address
// for products without a photo, so that must not reach next/image either.
const PHOTO_SITE = "https://res.cloudinary.com/";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  /** Changes the icon that is shown when there is no photo */
  iconClassName?: string;
  priority?: boolean;
}

/** Fills its parent (which needs "relative" or "absolute") with the photo, or with an icon. */
export function ProductImage({ src, iconClassName = "h-8 w-8 text-gray-300", ...image }: ProductImageProps) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (!src?.startsWith(PHOTO_SITE) || src === brokenSrc) {
    return (
      <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
        <ShoppingBag className={iconClassName} strokeWidth={1.5} />
      </div>
    );
  }

  return <Image {...image} src={src} alt={image.alt} fill onError={() => setBrokenSrc(src)} />;
}
