import Link from "next/link";
import { ShoppingBag } from "lucide-react";

/** For a wrong shop address, and for any page that does not exist. */
export default function NotFoundPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-20 text-gray-700">
      <ShoppingBag className="h-12 w-12 text-blue-600" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="mt-6 text-3xl font-bold text-gray-900 sm:text-4xl">We could not find this page</h1>
      <p className="mt-4 text-lg leading-relaxed">
        The address may have a spelling mistake, or the online store may be closed for now. Please check the link, or ask the
        shop for it again.
      </p>
      <p className="mt-10 border-t border-gray-200 pt-6 text-sm">
        <Link href="/" className="font-semibold text-blue-600 hover:underline">About NexiaCore online stores</Link>
      </p>
    </main>
  );
}
