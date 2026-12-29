import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";

export const metadata: Metadata = {
  title: "NexiaCore online stores",
  description: "Online stores of Sri Lankan shops that use NexiaCore.",
};

/** Each shop has its own address, such as store.nexiacore.shop/shop-name. This page is for people who open it without one. */
export default function StoresHomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-gray-700">
      <ShoppingBag className="h-12 w-12 text-blue-600" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">Which shop are you looking for?</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Every shop has its own address here. Please open the link that your shop gave you, or ask the shop for it.
      </p>
      <p className="mt-10 border-t border-gray-200 pt-6 text-sm">
        Do you own a shop?{" "}
        <a href="https://nexiacore.shop" className="font-semibold text-blue-600 hover:underline">See how NexiaCore works</a>
      </p>
    </main>
  );
}
