import React, { useState } from "react";
import { Wallpaper, ProjectBoard } from "../types";
import { MOCK_PROJECTS } from "../data";
import { Briefcase, Users, Plus, CheckCircle, Calculator, Percent, Sparkles, Check, AlertCircle, ShoppingCart } from "lucide-react";

interface ArchitectPortalProps {
  wallpapers: Wallpaper[];
  onAddToCart: (wall: Wallpaper, rolls: number, width: number, height: number) => void;
  onNavigateToVisualizer: (wall: Wallpaper) => void;
}

export default function ArchitectPortal({ wallpapers, onAddToCart, onNavigateToVisualizer }: ArchitectPortalProps) {
  const [projects, setProjects] = useState<ProjectBoard[]>(MOCK_PROJECTS);
  const [activeProject, setActiveProject] = useState<ProjectBoard>(MOCK_PROJECTS[0]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [showAddProject, setShowAddProject] = useState(false);

  // Dynamic Estimation State for active project
  const [selectedEstimatorWallpaper, setSelectedEstimatorWallpaper] = useState<Wallpaper>(wallpapers[0]);
  const [wallWidth, setWallWidth] = useState<number>(15);
  const [wallHeight, setWallHeight] = useState<number>(10);
  const [quantityComputed, setQuantityComputed] = useState<number>(0);
  const [discountPercent, setDiscountPercent] = useState<number>(15); // 15% wholesale discount for certified partners
  const [quoteOutput, setQuoteOutput] = useState<{
    totalArea: number;
    rollsNeeded: number;
    rawPrice: number;
    discountAmount: number;
    finalPrice: number;
  } | null>(null);

  // Calculate standard wallpaper rolls
  // Standard roll covers approx 50 sq ft
  const handleCalculateQuote = () => {
    const area = wallWidth * wallHeight;
    // Add 10% safety waste factor
    const safetyArea = area * 1.1;
    const rolls = Math.ceil(safetyArea / 50);
    const unitPrice = selectedEstimatorWallpaper.pricePerRoll;
    const rawPrice = rolls * unitPrice;
    const discountAmount = rawPrice * (discountPercent / 100);
    const finalPrice = rawPrice - discountAmount;

    setQuoteOutput({
      totalArea: area,
      rollsNeeded: rolls,
      rawPrice,
      discountAmount,
      finalPrice
    });
  };

  const handleApplyWholesaleQuote = () => {
    if (!quoteOutput) return;
    const updatedProjects = projects.map(p => {
      if (p.id === activeProject.id) {
        return {
          ...p,
          wholesaleApplied: true,
          wholesaleQuotePrice: quoteOutput.finalPrice,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      }
      return p;
    });
    setProjects(updatedProjects);
    const matched = updatedProjects.find(p => p.id === activeProject.id);
    if (matched) setActiveProject(matched);
    alert(`Wholesale quotation of $${quoteOutput.finalPrice.toFixed(2)} applied successfully to ${activeProject.projectName}!`);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim() || !newClientName.trim()) return;

    const newProj: ProjectBoard = {
      id: "proj_" + Date.now(),
      projectName: newProjectName,
      clientName: newClientName,
      lastUpdated: new Date().toISOString().split('T')[0],
      collaborators: ["praveen.designer@wallcoverings.com"],
      savedDesigns: [wallpapers[0], wallpapers[1]],
      comments: [],
      wholesaleApplied: false,
      estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: "Planning"
    };

    setProjects([...projects, newProj]);
    setActiveProject(newProj);
    setNewProjectName("");
    setNewClientName("");
    setShowAddProject(false);
  };

  const handleUpdateStatus = (status: "Planning" | "Proposal Sent" | "Approved" | "Ordered") => {
    const updated = projects.map(p => {
      if (p.id === activeProject.id) {
        return { ...p, status };
      }
      return p;
    });
    setProjects(updated);
    const matched = updated.find(p => p.id === activeProject.id);
    if (matched) setActiveProject(matched);
  };

  return (
    <div className="bg-neutral-950 min-h-screen text-white py-12 px-6">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Dashboard Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/5 pb-8 gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-xs font-mono mb-3 uppercase tracking-wider">
              <Briefcase className="h-3.5 w-3.5" />
              <span>Architect & Interior Designer Portal</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-light tracking-tight">
              B2B Partner <span className="font-semibold text-amber-400">Workspace</span>
            </h1>
            <p className="text-neutral-400 text-sm mt-2 max-w-xl">
              Manage client projects, draft wholesale contracts, coordinate layouts with real-time feedback feeds, and trigger special trade pricing discounts.
            </p>
          </div>

          <button
            onClick={() => setShowAddProject(!showAddProject)}
            className="flex items-center space-x-2 bg-neutral-900 border border-white/10 hover:border-amber-400/40 px-5 py-3 rounded-xl hover:bg-neutral-800 transition-all text-sm font-medium"
          >
            <Plus className="h-4 w-4 text-amber-400" />
            <span>Initiate New Client Board</span>
          </button>
        </div>

        {/* Form to Add Project */}
        {showAddProject && (
          <form onSubmit={handleAddProject} className="bg-neutral-900 border border-amber-400/20 rounded-2xl p-6 max-w-xl space-y-4 animate-fade-in">
            <h3 className="text-sm font-bold uppercase text-amber-400 tracking-wider">Board Specifications</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-neutral-400 font-medium">Estate / Residence Name</label>
                <input
                  type="text"
                  placeholder="e.g. Marina Grande Loft"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-neutral-400 font-medium">Client Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Richard Hendricks"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddProject(false)}
                className="px-4 py-2 text-xs text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold px-4 py-2 rounded-lg text-xs transition-colors"
              >
                Assemble Workspace Board
              </button>
            </div>
          </form>
        )}

        {/* Workspace Dual Column Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (4 cols): Project Board Swapper List */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-widest px-1">Active Client Boards</h3>
            <div className="space-y-3">
              {projects.map((proj) => {
                const isActive = activeProject.id === proj.id;
                return (
                  <div
                    key={proj.id}
                    onClick={() => setActiveProject(proj)}
                    className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-br from-neutral-900 to-neutral-950 border-amber-400/40 shadow-xl"
                        : "bg-neutral-900/60 border-white/5 hover:border-white/15 hover:bg-neutral-900"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-white tracking-tight leading-tight">{proj.projectName}</h4>
                      <span className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        proj.status === "Ordered" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                        proj.status === "Approved" ? "bg-amber-400/10 text-amber-400 border border-amber-400/20" :
                        proj.status === "Proposal Sent" ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" :
                        "bg-neutral-500/10 text-neutral-400 border border-white/10"
                      }`}>
                        {proj.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 font-light">Client: {proj.clientName}</p>
                    
                    <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-neutral-500 border-t border-white/5 pt-3">
                      <span className="flex items-center space-x-1">
                        <Users className="h-3.5 w-3.5" />
                        <span>{proj.collaborators.length} Members</span>
                      </span>
                      <span>Updated: {proj.lastUpdated}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (8 cols): Large Active Board Detail Canvas */}
          <div className="lg:col-span-8 space-y-8 bg-neutral-900 border border-white/5 rounded-2xl p-6 sm:p-8">
            
            {/* Project Title Block & Status Timeline */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
              <div>
                <h2 className="text-2xl font-semibold text-white tracking-tight">{activeProject.projectName}</h2>
                <p className="text-xs text-amber-400 font-mono mt-1">Bespoke Project ID: {activeProject.id}</p>
              </div>

              {/* Status updater */}
              <div className="flex items-center space-x-2 bg-neutral-950 p-1 border border-white/10 rounded-xl">
                {(["Planning", "Proposal Sent", "Approved", "Ordered"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleUpdateStatus(st)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all ${
                      activeProject.status === st
                        ? "bg-amber-400 text-neutral-950 font-bold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Saved Designs Swatches */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Design Board Swatches</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeProject.savedDesigns.map((wall) => (
                  <div key={wall.id} className="bg-neutral-950 border border-white/5 rounded-xl p-4 flex space-x-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-white/10 flex-shrink-0 relative group">
                      <img src={wall.image} alt={wall.name} className="w-full h-full object-cover" />
                      <button
                        onClick={() => onNavigateToVisualizer(wall)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <Sparkles className="h-4.5 w-4.5 text-amber-400" />
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{wall.name}</h4>
                      <p className="text-[10px] text-neutral-400">{wall.category} ({wall.finish})</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-amber-400 font-semibold">${wall.pricePerRoll}/roll</span>
                        <button
                          onClick={() => onAddToCart(wall, 10, 15, 10)}
                          className="text-[10px] bg-white/5 hover:bg-amber-400 hover:text-neutral-950 border border-white/10 text-neutral-300 font-semibold px-2.5 py-1 rounded transition-all flex items-center space-x-1"
                        >
                          <ShoppingCart className="h-3 w-3" />
                          <span>Quick Order</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Wholesale Quote Estimator - Luxury Calculations */}
            <div className="bg-neutral-950 border border-amber-400/10 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center space-x-2">
                  <Calculator className="h-4 w-4" />
                  <span>Wholesale Trade Estimator & Invoice Draft</span>
                </h3>
                <span className="text-[9px] bg-amber-400 text-neutral-950 font-bold px-2 py-0.5 rounded-full font-mono">15% Trade Rebate</span>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase">Wallpaper Selection</label>
                  <select
                    value={selectedEstimatorWallpaper.id}
                    onChange={(e) => {
                      const found = wallpapers.find(w => w.id === e.target.value);
                      if (found) setSelectedEstimatorWallpaper(found);
                    }}
                    className="w-full bg-neutral-900 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  >
                    {wallpapers.map(w => (
                      <option key={w.id} value={w.id}>{w.name} - ${w.pricePerRoll}/roll</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase">Wall Width (Ft)</label>
                  <input
                    type="number"
                    value={wallWidth}
                    onChange={(e) => setWallWidth(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-neutral-900 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-400 uppercase">Wall Height (Ft)</label>
                  <input
                    type="number"
                    value={wallHeight}
                    onChange={(e) => setWallHeight(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-neutral-900 border border-white/15 rounded-lg px-3 py-2 text-xs focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleCalculateQuote}
                  className="bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold px-6 py-2.5 rounded-lg text-xs uppercase tracking-wider"
                >
                  Draft Quote
                </button>
              </div>

              {quoteOutput && (
                <div className="bg-neutral-900 border border-white/5 rounded-xl p-5 grid sm:grid-cols-2 gap-6 animate-fade-in">
                  <div className="space-y-3 border-r border-white/5 pr-4">
                    <h4 className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">Computation breakdown</h4>
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-400">Net Wall Area:</span>
                      <span className="font-semibold text-white">{quoteOutput.totalArea} sq ft</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-400">Total Rolls (incl 10% waste):</span>
                      <span className="font-semibold text-white">{quoteOutput.rollsNeeded} rolls</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-400">Trade Partner Discount:</span>
                      <span className="font-semibold text-rose-400">15% Exclusive Rebate</span>
                    </div>
                  </div>

                  <div className="space-y-3 flex flex-col justify-between">
                    <div>
                      <h4 className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider">Financial Proposal</h4>
                      <div className="flex justify-between text-xs mt-1">
                        <span className="text-neutral-400">Subtotal Price:</span>
                        <span className="font-mono text-neutral-300">${quoteOutput.rawPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-neutral-400">B2B Saving:</span>
                        <span className="font-mono text-rose-400">-${quoteOutput.discountAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-white/5 mt-2 font-bold">
                        <span className="text-amber-400">Wholesale Total:</span>
                        <span className="font-mono text-white">${quoteOutput.finalPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleApplyWholesaleQuote}
                      className="w-full bg-white/5 hover:bg-amber-400 hover:text-neutral-950 border border-amber-400/20 text-amber-400 font-semibold text-xs py-2 rounded-lg transition-all flex items-center justify-center space-x-1"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Apply Quote to Board</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
