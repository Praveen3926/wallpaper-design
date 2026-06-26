import React, { useState } from "react";
import { Wallpaper } from "../types";
import { REVIEWS } from "../data";
import { X, Star, Calculator, ShoppingBag, Heart, Check, HelpCircle, RefreshCw, Layers } from "lucide-react";

interface DetailModalProps {
  wallpaper: Wallpaper;
  onClose: () => void;
  onAddToCart: (wall: Wallpaper, rolls: number, width: number, height: number) => void;
  onAddToWishlist: (wall: Wallpaper) => void;
  isWishlisted: boolean;
}

export default function DetailModal({
  wallpaper,
  onClose,
  onAddToCart,
  onAddToWishlist,
  isWishlisted
}: DetailModalProps) {
  // Calculator values
  const [wallWidth, setWallWidth] = useState<number>(12);
  const [wallHeight, setWallHeight] = useState<number>(10);
  const [safetyWaste, setSafetyWaste] = useState<number>(10); // 10% waste recommended
  const [calculatedRolls, setCalculatedRolls] = useState<number | null>(null);

  // Zoom / View parameters
  const [activeImageTab, setActiveImageTab] = useState<"front" | "room" | "texture">("front");
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });

  const handleCalculate = () => {
    const area = wallWidth * wallHeight;
    const safetyCoeff = 1 + safetyWaste / 100;
    // Standard luxury roll covers ~50 square feet
    const rolls = Math.ceil((area * safetyCoeff) / 50);
    setCalculatedRolls(rolls);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const images = {
    front: wallpaper.image,
    room: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80",
    texture: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80"
  };

  const currentImg = activeImageTab === "front" ? images.front : activeImageTab === "room" ? images.room : images.texture;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative bg-neutral-900 border border-white/15 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl grid md:grid-cols-12 gap-0 text-white">
        
        {/* Absolute Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 border border-white/10 hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Column (5 cols): Dynamic Zoom Gallery */}
        <div className="md:col-span-5 bg-neutral-950 p-6 flex flex-col justify-between border-r border-white/5 h-full min-h-[400px]">
          <div className="space-y-4">
            
            {/* Main Interactive Zoomable Container */}
            <div
              className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 cursor-zoom-in"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
            >
              <img
                src={currentImg}
                alt={wallpaper.name}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-100 ${
                  isZoomed ? "scale-[2.5]" : "scale-100"
                }`}
                style={
                  isZoomed
                    ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                    : undefined
                }
              />
              <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded text-[10px] font-mono tracking-wider text-amber-400 uppercase">
                {isZoomed ? "Refined View (2.5x zoom)" : "Hover Pattern to Zoom"}
              </div>
            </div>

            {/* Gallery Tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveImageTab("front")}
                className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-all ${
                  activeImageTab === "front" ? "bg-amber-400/10 border-amber-400 text-amber-400 font-bold" : "border-white/10 text-neutral-400"
                }`}
              >
                Front View
              </button>
              <button
                onClick={() => setActiveImageTab("room")}
                className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-all ${
                  activeImageTab === "room" ? "bg-amber-400/10 border-amber-400 text-amber-400 font-bold" : "border-white/10 text-neutral-400"
                }`}
              >
                Room Context
              </button>
              <button
                onClick={() => setActiveImageTab("texture")}
                className={`flex-1 py-2 text-xs font-mono rounded-lg border transition-all ${
                  activeImageTab === "texture" ? "bg-amber-400/10 border-amber-400 text-amber-400 font-bold" : "border-white/10 text-neutral-400"
                }`}
              >
                Tactile Zoom
              </button>
            </div>
          </div>

          {/* Luxury features badges */}
          <div className="border-t border-white/5 pt-4 mt-6 grid grid-cols-2 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-neutral-900 border border-white/5 text-[11px] text-neutral-300">
              <span className="font-bold text-white block mb-0.5">Waterproof Grade</span>
              {wallpaper.isWaterproof ? "100% Hydrophobic" : "Dry Installation"}
            </div>
            <div className="p-2.5 rounded-xl bg-neutral-900 border border-white/5 text-[11px] text-neutral-300">
              <span className="font-bold text-white block mb-0.5">Eco Cellulose</span>
              {wallpaper.isEcoFriendly ? "Eco-Friendly Safe" : "Vinyl Standard"}
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Details & Calculations */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-6">
          
          {/* Header Title / Badges */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-amber-400 uppercase tracking-widest">{wallpaper.category}</span>
              <span className="h-1 w-1 bg-neutral-600 rounded-full" />
              <span className="text-xs font-mono text-neutral-400">{wallpaper.brand}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">{wallpaper.name}</h2>
            <p className="text-xs font-mono text-neutral-500">Design ID / Spec Code: {wallpaper.code}</p>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline space-x-3.5 bg-neutral-950 p-4 border border-white/5 rounded-xl">
            {wallpaper.discountPrice ? (
              <>
                <span className="text-2xl font-bold text-amber-400">₹{wallpaper.discountPrice}</span>
                <span className="text-sm text-neutral-500 line-through">₹{wallpaper.pricePerRoll}</span>
                <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded">
                  Save {Math.round((1 - wallpaper.discountPrice / wallpaper.pricePerRoll) * 100)}%
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-amber-400">₹{wallpaper.pricePerRoll}</span>
            )}
            <span className="text-xs text-neutral-400 font-mono">/ Standard Luxury Roll (~50 sq ft)</span>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            {wallpaper.description}
          </p>

          {/* Technical Specifications */}
          <div className="grid grid-cols-2 gap-4 bg-neutral-950 border border-white/5 rounded-xl p-4 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Wallpaper Texture:</span>
              <span className="font-semibold text-white block">{wallpaper.texture}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Core Base Material:</span>
              <span className="font-semibold text-white block">{wallpaper.material}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Tactile Finish Style:</span>
              <span className="font-semibold text-white block">{wallpaper.finish}</span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">Availability Status:</span>
              <span className="font-semibold text-emerald-400 block">{wallpaper.availability}</span>
            </div>
          </div>

          {/* Roll Requirement Calculator */}
          <div className="bg-neutral-950 border border-amber-400/15 rounded-2xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <Calculator className="h-4.5 w-4.5 text-amber-400" />
              <h4 className="text-xs font-bold uppercase tracking-wide">Wallpaper Requirement Estimator</h4>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-neutral-400 uppercase">Width (Ft)</label>
                <input
                  type="number"
                  value={wallWidth}
                  onChange={(e) => setWallWidth(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-neutral-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-neutral-400 uppercase">Height (Ft)</label>
                <input
                  type="number"
                  value={wallHeight}
                  onChange={(e) => setWallHeight(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full bg-neutral-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-neutral-400 uppercase">Waste Allowance</label>
                <select
                  value={safetyWaste}
                  onChange={(e) => setSafetyWaste(parseInt(e.target.value))}
                  className="w-full bg-neutral-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-400"
                >
                  <option value={5}>5% (No cuts)</option>
                  <option value={10}>10% (Normal room)</option>
                  <option value={15}>15% (Corners/Slopes)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleCalculate}
                className="bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-neutral-300 font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Estimate Rolls Needed
              </button>

              {calculatedRolls !== null && (
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 block">Total Est Rolls:</span>
                  <span className="font-bold text-amber-400 text-sm font-mono">{calculatedRolls} rolls</span>
                </div>
              )}
            </div>
          </div>

          {/* Checkout & Wishlist Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/5 pt-6">
            <button
              onClick={() => {
                const rollsToBuy = calculatedRolls || 3; // Default 3 rolls if not calculated
                onAddToCart(wallpaper, rollsToBuy, wallWidth, wallHeight);
                alert(`Added ${rollsToBuy} rolls of "${wallpaper.name}" to cart!`);
                onClose();
              }}
              className="flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-500 hover:to-amber-400 text-neutral-950 font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all duration-300 shadow-lg shadow-amber-400/5"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              <span>Add {calculatedRolls || 3} Rolls to Cart</span>
            </button>

            <button
              onClick={() => onAddToWishlist(wallpaper)}
              className={`flex items-center justify-center space-x-2 py-3.5 rounded-xl border text-xs uppercase tracking-wider transition-all duration-300 ${
                isWishlisted
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-400 font-bold"
                  : "border-white/10 hover:border-white/20 text-neutral-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${isWishlisted ? "fill-rose-400 text-rose-400" : ""}`} />
              <span>{isWishlisted ? "Swatched in Wishlist" : "Pin Design Swatch"}</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
