import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Visualizer from "./components/Visualizer";
import ArchitectPortal from "./components/ArchitectPortal";
import DetailModal from "./components/DetailModal";
import { CartDrawer, WishlistDrawer } from "./components/Drawers";
import { WALLPAPERS, INSPIRATIONS } from "./data";
import { Wallpaper, CartItem, FilterState } from "./types";
import { Compass, Sparkles, Star, Heart, Check, Plus, ShoppingCart, Filter, ArrowRight, Eye, ShieldCheck, Paintbrush, Flame, Mail, Phone, MapPin, Send } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeTab, setActiveTab] = useState<"shop" | "visualizer" | "designer">("shop");
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>(WALLPAPERS);
  
  // Cart & Wishlist States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Wallpaper[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Quick View Modal
  const [selectedWallpaper, setSelectedWallpaper] = useState<Wallpaper | null>(null);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    category: "All",
    room: "All",
    color: "All",
    texture: "All",
    finish: "All",
    isWaterproof: false,
    isEcoFriendly: false,
    priceRange: [100, 300]
  });

  // Before/After interactive slider states
  const [sliderPosition, setSliderPosition] = useState<{ [key: string]: number }>({
    "insp_1": 50,
    "insp_2": 50
  });

  // Handle Before/After slider move
  const handleSliderMove = (id: string, e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const position = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition({
      ...sliderPosition,
      [id]: Math.min(100, Math.max(0, position))
    });
  };

  // Contact Form State
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    projectType: "Residential Penthouse",
    message: ""
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: "", email: "", projectType: "Residential Penthouse", message: "" });
    }, 6000);
  };

  // State setters
  const handleAddWallpaper = (newWall: Wallpaper) => {
    setWallpapers([newWall, ...wallpapers]);
  };

  const handleDeleteWallpaper = (id: string) => {
    setWallpapers(wallpapers.filter(w => w.id !== id));
  };

  const handleAddToCart = (wallpaper: Wallpaper, rolls: number, width: number, height: number) => {
    setCartItems([...cartItems, { wallpaper, rolls, widthFt: width, heightFt: height }]);
  };

  const handleRemoveFromCart = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const handleToggleWishlist = (wallpaper: Wallpaper) => {
    const exists = wishlist.some((w) => w.id === wallpaper.id);
    if (exists) {
      setWishlist(wishlist.filter((w) => w.id !== wallpaper.id));
    } else {
      setWishlist([...wishlist, wallpaper]);
    }
  };

  // Filtering Logic
  const filteredWallpapers = wallpapers.filter((wall) => {
    const matchesSearch = filters.searchQuery === "" || 
      wall.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      wall.description.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      wall.tags.some(t => t.toLowerCase().includes(filters.searchQuery.toLowerCase()));

    const matchesCategory = filters.category === "All" || wall.category === filters.category;
    const matchesRoom = filters.room === "All" || wall.room === filters.room;
    
    const matchesColor = filters.color === "All" || 
      wall.tags.some(t => t.toLowerCase() === filters.color.toLowerCase()) ||
      wall.name.toLowerCase().includes(filters.color.toLowerCase()) ||
      wall.description.toLowerCase().includes(filters.color.toLowerCase());

    const matchesWaterproof = !filters.isWaterproof || wall.isWaterproof;
    const matchesEco = !filters.isEcoFriendly || wall.isEcoFriendly;
    const matchesPrice = wall.pricePerRoll >= filters.priceRange[0] && wall.pricePerRoll <= filters.priceRange[1];

    return matchesSearch && matchesCategory && matchesRoom && matchesColor && matchesWaterproof && matchesEco && matchesPrice;
  });

  const catalogGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab !== "shop" || !catalogGridRef.current) return;

    const ctx = gsap.context(() => {
      const cards = catalogGridRef.current?.querySelectorAll(".catalog-card");
      if (!cards || cards.length === 0) return;

      gsap.killTweensOf(cards);
      gsap.set(cards, { opacity: 0, y: 50, scale: 0.96 });

      gsap.to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.05,
        scrollTrigger: {
          trigger: catalogGridRef.current,
          start: "top 88%",
          toggleActions: "play none none none"
        }
      });
    }, catalogGridRef);

    return () => {
      ctx.revert();
    };
  }, [filteredWallpapers, activeTab]);

  const categories = ["All", "Marble", "Floral", "Wooden", "Abstract", "3D Wallpapers", "Luxury Collection"];
  const rooms = ["All", "Living Room", "Bedroom", "Office", "Hotel", "Restaurant"];

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans antialiased selection:bg-amber-400 selection:text-neutral-950">
      
      {/* Top sticky luxurious header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cartItems.length}
        openCart={() => setIsCartOpen(true)}
        wishlistCount={wishlist.length}
        openWishlist={() => setIsWishlistOpen(true)}
      />

      {/* Main Container depending on Tab state */}
      <main className="relative pb-24">
        {activeTab === "shop" && (
          <div className="space-y-16 animate-fade-in">
            {/* Immersive cinematic Hero with live search trigger */}
            <Hero
              onSearch={(query) => {
                setFilters({ ...filters, searchQuery: query });
                // Scroll to catalog smoothly
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
              onExplore={() => {
                document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
              }}
            />

            {/* Catalog Grid Section */}
            <div id="catalog" className="mx-auto max-w-7xl px-6 space-y-8 scroll-mt-24">
              
              {/* Filter Sidebar + Bento Grid Combo */}
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* Filters Sidebar (3 cols) */}
                <div className="lg:col-span-3 bg-neutral-900 border border-white/5 p-6 rounded-2xl space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center space-x-2">
                      <Filter className="h-4 w-4 text-amber-400" />
                      <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-300">Advanced Filters</h3>
                    </div>
                    <button
                      onClick={() => setFilters({
                        searchQuery: "",
                        category: "All",
                        room: "All",
                        color: "All",
                        texture: "All",
                        finish: "All",
                        isWaterproof: false,
                        isEcoFriendly: false,
                        priceRange: [100, 300]
                      })}
                      className="text-[10px] text-amber-400 hover:underline font-mono"
                    >
                      Clear All
                    </button>
                  </div>

                  {/* Categories Filter */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Artistic Categories</label>
                    <div className="flex flex-wrap gap-1.5">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setFilters({ ...filters, category: cat })}
                          className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                            filters.category === cat
                              ? "bg-amber-400 border-amber-400 text-neutral-950 font-semibold shadow-md shadow-amber-400/5"
                              : "bg-neutral-950 border-white/5 text-neutral-400 hover:text-white hover:border-white/10"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Room context filter */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Target Room Spaces</label>
                    <div className="flex flex-wrap gap-1.5">
                      {rooms.map((rm) => (
                        <button
                          key={rm}
                          onClick={() => setFilters({ ...filters, room: rm })}
                          className={`text-xs px-3 py-1.5 rounded-full transition-all border ${
                            filters.room === rm
                              ? "bg-amber-400 border-amber-400 text-neutral-950 font-semibold"
                              : "bg-neutral-950 border-white/5 text-neutral-400 hover:text-white hover:border-white/10"
                          }`}
                        >
                          {rm}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Vibrant Color Filter */}
                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Vibrant Design Colors</label>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        { name: "All", class: "bg-gradient-to-tr from-rose-400 via-amber-400 to-emerald-400 border-white/20" },
                        { name: "Gold", class: "bg-amber-400 border-amber-500 shadow-amber-400/20" },
                        { name: "Green", class: "bg-emerald-500 border-emerald-600 shadow-emerald-500/20" },
                        { name: "Blue", class: "bg-blue-500 border-blue-600 shadow-blue-500/20" },
                        { name: "Pink", class: "bg-rose-400 border-rose-500 shadow-rose-400/20" },
                        { name: "Dark", class: "bg-neutral-800 border-neutral-700 shadow-neutral-800/20" }
                      ].map((col) => (
                        <button
                          key={col.name}
                          onClick={() => setFilters({ ...filters, color: col.name })}
                          title={`${col.name} Colorway`}
                          className={`group relative h-7 w-7 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${col.class} ${
                            filters.color === col.name
                              ? "scale-125 ring-2 ring-white border-neutral-950"
                              : "hover:scale-110 active:scale-95"
                          }`}
                        >
                          {filters.color === col.name && (
                            <span className="text-[10px] text-neutral-950 font-bold">✓</span>
                          )}
                          <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform duration-200 bg-neutral-950 text-white text-[9px] px-1.5 py-0.5 rounded border border-white/10 font-mono pointer-events-none z-10 whitespace-nowrap">
                            {col.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Price range */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-mono text-neutral-400 uppercase">
                      <span>Roll Price Range</span>
                      <span className="text-amber-400">₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="300"
                      step="10"
                      value={filters.priceRange[1]}
                      onChange={(e) => setFilters({ ...filters, priceRange: [filters.priceRange[0], parseInt(e.target.value)] })}
                      className="w-full accent-amber-400 bg-neutral-950"
                    />
                    <div className="flex justify-between text-[9px] text-neutral-500 font-mono">
                      <span>₹100</span>
                      <span>₹300</span>
                    </div>
                  </div>

                  {/* Specifications Switch toggles */}
                  <div className="space-y-3 pt-3 border-t border-white/5">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Bespoke Specifications</label>
                    
                    <label className="flex items-center justify-between text-xs cursor-pointer group">
                      <span className="text-neutral-300 group-hover:text-white transition-colors">Waterproof Hydrophobic</span>
                      <input
                        type="checkbox"
                        checked={filters.isWaterproof}
                        onChange={(e) => setFilters({ ...filters, isWaterproof: e.target.checked })}
                        className="accent-amber-400 w-4 h-4 rounded border-neutral-800"
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs cursor-pointer group">
                      <span className="text-neutral-300 group-hover:text-white transition-colors">Eco Cellulose Fiber</span>
                      <input
                        type="checkbox"
                        checked={filters.isEcoFriendly}
                        onChange={(e) => setFilters({ ...filters, isEcoFriendly: e.target.checked })}
                        className="accent-amber-400 w-4 h-4 rounded border-neutral-800"
                      />
                    </label>
                  </div>

                  <div className="bg-amber-400/5 border border-amber-400/10 rounded-xl p-4 text-xs text-amber-400 leading-relaxed font-light">
                    💡 <span className="font-semibold">Trade partners:</span> Log in to the Architect Portal to calculate custom dimensions, waste factors, and apply 15% partner rebates.
                  </div>
                </div>

                {/* Main Catalog Grid (9 cols) */}
                <div className="lg:col-span-9 space-y-6">
                  
                  {/* Results summary header */}
                  <div className="flex justify-between items-center bg-neutral-900/40 border border-white/5 rounded-xl px-5 py-3 text-xs">
                    <span className="text-neutral-400">
                      Discovered <span className="text-white font-semibold">{filteredWallpapers.length}</span> bespoke wallcoverings
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500 uppercase">Sort Order: Premium Grade</span>
                  </div>

                  {/* Luxury Bento Grid */}
                  <div ref={catalogGridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredWallpapers.map((wall) => {
                      const isWishlisted = wishlist.some(w => w.id === wall.id);
                      return (
                        <div
                          key={wall.id}
                          className="catalog-card group relative bg-neutral-900 border border-white/5 rounded-2xl overflow-hidden hover:border-amber-400/30 transition-all duration-300 flex flex-col justify-between"
                        >
                          {/* Image Container with Badges */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-800">
                            <img
                              src={wall.image}
                              alt={wall.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-700"
                            />
                            {/* Dark gradient to overlay controls gracefully */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            {/* Floating Top Badges */}
                            <div className="absolute top-3 left-3 flex flex-col gap-1">
                              {wall.isNew && (
                                <span className="bg-amber-400 text-neutral-950 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                  New Design
                                </span>
                              )}
                              {wall.isBestseller && (
                                <span className="bg-purple-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                  Signature
                                </span>
                              )}
                            </div>

                            {/* Wishlist Pin Trigger */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleWishlist(wall);
                              }}
                              className="absolute top-3 right-3 p-2 bg-black/60 border border-white/10 hover:border-amber-400/30 rounded-full transition-all text-neutral-400 hover:text-rose-500 z-30"
                            >
                              <Heart className={`h-4.5 w-4.5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                            </button>

                            {/* Hover Action Drawers */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px] bg-black/30">
                              <button
                                onClick={() => setSelectedWallpaper(wall)}
                                className="flex items-center space-x-1.5 bg-white text-neutral-950 hover:bg-amber-400 hover:text-neutral-950 px-5 py-2.5 rounded-xl text-xs font-bold transition-all transform translate-y-2 group-hover:translate-y-0 shadow-lg"
                              >
                                <Eye className="h-4 w-4" />
                                <span>Quick Spec</span>
                              </button>
                            </div>
                          </div>

                          {/* Detail Info Block */}
                          <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                            <div className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">{wall.category}</span>
                                <span className={`text-[9px] font-mono uppercase ${wall.availability === "In Stock" ? "text-emerald-400" : "text-rose-400"}`}>
                                  {wall.availability}
                                </span>
                              </div>
                              <h4 className="text-sm font-semibold tracking-tight text-white group-hover:text-amber-400 transition-colors">
                                {wall.name}
                              </h4>
                              <p className="text-xs text-neutral-400 font-light line-clamp-2 leading-relaxed">
                                {wall.description}
                              </p>
                            </div>

                            {/* Pricing & Quick Add Section */}
                            <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="text-[9px] font-mono text-neutral-500 uppercase">Roll Price</span>
                                <span className="text-sm font-bold text-amber-400 font-mono">
                                  ₹{wall.discountPrice || wall.pricePerRoll}
                                </span>
                              </div>

                              <button
                                onClick={() => {
                                  handleAddToCart(wall, 5, 12, 10);
                                  alert(`Added 5 rolls of "${wall.name}" to cart!`);
                                }}
                                className="flex items-center space-x-1.5 bg-neutral-950/80 hover:bg-amber-400 hover:text-neutral-950 text-neutral-300 border border-white/10 hover:border-amber-400/40 text-[10px] font-mono uppercase font-bold tracking-wider px-3 py-2 rounded-lg transition-all duration-300"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                <span>Quick Add</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>

              </div>
            </div>

            {/* Before / After Interactive Slider Workspace */}
            <div className="bg-neutral-900 border-t border-b border-white/5 py-16">
              <div className="mx-auto max-w-7xl px-6 space-y-10">
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <span className="text-xs font-mono text-amber-400 uppercase tracking-widest block">Client Transformations</span>
                  <h2 className="text-2xl sm:text-3xl font-light tracking-tight">Interactive <span className="font-semibold">Before & After Slider</span></h2>
                  <p className="text-neutral-400 text-xs">
                    Hover and slide your cursor left and right across these spaces to witness raw bare cement and drywall transform into bespoke luxury wallcovers.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {INSPIRATIONS.map((insp) => {
                    const pos = sliderPosition[insp.id] || 50;
                    return (
                      <div key={insp.id} className="space-y-3">
                        <div
                          className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl cursor-ew-resize select-none"
                          onMouseMove={(e) => handleSliderMove(insp.id, e)}
                          onTouchMove={(e) => handleSliderMove(insp.id, e)}
                        >
                          {/* After (Full wallpaper) Background */}
                          <img
                            src={insp.after}
                            alt="Wallpaper transform after state"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                          />

                          {/* Before (Blank dry wall) Foreground Clip Layer */}
                          <div
                            className="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
                            style={{ width: `${pos}%` }}
                          >
                            <img
                              src={insp.before}
                              alt="Bare space before state"
                              referrerPolicy="no-referrer"
                              className="absolute inset-0 w-full h-full object-cover max-w-none"
                              style={{ width: "100%", height: "100%" }}
                            />
                          </div>

                          {/* Slider Separation Indicator Bar */}
                          <div
                            className="absolute inset-y-0 w-1 bg-amber-400 pointer-events-none flex items-center justify-center"
                            style={{ left: `${pos}%` }}
                          >
                            <div className="h-8 w-8 rounded-full bg-amber-400 border-2 border-neutral-950 flex items-center justify-center shadow-lg -ml-3.5">
                              <span className="text-[10px] text-neutral-950 font-bold">⇄</span>
                            </div>
                          </div>

                          {/* Tags */}
                          <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded text-[10px] text-white">
                            Before (Bare Room)
                          </div>
                          <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded text-[10px] text-amber-400">
                            After ({insp.wallpaper})
                          </div>
                        </div>

                        <div className="flex justify-between text-xs px-1 text-neutral-400">
                          <span className="font-semibold text-white">{insp.title}</span>
                          <span>Bespoke Concept: {insp.designer}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Cinematic Testimonial Carousel */}
            <div className="mx-auto max-w-7xl px-6">
              <div className="bg-gradient-to-b from-neutral-900 to-neutral-950 border border-white/5 rounded-3xl p-8 sm:p-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-tr from-amber-400/5 to-transparent rounded-full blur-xl pointer-events-none" />
                
                <div className="max-w-2xl mx-auto text-center space-y-6">
                  <div className="flex justify-center text-amber-400 space-x-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-base sm:text-lg text-neutral-300 font-light italic leading-relaxed">
                    "The Bianco Oro Carrara completely transformed our penthouse living room. The gold veins catch the dusk lighting beautifully. Highly recommend booking their elite installation crew! Excellent B2B support and quick order estimation sheets."
                  </p>

                  <div className="flex items-center justify-center space-x-3.5">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80"
                      alt="Verified reviewer avatar"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-amber-400/40"
                    />
                    <div className="text-left">
                      <span className="text-sm font-semibold block text-white">Elena Rostova</span>
                      <span className="text-[10px] text-amber-400 font-mono uppercase tracking-wider">Penthouse Suite Architect</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Luxurious Contact & Bespoke Consultations Section */}
            <div className="mx-auto max-w-7xl px-6 py-12">
              <div className="bg-neutral-900/60 border border-white/5 rounded-3xl p-8 sm:p-12 relative overflow-hidden backdrop-blur-xl">
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-400/5 to-transparent rounded-full blur-3xl pointer-events-none" />
                
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  
                  {/* Left Info Column */}
                  <div className="space-y-6 text-left">
                    <div className="inline-flex items-center space-x-2 bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-widest">
                      <Sparkles className="h-3 w-3" />
                      <span>Atelier Consultations</span>
                    </div>
                    
                    <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-white leading-tight">
                      Discuss Your Space with <br />
                      <span className="font-semibold text-amber-400">Our Wall Designers</span>
                    </h2>
                    
                    <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
                      Whether planning a five-star hotel suite or a private residential penthouse, our design consultants deliver tailor-made material guidance, wholesale trade accounts, and custom roll scaling.
                    </p>
                    
                    {/* Atelier showrooms list */}
                    <div className="space-y-4 pt-4 border-t border-white/5 font-mono text-xs">
                      <div className="flex items-start space-x-3.5 text-neutral-300">
                        <MapPin className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-white font-semibold block mb-0.5">Flagship Atelier – New Delhi</span>
                          <span className="text-neutral-400">DLF Emporio Mall, Vasant Kunj, New Delhi, India</span>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3.5 text-neutral-300">
                        <Phone className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-white font-semibold block mb-0.5">Direct Trade Line</span>
                          <span className="text-neutral-400">+91 11 4088 2390 • Mon - Sat (10 AM - 7 PM)</span>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-3.5 text-neutral-300">
                        <Mail className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-white font-semibold block mb-0.5">Elite Support Email</span>
                          <span className="text-neutral-400">bespoke@wallcoverings.com</span>
                        </div>
                      </div>
                    </div>

                    {/* Active trade availability indicator */}
                    <div className="bg-neutral-950/50 border border-white/5 rounded-xl p-3 flex items-center space-x-3 max-w-xs">
                      <div className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </div>
                      <span className="text-[10px] text-neutral-300 font-mono">3 Consultants available online now</span>
                    </div>
                  </div>

                  {/* Right Form Column */}
                  <div className="bg-neutral-950/70 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
                    <h3 className="text-base font-semibold tracking-wide text-white uppercase font-mono text-center pb-2 border-b border-white/5">
                      Request Luxury Callback
                    </h3>
                    
                    {contactSubmitted ? (
                      <div className="text-center py-10 space-y-4 animate-fade-in">
                        <div className="w-12 h-12 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-400 flex items-center justify-center mx-auto">
                          <Check className="h-6 w-6 stroke-[2.5]" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-sm font-bold text-white block">Consultation Registered!</span>
                          <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                            Our premier wall design consultant has received your request and will call you back within 2 business hours.
                          </p>
                        </div>
                        <span className="text-[9px] text-amber-400/60 font-mono block">Design Ref: AUTH-{Math.floor(Math.random() * 9000 + 1000)}</span>
                      </div>
                    ) : (
                      <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Your Name</label>
                          <input
                            type="text"
                            required
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            placeholder="e.g. Praveen Kumar"
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:border-amber-400 outline-none transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Email Address</label>
                          <input
                            type="email"
                            required
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            placeholder="e.g. praveen@example.com"
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:border-amber-400 outline-none transition-all"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Project Scope</label>
                          <select
                            value={contactForm.projectType}
                            onChange={(e) => setContactForm({ ...contactForm, projectType: e.target.value })}
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-400 outline-none transition-all"
                          >
                            <option value="Residential Penthouse">Residential Penthouse</option>
                            <option value="Luxury Hospitality Resort">Luxury Hospitality Resort</option>
                            <option value="Corporate Executive Office">Corporate Executive Office</option>
                            <option value="Boutique Restaurant & Club">Boutique Restaurant & Club</option>
                            <option value="Custom Bespoke Request">Custom Wallpaper Design</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">Project Details & Space Volume</label>
                          <textarea
                            required
                            rows={3}
                            value={contactForm.message}
                            onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                            placeholder="Tell us about your wall dimensions and aesthetic themes..."
                            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:border-amber-400 outline-none transition-all resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-lg shadow-amber-400/10"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Request Bespoke Consultation</span>
                        </button>
                      </form>
                    )}
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}

        {/* 2. AI Room 3D Simulator tab */}
        {activeTab === "visualizer" && (
          <Visualizer
            wallpapers={wallpapers}
            selectedWallpaper={selectedWallpaper}
            onSelectWallpaper={(wall) => setSelectedWallpaper(wall)}
          />
        )}

        {/* 3. Architect Portal Tab */}
        {activeTab === "designer" && (
          <ArchitectPortal
            wallpapers={wallpapers}
            onAddToCart={handleAddToCart}
            onNavigateToVisualizer={(wall) => {
              setSelectedWallpaper(wall);
              setActiveTab("visualizer");
            }}
          />
        )}
      </main>

      {/* Cart & Wishlist Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={() => setCartItems([])}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        onRemoveFromWishlist={(id) => setWishlist(wishlist.filter(w => w.id !== id))}
        onAddToCart={handleAddToCart}
      />

      {/* Detail Modal */}
      {selectedWallpaper && (
        <DetailModal
          wallpaper={selectedWallpaper}
          onClose={() => setSelectedWallpaper(null)}
          onAddToCart={handleAddToCart}
          onAddToWishlist={handleToggleWishlist}
          isWishlisted={wishlist.some(w => w.id === selectedWallpaper.id)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 py-10 text-center text-xs text-neutral-500 font-mono">
        <p>© 2026 Wallpaper Inc. All rights reserved. Made under luxury interior standards.</p>
        <p className="mt-1 text-[10px] text-neutral-600">Enterprise Grade • Awwwards-winning layout</p>
      </footer>

    </div>
  );
}
