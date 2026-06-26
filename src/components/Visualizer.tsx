import React, { useState } from "react";
import { Wallpaper } from "../types";
import { PRESET_ROOMS } from "../data";
import { Sparkles, Image, ShieldAlert, Sliders, ChevronRight, Check, Hammer, Palette, ArrowRight } from "lucide-react";

interface VisualizerProps {
  wallpapers: Wallpaper[];
  selectedWallpaper: Wallpaper | null;
  onSelectWallpaper: (wall: Wallpaper) => void;
}

export default function Visualizer({ wallpapers, selectedWallpaper, onSelectWallpaper }: VisualizerProps) {
  const [activeRoom, setActiveRoom] = useState(PRESET_ROOMS[0]);
  const [uploadedRoomImage, setUploadedRoomImage] = useState<string | null>(null);
  const [blendMode, setBlendMode] = useState<"multiply" | "overlay" | "color-burn" | "normal">("multiply");
  const [opacity, setOpacity] = useState<number>(0.92);
  const [brightness, setBrightness] = useState<number>(100);
  const [patternScale, setPatternScale] = useState<number>(100);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<any | null>(null);
  const [styleObjective, setStyleObjective] = useState("Minimalist Contemporary");

  // Handle mock photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedRoomImage(reader.result as string);
        setActiveRoom({
          id: "custom",
          name: "Uploaded Room Space",
          image: reader.result as string,
          wallOverlayStyle: {
            left: "0%",
            top: "0%",
            width: "100%",
            height: "100%",
            opacity: 0.85,
            mixBlendMode: "overlay" as const
          }
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const currentWall = selectedWallpaper || wallpapers[0];

  const getAiAdvice = async () => {
    if (!currentWall) return;
    setAiLoading(true);
    setAiAdvice(null);
    try {
      const response = await fetch("/api/ai/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallpaperName: currentWall.name,
          wallpaperCategory: currentWall.category,
          roomType: activeRoom.name,
          styleObjective: styleObjective
        })
      });
      const data = await response.json();
      setAiAdvice(data);
    } catch (err) {
      console.error("Failed to get AI Room styling advisor report", err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="bg-neutral-950 min-h-screen text-white py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-8 gap-4">
          <div>
            <div className="inline-flex items-center space-x-1 bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-xs font-mono mb-3 uppercase tracking-wider">
              <Sparkles className="h-3 w-3 animate-pulse" />
              <span>AR Interior Simulation Engine</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-light tracking-tight">
              AI Room <span className="font-semibold text-amber-400">3D Visualizer</span>
            </h1>
            <p className="text-neutral-400 text-sm mt-2 max-w-xl">
              Preview high-resolution luxury wallpapers onto real room architectural envelopes. Match colors, simulate lighting gradients, and fetch interior design styling tips.
            </p>
          </div>

          {/* Quick Upload custom photo */}
          <div className="relative group">
            <label className="flex items-center space-x-2 bg-neutral-900 hover:bg-neutral-800 border border-white/10 hover:border-amber-400/40 px-5 py-3 rounded-xl cursor-pointer transition-all duration-300">
              <Image className="h-4.5 w-4.5 text-amber-400" />
              <span className="text-sm font-medium tracking-wide">Upload Custom Room Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Large Interactive Canvas Preview */}
          <div className="lg:col-span-8 space-y-6">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 shadow-2xl flex items-center justify-center">
              
              {/* Main Room Base Image */}
              <img
                src={activeRoom.image}
                alt={activeRoom.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-all duration-500"
                style={{ filter: `brightness(${brightness}%)` }}
              />

              {/* Seamless Wallpaper Smart Overlay Layer */}
              {currentWall && (
                <div
                  className="absolute pointer-events-none transition-all duration-300"
                  style={{
                    ...activeRoom.wallOverlayStyle,
                    backgroundImage: `url(${currentWall.image})`,
                    backgroundSize: `${patternScale * 4}px ${patternScale * 4}px`,
                    backgroundRepeat: "repeat",
                    opacity: opacity,
                    mixBlendMode: blendMode,
                    filter: `brightness(${brightness}%) contrast(105%)`
                  }}
                />
              )}

              {/* Floating Live Spec Tag */}
              <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md border border-white/10 rounded-xl p-3 flex items-center space-x-3 shadow-xl">
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/20">
                  <img src={currentWall.image} alt={currentWall.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white leading-tight">{currentWall.name}</h4>
                  <p className="text-[10px] font-mono text-amber-400 mt-0.5">{currentWall.code}</p>
                </div>
              </div>

              {/* Predefined rooms switcher floating tabs */}
              <div className="absolute bottom-4 left-4 right-4 flex justify-center gap-2">
                {PRESET_ROOMS.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => {
                      setActiveRoom(room);
                      if (room.id !== "custom") setUploadedRoomImage(null);
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all duration-300 border backdrop-blur-md ${
                      activeRoom.id === room.id
                        ? "bg-amber-400 border-amber-400 text-neutral-950 font-semibold"
                        : "bg-black/60 border-white/10 text-neutral-300 hover:text-white hover:bg-black/80"
                    }`}
                  >
                    {room.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas Fine-tuning controls panel */}
            <div className="bg-neutral-900 border border-white/5 rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center space-x-2">
                  <Sliders className="h-4.5 w-4.5 text-amber-400" />
                  <h3 className="text-sm font-semibold tracking-wide uppercase">Simulation Calibrations</h3>
                </div>
                <span className="text-[10px] text-neutral-400 font-mono">Dynamic Rendering v2.1</span>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. Blend Modes */}
                <div className="space-y-2">
                  <label className="text-xs text-neutral-400 font-medium">Wall Blend Mode</label>
                  <select
                    value={blendMode}
                    onChange={(e) => setBlendMode(e.target.value as any)}
                    className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  >
                    <option value="multiply">Multiply (Shadow Preservation)</option>
                    <option value="overlay">Overlay (High Contrast Glow)</option>
                    <option value="color-burn">Color Burn (Deep Shadows)</option>
                    <option value="normal">Normal (Solid Color Overlay)</option>
                  </select>
                </div>

                {/* 2. Opacity */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-400 font-medium">Wallpaper Opacity</span>
                    <span className="font-mono text-amber-400">{Math.round(opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1.0"
                    step="0.01"
                    value={opacity}
                    onChange={(e) => setOpacity(parseFloat(e.target.value))}
                    className="w-full accent-amber-400 bg-neutral-950"
                  />
                </div>

                {/* 3. Brightness */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-400 font-medium">Ambient Light</span>
                    <span className="font-mono text-amber-400">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="60"
                    max="140"
                    step="1"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value))}
                    className="w-full accent-amber-400 bg-neutral-950"
                  />
                </div>

                {/* 4. Pattern Scale */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-neutral-400 font-medium">Pattern Repeat Scale</span>
                    <span className="font-mono text-amber-400">{patternScale}%</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="200"
                    step="5"
                    value={patternScale}
                    onChange={(e) => setPatternScale(parseInt(e.target.value))}
                    className="w-full accent-amber-400 bg-neutral-950"
                  />
                </div>

              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Wallpaper selector & AI Interior Advisor */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Catalog Swapper */}
            <div className="bg-neutral-900 border border-white/5 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-semibold tracking-wide uppercase flex items-center space-x-2">
                <Palette className="h-4.5 w-4.5 text-amber-400" />
                <span>Interchange wallpaper</span>
              </h3>
              
              <div className="grid grid-cols-4 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {wallpapers.map((wall) => {
                  const isSelected = currentWall.id === wall.id;
                  return (
                    <button
                      key={wall.id}
                      onClick={() => onSelectWallpaper(wall)}
                      className={`relative aspect-square rounded-lg overflow-hidden border transition-all duration-300 ${
                        isSelected ? "border-amber-400 scale-95 ring-2 ring-amber-400/20" : "border-white/10 opacity-70 hover:opacity-100"
                      }`}
                      title={`${wall.name} (${wall.category})`}
                    >
                      <img src={wall.image} alt={wall.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Check className="h-4 w-4 text-amber-400 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="bg-neutral-950 rounded-xl p-3 border border-white/5 text-xs text-neutral-400">
                <span className="font-bold text-white block mb-0.5">{currentWall.name}</span>
                {currentWall.description}
                <div className="mt-2.5 flex flex-wrap gap-1">
                  <span className="bg-white/5 border border-white/5 text-[10px] text-neutral-300 px-2 py-0.5 rounded-full">{currentWall.finish}</span>
                  <span className="bg-white/5 border border-white/5 text-[10px] text-neutral-300 px-2 py-0.5 rounded-full">{currentWall.material}</span>
                </div>
              </div>
            </div>

            {/* AI Interior Advisory Panel */}
            <div className="bg-neutral-900 border border-amber-400/10 rounded-2xl p-6 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-400/5 to-transparent rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold tracking-wide uppercase flex items-center space-x-2">
                  <Sparkles className="h-4.5 w-4.5 text-amber-400" />
                  <span>AI Styling Advisor</span>
                </h3>
                <span className="text-[9px] bg-amber-400/10 text-amber-400 border border-amber-400/30 font-mono px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Real-time advice
                </span>
              </div>

              <p className="text-xs text-neutral-400 font-light leading-relaxed">
                Analyze active wall textures and draft coordinates for complementary furnishings, curtains, hardware metals, and professional lighting levels.
              </p>

              <div className="space-y-3">
                <label className="text-[11px] font-mono text-neutral-400 uppercase tracking-widest block">Design Style Focus</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={styleObjective}
                    onChange={(e) => setStyleObjective(e.target.value)}
                    placeholder="e.g. Ultra Luxury Hospitality"
                    className="flex-1 bg-neutral-950 border border-white/10 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  />
                  <button
                    onClick={getAiAdvice}
                    disabled={aiLoading}
                    className="bg-amber-400 text-neutral-950 hover:bg-amber-500 font-bold px-4 py-2 rounded-lg text-xs transition-colors"
                  >
                    {aiLoading ? "Drafting..." : "Analyze"}
                  </button>
                </div>
              </div>

              {aiAdvice ? (
                <div className="space-y-4 pt-3 border-t border-white/5 animate-fade-in">
                  
                  {/* Lighting Tips */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">1. Recommended Lighting Levels</span>
                    <p className="text-xs text-neutral-300 leading-relaxed font-light">{aiAdvice.lightingTips}</p>
                  </div>

                  {/* Drapery Pairing */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">2. Curtain & Textile Pairings</span>
                    <p className="text-xs text-neutral-300 leading-relaxed font-light">{aiAdvice.curtainPairing}</p>
                  </div>

                  {/* Metal Accent */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">3. Metal Hardware Accent Finish</span>
                    <p className="text-xs text-neutral-300 leading-relaxed font-light">{aiAdvice.metalAccent}</p>
                  </div>

                  {/* Furniture Textures */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">4. Complementary Furniture Elements</span>
                    <p className="text-xs text-neutral-300 leading-relaxed font-light">{aiAdvice.furnitureTextures}</p>
                  </div>

                </div>
              ) : (
                <div className="pt-3 border-t border-white/5 text-center py-6 text-neutral-500 text-xs">
                  Click 'Analyze' to prompt the Gemini design model for spatial customization rules.
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
