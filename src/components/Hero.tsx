import React, { useState, useEffect, useRef } from "react";
import { Search, Sparkles, HelpCircle, Flame, Star, Compass, ArrowRight, Film, Image as ImageIcon, Play, Pause, RefreshCw } from "lucide-react";

interface HeroProps {
  onSearch: (query: string) => void;
  onExplore: () => void;
}

const HERO_WALLPAPERS = [
  {
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
    name: "Bianco Oro Carrara",
    category: "Polished Italian Marble",
    tagline: "Unveiling classical Calacatta gold veins"
  },
  {
    image: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1600&q=80",
    name: "Verde Jade Imperiale",
    category: "Organic Quartzite Matrix",
    tagline: "Dramatic emerald seams on concrete wash"
  },
  {
    image: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1600&q=80",
    name: "Botanical Nocturne",
    category: "Vintage Indigo Mural",
    tagline: "Whispering romantic midnight floral bloom"
  }
];

const CINEMATIC_VIDEOS = [
  {
    id: "vid_1",
    title: "Contemporary Lounge",
    url: "https://assets.mixkit.co/videos/preview/mixkit-interior-design-of-a-luxury-living-room-with-fireplace-41584-large.mp4",
    poster: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80",
    mood: "Sophisticated warmth with glowing fireplace"
  },
  {
    id: "vid_2",
    title: "Minimalist Loft",
    url: "https://assets.mixkit.co/videos/preview/mixkit-modern-living-room-with-cozy-interiors-45300-large.mp4",
    poster: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80",
    mood: "Airy Nordic double-height concrete & timber"
  },
  {
    id: "vid_3",
    title: "Classic Opulence",
    url: "https://assets.mixkit.co/videos/preview/mixkit-elegant-living-room-with-luxurious-furniture-41614-large.mp4",
    poster: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80",
    mood: "Refined architectural gold-accent furniture"
  }
];

export default function Hero({ onSearch, onExplore }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState<any | null>(null);

  // Cinematic video states
  const [isCinematic, setIsCinematic] = useState(true);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto slideshow for static background / preview card
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_WALLPAPERS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Sync play/pause of HTML Video element
  useEffect(() => {
    if (videoRef.current) {
      if (isVideoPlaying && isCinematic) {
        videoRef.current.play().catch(() => {
          // Auto-play was prevented
          setIsVideoPlaying(false);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVideoPlaying, isCinematic, activeVideoIdx]);

  const handleSuggestionClick = (text: string) => {
    setSearchQuery(text);
    executeSearch(text);
  };

  const executeSearch = async (queryToSearch: string) => {
    if (!queryToSearch.trim()) return;
    setIsAiLoading(true);
    setAiReport(null);

    try {
      const response = await fetch("/api/ai/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryToSearch }),
      });
      const data = await response.json();
      setAiReport(data);
      
      // Let the main page handle the category/room filtering based on AI response
      onSearch(queryToSearch);
    } catch (err) {
      console.error("AI Search failed:", err);
      onSearch(queryToSearch);
    } finally {
      setIsAiLoading(false);
    }
  };

  const currentWallpaper = HERO_WALLPAPERS[currentIndex];

  return (
    <section className="relative h-[85vh] min-h-[600px] w-full overflow-hidden bg-neutral-950">
      {/* Cinematic Background (Video / Slideshow Toggle) */}
      <div className="absolute inset-0 z-0">
        {isCinematic ? (
          <div className="absolute inset-0 bg-neutral-950 transition-opacity duration-1000">
            <video
              ref={videoRef}
              src={CINEMATIC_VIDEOS[activeVideoIdx].url}
              poster={CINEMATIC_VIDEOS[activeVideoIdx].poster}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-40 transition-opacity duration-1000"
            />
          </div>
        ) : (
          <div className="absolute inset-0 transition-opacity duration-1000 bg-neutral-950">
            {HERO_WALLPAPERS.map((wall, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  idx === currentIndex ? "opacity-35 scale-100" : "opacity-0 scale-105"
                }`}
                style={{
                  backgroundImage: `url(${wall.image})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  transform: idx === currentIndex ? "scale(1)" : "scale(1.05)",
                  transition: "transform 6000ms ease-out, opacity 1000ms ease-in-out"
                }}
              />
            ))}
          </div>
        )}
        {/* Dynamic Dark Gradients to Blend Perfectly with the Canvas */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent z-0 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/80 via-transparent to-neutral-950/20 z-0 pointer-events-none" />
      </div>

      {/* Hero Content Grid */}
      <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 grid md:grid-cols-12 gap-8 z-10">
        
        {/* Left Side: Luxury Title & AI Search */}
        <div className="md:col-span-7 flex flex-col justify-center space-y-6">
          <div className="inline-flex items-center space-x-2 rounded-full border border-amber-400/30 bg-amber-400/5 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            <span className="font-mono text-xs font-medium tracking-widest text-amber-400 uppercase">
              Curating True Haute Couture For Walls
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-light tracking-tight text-white leading-[1.1]">
            Where Walls Become <br />
            <span className="font-semibold text-gradient bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 bg-clip-text text-transparent">
              Immersive Artistry
            </span>
          </h1>

          <p className="max-w-lg text-sm sm:text-base text-neutral-300 font-light leading-relaxed">
            Wallpaper transcends traditional design. Explore custom Calacatta marble veins, vertical acoustic forest slats, and moody royal floral brocades tailored by artificial intelligence.
          </p>

          {/* AI Search Console */}
          <div className="relative max-w-xl">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 items-stretch bg-neutral-900/80 border border-white/10 rounded-xl p-2 shadow-2xl backdrop-blur-lg focus-within:border-amber-400/40 transition-colors duration-300">
              <div className="flex flex-1 items-center px-3 space-x-2">
                <Search className="h-5 w-5 text-amber-400" />
                <input
                  type="text"
                  placeholder="Ask AI: 'Luxury green marble for hotel lobby'..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && executeSearch(searchQuery)}
                  className="w-full bg-transparent py-2.5 text-sm text-white placeholder-neutral-500 outline-none"
                />
              </div>
              <button
                onClick={() => executeSearch(searchQuery)}
                disabled={isAiLoading}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-500 hover:to-amber-400 text-neutral-950 font-medium text-xs uppercase tracking-wider px-5 py-3 rounded-lg transition-all duration-300"
              >
                {isAiLoading ? (
                  <span className="flex h-4 w-4 animate-spin rounded-full border-2 border-neutral-950 border-t-transparent" />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Query AI</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="mt-3 flex flex-wrap gap-2 items-center">
              <span className="text-[11px] font-mono text-neutral-500 uppercase tracking-widest">Inspirations:</span>
              <button
                onClick={() => handleSuggestionClick("Italian Calacatta marble")}
                className="text-xs bg-white/5 border border-white/5 text-neutral-400 hover:text-white hover:border-amber-400/30 px-3 py-1 rounded-full transition-colors"
              >
                #CalacattaMarble
              </button>
              <button
                onClick={() => handleSuggestionClick("Moody dark indigo floral")}
                className="text-xs bg-white/5 border border-white/5 text-neutral-400 hover:text-white hover:border-amber-400/30 px-3 py-1 rounded-full transition-colors"
              >
                #MoodyFlorals
              </button>
              <button
                onClick={() => handleSuggestionClick("Scandinavian wood paneling")}
                className="text-xs bg-white/5 border border-white/5 text-neutral-400 hover:text-white hover:border-amber-400/30 px-3 py-1 rounded-full transition-colors"
              >
                #AcousticOak
              </button>
            </div>
          </div>

          {/* AI Search Match Output (If Searched) */}
          {aiReport && (
            <div className="p-4 rounded-xl border border-amber-400/20 bg-amber-400/5 backdrop-blur-md max-w-xl animate-fade-in-up">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-amber-400 font-semibold uppercase tracking-wider flex items-center space-x-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Matching Analysis</span>
                </span>
                <span className="text-[10px] bg-amber-400 text-neutral-950 font-bold px-2 py-0.5 rounded-full font-mono">
                  {Math.round(aiReport.confidenceScore * 100)}% Match
                </span>
              </div>
              <p className="text-xs text-white/90 leading-relaxed font-light mb-2">
                {aiReport.explanation}
              </p>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-neutral-400 font-mono">Design Theme Palette:</span>
                <div className="flex space-x-1">
                  {aiReport.matchedPalette?.map((color: string, i: number) => (
                    <div
                      key={i}
                      className="w-4 h-4 rounded-full border border-white/10"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-amber-300/90 mt-2 italic font-mono">
                💡 {aiReport.suggestedDecor}
              </p>
            </div>
          )}
        </div>

        {/* Right Side: Showcase Active Live Backdrop Detail Card */}
        <div className="md:col-span-5 flex flex-col justify-center items-end relative">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-neutral-900/60 p-6 backdrop-blur-xl shadow-2xl space-y-4 hover:-translate-y-1 transition-transform duration-500">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-neutral-800 relative">
              <img
                src={currentWallpaper.image}
                alt={currentWallpaper.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transform scale-100 hover:scale-110 transition-transform duration-700"
              />
              <span className="absolute top-3 left-3 bg-neutral-950/80 border border-white/10 px-2.5 py-1 text-[10px] text-amber-400 rounded-full font-mono uppercase tracking-wider">
                Exhibition {currentIndex + 1}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-mono text-amber-400 uppercase tracking-widest">
                {currentWallpaper.category}
              </p>
              <h3 className="text-lg font-semibold text-white tracking-tight">
                {currentWallpaper.name}
              </h3>
              <p className="text-xs text-neutral-400 italic">
                "{currentWallpaper.tagline}"
              </p>
            </div>

            <div className="pt-2 border-t border-white/5 flex justify-between items-center text-xs text-neutral-400">
              <span className="flex items-center space-x-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-white font-medium">4.9</span>
                <span>(Bespoke Grade)</span>
              </span>
              <button
                onClick={onExplore}
                className="flex items-center space-x-1 text-amber-400 hover:text-white transition-colors uppercase font-mono tracking-wider text-[10px]"
              >
                <span>Examine Spec</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Cinematic Tour Mood Switcher */}
          {isCinematic && (
            <div className="w-full max-w-sm mt-4 bg-neutral-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl space-y-3 animate-fade-in text-left">
              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                <span className="flex items-center space-x-1.5 text-amber-400">
                  <Film className="h-3.5 w-3.5 animate-pulse" />
                  <span className="font-semibold">Cinematic Mood Tour</span>
                </span>
                <span className="bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded text-[8px] font-bold tracking-normal animate-pulse flex items-center space-x-1">
                  <span className="w-1 h-1 rounded-full bg-red-500"></span>
                  <span>LIVE FEED</span>
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-1.5">
                {CINEMATIC_VIDEOS.map((vid, idx) => (
                  <button
                    key={vid.id}
                    onClick={() => {
                      setActiveVideoIdx(idx);
                      setIsVideoPlaying(true);
                    }}
                    className={`text-[9px] sm:text-[10px] font-mono py-1.5 px-1 rounded-lg transition-all border text-center ${
                      activeVideoIdx === idx
                        ? "bg-amber-400 text-neutral-950 border-amber-400 font-bold shadow-md shadow-amber-400/20 scale-105"
                        : "bg-neutral-950/60 text-neutral-400 border-white/5 hover:text-white hover:border-white/20"
                    }`}
                  >
                    {vid.title}
                  </button>
                ))}
              </div>
              
              <p className="text-[10px] text-neutral-300 font-mono text-center bg-black/40 py-1.5 px-2 rounded border border-white/5 truncate">
                ✨ {CINEMATIC_VIDEOS[activeVideoIdx].mood}
              </p>
              
              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <button
                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                  className="flex items-center space-x-1.5 text-[9px] text-amber-400 hover:text-white uppercase font-mono tracking-wider"
                >
                  {isVideoPlaying ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span>Pause Feed</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Resume Feed</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => setIsCinematic(false)}
                  className="flex items-center space-x-1 text-[9px] text-neutral-400 hover:text-white uppercase font-mono tracking-wider"
                >
                  <ImageIcon className="h-3 w-3" />
                  <span>Static Moods</span>
                </button>
              </div>
            </div>
          )}

          {!isCinematic && (
            <div className="w-full max-w-sm mt-4 bg-neutral-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex items-center justify-between text-[11px] font-mono animate-fade-in">
              <span className="text-neutral-400">Viewing static photo moods</span>
              <button
                onClick={() => setIsCinematic(true)}
                className="flex items-center space-x-1 text-amber-400 hover:text-white uppercase font-mono font-bold"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Go Cinematic</span>
              </button>
            </div>
          )}

          {/* Floating Luxury Elements */}
          <div className="absolute -bottom-8 -left-12 hidden lg:flex flex-col p-4 bg-amber-400 text-neutral-950 rounded-xl shadow-xl space-y-0.5 animate-bounce-slow">
            <span className="text-xl font-bold font-mono tracking-tight leading-none">₹0 Custom Fee</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest">For VIP Architects</span>
          </div>
        </div>
      </div>

      {/* Bottom Luxury Statistics / Infinite Marquee Style */}
      <div className="absolute bottom-0 left-0 w-full bg-black/60 border-t border-white/5 py-4 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap justify-between gap-4 text-center md:text-left">
          <div className="flex items-center space-x-3 mx-auto md:mx-0">
            <span className="text-2xl sm:text-3xl font-bold font-sans tracking-tight text-white">50k+</span>
            <span className="text-[10px] sm:text-xs font-mono text-neutral-400 uppercase tracking-wider leading-tight">
              Discerning <br /> Customers
            </span>
          </div>
          <div className="h-8 w-px bg-white/10 hidden md:block" />
          <div className="flex items-center space-x-3 mx-auto md:mx-0">
            <span className="text-2xl sm:text-3xl font-bold font-sans tracking-tight text-white">20k+</span>
            <span className="text-[10px] sm:text-xs font-mono text-neutral-400 uppercase tracking-wider leading-tight">
              Bespoke <br /> Wallcoverings
            </span>
          </div>
          <div className="h-8 w-px bg-white/10 hidden md:block" />
          <div className="flex items-center space-x-3 mx-auto md:mx-0">
            <span className="text-2xl sm:text-3xl font-bold font-sans tracking-tight text-white">500+</span>
            <span className="text-[10px] sm:text-xs font-mono text-neutral-400 uppercase tracking-wider leading-tight">
              Interior <br /> Projects
            </span>
          </div>
          <div className="h-8 w-px bg-white/10 hidden md:block" />
          <div className="flex items-center space-x-3 mx-auto md:mx-0">
            <span className="text-2xl sm:text-3xl font-bold font-sans tracking-tight text-white">98%</span>
            <span className="text-[10px] sm:text-xs font-mono text-neutral-400 uppercase tracking-wider leading-tight">
              Awwwards <br /> Satisfaction
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
