import React from "react";
import { Sparkles, ShoppingBag, Briefcase, Compass, Search, Heart, ShieldCheck } from "lucide-react";

interface HeaderProps {
  activeTab: "shop" | "visualizer" | "designer";
  setActiveTab: (tab: "shop" | "visualizer" | "designer") => void;
  cartCount: number;
  openCart: () => void;
  wishlistCount: number;
  openWishlist: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  cartCount,
  openCart,
  wishlistCount,
  openWishlist
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl h-20 items-center justify-between px-6">
        {/* Brand Logo - Apple x Luxury Style */}
        <div 
          className="flex cursor-pointer items-center space-x-3 group"
          onClick={() => setActiveTab("shop")}
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 to-amber-200 shadow-lg shadow-amber-500/20 transition-transform duration-500 group-hover:rotate-12">
            <Sparkles className="h-5 w-5 text-neutral-900" />
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
            </span>
          </div>
          <div>
            <span className="text-xl font-bold tracking-widest text-white uppercase font-sans">
              Wall<span className="text-amber-400">paper</span>
            </span>
            <p className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">
              Bespoke Wallcoverings
            </p>
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => setActiveTab("shop")}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all duration-300 ${
              activeTab === "shop"
                ? "bg-amber-400 text-neutral-950 font-semibold shadow-md shadow-amber-400/10"
                : "text-neutral-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>Exquisite Collections</span>
          </button>

          <button
            onClick={() => setActiveTab("visualizer")}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all duration-300 ${
              activeTab === "visualizer"
                ? "bg-amber-400 text-neutral-950 font-semibold shadow-md shadow-amber-400/10"
                : "text-neutral-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Room 3D Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab("designer")}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all duration-300 ${
              activeTab === "designer"
                ? "bg-amber-400 text-neutral-950 font-semibold shadow-md shadow-amber-400/10"
                : "text-neutral-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <Briefcase className="h-4 w-4" />
            <span>Architect Portal</span>
          </button>
        </nav>

        {/* Header Action Items */}
        <div className="flex items-center space-x-4">
          {/* Guarantee Tag */}
          <div className="hidden lg:flex items-center space-x-2 bg-neutral-900 border border-amber-400/20 rounded-full px-3 py-1 text-xs text-amber-400">
            <ShieldCheck className="h-3 w-3" />
            <span className="font-mono uppercase tracking-wider text-[10px]">100% Genuine Certified</span>
          </div>

          {/* Wishlist Button */}
          <button 
            onClick={openWishlist}
            className="relative p-2.5 text-neutral-400 hover:text-rose-400 transition-colors duration-300 rounded-full hover:bg-white/5"
          >
            <Heart className="h-5.5 w-5.5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-lg animate-pulse">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Cart Trigger */}
          <button 
            onClick={openCart}
            className="relative flex items-center space-x-1.5 p-2.5 text-neutral-400 hover:text-amber-400 transition-colors duration-300 rounded-full hover:bg-white/5"
          >
            <ShoppingBag className="h-5.5 w-5.5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-neutral-950 shadow-md">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
