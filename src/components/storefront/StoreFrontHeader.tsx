"use client";

import { useState, useEffect, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { 
  Search, 
  ShoppingBag, 
  Menu, 
  X, 
  User, 
  ChevronRight, 
  SlidersHorizontal, 
  ChevronDown
} from "lucide-react";
import { useShop, useCategories } from "@/hooks/useStorefront";
import { useCart } from "@/store/useCartStore";
import { useCustomerSession } from "@/hooks/useCustomerAuth";
import { CartDrawer } from "./CartDrawer";

export function StoreFrontHeader() {
  const params = useParams();
  const shopSlug = params.shopSlug as string;
  const pathname = usePathname();
  const router = useRouter();
  const searchWords = useSearchParams().get("search") ?? "";
  
  const { data: shop, isLoading: shopLoading } = useShop(shopSlug);
  // Every uploaded logo is at Cloudinary, which makes a small copy for the header
  const savedLogo = (shop as (typeof shop & { logo?: string | null }) | undefined)?.logo;
  const logo = savedLogo?.startsWith("https://res.cloudinary.com/")
    ? savedLogo.replace("/image/upload/", "/image/upload/c_limit,w_240,h_120,q_auto/")
    : null;
  const { data: categories } = useCategories(shopSlug);
  
  const { data: session } = useCustomerSession(shopSlug);
  
  const [mounted, setMounted] = useState(false);
  const { items } = useCart(shopSlug);
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isMobileCategoriesOpen, setIsMobileCategoriesOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isMobileMenuOpen || isCartDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [isMobileMenuOpen, isCartDrawerOpen]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const words = String(new FormData(event.currentTarget).get("search") || "").trim();
    router.push(`/${shopSlug}/products${words ? `?search=${encodeURIComponent(words)}` : ""}`);
  };

  const getInitial = () => {
    if (!session) return "";
    if (session.email) return session.email.charAt(0).toUpperCase();
    if (session.name) return session.name.charAt(0).toUpperCase();
    return "U";
  };
  
  const userInitial = getInitial();

  return (
    <>
      <header className="sticky top-0 z-50 w-full font-sans text-[#0b0d12]">
        
        {/* Topbar */}
        <div className="hidden sm:block bg-[#0b0d12] text-white text-[12px]">
          <div className="mx-auto flex min-h-[36px] w-[min(1240px,calc(100%-64px))] items-center justify-between lg:w-[min(1240px,calc(100%-80px))] xl:w-[min(1240px,calc(100%-112px))]">
            <span>Welcome to {shop?.name}</span>
            <div className="flex items-center gap-[12px] opacity-85">
              {shop?.phone && (
                <>
                  <a href={`tel:${shop.phone}`} className="font-bold transition-opacity hover:opacity-80">
                    Call us: {shop.phone}
                  </a>
                  <span className="opacity-35">•</span>
                </>
              )}
              <Link href={`/${shopSlug}/orders/track`} className="transition-opacity hover:opacity-75">
                Track your order
              </Link>
            </div>
          </div>
        </div>

        {/* Main Navigation Wrap - Increased paddings and height for mobile/tab breathing room */}
        <div className="bg-white/90 backdrop-blur-[16px] border-b border-[#0b0d12]/[0.09] mix-blend-normal">
          <div className="mx-auto grid min-h-[155px] w-[min(1240px,calc(100%-48px))] grid-cols-[auto_1fr_auto] items-center gap-[16px] sm:w-[min(1240px,calc(100%-64px))] sm:gap-[20px] lg:min-h-[76px] lg:w-[min(1240px,calc(100%-80px))] lg:grid-cols-[auto_auto_1fr_auto] xl:w-[min(1240px,calc(100%-112px))]">
            
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMobileMenuOpen}
              className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#0b0d12]/[0.09] bg-white text-[#0b0d12] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,13,18,0.06)] focus-visible:outline-2 focus-visible:outline-[#5a5cf6] focus-visible:outline-offset-3 lg:hidden"
            >
              <Menu className="h-[24px] w-[24px]" strokeWidth={2} />
            </button>

            {/* Brand Logo */}
            <Link 
              href={`/${shopSlug}`} 
              aria-label={`${shop?.name || 'Shop'} home`} 
              className="group flex min-w-0 items-center gap-[10px] rounded-md text-[15px] font-[950] leading-tight text-[#0b0d12] sm:gap-[12px] sm:text-[18px] sm:uppercase sm:tracking-[0.18em] focus-visible:outline-2 focus-visible:outline-[#5a5cf6] focus-visible:outline-offset-3"
            >
              {logo ? (
                // unoptimized: the picture is small, and it never depends on the image settings of the store
                <Image src={logo} alt="" width={240} height={80} unoptimized className="h-[38px] w-auto max-w-[96px] shrink-0 object-contain sm:max-w-[120px]" />
              ) : (
                <span className="hidden h-[34px] w-[34px] shrink-0 items-center min-[360px]:flex justify-center rounded-[10px] bg-[#0b0d12] text-[15px] text-white shadow-[inset_0_-1px_0_rgba(255,255,255,0.15)] transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105">
                  {shopLoading ? "N" : (shop?.name.charAt(0).toUpperCase() || "N")}
                </span>
              )}
              <span className={`mt-0.5 line-clamp-2 min-w-0 [overflow-wrap:anywhere] lg:max-w-[260px] ${logo ? "max-[359px]:hidden" : ""}`}>{shop?.name || "Store"}</span>
            </Link>

            {/* Desktop Links */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-[24px] text-[14px] font-[900] text-[#0b0d12]">
              <Link href={`/${shopSlug}/products`} className="transition-opacity hover:opacity-70">All products</Link>
              <Link href={`/${shopSlug}/orders/track`} className="transition-opacity hover:opacity-70">Track Order</Link>
            </nav>

            {/* Search Input - Allowed a bit more vertical padding on mobile */}
            <form onSubmit={handleSearch} role="search" className="order-3 col-span-full mb-2 flex h-[50px] items-center gap-[12px] rounded-[16px] border border-[#0b0d12]/[0.09] bg-white/85 px-[16px] lg:order-none lg:col-auto lg:mb-0 lg:h-[46px] transition-colors focus-within:border-[#5a5cf6] focus-within:shadow-[0_0_0_1px_#5a5cf6]">
              <Search className="h-[20px] w-[20px] text-[#69707d]" strokeWidth={2.5} />
              <input 
                type="search" 
                name="search"
                key={searchWords}
                defaultValue={searchWords}
                aria-label="Search products"
                placeholder="Search products..." 
                maxLength={80}
                autoComplete="off"
                className="w-full bg-transparent text-[15px] text-[#0b0d12] outline-none placeholder:text-[#69707d]" 
              />
            </form>

            {/* Actions */}
            <div className="flex items-center gap-[10px] justify-end">
              <Link 
                href={`/${shopSlug}/account/orders`} 
                aria-label="Account"
                className="hidden sm:flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#0b0d12]/[0.09] bg-white text-[#0b0d12] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,13,18,0.06)] focus-visible:outline-2 focus-visible:outline-[#5a5cf6] focus-visible:outline-offset-3"
              >
                {session ? (
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-[#5a5cf6] text-[15px] font-[900] text-white">
                    {userInitial}
                  </div>
                ) : (
                  <User className="h-[22px] w-[22px]" strokeWidth={2} />
                )}
              </Link>

              <button 
                onClick={() => setIsCartDrawerOpen(true)}
                aria-label={`Cart, ${mounted ? cartCount : 0} items`}
                className="flex h-[46px] items-center gap-[10px] rounded-full border border-[#0b0d12]/[0.09] bg-white px-4 text-[#0b0d12] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,13,18,0.06)] focus-visible:outline-2 focus-visible:outline-[#5a5cf6] focus-visible:outline-offset-3"
              >
                <ShoppingBag className="h-[22px] w-[22px]" strokeWidth={2} />
                <span className="hidden sm:block text-[14px] font-[900]">Cart</span>
                <b className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#5a5cf6] text-[12px] font-bold text-white px-1">
                  {mounted ? cartCount : 0}
                </b>
              </button>
            </div>

          </div>
        </div>

        {/* Commerce Bar (Categories & Shortcuts) */}
        <div className="hidden lg:block bg-white border-b border-[#0b0d12]/[0.09]">
          <div className="mx-auto flex min-h-[48px] w-[min(1240px,calc(100%-80px))] items-center gap-[24px] xl:w-[min(1240px,calc(100%-112px))]">
            
            <div className="group relative flex h-full items-center">
              <button className="flex items-center gap-[8px] rounded-[10px] bg-[#0b0d12] px-[12px] py-[9px] text-[12px] font-[900] text-white transition-all hover:bg-[#0b0d12]/90">
                <SlidersHorizontal className="h-[16px] w-[16px]" strokeWidth={2.5} /> Browse categories
              </button>
              
              <div className="absolute left-0 top-full mt-1 w-60 invisible translate-y-2 rounded-[22px] border border-[#0b0d12]/[0.09] bg-white p-3 opacity-0 shadow-[0_22px_60px_rgba(11,13,18,0.10)] transition-all duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="px-3 pb-2 pt-1 text-[11px] font-[800] uppercase tracking-[0.12em] text-[#69707d]">
                  Shop by category
                </div>
                {categories?.map((cat) => (
                  <Link 
                    key={cat.name} 
                    href={`/${shopSlug}/products?category=${encodeURIComponent(cat.name)}`}
                    className="block rounded-[12px] px-3 py-2.5 text-[14px] font-[700] text-[#0b0d12] transition-colors hover:bg-[#eef0f4]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>

      </header>

      {/* Cart Drawer Component */}
      <CartDrawer 
        isOpen={isCartDrawerOpen} 
        onClose={() => setIsCartDrawerOpen(false)} 
        shopSlug={shopSlug} 
      />

      {/* Mobile Navigation Drawer - Extra padding for breathable mobile experience */}
      <aside 
        className={`fixed inset-0 z-[100] transition-opacity duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        aria-hidden={!isMobileMenuOpen}
      >
         <div className="absolute inset-0 bg-[#0b0d12]/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
         
         <div className={`absolute inset-y-0 left-0 flex w-[min(88vw,420px)] flex-col bg-white p-[36px] sm:p-[36px] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-6"}`}>
            
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-[8px] text-[13px] font-[800] uppercase tracking-[0.14em] text-[#69707d]">
                Menu
              </span>
              <button 
                onClick={() => setIsMobileMenuOpen(false)} 
                aria-label="Close menu"
                className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[#0b0d12]/[0.09] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,13,18,0.06)]"
              >
                <X className="h-[24px] w-[24px] text-[#0b0d12]" strokeWidth={2} />
              </button>
            </div>

            <nav className="mt-[32px] grid">
              <Link href={`/${shopSlug}/products`} className="flex items-center justify-between border-b border-[#0b0d12]/[0.09] py-[22px] sm:py-[24px] text-[22px] font-[900] tracking-[-0.03em] text-[#0b0d12]">
                All products <ChevronRight className="h-[20px] w-[20px]" strokeWidth={2.5} />
              </Link>
              
              <div className="border-b border-[#0b0d12]/[0.09] py-[22px] sm:py-[24px]">
                <button 
                  onClick={() => setIsMobileCategoriesOpen(!isMobileCategoriesOpen)}
                  className="flex w-full items-center justify-between text-[13px] font-[800] uppercase tracking-[0.14em] text-[#69707d] transition-opacity hover:opacity-80"
                  aria-expanded={isMobileCategoriesOpen}
                >
                  <span>Categories</span>
                  <ChevronDown 
                    className={`h-[16px] w-[16px] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isMobileCategoriesOpen ? "rotate-180" : ""}`} 
                    strokeWidth={2.5} 
                  />
                </button>
                
                {/* Smooth Dropdown Container */}
                <div 
                  className={`grid transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                    isMobileCategoriesOpen 
                      ? "grid-rows-[1fr] opacity-100 mt-5" 
                      : "grid-rows-[0fr] opacity-0 mt-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-4 pb-2">
                      {categories?.map((cat) => (
                        <Link 
                          key={cat.name} 
                          href={`/${shopSlug}/products?category=${encodeURIComponent(cat.name)}`}
                          onClick={() => setIsMobileMenuOpen(false)} // Link eka click karama drawer eka close wenna
                          className="text-[18px] font-[700] text-[#0b0d12] transition-colors hover:text-[#5a5cf6]"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <Link href={`/${shopSlug}/orders/track`} className="flex items-center justify-between border-b border-[#0b0d12]/[0.09] py-[22px] sm:py-[24px] text-[22px] font-[900] tracking-[-0.03em] text-[#0b0d12]">
                Track Order <ChevronRight className="h-[20px] w-[20px]" strokeWidth={2.5} />
              </Link>
            </nav>

            <div className="mt-auto grid gap-[12px] rounded-[20px] bg-[#eef0f4] p-[24px]">
              <span className="flex items-center gap-[8px] text-[13px] font-[800] uppercase tracking-[0.14em] text-[#69707d]">
                Account
              </span>
              
              {session ? (
                <div className="mt-1 flex items-center justify-between gap-4">
                  <div className="truncate">
                    <strong className="block text-[20px] font-bold leading-none text-[#0b0d12] truncate">
                      {session.name || "Customer"}
                    </strong>
                    <span className="mt-1.5 block text-[13px] font-medium text-[#69707d] truncate">{session.email}</span>
                  </div>
                  <Link 
                    href={`/${shopSlug}/account/orders`} 
                    className="flex shrink-0 h-[46px] items-center justify-center rounded-full bg-[#5a5cf6] px-5 text-[14px] font-[900] text-white shadow-[0_10px_22px_rgba(90,92,246,0.22)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    My Orders
                  </Link>
                </div>
              ) : (
                <div className="mt-1 flex items-center justify-between">
                  <strong className="text-[20px] font-bold text-[#0b0d12]">Guest</strong>
                  <Link 
                    href={`/${shopSlug}/account/orders`} 
                    className="flex h-[44px] items-center justify-center rounded-full border border-[#0b0d12]/[0.14] bg-transparent px-6 text-[14px] font-[800] text-[#0b0d12] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
                  >
                    Sign In
                  </Link>
                </div>
              )}
            </div>
         </div>
      </aside>
    </>
  );
}