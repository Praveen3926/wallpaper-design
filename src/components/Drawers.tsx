import React, { useState } from "react";
import { Wallpaper, CartItem } from "../types";
import { X, Trash2, Tag, Calendar, ShieldCheck, ArrowRight, ShoppingCart, CheckCircle, Heart, Star, Compass } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveFromCart: (idx: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onRemoveFromCart,
  onClearCart
}: CartDrawerProps) {
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isOrdered, setIsOrdered] = useState(false);
  const [invoiceDownloaded, setInvoiceDownloaded] = useState(false);

  if (!isOpen) return null;

  // Pricing calculations
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.wallpaper.discountPrice || item.wallpaper.pricePerRoll;
    return acc + price * item.rolls;
  }, 0);

  const discountAmount = subtotal * (discountPercent / 100);
  const total = subtotal - discountAmount;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.toUpperCase().trim();
    if (cleanCode === "WALLVIP") {
      setDiscountPercent(15);
      alert("Coupon code 'WALLVIP' (15% off) applied!");
    } else if (cleanCode === "LIVING20") {
      setDiscountPercent(20);
      alert("Coupon code 'LIVING20' (20% off) applied!");
    } else {
      alert("Invalid coupon code. Try 'WALLVIP' or 'LIVING20'!");
    }
  };

  const handlePlaceOrder = () => {
    setIsOrdered(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="relative bg-neutral-900 border-l border-white/10 w-full max-w-lg h-full flex flex-col justify-between text-white p-6 shadow-2xl overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-semibold tracking-wide uppercase">Your Collection Cart</h3>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {isOrdered ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 px-4 animate-fade-in">
            <div className="w-16 h-16 bg-gradient-to-tr from-amber-400 to-amber-200 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/20">
              <CheckCircle className="h-8 w-8 text-neutral-900" />
            </div>

            <div className="space-y-2">
              <h4 className="text-xl font-bold">Bespoke Order Secured!</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Thank you for choosing us. Your roll materials have been reserved. Production is preparing your custom rolls now.
              </p>
            </div>

            <div className="bg-neutral-950 rounded-xl p-4 w-full border border-white/5 text-xs text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-neutral-500">Scheduled Delivery Slot:</span>
                <span className="font-semibold text-white">{deliveryDate || "Next business morning"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Payment:</span>
                <span className="font-semibold uppercase text-white">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Total Invoice Amount:</span>
                <span className="font-bold text-amber-400">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <div className="w-full flex space-x-3">
              <button
                onClick={() => {
                  setInvoiceDownloaded(true);
                  alert("Invoice PDF downloaded successfully (Simulated)");
                }}
                className="flex-1 py-3 text-xs font-bold border border-white/10 rounded-xl hover:bg-white/5 transition-all"
              >
                {invoiceDownloaded ? "Invoice Saved" : "Download PDF Invoice"}
              </button>
              <button
                onClick={() => {
                  onClearCart();
                  setIsOrdered(false);
                  onClose();
                }}
                className="flex-1 bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold py-3 text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                Close Portal
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Scrollable list items */}
            <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20 text-neutral-500 space-y-3">
                  <ShoppingCart className="h-10 w-10 text-neutral-600" />
                  <p className="text-xs">Your shopping cart holds no products. Swatch and add rolls to continue.</p>
                </div>
              ) : (
                cartItems.map((item, idx) => {
                  const unitPrice = item.wallpaper.discountPrice || item.wallpaper.pricePerRoll;
                  return (
                    <div key={idx} className="bg-neutral-950 border border-white/5 rounded-2xl p-4 flex space-x-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src={item.wallpaper.image} alt={item.wallpaper.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <h4 className="text-xs font-bold text-white truncate pr-2">{item.wallpaper.name}</h4>
                            <button
                              onClick={() => onRemoveFromCart(idx)}
                              className="text-neutral-500 hover:text-rose-400 p-0.5 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-[10px] text-neutral-400">{item.wallpaper.brand} • {item.wallpaper.finish}</p>
                          <p className="text-[10px] text-amber-400 font-mono mt-1">₹{unitPrice}/roll • Area: {item.widthFt}x{item.heightFt} ft</p>
                        </div>
                        <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                          <span className="text-[10px] text-neutral-400 uppercase">Roll Quantity: {item.rolls} rolls</span>
                          <span className="text-xs text-white font-bold font-mono">₹{unitPrice * item.rolls}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Financial and Slot checkout details */}
            {cartItems.length > 0 && (
              <div className="border-t border-white/5 pt-4 space-y-4">
                
                {/* Coupon input */}
                <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Coupon code (e.g. WALLVIP)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 bg-neutral-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="bg-amber-400 text-neutral-950 hover:bg-amber-500 font-bold px-4 rounded-xl text-xs transition-colors"
                  >
                    Apply
                  </button>
                </form>

                {/* Delivery and Slot Selection */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase flex items-center space-x-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Preferred Slot</span>
                    </label>
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full bg-neutral-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] text-white outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-400 uppercase">Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full bg-neutral-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] text-white outline-none"
                    >
                      <option value="card">NetBanking / Card</option>
                      <option value="upi">UPI (GPay/PhonePe)</option>
                      <option value="cod">Cash on Delivery</option>
                    </select>
                  </div>
                </div>

                {/* Pricing Summary */}
                <div className="bg-neutral-950 border border-white/5 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Cart Subtotal:</span>
                    <span className="font-mono">₹{subtotal}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Promotional Discount ({discountPercent}%):</span>
                      <span className="font-mono text-rose-400">-₹{discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-white/5 pt-2 font-bold text-sm">
                    <span className="text-amber-400">Grand Total:</span>
                    <span className="font-mono text-white">₹{total}</span>
                  </div>
                </div>

                {/* Guarantee label */}
                <div className="flex items-center space-x-2 bg-amber-400/5 border border-amber-400/20 rounded-xl p-3 text-xs text-amber-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Trade-certified quality guarantee with zero returns on open rolls.</span>
                </div>

                {/* Submit button */}
                <button
                  onClick={handlePlaceOrder}
                  className="w-full bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-500 hover:to-amber-400 text-neutral-950 font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg shadow-amber-400/5"
                >
                  <span>Transmit Bespoke Order</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Wishlist Drawer with Compare Table
interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: Wallpaper[];
  onRemoveFromWishlist: (id: string) => void;
  onAddToCart: (wall: Wallpaper, rolls: number, width: number, height: number) => void;
}

export function WishlistDrawer({
  isOpen,
  onClose,
  wishlist,
  onRemoveFromWishlist,
  onAddToCart
}: WishlistDrawerProps) {
  const [showCompare, setShowCompare] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="relative bg-neutral-900 border-l border-white/10 w-full max-w-xl h-full flex flex-col justify-between text-white p-6 shadow-2xl overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center space-x-2">
            <Heart className="h-5 w-5 text-rose-500 fill-rose-500" />
            <h3 className="text-base font-semibold tracking-wide uppercase">Your Design Swatches ({wishlist.length})</h3>
          </div>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        {showCompare && wishlist.length > 1 ? (
          /* Compare Table Workspace */
          <div className="flex-1 my-4 space-y-4 overflow-x-auto pr-1">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-mono text-neutral-400 uppercase">Interactive Side-by-Side Swatch Matrix</span>
              <button
                onClick={() => setShowCompare(false)}
                className="text-xs text-amber-400 underline"
              >
                Back to Swatches
              </button>
            </div>

            <table className="w-full text-xs text-left border-collapse border border-white/10 text-neutral-300">
              <thead>
                <tr className="bg-neutral-950 text-white font-mono uppercase text-[9px] border-b border-white/10">
                  <th className="p-3 border-r border-white/10">Property</th>
                  {wishlist.slice(0, 3).map((w) => (
                    <th key={w.id} className="p-3 border-r border-white/10 text-center min-w-[100px]">
                      <div className="truncate w-24 mx-auto">{w.name}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                <tr>
                  <td className="p-3 font-semibold border-r border-white/10">Est Price</td>
                  {wishlist.slice(0, 3).map((w) => (
                    <td key={w.id} className="p-3 text-center border-r border-white/10 font-mono text-amber-400 font-bold">
                      ₹{w.pricePerRoll}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold border-r border-white/10">Material Base</td>
                  {wishlist.slice(0, 3).map((w) => (
                    <td key={w.id} className="p-3 text-center border-r border-white/10 font-light truncate">
                      {w.material}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold border-r border-white/10">Tactile Texture</td>
                  {wishlist.slice(0, 3).map((w) => (
                    <td key={w.id} className="p-3 text-center border-r border-white/10 font-light truncate">
                      {w.texture}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold border-r border-white/10">Finish Grade</td>
                  {wishlist.slice(0, 3).map((w) => (
                    <td key={w.id} className="p-3 text-center border-r border-white/10 font-light truncate">
                      {w.finish}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold border-r border-white/10">Waterproof?</td>
                  {wishlist.slice(0, 3).map((w) => (
                    <td key={w.id} className="p-3 text-center border-r border-white/10 font-mono text-emerald-400 font-bold">
                      {w.isWaterproof ? "YES" : "NO"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          /* Normal Swatch List */
          <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1">
            {wishlist.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-20 text-neutral-500 space-y-3">
                <Heart className="h-10 w-10 text-neutral-600" />
                <p className="text-xs">Your curated wishlist has no items yet. Star wallpapers on the catalog grid.</p>
              </div>
            ) : (
              wishlist.map((wall) => (
                <div key={wall.id} className="bg-neutral-950 border border-white/5 rounded-2xl p-4 flex space-x-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                    <img src={wall.image} alt={wall.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-bold text-white truncate pr-2">{wall.name}</h4>
                        <button
                          onClick={() => onRemoveFromWishlist(wall.id)}
                          className="text-neutral-500 hover:text-rose-400 p-0.5 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] text-neutral-400">{wall.brand} • {wall.category}</p>
                    </div>
                    <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-white/5">
                      <span className="text-xs text-amber-400 font-bold font-mono">₹{wall.pricePerRoll}</span>
                      <button
                        onClick={() => {
                          onAddToCart(wall, 5, 12, 10);
                          alert(`Added 5 rolls of "${wall.name}" to cart!`);
                        }}
                        className="text-[10px] bg-amber-400 hover:bg-amber-500 text-neutral-950 font-bold px-3 py-1 rounded transition-colors"
                      >
                        Add 5 Rolls
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {wishlist.length > 1 && !showCompare && (
          <button
            onClick={() => setShowCompare(true)}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all mb-4"
          >
            Compare Side-by-Side Matrix
          </button>
        )}

        <button
          onClick={onClose}
          className="w-full bg-neutral-950 border border-white/10 hover:border-white/20 text-neutral-300 font-medium py-3 rounded-xl text-xs uppercase tracking-wider transition-all"
        >
          Return to Studio
        </button>
      </div>
    </div>
  );
}
